import { describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { ROOT } from "./helpers.ts"

/**
 * Greenfield (rule 8): no dead code. The typecheck refuses an unused local and an unused parameter, so a helper a
 * change leaves behind fails the gate before a release. This suite proves the two compiler options stay on, that tsc
 * really stops on both, and that every document naming the check lists the stages `scripts/check.mjs` runs.
 */

const read = (path: string) => readFileSync(join(ROOT, path), "utf8")

describe("the typecheck refuses dead code", () => {
  test("tsconfig.json keeps noUnusedLocals and noUnusedParameters on", () => {
    const config = JSON.parse(read("tsconfig.json")) as { compilerOptions: Record<string, unknown> }
    expect(config.compilerOptions.noUnusedLocals).toBe(true)
    expect(config.compilerOptions.noUnusedParameters).toBe(true)
  })

  test("tsc stops on an unused local and an unused parameter", () => {
    const dir = mkdtempSync(join(tmpdir(), "charts-dead-code-"))
    const file = join(dir, "unused.ts")
    writeFileSync(file, "export {}\nconst kept = 1\nconst dropped = 2\nexport function draw(value: number, spare: number) { return value + kept }\nconsole.log(draw(1, 2))\n")
    try {
      const result = spawnSync(join(ROOT, "node_modules", ".bin", "tsc"), ["--noEmit", "--strict", "--noUnusedLocals", "--noUnusedParameters", file], { cwd: ROOT, encoding: "utf8" })
      expect(result.status).not.toBe(0)
      expect(`${result.stdout}${result.stderr}`).toContain("dropped")
      expect(`${result.stdout}${result.stderr}`).toContain("spare")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("every document lists the stages the check runs", () => {
  // The one order `scripts/check.mjs` runs when no stage is named, which is what `npm run check` and CI run.
  const order = (/const order = selected\.length \? selected : \[([^\]]+)\]/.exec(read("scripts/check.mjs"))?.[1] ?? "")
    .split(",").map(part => part.trim().replace(/"/g, "")).filter(Boolean)

  test("the check runs the ten stages, and a doc that names them names all ten", () => {
    expect(order).toEqual(["bundle", "typecheck", "kit", "brand", "record", "unit", "browser", "evals", "host", "pack"])
    for (const document of ["README.md", "CONTRIBUTING.md", "AGENTS.md", "docs/development/testing.md"]) {
      const text = read(document)
      // The stage's name in the doc, or the one it is described by.
      const named = { bundle: /bundle/, typecheck: /typecheck/, kit: /plugin-kit check/, brand: /\bbrand\b/, record: /\brecord(ed)?\b/, unit: /\bunit\b/, browser: /\bbrowser\b/, evals: /\bevals\b/, host: /\bhost\b/, pack: /\bpack\b/ }
      for (const stage of order) expect({ document, stage, found: named[stage as "bundle"].test(text) }).toEqual({ document, stage, found: true })
    }
  })
})
