import { describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { brandFindings, ROOT } from "../scripts/brand-guard.ts"

/** The guard fails on each product name, in a page and in an exception, and passes the repository it is shipped to. */
describe("the brand guard", () => {
  const fixture = (files: Record<string, string>) => {
    const root = mkdtempSync(join(tmpdir(), "charts-brand-"))
    for (const [path, text] of Object.entries(files)) {
      const full = join(root, path)
      mkdirSync(join(full, ".."), { recursive: true })
      writeFileSync(full, text)
    }
    return root
  }

  // Assembled so this test's own source passes the same scan it proves.
  const first = ["J", "elly"].join("")
  const second = ["to", "qan"].join("")
  const third = ["Ru", "ne"].join("")

  test("finds a product name in the text a person reads", () => {
    const root = fixture({ "docs/page.md": `# A page\n\nThe ${first} app draws charts.\n`, "src/tool.ts": `export const label = "${second}"\n` })
    try {
      expect(brandFindings(root)).toEqual([
        { path: "docs/page.md", line: 3, word: first.toLowerCase() },
        { path: "src/tool.ts", line: 1, word: second.toLowerCase() },
      ])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test("finds a brand allowed by a forbidden-allow exception", () => {
    const root = fixture({ ".plugin-kit/forbidden-allow": `src/tool.ts:app-name ${third} is a client\n`, "src/tool.ts": "export const label = \"charts\"\n" })
    try {
      expect(brandFindings(root)).toEqual([{ path: ".plugin-kit/forbidden-allow", line: 1, word: third.toLowerCase() }])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test("passes the repository", () => {
    expect(brandFindings(ROOT)).toEqual([])
  })
})
