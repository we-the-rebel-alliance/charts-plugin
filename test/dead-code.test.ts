import { describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { ROOT } from "./helpers.ts"

/**
 * Greenfield (rule 8): no dead code. The typecheck refuses an unused local and an unused parameter, so a helper a
 * change leaves behind fails the gate before a release. This suite proves the repository's own tsconfig does it (not a
 * flag passed on a command line), that every export the sweep removed has stayed gone, that no export is declared and
 * read nowhere, that a named re-export is read through the module that re-exports it, and that every document naming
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

/** The file a relative import names, `.js` or `.ts`, so a re-export can be matched to its importers. */
const resolveTarget = (from: string, specifier: string): string | undefined => {
  if (!specifier.startsWith(".")) return undefined
  const base = resolve(dirname(from), specifier.replace(/\.(js|ts)$/, ""))
  for (const candidate of [`${base}.ts`, `${base}/index.ts`]) if (existsSync(candidate)) return candidate
  return undefined
}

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
    ["src/fonts.ts", "GEIST"],
    ["src/fonts.ts", "MONO"],
    ["src/recipes/index.ts", "AGGREGATES"],
    ["src/recipes/index.ts", "X_TYPES"],
    ["src/registry.ts", "DESCRIPTIONS"],
    ["src/registry.ts", "NAMESPACE_DESCRIPTION"],
    ["src/registry.ts", "TOOLS"],
    ["src/registry.ts", "permissionOfTool"],
    ["src/themes/seed.ts", "seedModeOf"],
    ["src/themes/seed.ts", "themeNameFrom"],
    ["src/themes/tokens.ts", "HostThemeSeedSchema"],
    ["src/themes/tokens.ts", "PairedTheme"],
    ["src/themes/tokens.ts", "ThemeOverridesSchema"],
    ["src/themes/tokens.ts", "deltaEok"],
    ["src/themes/tokens.ts", "seedModeOf"],
    ["src/tool-table.ts", "DESCRIPTIONS"],
    ["src/tool-table.ts", "NAMESPACE"],
    ["src/tool-table.ts", "NAMESPACE_DESCRIPTION"],
    ["src/tool-table.ts", "TOOL_ENTRIES"],
    ["src/tool-table.ts", "TOOLS"],
    ["src/tool-table.ts", "deferredInput"],
    ["src/tool-table.ts", "inputJsonSchema"],
    ["src/tools.ts", "Arm"],
  ] as const

  /**
   * Every name a file exports: a declaration, or a re-export inside `export { … }` / `export type { … }`, which may
   * run over several lines and may rename with `as`. A `export * from` names nothing itself.
   */
  const exportedNames = (text: string): Set<string> => {
    const names = new Set<string>()
    for (const match of text.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/gm)) names.add(match[1]!)
    for (const match of text.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}/gm)) {
      for (const entry of match[1]!.split(",")) {
        const parts = entry.trim().replace(/^type\s+/, "").split(/\s+as\s+/)
        const name = parts[1] ?? parts[0]
        if (name && /^[A-Za-z_$][\w$]*$/.test(name.trim())) names.add(name.trim())
      }
    }
    return names
  }

  for (const [file, name] of REMOVED) {
    test(`${file} does not export ${name}`, () => expect(exportedNames(read(file)).has(name)).toBe(false))
  }

  test("the reader sees a declaration, a re-export that renames, and one over several lines", () => {
    // Proven on text of each shape, so a green run means absence, not a regex that never matches.
    expect([...exportedNames("export const Dropped = 1\n")]).toEqual(["Dropped"])
    expect([...exportedNames("export { api as Dropped }\n")]).toEqual(["Dropped"])
    expect([...exportedNames("export type {\n  Kept,\n  type AlsoKept,\n  api as Dropped,\n} from \"./m.js\"\n")]).toEqual(["Kept", "AlsoKept", "Dropped"])
    expect(exportedNames("export * from \"./m.js\"\n").size).toBe(0)
  })

  test("every re-export is read from the module that re-exports it", () => {
    // A named re-export is a second path to a symbol: `src/recipes/index.ts` offering `AGGREGATES` that every caller
    // takes from `./types.js` directly is dead weight. So each re-exported name must be read through the module that
    // re-exports it: named in a static import from it, or, when the module is a barrel a caller loads whole (a
    // namespace or a dynamic import, as the renderer's is), named as a member the caller reads. `export * from` names
    // nothing itself, and the declaration's own check covers what it carries.
    const files = sourceFiles()
    const namedImports = new Map<string, Set<string>>()
    const wholeModule = new Set<string>()
    for (const path of files) {
      const text = readFileSync(path, "utf8")
      for (const match of text.matchAll(/^import\s+(?:type\s+)?\{([^}]*)\}\s*from\s+"([^"]+)"/gm)) {
        const target = resolveTarget(path, match[2]!)
        if (target === undefined) continue
        if (!namedImports.has(target)) namedImports.set(target, new Set())
        for (const entry of match[1]!.split(",")) {
          const name = entry.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0]
          if (name && /^[A-Za-z_$][\w$]*$/.test(name)) namedImports.get(target)!.add(name)
        }
      }
      // A whole-module read: `import * as m`, `typeof import("./m.js")` or a dynamic `import("./m.js")`. Its exports
      // are read by member access or by destructuring the loaded module, so the reader is the file that loads it.
      for (const match of text.matchAll(/from\s+"([^"]+)"|import\(\s*"([^"]+)"\s*\)/gm)) {
        const target = resolveTarget(path, (match[1] ?? match[2])!)
        if (target === undefined) continue
        wholeModule.add(target)
      }
    }
    const dead: string[] = []
    for (const path of files) {
      const text = readFileSync(path, "utf8")
      // Read anywhere but the module that re-exports it: the lazy entry's readers load it through a loader and
      // destructure the result, so the file that loads it is not the only place its names appear.
      const elsewhere = files.filter(other => other !== path).map(other => readFileSync(other, "utf8")).join("\n")
      for (const match of text.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["']\./gm)) {
        for (const entry of match[1]!.split(",")) {
          const name = entry.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop()!
          if (!name) continue
          // Imported from it by name, or, for a module a caller loads whole, read as one of its members elsewhere.
          const read = namedImports.get(path)?.has(name) === true || (wholeModule.has(path) && new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\b`).test(elsewhere))
          if (!read) dead.push(`${relative(ROOT, path)}: ${name}`)
        }
      }
    }
    expect(dead).toEqual([])
  })

  test("every export in the source is read somewhere, so no dead export returns", () => {
    // Each export must be named somewhere beyond its own declaration, in this file or another. This suite's own text is
    // not evidence (its removed list names the exports it keeps gone), so it is left out of the search.
    const files = sourceFiles().filter(path => path !== join(ROOT, "test", "dead-code.test.ts"))
    const texts = files.map(path => ({ path, text: readFileSync(path, "utf8") }))
    const all = texts.map(entry => entry.text).join("\n")
    const dead: string[] = []
    for (const { path, text } of texts) {
      for (const name of exportedNames(text)) {
        const uses = all.match(new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\b`, "g"))?.length ?? 0
        // One use is its own declaration; two or more is a declaration plus a reader somewhere.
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
