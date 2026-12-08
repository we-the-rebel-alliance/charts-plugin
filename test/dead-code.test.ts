import { describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { ROOT } from "./helpers.ts"

/**
 * Greenfield (rule 8): no dead code. The typecheck refuses an unused local and an unused parameter, so a helper a
 * change leaves behind fails the gate before a release. This suite proves the repository's own tsconfig does it (not a
 * flag passed on a command line), that every export the sweep removed has stayed gone, and that every document naming
 * the check lists the stages `scripts/check.mjs` runs.
 */

const read = (path: string) => readFileSync(join(ROOT, path), "utf8")
const TSC = join(ROOT, "node_modules", ".bin", "tsc")

/** Every source a build reads: the reach of a dead-export sweep. */
const SOURCE_DIRS = ["src", "test", "scripts", "eval"]
const sourceFiles = (): string[] => {
  const out: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name === "dist" || name === "site" || name === ".git" || name === ".eval" || name === "golden") continue
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.(ts|mjs|mts|js)$/.test(name)) out.push(path)
    }
  }
  for (const dir of SOURCE_DIRS) walk(join(ROOT, dir))
  return out
}

describe("the typecheck refuses dead code", () => {
  test("tsconfig.json keeps noUnusedLocals and noUnusedParameters on", () => {
    const config = JSON.parse(read("tsconfig.json")) as { compilerOptions: Record<string, unknown> }
    expect(config.compilerOptions.noUnusedLocals).toBe(true)
    expect(config.compilerOptions.noUnusedParameters).toBe(true)
  })

  test("the repository's tsconfig stops on an unused local and an unused parameter", () => {
    // A temporary config extends the repository's own, so the two options under test are the ones `npm run typecheck`
    // uses; removing either from tsconfig.json makes this stop finding them and the test fail. It sits beside the root
    // config so the base's relative paths still resolve, and names no type library, which the fixture does not need:
    // the two options come from the base, not from this file.
    const dir = join(ROOT, ".tmp")
    const config = join(dir, "dead-code.tsconfig.json")
    const file = join(dir, "dead-code-unused.ts")
    mkdirSync(dir, { recursive: true })
    writeFileSync(file, "export {}\nconst kept = 1\nconst dropped = 2\nexport function draw(value: number, spare: number) { return value + kept }\nexport const drawn = draw(1, 2)\n")
    // `include: []` keeps the base config's own include list out, so only the one file is checked.
    writeFileSync(config, JSON.stringify({ extends: "../tsconfig.json", include: [], files: ["./dead-code-unused.ts"], compilerOptions: { types: [] } }))
    try {
      const result = spawnSync(TSC, ["-p", config], { cwd: ROOT, encoding: "utf8" })
      const output = `${result.stdout}${result.stderr}`
      expect(result.status).not.toBe(0)
      expect(output).toContain("dropped")
      expect(output).toContain("spare")
    } finally {
      rmSync(config, { force: true })
      rmSync(file, { force: true })
    }
  }, 120_000)
})

describe("the exports a sweep removed stay removed", () => {
  // Each was a second path to the same answer: an alias, a re-export, or a projection no caller read. A dead export is
  // invisible to noUnusedLocals, which only refuses a local, so this suite is the gate that keeps them gone.
  const REMOVED = [
    ["src/annotations.ts", "LineAnnotation"],
    ["src/annotations.ts", "BandAnnotation"],
    ["src/annotations.ts", "CalloutAnnotation"],
    ["src/browser/theme-bridge.ts", "ChartsThemeMessage"],
    ["src/browser/theme-bridge.ts", "ViewTheme"],
    ["src/browser/ui-sdk.ts", "ChartsUISdk"],
    ["src/client.ts", "ChartsRpcType"],
    ["src/document/schema.ts", "CapturedDocumentV1Schema"],
    ["src/engines/diagram-schema.ts", "DiagramEdge"],
    ["src/engines/diagram-schema.ts", "DiagramGroup"],
    ["src/engines/diagram-schema.ts", "DiagramKind"],
    ["src/engines/diagram-schema.ts", "FishboneCategory"],
    ["src/engines/plot.ts", "PlotMarkName"],
    ["src/engines/plot.ts", "PlotTransformName"],
    ["src/engines/table.ts", "TableOperation"],
    ["src/errors.ts", "isChartsError"],
    ["src/registry.ts", "permissionOfTool"],
    ["src/themes/tokens.ts", "ThemeOverridesSchema"],
    ["src/tool-table.ts", "DESCRIPTIONS"],
    ["src/tool-table.ts", "NAMESPACE"],
    ["src/tool-table.ts", "NAMESPACE_DESCRIPTION"],
    ["src/tool-table.ts", "TOOL_ENTRIES"],
    ["src/tool-table.ts", "TOOLS"],
    ["src/tool-table.ts", "deferredInput"],
    ["src/tool-table.ts", "inputJsonSchema"],
  ] as const
  const declares = (file: string, name: string) => {
    const declaration = new RegExp(`^export\\s+(?:async\\s+)?(?:function|const|let|class|type|interface|enum)\\s+${name}\\b`, "m")
    // A re-export (`export { api as X }`) names the export without declaring it.
    const reexport = new RegExp(`^export\\s*\\{[^}]*\\bas\\s+${name}\\s*[,}]`, "m")
    const text = read(file)
    return declaration.test(text) || reexport.test(text)
  }
  for (const [file, name] of REMOVED) {
    test(`${file} does not export ${name}`, () => expect(declares(file, name)).toBe(false))
  }

  test("the check sees a declaration and a re-export, so a returning export fails it", () => {
    // The reader is proven on text that has both shapes, so a green run means absence, not a regex that never matches.
    expect(/^export\s+(?:async\s+)?(?:function|const|let|class|type|interface|enum)\s+Dropped\b/m.test("export const Dropped = 1\n")).toBe(true)
    expect(/^export\s*\{[^}]*\bas\s+Dropped\s*[,}]/m.test("export { api as Dropped }\n")).toBe(true)
  })

  test("every export in the source is read somewhere, so no dead export returns", () => {
    const files = sourceFiles()
    const texts = files.map(path => ({ path, text: readFileSync(path, "utf8") }))
    const all = texts.map(entry => entry.text).join("\n")
    const dead: string[] = []
    for (const { path, text } of texts) {
      for (const match of text.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/gm)) {
        const name = match[1]!
        const uses = all.match(new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\b`, "g"))?.length ?? 0
        // One use is its own declaration; two or more is a declaration plus a reader.
        if (uses <= 1) dead.push(`${relative(ROOT, path)}: ${name}`)
      }
    }
    expect(dead).toEqual([])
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
