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
/** A build stub: esbuild's `alias` names its `parse` export, so the build reads it though no import names the file. */
const BUILD_STUB = join(ROOT, "scripts", "empty.mjs")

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

/**
 * The names a file exports, split by whether the export costs code: a declaration of a function, const, let, class or
 * enum is a value; a `type`, `interface` or `export type { … }` is erased. A `export { … }` entry counts as a value
 * unless it carries `type`.
 */
const exportedNames = (text: string): { name: string; value: boolean }[] => {
  const out: { name: string; value: boolean }[] = []
  for (const match of text.matchAll(/^export\s+(async\s+)?(function|const|let|class|enum)\s+([A-Za-z_$][\w$]*)/gm)) out.push({ name: match[3]!, value: true })
  for (const match of text.matchAll(/^export\s+type\s+(?:function|const|let|class|enum)\s+([A-Za-z_$][\w$]*)/gm)) out.push({ name: match[1]!, value: false })
  for (const match of text.matchAll(/^export\s+(?:type\s+)?(?:interface|type)\s+([A-Za-z_$][\w$]*)/gm)) out.push({ name: match[1]!, value: false })
  for (const match of text.matchAll(/^export\s+(type\s+)?\{([^}]*)\}/gm)) {
    const bare = match[1] !== undefined
    for (const entry of match[2]!.split(",")) {
      const raw = entry.trim()
      if (!raw) continue
      const typed = bare || /^type\s/.test(raw)
      const parts = raw.replace(/^type\s+/, "").split(/\s+as\s+/)
      const name = (parts[1] ?? parts[0] ?? "").trim()
      if (/^[A-Za-z_$][\w$]*$/.test(name)) out.push({ name, value: !typed })
    }
  }
  // `export * from` names nothing itself; its names belong to the module it stars.
  const seen = new Set<string>()
  return out.filter(entry => (seen.has(entry.name) ? false : (seen.add(entry.name), true)))
}

/** A module's named re-exports: `export { … }` with or without `from`, each entry's exported name. */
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
 * What every file reads: the names it takes from each module (a static import, a re-export with `from`, a destructured
 * `await import(…)` or a member of `import("…")`), the modules it names them all from (a namespace import or a
 * `typeof import`), and the barrels that carry a module with `export * from`. A `.d.mts` companion declares the types of
 * the `.mjs` beside it, so an importer of the module reads its declarations too.
 */
interface Readers {
  /** The names read from a module, by the module's path. */
  readonly names: Map<string, Set<string>>
  /** The modules a reader names in full: `import * as m`, `typeof import("m")`. Its exports are all read. */
  readonly all: Set<string>
  /** The barrels that carry a module with `export * from`, transitively. */
  readonly starParents: Map<string, Set<string>>
}
const readers = (files: readonly string[]): Readers => {
  const names = new Map<string, Set<string>>()
  const all = new Set<string>()
  const starParents = new Map<string, Set<string>>()
  const add = (map: Map<string, Set<string>>, key: string, value: string) => {
    if (!map.has(key)) map.set(key, new Set())
    map.get(key)!.add(value)
  }
  for (const path of files) {
    const text = readFileSync(path, "utf8")
    for (const match of text.matchAll(/^(?:import|export)\s+(?:type\s+)?\{([^}]*)\}\s*from\s*"([^"]+)"/gm)) {
      const target = resolveTarget(path, match[2]!)
      if (target === undefined) continue
      for (const entry of match[1]!.split(",")) {
        const name = entry.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0]?.trim() ?? ""
        if (/^[A-Za-z_$][\w$]*$/.test(name)) add(names, target, name)
      }
    }
    // A destructured dynamic import reads the names it takes, not the whole module.
    for (const match of text.matchAll(/(?:const|let|var)\s*\{([^}]*)\}\s*=\s*(?:await\s+)?import\(\s*"([^"]+)"\s*\)/g)) {
      const target = resolveTarget(path, match[2]!)
      if (target === undefined) continue
      for (const entry of match[1]!.split(",")) {
        const name = entry.trim().split(":").pop()?.trim() ?? ""
        if (/^[A-Za-z_$][\w$]*$/.test(name)) add(names, target, name)
      }
    }
    // A member of a dynamic import reads that name: `import("m").Thing`.
    for (const match of text.matchAll(/import\(\s*"([^"]+)"\s*\)\s*\.\s*([A-Za-z_$][\w$]*)/g)) {
      const target = resolveTarget(path, match[1]!)
      if (target !== undefined) add(names, target, match[2]!)
    }
    // A whole-module read: a namespace import, or a `typeof import` that names every export by type.
    for (const match of text.matchAll(/import\s+\*\s+as\s+[\w$]+\s+from\s+"([^"]+)"/g)) {
      const target = resolveTarget(path, match[1]!)
      if (target !== undefined) all.add(target)
    }
    for (const match of text.matchAll(/typeof\s+import\(\s*"([^"]+)"\s*\)/g)) {
      const target = resolveTarget(path, match[1]!)
      if (target !== undefined) all.add(target)
    }
    for (const match of text.matchAll(/^export\s+(?:type\s+)?\*\s+from\s+"([^"]+)"/gm)) {
      const target = resolveTarget(path, match[1]!)
      if (target !== undefined) add(starParents, target, path)
    }
  }
  // A `.d.mts` companion is the module's declarations: every name its `.mjs` is imported for is read from the partner.
  for (const path of files) {
    if (!path.endsWith(".d.mts")) continue
    const partner = path.replace(/\.d\.mts$/, ".mjs")
    if (existsSync(partner)) for (const name of names.get(partner) ?? []) add(names, path, name)
  }
  return { names, all, starParents }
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

/** A name is read when a reader names it, or names its module in full, or names either through a star barrel. */
const isRead = (path: string, name: string, model: Readers): boolean => {
  for (const module of [path, ...starChain(path, model.starParents)]) {
    if (model.names.get(module)?.has(name) === true || model.all.has(module)) return true
  }
  return false
}

/** The exports no other file reads: a value export is dead weight, a type export is dead shape. */
const unreadExports = (files: readonly string[], model: Readers): { path: string; name: string; value: boolean }[] => {
  const dead: { path: string; name: string; value: boolean }[] = []
  for (const path of files) for (const entry of exportedNames(readFileSync(path, "utf8"))) if (!isRead(path, entry.name, model)) dead.push({ path, ...entry })
  return dead
}

/** The re-exports no other file reads through the module that makes them: a barrel nobody asks, or a local alias. */
const unreadReexports = (files: readonly string[], model: Readers): { path: string; name: string }[] => {
  const dead: { path: string; name: string }[] = []
  for (const path of files) for (const { name } of reexports(readFileSync(path, "utf8"))) if (!isRead(path, name, model)) dead.push({ path, name })
  return dead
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
    test(`${file} does not export ${name}`, () => expect(exportedNames(read(file)).some(entry => entry.name === name)).toBe(false))
  }

  test("the reader sees a declaration, a re-export that renames, and one over several lines", () => {
    // Proven on text of each shape, so a green run means absence, not a regex that never matches.
    expect(exportedNames("export const Dropped = 1\n")).toEqual([{ name: "Dropped", value: true }])
    expect(exportedNames("export { api as Dropped }\n")).toEqual([{ name: "Dropped", value: true }])
    expect(exportedNames("export type {\n  Kept,\n  type AlsoKept,\n  api as Dropped,\n} from \"./m.js\"\n").map(entry => entry.name)).toEqual(["Kept", "AlsoKept", "Dropped"])
    expect(exportedNames("export * from \"./m.js\"\n")).toEqual([])
    expect(exportedNames("export interface Shape {}\nexport type Alias = 1\n")).toEqual([{ name: "Shape", value: false }, { name: "Alias", value: false }])
  })

  test("a re-export is told apart from a declaration, with and without `from`", () => {
    expect(reexports("export { api as Dropped }\n")).toEqual([{ name: "Dropped" }])
    expect(reexports("export { A, type B } from \"./m.js\"\n")).toEqual([{ name: "A", from: "./m.js" }, { name: "B", from: "./m.js" }])
    expect(reexports("export const A = 1\n")).toEqual([])
  })

  test("the gate refuses a value export no other file reads, and proves it on a fixture", () => {
    // The fixture is what the repository must not contain: a function exported with no reader, and one read only by its
    // own file. Both are dead weight, so the predicate that the whole-tree check runs must refuse both.
    const model = readers([SELF])
    expect(unreadExports([SELF], model).length).toBe(0)
    const dead = "export function Lonely() { return 1 }\nexport const Hidden = 2\nfunction used() { return Hidden }\nused()\n"
    const fixture = join(ROOT, ".tmp", "dead-code-fixture.ts")
    mkdirSync(join(ROOT, ".tmp"), { recursive: true })
    try {
      writeFileSync(fixture, dead)
      const found = unreadExports([fixture], readers([SELF, fixture]))
      expect(found.map(entry => [relative(ROOT, entry.path), entry.name, entry.value]).sort()).toEqual([[".tmp/dead-code-fixture.ts", "Hidden", true], [".tmp/dead-code-fixture.ts", "Lonely", true]])
    } finally {
      rmSync(fixture, { force: true })
    }
  })

  test("the gate refuses a re-export no other file asks for, and proves it on a fixture", () => {
    // A barrel offering a name no importer asks for, and a local alias whose name only its own file names: both are the
    // second path the re-export gate exists to refuse.
    const fixture = join(ROOT, ".tmp", "dead-code-barrel.ts")
    mkdirSync(join(ROOT, ".tmp"), { recursive: true })
    try {
      writeFileSync(fixture, "export { Offer } from \"./nowhere.js\"\nconst Held = 1\nexport { Held }\n")
      const found = unreadReexports([fixture], readers([SELF, fixture]))
      expect(found.map(entry => entry.name).sort()).toEqual(["Held", "Offer"])
    } finally {
      rmSync(fixture, { force: true })
    }
  })

  test("no export is read by no other file: every value export is imported somewhere", () => {
    // A name the declaring file uses only itself is dead weight. The readers count a static import, a re-export with
    // `from`, a destructured or member read of a dynamic import, a whole-module load, and a read through a star barrel.
    const files = sourceFiles().filter(path => path !== SELF && path !== BUILD_STUB)
    const dead = unreadExports(files, readers(files))
    // A type export costs no code, and a type a public function's signature names is read by whoever calls that
    // function; only a value export is a defect here, because it is code esbuild would keep.
    expect(dead.filter(entry => entry.value).map(entry => `${relative(ROOT, entry.path)}: ${entry.name}`)).toEqual([])
  })

  test("no barrel re-exports a name nothing asks it for", () => {
    // A named re-export is a second path to a symbol: `src/recipes/index.ts` offering `AGGREGATES` that every caller
    // takes from `./types.js` directly is dead weight. Local `export { X }` (no `from`) is checked the same way.
    const files = sourceFiles().filter(path => path !== SELF && path !== BUILD_STUB)
    const dead = unreadReexports(files, readers(files))
    expect(dead.map(entry => `${relative(ROOT, entry.path)}: ${entry.name}`)).toEqual([])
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
