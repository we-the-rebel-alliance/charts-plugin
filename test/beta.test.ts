import { afterAll, describe, expect, test } from "bun:test"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"
import { parse as parseYaml } from "yaml"
import { read } from "@we-the-rebel-alliance/plugin-contract/read"
import { readInstalledManifest } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { connectionView, parsePresentation } from "@we-the-rebel-alliance/plugin-contract/presentation"
import { assertHost, missingHostApis, RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import { capabilities } from "../src/capabilities.ts"
import { CATALOGUE } from "../src/catalogue.ts"
import { closeVegaWorker } from "../src/engines/vega-pool.ts"
import { createHandlers } from "../src/handlers/index.ts"
import type { HandlerCall } from "../src/handlers/types.ts"
import { manifest, packageRoot, version } from "../src/manifest.ts"
import { options } from "../src/options.ts"
import { ROOT, workspace } from "./helpers.ts"
import { trustedHost } from "./support/trusted-host.ts"

/**
 * Deterministic beta coverage of the v2 boundary: the manifest, the packaged exports and presentation, the personal
 * whole-source snapshot, action metadata and previews, account-free setup, the shipped skills with synthetic data, and
 * the catalogue reconciled with the six engines. Everything runs on a disposable workspace and fake data.
 */

interface Fixture {
  readonly about: string
  readonly bars: readonly Record<string, unknown>[]
  readonly skillRows: readonly Record<string, unknown>[]
  readonly tableRows: readonly Record<string, unknown>[]
  readonly boardRows: readonly Record<string, unknown>[]
}

const fixture = JSON.parse(readFileSync(join(ROOT, "fixtures", "beta", "synthetic.json"), "utf8")) as Fixture
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as Record<string, any>
const CALL: HandlerCall = {
  sessionID: "ses_beta",
  agent: "build",
  messageID: "msg_beta",
  id: "call_beta",
  signal: new AbortController().signal,
  account: "default",
  door: "tool",
  bus: { name: "charts", emit: async () => ({ ok: true }) },
  unguardedAgents: async () => ({ ok: true, agents: [] }),
}

const spaces: { cleanup: () => void }[] = []
afterAll(async () => {
  for (const space of spaces) space.cleanup()
  await closeVegaWorker()
})

function tempWorkspace() {
  const ws = workspace()
  spaces.push(ws)
  return { dir: ws.dir, env: { ...ws.env, assertFiles: async () => undefined } }
}

function tree(dir: string): Record<string, string> {
  if (!existsSync(dir)) return {}
  const out: Record<string, string> = {}
  const walk = (at: string) => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      const path = join(at, entry.name)
      if (entry.isDirectory()) {
        out[`${relative(dir, path)}/`] = ""
        walk(path)
      } else out[relative(dir, path)] = readFileSync(path).toString("base64")
    }
  }
  walk(dir)
  return out
}

function skillBlock(skill: string, marker: string): Record<string, unknown> {
  const at = skill.indexOf(marker)
  if (at < 0) throw new Error(`skill has no ${marker}`)
  const block = /```json\s*\n([\s\S]*?)\n\s*```/.exec(skill.slice(at))
  if (!block) throw new Error(`skill has no JSON example after ${marker}`)
  return JSON.parse(block[1]!) as Record<string, unknown>
}

function skillTools(text: string): string[] {
  return [...text.matchAll(/tools\.charts\.([a-z0-9_]+)/g)].map(match => match[1]!)
}

interface ToolResult {
  output?: Record<string, any>
}

interface FakePlugin {
  readonly dir: string
  readonly tools: Map<string, { execute(input: unknown, call: unknown): Promise<ToolResult> }>
  readonly emitted: { name: string; data: unknown }[]
  readonly asserts: string[]
  readonly stop: () => Promise<void>
}

const callContext = {
  sessionID: "ses_beta",
  agent: "build",
  messageID: "msg_beta",
  id: "call_beta",
  signal: new AbortController().signal,
  progress: async () => undefined,
  codemode: false,
}

async function startFakePlugin(dir: string, hostVersion = "2.6.7", denyActions: readonly string[] = []): Promise<FakePlugin> {
  const host = trustedHost("beta-consumer")
  const { createPlugin } = await import("../src/index.js")
  const plugin = createPlugin(host.registration) as { setup(ctx: unknown): Promise<() => Promise<void>> }
  const tools = new Map<string, { execute(input: unknown, call: unknown): Promise<ToolResult> }>()
  const emitted: { name: string; data: unknown }[] = []
  const asserts: string[] = []
  const agents = [{ id: "build", permissions: [{ action: "*", resource: "*", effect: "allow" }] }]
  const ctx = {
    app: { version: hostVersion },
    options: { theme: "light" },
    location: { directory: dir, project: { directory: dir } },
    agent: {
      transform: async (fn: (editor: unknown) => void) => {
        fn({ list: () => agents, update: () => undefined })
        return { dispose: async () => undefined }
      },
      list: async () => ({ data: agents }),
      get: async () => ({ data: agents[0] }),
    },
    command: { transform: async (fn: (editor: unknown) => void) => { fn({ add: () => undefined }); return { dispose: async () => undefined } } },
    session: { synthetic: async () => undefined, get: async () => ({ id: "ses_beta", agent: "build", permissions: [] }) },
    permission: {
      assert: async (input: { action: string; resources: readonly string[] }) => {
        if (denyActions.includes(input.action)) {
          throw new RegisterError(refusal("PERMISSION_DENIED", `Permission denied for ${input.action}`, "Ask the person to allow the change."))
        }
        asserts.push(input.action)
      },
      hook: async () => ({ dispose: async () => undefined }),
    },
    tool: {
      transform: async (fn: (editor: unknown) => void) => {
        fn({ namespace: () => undefined, add: (item: { name: string }) => tools.set(item.name, item as never), list: () => [], update: () => undefined })
        return { dispose: async () => undefined }
      },
      list: async () => [...tools.keys()].map(name => ({ id: `charts_${name}` })),
    },
    skill: { transform: async (fn: (editor: unknown) => void) => { fn({ add: () => undefined }); return { dispose: async () => undefined } }, list: async () => ({ data: [] }) },
    rpc: {
      register: async () => ({
        dispose: async () => undefined,
        events: { emit: async (name: string, data: unknown) => { emitted.push({ name, data }) } },
      }),
    },
  }
  let stop: () => Promise<void>
  try {
    stop = await plugin.setup(ctx as never)
  } catch (error) {
    host.close()
    throw error
  }
  return {
    dir,
    tools,
    emitted,
    asserts,
    stop: async () => {
      await stop()
      host.close()
    },
  }
}

async function execute(plugin: FakePlugin, name: string, input: unknown): Promise<Record<string, any>> {
  const result = await plugin.tools.get(name)!.execute(input, callContext)
  return (result.output ?? result) as Record<string, any>
}

describe("the v2 package, manifest and presentation", () => {
  test("the package and its exact host pins, lockfile entries and exports are the release shape", () => {
    expect(pkg.version).toBe("0.0.15")
    expect(pkg.private).toBe(true)
    expect(pkg.capabilities.version).toBe(2)
    expect(pkg.capabilities.accounts).toBeUndefined()
    expect(pkg.capabilities.plugin.host).toEqual({ opencode: "2.6.7", tested: [] })
    expect(pkg.capabilities.plugin.summary.length).toBeLessThanOrEqual(300)
    expect(pkg.capabilities.plugin.summary.includes("\n")).toBe(false)
    expect(pkg.devDependencies["@opencode/plugin"]).toBe("2.6.7")
    expect(pkg.devDependencies["@opencode/sdk"]).toBe("2.6.7")
    for (const method of Object.values(pkg.capabilities.methods) as Record<string, unknown>[]) expect(method.accounts).toBe("none")
    expect(Object.values(pkg.capabilities.methods)).toHaveLength(29)
    expect(pkg.capabilities.sources).toHaveLength(4)
    expect(pkg.capabilities.actions).toHaveLength(9)
    expect(Object.keys(pkg.capabilities.events)).toEqual(["changed"])

    const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8")) as {
      version: string
      packages: Record<string, { version?: string; resolved?: string; integrity?: string; devDependencies?: Record<string, string> }>
    }
    expect(lock.version).toBe("0.0.15")
    expect(lock.packages[""]?.version).toBe("0.0.15")
    expect(lock.packages[""]?.devDependencies?.["@opencode/plugin"]).toBe("2.6.7")
    expect(lock.packages[""]?.devDependencies?.["@opencode/sdk"]).toBe("2.6.7")
    for (const name of ["@opencode/plugin", "@opencode/sdk"]) {
      const entry = lock.packages[`node_modules/${name}`]
      expect({ name, version: entry?.version, integrity: /^sha512-/.test(entry?.integrity ?? "") }).toEqual({ name, version: "2.6.7", integrity: true })
    }
    const contract = lock.packages["node_modules/@we-the-rebel-alliance/plugin-contract"]?.resolved ?? ""
    expect(contract).toMatch(/^git\+https:\/\/github\.com\/we-the-rebel-alliance\/plugin-contract\.git#[0-9a-f]{40}$/)
    for (const [path, entry] of Object.entries(lock.packages)) {
      if (entry.resolved === undefined) continue
      expect({ path, local: /^(?:file:|link:)|^\/home\/|^\.\.\//.test(entry.resolved) }).toEqual({ path, local: false })
    }

    const exports = pkg.exports as Record<string, string>
    expect(Object.keys(exports).sort()).toEqual(["./icon-128.png", "./icon-256.png", "./icon.svg", "./package.json", "./presentation.v1.json", "./server", "./tui"])
    for (const [subpath, target] of Object.entries(exports)) expect({ subpath, exists: existsSync(join(ROOT, target)) }).toEqual({ subpath, exists: true })
    for (const required of ["dist", "skills", "assets", "presentation.v1.json", "README.md", "LICENSE", "NOTICE", "THIRD_PARTY_NOTICES.md", "licenses"]) expect(pkg.files).toContain(required)
  })

  test("the installed manifest validates, hashes and matches the source manifest", () => {
    const installed = readInstalledManifest(ROOT, { version: pkg.version })
    expect(installed.ok).toBe(true)
    if (!installed.ok) return
    expect(installed.value.version).toBe("0.0.15")
    expect(installed.value.manifest).toEqual(manifest)
    expect(installed.value.hash).toMatch(/^sha256:[0-9a-f]{64}$/)
  })

  test("the presentation sidecar is neutral, account-free and never offers a provider sign-in", () => {
    const raw = JSON.parse(readFileSync(join(ROOT, "presentation.v1.json"), "utf8"))
    const presentation = parsePresentation(raw, manifest)
    expect(presentation.schemaVersion).toBe(1)
    expect(presentation.provider).toEqual({ id: "charts", label: "Charts" })
    expect(presentation.connection).toBeUndefined()
    expect(presentation.artwork.map(art => art.iconIndex)).toEqual([0, 1, 2])
    expect(connectionView({ presentation, stage: "ready" }).stage).toBe("ready")
    expect(() => connectionView({ presentation, stage: "review" })).toThrow()
    expect(raw).not.toHaveProperty("connection")
    expect(raw).not.toHaveProperty("setup")
  })
})

describe("the charts.state personal whole-source snapshot", () => {
  test("declares the truthful classification, operations, cost and bus signal", () => {
    const source = manifest.sources[0]!
    expect(source).toEqual({
      id: "charts.state",
      kind: "snapshot",
      category: "file",
      private: true,
      operations: ["file.read"],
      input: {},
      service: { id: "charts.state", label: "Charts state" },
      signals: ["bus"],
      cost: { class: "free" },
      maxBytes: 65536,
      output: "list",
      method: "state",
    })
    expect(source).not.toHaveProperty("scope")
    expect(source).not.toHaveProperty("params")
    expect(source).not.toHaveProperty("details")
    expect(source).not.toHaveProperty("identityService")
    expect(manifest.accounts).toBeUndefined()
    expect(manifest.errors).toBeUndefined()
    expect(manifest).not.toHaveProperty("egress")
    expect(manifest.methods.state).toEqual({ class: "read", accounts: "none", operations: ["file.read"] })
    expect(manifest.events.changed).toEqual({})
  })

  test("declares the themes, catalogue and capabilities snapshots with truthful classifications", () => {
    expect(manifest.sources.slice(1)).toEqual([
      {
        id: "charts.themes",
        kind: "snapshot",
        category: "file",
        private: true,
        operations: ["file.read"],
        input: {},
        service: { id: "charts.themes", label: "Charts themes" },
        signals: ["bus"],
        cost: { class: "free" },
        maxBytes: 65536,
        output: "list",
        method: "themes_snapshot",
      },
      {
        id: "charts.catalogue",
        kind: "snapshot",
        category: "work",
        private: false,
        operations: ["charts.catalogue_snapshot"],
        input: {},
        service: { id: "charts.catalogue", label: "Charts catalogue" },
        cost: { class: "free" },
        maxBytes: 65536,
        output: "table",
        method: "catalogue_snapshot",
      },
      {
        id: "charts.capabilities",
        kind: "snapshot",
        category: "work",
        private: true,
        operations: ["file.read"],
        input: {},
        service: { id: "charts.capabilities", label: "Charts capabilities" },
        signals: ["bus"],
        cost: { class: "free" },
        maxBytes: 65536,
        output: "record",
        method: "capabilities_snapshot",
      },
    ])
    expect(manifest.methods.themes_snapshot).toEqual({ class: "read", accounts: "none", operations: ["file.read"] })
    expect(manifest.methods.catalogue_snapshot).toEqual({ class: "read", accounts: "none", operations: ["charts.catalogue_snapshot"] })
    expect(manifest.methods.capabilities_snapshot).toEqual({ class: "read", accounts: "none", operations: ["charts.capabilities_snapshot", "file.read"] })
    for (const source of manifest.sources) expect(source).not.toHaveProperty("scope")
  })

  test("the snapshot is bounded, untrusted, personal local state that reads only its declared folders", async () => {
    const ws = tempWorkspace()
    const table = createHandlers({
      manifest,
      version,
      hostVersion: "2.6.7",
      packageRoot,
      workspace: { directory: ws.dir, projectDirectory: ws.dir },
      options: options({ theme: "light" }),
      permission: { assert: async () => undefined },
    })
    mkdirSync(join(ws.dir, "outputs", "charts", "nested"), { recursive: true })
    mkdirSync(join(ws.dir, ".charts", "themes"), { recursive: true })
    writeFileSync(join(ws.dir, "outside.txt"), "must not be listed")
    writeFileSync(join(ws.dir, ".charts", "themes", "synthetic-theme.json"), JSON.stringify({ name: "synthetic-theme", extends: "light" }))
    const files: string[] = []
    for (let i = 0; i < 60; i++) {
      const file = i % 3 === 0 ? `nested/file-${String(i).padStart(2, "0")}.svg` : `file-${String(i).padStart(2, "0")}.svg`
      files.push(`outputs/charts/${file}`)
      writeFileSync(join(ws.dir, "outputs", "charts", file), "<svg/>")
    }
    const capped = (await table.state!.run({}, CALL)) as { data: { items: { id: string; text: string }[]; editable: boolean }; asOf: string; trust: string }
    expect(capped.trust).toBe("untrusted")
    expect(capped.data.editable).toBe(false)
    expect(Number.isFinite(Date.parse(capped.asOf))).toBe(true)
    expect(capped.data.items).toHaveLength(50)
    expect(capped.data.items.some(item => item.id.includes("outside"))).toBe(false)
    expect(capped.data.items.some(item => item.id.includes("theme:"))).toBe(false)
    for (const item of capped.data.items) {
      expect(item.id.length).toBeLessThanOrEqual(128)
      expect(item.text.length).toBeLessThanOrEqual(200)
      expect(item.id.startsWith("outputs/charts/")).toBe(true)
    }
    for (const file of files.slice(45)) rmSync(join(ws.dir, file))
    const answer = (await table.state!.run({}, CALL)) as { data: { items: { id: string; text: string }[]; editable: boolean }; asOf: string; trust: string }
    expect(answer.data.items).toHaveLength(46)
    expect(answer.data.items.some(item => item.id === "theme:synthetic-theme")).toBe(true)
    expect(answer.data.items.find(item => item.id === "theme:synthetic-theme")?.text).toBe("Saved theme synthetic-theme")
  })

  test("whole-source consent reads through the contract fence, without an account or scope filters, and refusals never call the host", async () => {
    const ws = tempWorkspace()
    mkdirSync(join(ws.dir, "outputs", "charts"), { recursive: true })
    writeFileSync(join(ws.dir, "outputs", "charts", "beta.svg"), "<svg/>")
    const table = createHandlers({
      manifest,
      version,
      hostVersion: "2.6.7",
      packageRoot,
      workspace: { directory: ws.dir, projectDirectory: ws.dir },
      options: options({ theme: "light" }),
      permission: { assert: async () => undefined },
    })
    const installed = readInstalledManifest(ROOT, { version: pkg.version })
    if (!installed.ok) throw new Error(installed.problems.join("; "))
    const calls: { method: string; input: Record<string, unknown> }[] = []
    const sessions: unknown[] = []
    let opened = 0
    let closed = 0
    const destination = { id: "personal:beta", kind: "personal", authorized: true }
    const authority = {
      now: () => Date.UTC(2026, 11, 22),
      resolve: async (query: Record<string, any>) => ({
        ok: true,
        evidence: {
          principal: "person:test",
          consumer: query.consumer,
          tenant: "tenant:test",
          destination,
          bindingId: "binding:beta",
          plugin: query.plugin,
          package: query.package,
          version: query.version,
          source: query.source,
          account: query.account,
          manifestHash: query.manifestHash,
          consentHash: query.consentHash ?? `sha256:${"0".repeat(64)}`,
          packageHash: `sha256:${"1".repeat(64)}`,
          grantId: query.grantId,
          grantRevision: 1,
          selection: { kind: "whole" },
        },
      }),
    }
    const host = {
      policy: { authority },
      status: async () => ({ accounts: [] }),
      openSession: async ({ rules }: { rules: unknown }) => {
        opened += 1
        sessions.push(rules)
        return { sessionID: "ses_read", close: async () => { closed += 1 } }
      },
      call: async (request: { method: string; input: Record<string, unknown>; sessionID: string }) => {
        calls.push({ method: request.method, input: request.input })
        const answer = await table[request.method]!.run(request.input, { ...CALL, sessionID: request.sessionID })
        return answer
      },
    }
    const baseGrant = { consumer: "beta-consumer", source: "charts.state", account: "default", manifestHash: installed.value.hash }
    const basePolicy = { grantId: "grant:beta" }
    const outcome = await read(host as never, {
      installed: installed.value,
      source: "charts.state",
      grant: baseGrant,
      consumer: "beta-consumer",
      policy: basePolicy,
      context: { now: Date.UTC(2026, 11, 22), timeZone: "UTC" },
    })
    expect(outcome.ok).toBe(true)
    if (outcome.ok && outcome.kind === "snapshot") {
      expect(outcome.snapshot.trust).toBe("untrusted")
      expect(outcome.snapshot.data).toMatchObject({ editable: false, items: [{ id: "outputs/charts/beta.svg", text: "outputs/charts/beta.svg" }] })
    } else throw new Error("the snapshot read did not answer a snapshot")
    expect(opened).toBe(1)
    expect(closed).toBe(1)
    expect(calls).toHaveLength(1)
    expect(calls[0]!.method).toBe("state")
    expect(Object.keys(calls[0]!.input).sort()).toEqual([])
    const rules = sessions[0] as { action: string; resource: string; effect: string }[]
    expect(rules).toContainEqual({ action: "*", resource: "*", effect: "deny" })
    expect(rules).toContainEqual({ action: "charts.state", resource: "*", effect: "allow" })
    expect(rules).toContainEqual({ action: "charts.read", resource: "default:file.read", effect: "allow" })

    const refused = async (patch: Record<string, unknown>, extra: Record<string, unknown> = {}) => {
      const before = calls.length
      const result = await read(host as never, {
        installed: installed.value,
        source: "charts.state",
        grant: { ...baseGrant, ...patch },
        consumer: typeof patch.consumer === "string" ? patch.consumer : "beta-consumer",
        policy: basePolicy,
        context: { now: Date.UTC(2026, 11, 22), timeZone: "UTC" },
        ...extra,
      } as never)
      expect(result.ok).toBe(false)
      expect(calls.length).toBe(before)
      return result.ok ? "" : result.failure.code
    }
    expect(await refused({ disabled: true })).toBe("SOURCE_DISABLED")
    expect(await refused({ manifestHash: `sha256:${"0".repeat(64)}` })).toBe("PERMISSION_DENIED")
    const beforeWrong = calls.length
    const wrong = await read(host as never, {
      installed: installed.value,
      source: "charts.state",
      grant: baseGrant,
      consumer: "other-consumer",
      policy: basePolicy,
      context: { now: Date.UTC(2026, 11, 22), timeZone: "UTC" },
    })
    expect(wrong.ok).toBe(false)
    if (!wrong.ok) expect(wrong.failure.code).toBe("PERMISSION_DENIED")
    expect(calls.length).toBe(beforeWrong)
    expect(await refused({}, { scope: { region: ["North"] } })).toBe("SCHEMA_VIOLATION")
    expect(await refused({}, { params: { region: "North" } })).toBe("SCHEMA_VIOLATION")
    expect(await refused({}, { cursor: "opaque" })).toBe("SCHEMA_VIOLATION")
    expect(await refused({}, { since: "-1d" })).toBe("SCHEMA_VIOLATION")
    expect(opened).toBe(1)
  })
})

describe("the nine local actions", () => {
  test("all previews write nothing, commits publish exactly the preview, writes emit changed, and replayed plans do not rerun", async () => {
    const ws = tempWorkspace()
    const skill = readFileSync(join(ROOT, "skills", "charts", "SKILL.md"), "utf8")
    const skillInput = skillBlock(skill, "Create** with a typed document") as { document: Record<string, unknown> }
    const plugin = await startFakePlugin(ws.dir)
    try {
      let quick: Record<string, any> | undefined
      const inputs: { commit: string; preview: string; input: () => Record<string, unknown> }[] = [
        {
          commit: "quick",
          preview: "plan_quick",
          input: () => ({ document: { ...skillInput.document, chart: { ...(skillInput.document.chart as Record<string, unknown>), data: { rows: fixture.skillRows } } }, formats: ["svg", "document"], inspect: false, name: "beta-skill" }),
        },
        {
          commit: "render",
          preview: "plan_render",
          input: () => ({ spec: { mark: "bar", encoding: { x: { field: "category", type: "nominal" }, y: { field: "value", type: "quantitative" } } }, data: { rows: fixture.bars }, title: "Synthetic render", formats: ["svg"], inspect: false, name: "beta-render" }),
        },
        {
          commit: "update",
          preview: "plan_update",
          input: () => ({ documentPath: quick!.files.document, expectedRevision: quick!.revision, patch: { appearance: { theme: "dark" } }, formats: ["svg", "document"], inspect: false, name: "beta-skill" }),
        },
        {
          commit: "table",
          preview: "plan_table",
          input: () => ({ data: { rows: fixture.tableRows }, columns: [{ field: "region" }, { field: "revenue", cell: "bar" }], formats: ["svg"], inspect: false, name: "beta-table" }),
        },
        {
          commit: "diagram",
          preview: "plan_diagram",
          input: () => ({ dsl: "flowchart LR\n  a[Start] --> b[Done]", formats: ["svg"], inspect: false, name: "beta-diagram" }),
        },
        {
          commit: "board",
          preview: "plan_board",
          input: () => ({ board: { version: 1, title: "Synthetic board", datasets: { sales: { rows: fixture.boardRows } }, panels: [{ id: "rev", title: "Revenue", dataset: "sales", chart: { quick: { type: "bar", x: "team", y: "revenue" } } }] }, name: "beta-board", inspect: false }),
        },
        {
          commit: "theme_save",
          preview: "plan_theme_save",
          input: () => ({ name: "beta-synthetic", theme: { extends: "light", colors: { text: "#112233" } } }),
        },
        {
          commit: "theme_sync",
          preview: "plan_theme_sync",
          input: () => ({ theme: "dark" }),
        },
        {
          commit: "theme_clear",
          preview: "plan_theme_clear",
          input: () => ({}),
        },
      ]
      expect(inputs.length).toBe(manifest.actions.length)
      for (const entry of inputs) {
        const action = manifest.actions.find(candidate => candidate.commit === entry.commit)!
        expect(action.preview).toBe(entry.preview)
        expect(action.effects).toEqual(["local"])
        expect(action.title.length).toBeGreaterThan(0)
        expect(action.description.length).toBeGreaterThan(0)
        const input = entry.input()
        const beforePlan = tree(ws.dir)
        const beforeEvents = plugin.emitted.length
        const planned = await execute(plugin, entry.preview, input)
        expect(typeof planned.planId).toBe("string")
        expect(tree(ws.dir)).toEqual(beforePlan)
        expect(plugin.emitted.length).toBe(beforeEvents)
        if (entry.commit === "theme_sync") expect((await execute(plugin, "theme_get", {})).found).toBe(false)
        const beforeEventsCommit = plugin.emitted.length
        const committed = await execute(plugin, entry.commit, { planId: planned.planId })
        expect(plugin.emitted.length).toBe(beforeEventsCommit + 1)
        expect(plugin.emitted.at(-1)?.data).toMatchObject({ capability: "charts.state" })
        if (planned.output?.files) {
          expect(committed.files).toEqual(planned.output.files)
          for (const file of Object.values(committed.files as Record<string, unknown>).flat()) {
            const shown = String(file)
            expect(shown.startsWith("/")).toBe(false)
            expect(existsSync(join(ws.dir, shown))).toBe(true)
          }
        }
        if (planned.output?.file) expect(committed.file).toBe(planned.output.file)
        if (entry.commit === "quick") quick = committed
        if (entry.commit === "theme_sync") expect(await execute(plugin, "theme_get", {})).toMatchObject({ found: true, mode: "dark" })
        if (entry.commit === "theme_clear") expect((await execute(plugin, "theme_get", {})).found).toBe(false)
        const afterCommit = tree(ws.dir)
        const afterEvents = plugin.emitted.length
        const afterEdits = plugin.asserts.filter(action => action === "edit").length
        const replay = await execute(plugin, entry.commit, { planId: planned.planId })
        expect(replay).toEqual(committed)
        expect(tree(ws.dir)).toEqual(afterCommit)
        expect(plugin.emitted.length).toBe(afterEvents)
        expect(plugin.asserts.filter(action => action === "edit").length).toBe(afterEdits)
      }
    } finally {
      await plugin.stop()
    }
  })

  test("a declined file write is PERMISSION_DENIED and leaves the workspace untouched", async () => {
    const ws = tempWorkspace()
    const plugin = await startFakePlugin(ws.dir, "2.6.7", ["charts.render"])
    try {
      const before = tree(ws.dir)
      const planned = await execute(plugin, "plan_render", { spec: { mark: "bar", encoding: { x: { field: "k", type: "nominal" }, y: { field: "v", type: "quantitative" } } }, data: { rows: [{ k: "Atlas", v: 1 }] }, formats: ["svg"], inspect: false })
      const error = await execute(plugin, "render", { planId: planned.planId }).catch((caught: unknown) => caught) as Error
      expect(error.message).toMatch(/^PERMISSION_DENIED:/)
      expect(tree(ws.dir)).toEqual(before)
      expect(plugin.emitted.length).toBe(0)
    } finally {
      await plugin.stop()
    }
  })
})

describe("account-free setup and the supported host", () => {
  test("the plugin starts on exact 2.6.7 and on untested releases, which report untested status instead of refusing", async () => {
    const ws = tempWorkspace()
    const plugin = await startFakePlugin(ws.dir)
    try {
      const status = await execute(plugin, "status", {})
      expect(status).toMatchObject({
        name: "charts",
        version: "0.0.15",
        host: { version: "2.6.7", range: "2.6.7", tested: [] },
        state: "ready",
        accounts: [],
        nextStep: null,
      })
      expect(status.unguardedAgents).toEqual([])
      expect(plugin.tools.has("status")).toBe(true)
      expect([...plugin.tools.keys()].some(name => /sign|login|connect|probe/i.test(name))).toBe(false)
    } finally {
      await plugin.stop()
    }
    for (const hostVersion of ["2.6.4", "2.6.5", "2.6.6", "2.5.1", "2.7.0"]) {
      const other = await startFakePlugin(ws.dir, hostVersion)
      try {
        const status = await execute(other, "status", {})
        expect(status.host).toMatchObject({ version: hostVersion, range: "2.6.7", tested: [] })
        expect(String(status.host.note)).toContain(`OpenCode ${hostVersion} is untested with charts`)
        expect(other.tools.has("status")).toBe(true)
      } finally {
        await other.stop()
      }
    }
    const missing = { app: { version: "2.7.0" }, options: { allowUntestedHost: true }, agent: {} }
    expect(missingHostApis(missing)).toContain("ctx.permission.assert")
    expect(() => assertHost(missing, manifest)).toThrow(/^UNAVAILABLE: charts needs .*ctx\.rpc\.register/)
  })
})

describe("the shipped skills and the catalogue", () => {
  test("every tool path in the skills and docs is a declared method, and a stale reference is detected", () => {
    const methods = new Set(Object.keys(manifest.methods))
    const stale = (text: string) => skillTools(text).filter(name => !methods.has(name))
    const files = [
      "skills/charts/SKILL.md",
      "skills/charts-cookbook/SKILL.md",
      "README.md",
      "docs/capabilities.md",
      "docs/guides/charts.md",
    ]
    for (const file of files) {
      expect({ file, stale: stale(readFileSync(join(ROOT, file), "utf8")) }).toEqual({ file, stale: [] })
    }
    for (const file of ["skills/charts/SKILL.md", "skills/charts-cookbook/SKILL.md"]) {
      expect({ file, refs: skillTools(readFileSync(join(ROOT, file), "utf8")).length > 0 }).toEqual({ file, refs: true })
    }
    expect(stale("Use tools.charts.not_a_method and tools.charts.render.")).toEqual(["not_a_method"])
    for (const skill of ["charts", "charts-cookbook"]) {
      const text = readFileSync(join(ROOT, "skills", skill, "SKILL.md"), "utf8")
      const front = /^---\n([\s\S]*?)\n---\n/.exec(text)
      expect(front).not.toBeNull()
      const parsed = parseYaml(front![1]!) as { name: string; description: string }
      expect(parsed.name).toBe(skill)
      expect(parsed.description.length).toBeLessThanOrEqual(300)
      expect(parsed.description).not.toContain("\n")
    }
  })

  test("the catalogue's 79 types reconcile with the six engines, their families and capabilities", () => {
    const families: Record<string, number> = {}
    const engines: Record<string, number> = {}
    for (const entry of CATALOGUE) {
      families[entry.family] = (families[entry.family] ?? 0) + 1
      engines[entry.engine] = (engines[entry.engine] ?? 0) + 1
    }
    expect(CATALOGUE).toHaveLength(79)
    expect(new Set(CATALOGUE.map(entry => entry.id)).size).toBe(79)
    expect(families).toEqual({ comparison: 12, "part-to-whole": 7, trend: 18, distribution: 10, hierarchy: 3, relationship: 10, flow: 3, map: 6, text: 1, table: 2, diagram: 7 })
    expect(engines).toEqual({ "vega-lite": 40, vega: 5, echarts: 12, plot: 13, table: 2, diagram: 7 })
    const view = capabilities(tempWorkspace().env)
    expect(view.catalogue).toEqual({ count: 79, byFamily: families, byEngine: engines })
    expect(view.engines.map(engine => engine.id)).toEqual(["vega-lite", "vega", "echarts", "plot", "table", "diagram"])
    expect(view.engines.map(engine => engine.id).sort()).toEqual([...new Set(CATALOGUE.map(entry => entry.engine))].sort())
    const allDraws: string[] = []
    for (const engine of view.engines) {
      const expectedIds = CATALOGUE.filter(entry => entry.engine === engine.id).map(entry => entry.id)
      expect({ engine: engine.id, draws: engine.draws }).toEqual({ engine: engine.id, draws: expectedIds })
      allDraws.push(...engine.draws)
    }
    expect(allDraws.slice().sort()).toEqual(CATALOGUE.map(entry => entry.id).sort())
    const echarts = view.engines.find(engine => engine.id === "echarts")!
    expect(echarts.draws).not.toContain("radial")
    expect(echarts.draws).toEqual(expect.arrayContaining(["violin", "sparkline_matrix", "pictorial_bar", "theme_river"]))
  })

  test("the skill's document example runs on synthetic CSV, updates without touching its source, stays accessible and refuses a conflicting overwrite", async () => {
    const ws = tempWorkspace()
    const plugin = await startFakePlugin(ws.dir)
    try {
      const skill = readFileSync(join(ROOT, "skills", "charts", "SKILL.md"), "utf8")
      const example = skillBlock(skill, "Create** with a typed document") as { document: Record<string, unknown> }
      expect(example.document.version).toBe(1)
      mkdirSync(join(ws.dir, "data"), { recursive: true })
      const columns = ["month", "region", "revenue_eur"]
      const csv = [columns.join(","), ...fixture.skillRows.map(row => columns.map(key => String(row[key])).join(","))].join("\n") + "\n"
      writeFileSync(join(ws.dir, "data", "revenue.csv"), csv)

      const planned = await execute(plugin, "plan_quick", example)
      expect(Object.keys(tree(ws.dir)).filter(path => path.startsWith("outputs/"))).toEqual([])
      const created = await execute(plugin, "quick", { planId: planned.planId })
      expect(created.files.document).toMatch(/^outputs\/charts\/revenue-by-month-and-region-[0-9a-f]{16}\/revenue-by-month-and-region\.chart\.json$/)
      expect(created.files.svg).toMatch(/^outputs\/charts\/revenue-by-month-and-region-[0-9a-f]{16}\/revenue-by-month-and-region\.svg$/)
      expect(created.revision).toMatch(/^sha256:[0-9a-f]{64}$/)
      for (const path of Object.values(created.files).flat()) expect({ path, inside: !String(path).startsWith("/") && existsSync(join(ws.dir, String(path))) }).toEqual({ path, inside: true })
      const svg = readFileSync(join(ws.dir, created.files.svg), "utf8")
      expect(svg).toMatch(/^<svg\b[^>]*role="img"[^>]*aria-labelledby="([^"]+) ([^"]+)"/)
      expect(svg).toContain("<title")
      expect(svg).toContain("<desc")
      expect(svg).not.toMatch(/(?:href|src)=["']https?:/i)
      expect(svg).not.toContain("@import")

      const sourceDocument = readFileSync(join(ws.dir, created.files.document))
      const plannedUpdate = await execute(plugin, "plan_update", { documentPath: created.files.document, expectedRevision: created.revision, patch: { appearance: { theme: "dark" } } })
      const beforeUpdate = tree(ws.dir)
      const updated = await execute(plugin, "update", { planId: plannedUpdate.planId })
      expect(updated.generation.directory).not.toBe(created.generation?.directory)
      expect(readFileSync(join(ws.dir, created.files.document)).equals(sourceDocument)).toBe(true)
      expect(tree(ws.dir)).not.toEqual(beforeUpdate)
      expect(updated.files.document).toBeDefined()

      const tampered = join(ws.dir, updated.files.svg)
      writeFileSync(tampered, "<svg>tampered</svg>")
      const beforeConflict = tree(ws.dir)
      const conflict = await execute(plugin, "plan_update", { documentPath: created.files.document, expectedRevision: created.revision, patch: { appearance: { theme: "dark" } } }).catch((caught: unknown) => caught) as Error
      expect(conflict.message).toContain("OUTPUT_WRITE_FAILED:")
      expect(conflict.message).toContain("already exists and does not hold this chart's files")
      expect(tree(ws.dir)).toEqual(beforeConflict)
      expect(readFileSync(tampered, "utf8")).toBe("<svg>tampered</svg>")
      expect(readFileSync(join(ws.dir, created.files.document)).equals(sourceDocument)).toBe(true)
      expect(readdirSync(ws.dir).filter(name => name.includes(".tmp"))).toEqual([])
    } finally {
      await plugin.stop()
    }
  })

  test("the generated cookbook routes table, diagram and render through plans, and both skills explain replay versus replanning", () => {
    const cookbook = readFileSync(join(ROOT, "skills", "charts-cookbook", "SKILL.md"), "utf8")
    const charts = readFileSync(join(ROOT, "skills", "charts", "SKILL.md"), "utf8")
    expect(cookbook).not.toContain("Pass directly to `tools.charts.table`")
    expect(cookbook).not.toContain("Pass directly to `tools.charts.diagram`")
    expect(cookbook).toContain("plan_table")
    expect(cookbook).toContain('tools.charts.table {"planId"')
    expect(cookbook).toContain("plan_diagram")
    expect(cookbook).toContain('tools.charts.diagram {"planId"')
    expect(cookbook).toContain("plan_render")
    expect(cookbook).toContain('tools.charts.render {"planId"')
    expect(cookbook).toContain("replayed with the same planId returns its first result")
    expect(cookbook).toContain("never overwrite differing existing bytes")
    expect(charts).toContain("replays a completed plan idempotently")
    expect(charts).toContain("same `planId` returns the first result")
    expect(charts).toContain("only after confirming the earlier write did not happen")
    expect(charts).not.toContain("A plan commits once, for fifteen minutes")
    expect(charts).toContain("never overwrite differing existing bytes")
  })
})

describe("state confinement and non-destructive flat and theme publication", () => {
  test("charts.state refuses a traversal or symlinked outDir outside the workspace, and skips links inside the folder", async () => {
    const ws = tempWorkspace()
    const outside = mkdtempSync(join(tmpdir(), "charts-outside-"))
    spaces.push({ cleanup: () => rmSync(outside, { recursive: true, force: true }) })
    writeFileSync(join(outside, "secret.svg"), "<svg>secret</svg>")
    const handlers = (outDir?: string, asserts: { action: string; resources: string[] }[] = []) => createHandlers({
      manifest,
      version,
      hostVersion: "2.6.7",
      packageRoot,
      workspace: { directory: ws.dir, projectDirectory: ws.dir },
      options: options({ theme: "light", ...(outDir === undefined ? {} : { outDir }) }),
      permission: { assert: async (input) => { asserts.push({ action: input.action, resources: [...input.resources] }) } },
    })
    for (const outDir of ["../outside", "..", outside]) {
      const error = await handlers(outDir).state!.run({}, CALL).catch((caught: unknown) => caught) as Error
      expect({ outDir, refused: error.message.includes("PATH_OUTSIDE_WORKSPACE") }).toEqual({ outDir, refused: true })
    }
    symlinkSync(outside, join(ws.dir, "linked"), "dir")
    const linked = await handlers("linked").state!.run({}, CALL).catch((caught: unknown) => caught) as Error
    expect(linked.message).toContain("PATH_OUTSIDE_WORKSPACE")

    mkdirSync(join(ws.dir, "outputs", "charts"), { recursive: true })
    writeFileSync(join(ws.dir, "outputs", "charts", "real.svg"), "<svg/>")
    symlinkSync(join(outside, "secret.svg"), join(ws.dir, "outputs", "charts", "link.svg"))
    symlinkSync(outside, join(ws.dir, "outputs", "charts", "linked-dir"), "dir")
    const asserts: { action: string; resources: string[] }[] = []
    const answer = (await handlers().state!.run({}, CALL)) as { data: { items: { id: string }[] } }
    expect(answer.data.items.map(item => item.id)).toEqual(["outputs/charts/real.svg"])
    expect(answer.data.items.length).toBe(1)
    const table = handlers("outputs/charts", asserts)
    const checked = (await table.state!.run({}, CALL)) as { data: { items: { id: string; text: string }[] } }
    expect(checked.data.items).toEqual([{ id: "outputs/charts/real.svg", text: "outputs/charts/real.svg" }])
    expect(asserts).toContainEqual({ action: "read", resources: ["outputs/charts/*"] })
  })

  test("plan_quick documents expose exact generation targets, describe reuse, and refuse conflicts or changed targets", async () => {
    const ws = tempWorkspace()
    const plugin = await startFakePlugin(ws.dir)
    const digest = (bytes: Buffer) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`
    try {
      const input = {
        document: { version: 1, chart: { kind: "recipe", recipe: "bar", data: { rows: [{ region: "North", revenue: 2 }] }, bindings: { category: "region", value: "revenue" } } },
        name: "bars",
        formats: ["svg", "document"],
        inspect: false,
      }
      const planned = await execute(plugin, "plan_quick", input)
      const plannedPaths = Object.values(planned.output.files).flat().sort() as string[]
      expect(planned.output.targets.map((target: { path: string }) => target.path).sort()).toEqual(plannedPaths)
      for (const target of planned.output.targets) {
        expect(target).toMatchObject({ action: "create", existing: null })
        expect(target.sha256).toMatch(/^sha256:[0-9a-f]{64}$/)
      }
      expect(planned.changes).toEqual(planned.output.targets.map((target: { path: string; bytes: number; sha256: string }) => `Create ${target.path} (${target.bytes} bytes, ${target.sha256})`))
      expect(tree(ws.dir)).toEqual({})
      const created = await execute(plugin, "quick", { planId: planned.planId })
      expect(created.generation.reused).toBe(false)
      for (const target of planned.output.targets) {
        const bytes = readFileSync(join(ws.dir, target.path))
        expect(bytes.byteLength).toBe(target.bytes)
        expect(digest(bytes)).toBe(target.sha256)
      }

      const reusePlan = await execute(plugin, "plan_quick", input)
      expect(reusePlan.output.generation.reused).toBe(true)
      expect(reusePlan.output.targets).toEqual(planned.output.targets.map((target: { path: string; bytes: number; sha256: string }) => ({
        path: target.path, action: "reuse", bytes: target.bytes, sha256: target.sha256, existing: { bytes: target.bytes, sha256: target.sha256 },
      })))
      expect(reusePlan.changes).toEqual(reusePlan.output.targets.map((target: { path: string; bytes: number; sha256: string }) => `Reuse ${target.path} (identical existing bytes: ${target.bytes} bytes, ${target.sha256})`))
      const reused = await execute(plugin, "quick", { planId: reusePlan.planId })
      expect(reused.generation.reused).toBe(true)

      const staleReuse = await execute(plugin, "plan_quick", input)
      writeFileSync(join(ws.dir, created.files.svg), "<svg>changed after preview</svg>")
      const staleCommit = await execute(plugin, "quick", { planId: staleReuse.planId }).catch((caught: unknown) => caught) as Error
      expect(staleCommit.message).toMatch(/^INPUT_INVALID: OUTPUT_WRITE_FAILED: .* changed since the preview; nothing was written/)
      expect(readFileSync(join(ws.dir, created.files.svg), "utf8")).toBe("<svg>changed after preview</svg>")
      const collision = await execute(plugin, "plan_quick", input).catch((caught: unknown) => caught) as Error
      expect(collision.message).toContain(`OUTPUT_WRITE_FAILED: ${created.generation.directory} already exists and does not hold this chart's files`)

      const raceInput = { ...input, name: "racebars" }
      const racePlan = await execute(plugin, "plan_quick", raceInput)
      const raceTarget = racePlan.output.files.svg as string
      mkdirSync(join(ws.dir, racePlan.output.generation.directory), { recursive: true })
      writeFileSync(join(ws.dir, raceTarget), "<svg>appeared after preview</svg>")
      const raced = await execute(plugin, "quick", { planId: racePlan.planId }).catch((caught: unknown) => caught) as Error
      expect(raced.message).toMatch(/^INPUT_INVALID: OUTPUT_WRITE_FAILED: .* changed since the preview; nothing was written/)
      expect(readFileSync(join(ws.dir, raceTarget), "utf8")).toBe("<svg>appeared after preview</svg>")
    } finally {
      await plugin.stop()
    }
  })

  test("flat files and saved themes expose exact targets and observed bytes, reuse identical files, and refuse conflicts or changed targets", async () => {
    const ws = tempWorkspace()
    const plugin = await startFakePlugin(ws.dir)
    const digest = (bytes: Buffer) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`
    try {
      const input = { spec: { mark: "bar", encoding: { x: { field: "k", type: "nominal" }, y: { field: "v", type: "quantitative" } } }, data: { rows: [{ k: "Atlas", v: 2 }] }, title: "Flat one", name: "flat", formats: ["svg"], inspect: false }
      const planned = await execute(plugin, "plan_render", input)
      expect(planned.output.targets).toEqual([{ path: "outputs/charts/flat.svg", action: "create", bytes: expect.any(Number), sha256: expect.stringMatching(/^sha256:[0-9a-f]{64}$/), existing: null }])
      expect(planned.changes).toEqual([expect.stringMatching(/^Create outputs\/charts\/flat\.svg \(\d+ bytes, sha256:[0-9a-f]{64}\)$/)])
      expect(tree(ws.dir)).toEqual({})
      const committed = await execute(plugin, "render", { planId: planned.planId })
      const flatPath = join(ws.dir, committed.files.svg)
      const oldBytes = readFileSync(flatPath)
      const oldDigest = digest(oldBytes)
      expect(planned.output.targets[0]).toMatchObject({ bytes: oldBytes.byteLength, sha256: oldDigest })

      const reusePlan = await execute(plugin, "plan_render", input)
      expect(reusePlan.output.targets).toEqual([{ path: "outputs/charts/flat.svg", action: "reuse", bytes: oldBytes.byteLength, sha256: oldDigest, existing: { bytes: oldBytes.byteLength, sha256: oldDigest } }])
      expect(reusePlan.changes).toEqual([expect.stringMatching(/^Reuse outputs\/charts\/flat\.svg \(identical existing bytes:/)])
      const beforeReuse = statSync(flatPath)
      const reused = await execute(plugin, "render", { planId: reusePlan.planId })
      expect(reused.files).toEqual(committed.files)
      expect(statSync(flatPath).ino).toBe(beforeReuse.ino)
      expect(readFileSync(flatPath).equals(oldBytes)).toBe(true)

      const beforeConflict = tree(ws.dir)
      const conflict = await execute(plugin, "plan_render", { ...input, title: "Flat two" }).catch((caught: unknown) => caught) as Error
      expect(conflict.message).toContain(`OUTPUT_WRITE_FAILED: outputs/charts/flat.svg already exists with different contents (observed ${oldBytes.byteLength} bytes, ${oldDigest}; planned `)
      expect(tree(ws.dir)).toEqual(beforeConflict)
      expect(readFileSync(flatPath).equals(oldBytes)).toBe(true)

      const racePlan = await execute(plugin, "plan_render", { ...input, name: "race" })
      expect(racePlan.output.targets[0]).toMatchObject({ path: "outputs/charts/race.svg", action: "create", existing: null })
      const racePath = join(ws.dir, "outputs/charts/race.svg")
      writeFileSync(racePath, "<svg>appeared after preview</svg>")
      const raced = await execute(plugin, "render", { planId: racePlan.planId }).catch((caught: unknown) => caught) as Error
      expect(raced.message).toMatch(/^INPUT_INVALID: OUTPUT_WRITE_FAILED: .* changed since the preview; nothing was written/)
      expect(readFileSync(racePath, "utf8")).toBe("<svg>appeared after preview</svg>")

      const reuseRacePlan = await execute(plugin, "plan_render", input)
      writeFileSync(flatPath, "<svg>changed after preview</svg>")
      const reuseRaced = await execute(plugin, "render", { planId: reuseRacePlan.planId }).catch((caught: unknown) => caught) as Error
      expect(reuseRaced.message).toMatch(/^INPUT_INVALID: OUTPUT_WRITE_FAILED: .* changed since the preview; nothing was written/)
      expect(readFileSync(flatPath, "utf8")).toBe("<svg>changed after preview</svg>")

      const themeInput = { name: "flat-theme", theme: { extends: "light", colors: { text: "#112233" } } }
      const themePlan = await execute(plugin, "plan_theme_save", themeInput)
      expect(themePlan.output.targets).toEqual([{ path: ".charts/themes/flat-theme.json", action: "create", bytes: expect.any(Number), sha256: expect.stringMatching(/^sha256:[0-9a-f]{64}$/), existing: null }])
      expect(themePlan.changes).toEqual([expect.stringMatching(/^Create \.charts\/themes\/flat-theme\.json \(\d+ bytes, sha256:[0-9a-f]{64}\)$/)])
      await execute(plugin, "theme_save", { planId: themePlan.planId })
      const themePath = join(ws.dir, ".charts/themes/flat-theme.json")
      const themeBytes = readFileSync(themePath)
      const themeDigest = digest(themeBytes)
      const themeReuse = await execute(plugin, "plan_theme_save", themeInput)
      expect(themeReuse.output.targets).toEqual([{ path: ".charts/themes/flat-theme.json", action: "reuse", bytes: themeBytes.byteLength, sha256: themeDigest, existing: { bytes: themeBytes.byteLength, sha256: themeDigest } }])
      const beforeThemeReuse = statSync(themePath)
      await execute(plugin, "theme_save", { planId: themeReuse.planId })
      expect(statSync(themePath).ino).toBe(beforeThemeReuse.ino)
      const themeConflict = await execute(plugin, "plan_theme_save", { name: "flat-theme", theme: { extends: "light", colors: { text: "#445566" } } }).catch((caught: unknown) => caught) as Error
      expect(themeConflict.message).toContain(`OUTPUT_WRITE_FAILED: .charts/themes/flat-theme.json already exists with different contents (observed ${themeBytes.byteLength} bytes, ${themeDigest}; planned `)
      expect(readFileSync(themePath).equals(themeBytes)).toBe(true)
      expect(readdirSync(ws.dir, { recursive: true }).map(String).filter(name => name.includes(".tmp"))).toEqual([])
    } finally {
      await plugin.stop()
    }
  })
})
