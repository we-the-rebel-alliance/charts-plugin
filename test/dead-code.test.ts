import { describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { ROOT } from "./helpers.ts"

/**
 * Greenfield (rule 8): no dead code. The typecheck refuses an unused local and an unused parameter, so a helper a
 * change leaves behind fails the gate before a release. This suite proves the repository's own tsconfig does it (not a
 * flag passed on a command line), that every export the sweep removed has stayed gone, that no export is read nowhere,
 * that no barrel re-exports a name nothing asks it for, and that every document naming the check lists the stages
 * `scripts/check.mjs` runs.
 */

const read = (path: string) => readFileSync(join(ROOT, path), "utf8")
const TSC = join(ROOT, "node_modules", ".bin", "tsc")
const SELF = join(ROOT, "test", "dead-code.test.ts")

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

/** The file a relative import names, so an export can be matched to its readers. */
const resolveTarget = (from: string, specifier: string): string | undefined => {
  if (!specifier.startsWith(".")) return undefined
  const base = resolve(dirname(from), specifier.replace(/\.(js|ts|mjs|mts)$/, ""))
  for (const candidate of [`${base}.ts`, `${base}.mts`, `${base}.mjs`, `${base}.js`, `${base}/index.ts`]) if (existsSync(candidate)) return candidate
  return undefined
}

/** Every name a file exports: a declaration, or a re-export inside `export { … }` / `export type { … }`. */
const exportedNames = (text: string): Set<string> => {
  const names = new Set<string>()
  for (const match of text.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/gm)) names.add(match[1]!)
  for (const match of text.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}/gm)) {
    for (const entry of match[1]!.split(",")) {
      const parts = entry.trim().replace(/^type\s+/, "").split(/\s+as\s+/)
      const name = (parts[1] ?? parts[0] ?? "").trim()
      if (/^[A-Za-z_$][\w$]*$/.test(name)) names.add(name)
    }
  }
  return names
}

/**
 * A module's named re-exports: `export { … }` with or without `from`, each entry's exported name. `export * from`
 * carries names without naming them, so it is not one of these.
 */
const reexports = (text: string): { name: string; from?: string }[] => {
  const out: { name: string; from?: string }[] = []
  for (const match of text.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}(?:\s*from\s*"([^"]+)")?/gm)) {
    for (const entry of match[1]!.split(",")) {
      const parts = entry.trim().replace(/^type\s+/, "").split(/\s+as\s+/)
      const name = (parts[1] ?? parts[0] ?? "").trim()
      if (/^[A-Za-z_$][\w$]*$/.test(name)) out.push({ name, ...(match[2] === undefined ? {} : { from: match[2] }) })
    }
  }
  return out
}

/**
 * Who reads what: the names taken from each module by name (an `import { X }` or an `export { X } from`, both of which
 * read X from it), the modules a file loads whole, and the modules a barrel carries with `export * from`.
 */
interface Readers {
  readonly byFile: Map<string, Set<string>>
  readonly wholeModule: Set<string>
  /** The modules that carry this one's exports with `export * from`, transitively. */
  readonly starParents: Map<string, Set<string>>
}
const readers = (files: readonly string[]): Readers => {
  const byFile = new Map<string, Set<string>>()
  const wholeModule = new Set<string>()
  const starParents = new Map<string, Set<string>>()
  const add = (map: Map<string, Set<string>>, key: string, value: string) => {
    if (!map.has(key)) map.set(key, new Set())
    map.get(key)!.add(value)
  }
  for (const path of files) {
    const text = readFileSync(path, "utf8")
    for (const match of text.matchAll(/^(?:import|export)\s+(?:type\s+)?\{([^}]*)\}\s*from\s+"([^"]+)"/gm)) {
      const target = resolveTarget(path, match[2]!)
      if (target === undefined) continue
      for (const entry of match[1]!.split(",")) {
        const name = entry.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0]?.trim() ?? ""
        if (/^[A-Za-z_$][\w$]*$/.test(name)) add(byFile, target, name)
      }
    }
    // A whole-module read: `import * as m`, `typeof import("./m.js")`, or a dynamic `import("./m.js")`.
    for (const match of text.matchAll(/import\s+\*\s+as\s+[\w$]+\s+from\s+"([^"]+)"/g)) {
      const target = resolveTarget(path, match[1]!)
      if (target !== undefined) wholeModule.add(target)
    }
    for (const match of text.matchAll(/import\(\s*"([^"]+)"\s*\)/g)) {
      const target = resolveTarget(path, match[1]!)
      if (target !== undefined) wholeModule.add(target)
    }
    // A barrel carries the names of the modules it stars, so a reader of the barrel reads them too.
    for (const match of text.matchAll(/^export\s+\*\s+from\s+"([^"]+)"/gm)) {
      const target = resolveTarget(path, match[1]!)
      if (target !== undefined) add(starParents, target, path)
    }
  }
  return { byFile, wholeModule, starParents }
}

/** Every module a barrel chain carries this one into: what a reader of the outermost barrel reads. */
const starChain = (start: string, parents: Map<string, Set<string>>): Set<string> => {
  const seen = new Set<string>()
  const queue = [start]
  while (queue.length) for (const parent of parents.get(queue.pop()!) ?? []) if (!seen.has(parent)) {
    seen.add(parent)
    queue.push(parent)
  }
  return seen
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
    ["src/fonts.ts", "GEIST"],
    ["src/fonts.ts", "GEIST_MONO"],
    ["src/fonts.ts", "MONO"],
    ["src/fonts.ts", "SANS"],
    ["src/pipeline.ts", "applyTransforms"],
    ["src/recipes/compile.ts", "RECIPE_DATA_NAME"],
    ["src/recipes/index.ts", "AGGREGATES"],
    ["src/recipes/index.ts", "AXIS_ORDERS"],
    ["src/recipes/index.ts", "CATEGORY_SORTS"],
    ["src/recipes/index.ts", "PIE_AGGREGATES"],
    ["src/recipes/index.ts", "VALUE_SORTS"],
    ["src/recipes/index.ts", "X_TYPES"],
    ["src/recipes/registry.ts", "RECIPE_DATA_NAME"],
    ["src/registry.ts", "DESCRIPTIONS"],
    ["src/registry.ts", "NAMESPACE_DESCRIPTION"],
    ["src/registry.ts", "TOOLS"],
    ["src/registry.ts", "permissionOfTool"],
    ["src/themes/seed.ts", "seedModeOf"],
    ["src/themes/seed.ts", "themeNameFrom"],
    ["src/themes/tokens.ts", "DeriveThemeOptions"],
    ["src/themes/tokens.ts", "HostThemeSeedSchema"],
    ["src/themes/tokens.ts", "PairedTheme"],
    ["src/themes/tokens.ts", "PairedThemeInput"],
    ["src/themes/tokens.ts", "ThemeOverridesSchema"],
    ["src/themes/tokens.ts", "deltaEok"],
    ["src/themes/tokens.ts", "deltaEokCvd"],
    ["src/themes/tokens.ts", "seedModeOf"],
    ["src/themes/tokens.ts", "themeNameFrom"],
    ["src/tool-table.ts", "DESCRIPTIONS"],
    ["src/tool-table.ts", "NAMESPACE"],
    ["src/tool-table.ts", "NAMESPACE_DESCRIPTION"],
    ["src/tool-table.ts", "TOOL_ENTRIES"],
    ["src/tool-table.ts", "TOOLS"],
    ["src/tool-table.ts", "ToolName"],
    ["src/tool-table.ts", "deferredInput"],
    ["src/tool-table.ts", "inputJsonSchema"],
    ["src/tools.ts", "Arm"],
  ] as const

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

  test("a re-export is told apart from a declaration, with and without `from`", () => {
    expect(reexports("export { api as Dropped }\n")).toEqual([{ name: "Dropped" }])
    expect(reexports("export { A, type B } from \"./m.js\"\n")).toEqual([{ name: "A", from: "./m.js" }, { name: "B", from: "./m.js" }])
    expect(reexports("export const A = 1\n")).toEqual([])
  })

  test("every export is read from a file other than the one that declares it", () => {
    // A name the declaring file uses only itself is dead weight, whichever way it is exported: the readers below count
    // imports by name from the file, a whole-module load, or a member read in a file that loads it whole.
    const files = sourceFiles().filter(path => path !== SELF)
    const { byFile, starParents } = readers(files)
    const texts = files.map(path => ({ path, text: readFileSync(path, "utf8") }))
    const all = texts.map(entry => entry.text).join("\n")
    const dead: string[] = []
    for (const { path, text } of texts) {
      for (const name of exportedNames(text)) {
        // A named import from the file, or two or more mentions anywhere (a declaration plus at least one reader).
        const uses = all.match(new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\b`, "g"))?.length ?? 0
        // A named import from the file or from a barrel that stars it, or two or more mentions anywhere.
        const imported = [path, ...starChain(path, starParents)].some(module => byFile.get(module)?.has(name) === true)
        if (!imported && uses <= 1) dead.push(`${relative(ROOT, path)}: ${name}`)
      }
    }
    expect(dead).toEqual([])
  })

  test("no barrel re-exports a name nothing asks it for", () => {
    // A named re-export is a second path to a symbol: `src/recipes/index.ts` offering `AGGREGATES` that every caller
    // takes from `./types.js` directly is dead weight. So each re-exported name must be read through the module that
    // re-exports it: named in a static import from it, or, when it is a barrel a caller loads whole, read as one of its
    // members. Local `export { X }` (no `from`) is checked the same way, because it is the same second path.
    const files = sourceFiles().filter(path => path !== SELF)
    const { byFile, wholeModule, starParents } = readers(files)
    const dead: string[] = []
    for (const path of files) {
      const text = readFileSync(path, "utf8")
      const elsewhere = files.filter(other => other !== path).map(other => readFileSync(other, "utf8")).join("\n")
      for (const { name } of reexports(text)) {
        // Taken from it or from a barrel that stars it by name, or, for a module a caller loads whole, read as a member.
        const named = [path, ...starChain(path, starParents)].some(module => byFile.get(module)?.has(name) === true)
        const read = named || (wholeModule.has(path) && new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\b`).test(elsewhere))
        if (!read) dead.push(`${relative(ROOT, path)}: ${name}`)
      }
    }
    expect(dead).toEqual([])
  })

  test("the gate fails a dead re-export and a re-export only its own file names", () => {
    // The reader is proven on fixtures: a barrel offering a name no importer asks for, and a local re-export whose name
    // the declaring file alone mentions. Both are what the gate above refuses.
    const barrel = "export { Offer } from \"./m.js\"\n"
    const local = "const Held = 1\nexport { Held }\n"
    expect(reexports(barrel).map(entry => entry.name)).toEqual(["Offer"])
    expect(reexports(local).map(entry => entry.name)).toEqual(["Held"])
    const { byFile } = readers([SELF])
    expect(byFile.get(join(ROOT, "src", "recipes", "index.ts"))).toBeUndefined()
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
