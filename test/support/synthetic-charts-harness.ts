/**
 * A faithful public-registration harness for the byte-checked packed Charts entry.
 *
 * It loads the built package from a disposable copy, resolves its server entry through `@opencode/plugin/host`,
 * wires the entry's public `createPlugin` to the repository's trusted host registration (with a real SQLite execution
 * journal in a temp folder) and drives the registered tool and RPC doors. Permission asks are evaluated against the
 * rules the plugin generated into the agent plus the session, and every request, permission check, ask and bus event is
 * recorded in order before validation or decision.
 */
import { createHash } from "node:crypto"
import fs, * as fsNamespace from "node:fs"
import { cpSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { isDeepStrictEqual } from "node:util"
import { mock } from "bun:test"
import { load, resolve } from "@opencode/plugin/host"
import { evaluate } from "@we-the-rebel-alliance/plugin-contract/access"
import { chartsAnswerAsk } from "../conformance/synthetic-fixture.js"
import { trustedHost } from "./trusted-host.js"

type FileFault = (event: { readonly op: string; readonly paths: readonly string[] }) => boolean
let activeFileRecorder: ((event: ObservationEvent) => void) | undefined
let activeFileFault: FileFault | undefined
let activeMapRecorder: ((event: ObservationEvent) => void) | undefined
let activeSessionThemeKey: string | undefined
const fsTarget = fs as unknown as Record<string, (...args: unknown[]) => unknown>
const FILE_MUTATIONS = new Set(["openSync", "writeSync", "writeFileSync", "linkSync", "renameSync", "mkdirSync", "mkdtempSync", "unlinkSync", "rmSync", "rmdirSync"])
const fsOverrides: Record<string, (...args: unknown[]) => unknown> = {}
const openFdPaths = new Map<number, string>()

function pathArgument(value: unknown): string | undefined {
  if (typeof value === "string") return value
  if (Buffer.isBuffer(value)) return value.toString("utf8")
  if (value instanceof URL) return fileURLToPath(value)
  return undefined
}

function recordablePaths(name: string, args: readonly unknown[]): string[] {
  if (name === "writeSync") {
    const fd = args[0]
    const path = typeof fd === "number" ? openFdPaths.get(fd) : undefined
    return path === undefined ? [] : [path]
  }
  const indexes = name === "linkSync" || name === "renameSync" ? [0, 1] : [0]
  return indexes.map((index) => pathArgument(args[index])).filter((value): value is string => value !== undefined)
}

function noteOpenFd(name: string, args: readonly unknown[], result: unknown): void {
  if (name !== "openSync" || typeof result !== "number") return
  const path = pathArgument(args[0])
  if (path !== undefined) openFdPaths.set(result, path)
}

for (const name of FILE_MUTATIONS) {
  const original = fsTarget[name]
  if (typeof original !== "function") continue
  fsOverrides[name] = function (this: unknown, ...args: unknown[]): unknown {
    if (activeFileRecorder === undefined && activeFileFault === undefined) {
      const result = original.apply(this, args)
      noteOpenFd(name, args, result)
      return result
    }
    const record: ObservationEvent = { kind: "file", op: name, paths: recordablePaths(name, args) }
    const fault = activeFileFault?.({ op: name, paths: record.paths ?? [] }) === true
    if (fault) record.failed = true
    activeFileRecorder?.(record)
    if (fault) throw Object.assign(new Error("synthetic publication fault"), { code: "ENOSPC" })
    try {
      const result = original.apply(this, args)
      noteOpenFd(name, args, result)
      return result
    } catch (error) {
      record.failed = true
      throw error
    }
  }
}
const originalCloseSync = fsTarget["closeSync"]
if (typeof originalCloseSync === "function") {
  fsOverrides["closeSync"] = function (this: unknown, ...args: unknown[]): unknown {
    try {
      return originalCloseSync.apply(this, args)
    } finally {
      const fd = args[0]
      if (typeof fd === "number") openFdPaths.delete(fd)
    }
  }
}
// The packed entry is imported after this module, so its named node:fs imports resolve to the recording wrappers.
mock.module("node:fs", () => ({ ...fsNamespace, default: fs, ...fsOverrides }))

const originalMapSet = Map.prototype.set
const originalMapDelete = Map.prototype.delete
const originalMapHas = Map.prototype.has
Map.prototype.set = function (this: Map<unknown, unknown>, key: unknown, value: unknown): Map<unknown, unknown> {
  if (activeMapRecorder !== undefined && key === activeSessionThemeKey) {
    let copied: unknown
    try {
      copied = value === undefined ? undefined : JSON.parse(JSON.stringify(value))
    } catch {
      copied = undefined
    }
    activeMapRecorder({ kind: "map", op: "set", key: String(key), value: copied })
  }
  return originalMapSet.call(this, key, value)
}
Map.prototype.delete = function (this: Map<unknown, unknown>, key: unknown): boolean {
  if (activeMapRecorder !== undefined && key === activeSessionThemeKey) {
    activeMapRecorder({ kind: "map", op: "delete", key: String(key), had: originalMapHas.call(this, key) })
  }
  return originalMapDelete.call(this, key)
}

/** Restore the mocked node:fs module and Map prototype after the direct fixture tests finish. */
export function restoreSyntheticObservers(): void {
  mock.restore()
  Map.prototype.set = originalMapSet
  Map.prototype.delete = originalMapDelete
}

export interface PermissionLike {
  readonly action: string
  readonly resource: string
  readonly effect: "allow" | "ask" | "deny"
}

export interface PermissionAssertInput {
  readonly sessionID?: string
  readonly agent?: string
  readonly action: string
  readonly resources: readonly string[]
  readonly save?: readonly string[]
  readonly metadata?: Readonly<Record<string, unknown>>
  readonly source?: Readonly<Record<string, unknown>>
}

export interface ObservationEvent {
  readonly kind: "request" | "permission" | "ask" | "bus" | "file" | "map"
  readonly door?: "tool" | "rpc"
  readonly method?: string
  readonly input?: unknown
  effect?: "allow" | "ask" | "deny"
  decision?: "allow" | "deny" | "approve" | "refuse"
  readonly event?: string
  readonly data?: unknown
  readonly op?: string
  readonly paths?: readonly string[]
  failed?: boolean
  readonly key?: string
  readonly value?: unknown
  readonly had?: boolean
}

export type PermissionOverride = (input: PermissionAssertInput, attempt: number) => "allow" | "ask" | "deny" | undefined

export interface PackedCharts {
  readonly root: string
  readonly packageDir: string
  readonly entry: string
  readonly defaultId: string
  readonly createPlugin: (registration: unknown) => { setup(ctx: unknown): Promise<() => Promise<void>> }
  cleanup(): void
}

const clone = <T,>(value: T): T => structuredClone(value)

export function sha256(bytes: Buffer | string): string {
  return createHash("sha256").update(bytes).digest("hex")
}

export function sha256File(path: string): string {
  return sha256(readFileSync(path))
}

/** Copy the package's shipped files into a disposable folder and byte-check the packed entry and every dist file. */
export async function preparePackedCharts(sourceRoot: string): Promise<PackedCharts> {
  const pkg = JSON.parse(readFileSync(join(sourceRoot, "package.json"), "utf8")) as { name: string; files: readonly string[]; exports: Record<string, string> }
  const root = realpathSync(mkdtempSync(join(realpathSync(tmpdir()), "charts-packed-")))
  const packageDir = join(root, "package")
  mkdirSync(packageDir, { recursive: true })
  for (const item of ["package.json", ...pkg.files]) cpSync(join(sourceRoot, item), join(packageDir, item), { recursive: true })
  symlinkSync(join(sourceRoot, "node_modules"), join(packageDir, "node_modules"), "dir")
  const listed = (directory: string, prefix = ""): string[] =>
    readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const rel = prefix === "" ? entry.name : `${prefix}/${entry.name}`
      return entry.isDirectory() ? listed(join(directory, entry.name), rel) : [rel]
    })
  const sourceDist = listed(join(sourceRoot, "dist")).sort()
  const packedDist = listed(join(packageDir, "dist")).sort()
  if (!isDeepStrictEqual(sourceDist, packedDist)) throw new Error("the packed dist file list differs from dist/")
  for (const file of sourceDist) {
    if (sha256File(join(sourceRoot, "dist", file)) !== sha256File(join(packageDir, "dist", file))) {
      throw new Error(`the packed dist/${file} bytes differ from dist/${file}`)
    }
  }
  const resolved = resolve({ directory: packageDir })
  if (resolved.server === undefined) throw new Error("the packed package has no server entry")
  const entryPath = resolved.server.startsWith("file:") ? fileURLToPath(resolved.server) : resolved.server
  const expected = join(packageDir, pkg.exports["./server"] ?? "dist/index.js")
  if (realpathSync(entryPath) !== realpathSync(expected)) throw new Error("the packed server entry did not resolve to dist/index.js")
  const loaded = (await load(resolved.server)) as { readonly default?: { readonly id?: string } }
  if (loaded.default?.id !== "charts") throw new Error("the packed entry did not define the charts plugin")
  const module = (await import(pathToFileURL(entryPath).href)) as { readonly createPlugin?: PackedCharts["createPlugin"] }
  if (typeof module.createPlugin !== "function") throw new Error("the packed entry exports no createPlugin")
  return {
    root,
    packageDir,
    entry: entryPath,
    defaultId: loaded.default.id,
    createPlugin: module.createPlugin,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  }
}

export interface ChartsHarnessOptions {
  readonly packed: PackedCharts
  readonly workspace: string
  readonly access?: "all" | "ask-changes" | "read-only"
  readonly hostVersion?: string
  readonly askProbe?: "normal" | "refusal" | "approval" | "repeat" | "uncertain"
  readonly sessionRules?: readonly PermissionLike[]
  readonly policy?: PermissionOverride
}

export interface ChartsHarness {
  readonly workspace: string
  readonly sessionID: string
  readonly events: ObservationEvent[]
  readonly permissionEvents: readonly ObservationEvent[]
  readonly busEvents: readonly { readonly event: string; readonly data: unknown }[]
  readonly fileEvents: readonly ObservationEvent[]
  readonly mapEvents: readonly ObservationEvent[]
  readonly agents: readonly { readonly id: string; permissions: PermissionLike[] }[]
  readonly toolNames: readonly string[]
  readonly rpcMethods: readonly string[]
  readonly rpcEvents: readonly string[]
  readonly skills: readonly string[]
  setAskProbe(probe: ChartsHarnessOptions["askProbe"]): void
  setPolicy(policy: PermissionOverride | undefined): void
  setFileFault(fault: FileFault | undefined): void
  callTool(method: string, input: unknown): Promise<{ readonly ok: boolean; readonly output?: unknown; readonly code?: string; readonly message?: string }>
  callRpc(method: string, input: unknown): Promise<{ readonly ok: boolean; readonly output?: unknown; readonly code?: string; readonly message?: string }>
  stop(): Promise<void>
}

function parseCode(message: string): string | undefined {
  const match = /^([A-Z][A-Z0-9_]*):/.exec(message)
  return match?.[1]
}

/** Start one plugin instance against a disposable workspace. */
export async function startChartsHarness(options: ChartsHarnessOptions): Promise<ChartsHarness> {
  const host = trustedHost("charts-synthetic-fixture")
  const events: ObservationEvent[] = []
  const permissionEvents: ObservationEvent[] = []
  const busEvents: { readonly event: string; readonly data: unknown }[] = []
  const fileEvents: ObservationEvent[] = []
  const mapEvents: ObservationEvent[] = []
  const sessionID = "ses_charts_fixture"
  let askProbe: ChartsHarnessOptions["askProbe"] = options.askProbe ?? "approval"
  let policy = options.policy
  let fileFault: FileFault | undefined
  let requestCount = 0
  const agents: { id: string; permissions: PermissionLike[] }[] = [
    {
      id: "build",
      permissions: [
        { action: "read", resource: "*", effect: "allow" },
        { action: "edit", resource: "*", effect: "allow" },
      ],
    },
  ]
  const sessionRules = [...(options.sessionRules ?? [])]
  const tools = new Map<string, { execute(input: unknown, call: unknown): Promise<unknown> }>()
  let rpcDefinition: { id?: string; methods?: Record<string, unknown>; events?: Record<string, unknown> } | undefined
  let rpcHandlers: Record<string, (raw: unknown, call: unknown) => Promise<unknown>> = {}
  const skills: string[] = []
  const hooks: ((event: Record<string, unknown>) => void)[] = []
  const permissionAttempts = { count: 0 }

  function effectAt(assertion: PermissionAssertInput): "allow" | "ask" | "deny" {
    const currentAgent = agents.find((agent) => agent.id === "build")
    const rules = [...(currentAgent?.permissions ?? []), ...sessionRules]
    let effect: "allow" | "ask" | "deny" = "allow"
    for (const resource of assertion.resources) {
      const found = evaluate(rules, assertion.action, resource) as "allow" | "ask" | "deny"
      if (found === "deny") return "deny"
      if (found === "ask") effect = "ask"
    }
    const event = {
      sessionID: assertion.sessionID,
      agent: assertion.agent,
      action: assertion.action,
      resources: [...assertion.resources],
      effect,
      metadata: assertion.metadata,
      source: assertion.source,
    } as Record<string, unknown>
    for (const hook of hooks) hook(event)
    return (event["effect"] as "allow" | "ask" | "deny" | undefined) ?? effect
  }

  const ctx = {
    app: { version: options.hostVersion ?? "2.6.7" },
    options: { access: options.access ?? "all" },
    location: { directory: options.workspace, project: { directory: options.workspace } },
    agent: {
      list: async () => ({ data: agents }),
      get: async ({ agentID }: { agentID: string }) => ({ data: agents.find((agent) => agent.id === agentID) }),
      transform: async (fn: (editor: unknown) => void) => {
        fn({
          list: () => agents,
          update: (id: string, update: (target: { permissions: PermissionLike[] }) => void) => {
            const agent = agents.find((entry) => entry.id === id)
            if (agent === undefined) return
            const target = { permissions: agent.permissions }
            update(target)
            agent.permissions = target.permissions
          },
        })
        return { dispose: async () => undefined }
      },
    },
    tool: {
      transform: async (fn: (editor: unknown) => void) => {
        const namespace: { name?: string } = {}
        fn({
          namespace: (value: { name?: string }) => {
            namespace.name = value.name
          },
          add: (item: { name: string; execute(input: unknown, call: unknown): Promise<unknown> }) => {
            tools.set(item.name, item)
          },
          list: () => [],
          update: () => undefined,
        })
        return { dispose: async () => undefined }
      },
      list: async () => [...tools.keys()].map((name) => ({ id: `charts_${name}`, name })),
    },
    skill: {
      transform: async (fn: (editor: unknown) => void) => {
        fn({
          add: (skill: { id: string }) => {
            skills.push(skill.id)
          },
        })
        return { dispose: async () => undefined }
      },
      list: async () => ({ data: [] }),
    },
    session: {
      synthetic: async () => undefined,
      get: async ({ sessionID: requested }: { sessionID: string }) => {
        if (requested !== sessionID) throw new Error(`no session ${requested}`)
        return { id: sessionID, agent: "build", permissions: [...sessionRules] }
      },
    },
    permission: {
      assert: async (raw: PermissionAssertInput) => {
        permissionAttempts.count += 1
        const assertion = clone(raw)
        const record: ObservationEvent = { kind: "permission", input: assertion }
        events.push(record)
        permissionEvents.push(record)
        let effect = effectAt(assertion)
        const override = policy?.(assertion, permissionAttempts.count)
        if (override !== undefined) effect = override
        record.effect = effect
        if (effect === "ask") {
          const ask = { action: assertion.action, resources: [...assertion.resources], probe: askProbe ?? "approval" }
          let decision: "approve" | "deny"
          try {
            decision = chartsAnswerAsk(ask as never)
          } catch (error) {
            decision = "deny"
            events.push({ kind: "ask", input: ask, decision: "refuse" })
            throw new Error(`Permission denied for ${assertion.action}: ${error instanceof Error ? error.message : String(error)}`)
          }
          events.push({ kind: "ask", input: ask, decision: decision === "approve" ? "approve" : "refuse" })
          record.decision = decision === "approve" ? "allow" : "deny"
          if (decision === "deny") throw new Error(`Permission denied for ${assertion.action}`)
          return
        }
        record.decision = effect
        if (effect === "deny") throw new Error(`Permission denied for ${assertion.action}`)
      },
      hook: async (name: string, callback: (event: Record<string, unknown>) => void) => {
        if (name !== "evaluate") throw new Error(`unexpected hook ${name}`)
        hooks.push(callback)
        return {
          dispose: async () => {
            const index = hooks.indexOf(callback)
            if (index >= 0) hooks.splice(index, 1)
          },
        }
      },
    },
    rpc: {
      register: async (definition: typeof rpcDefinition, handlers: typeof rpcHandlers) => {
        rpcDefinition = definition
        rpcHandlers = handlers
        return {
          dispose: async () => undefined,
          events: {
            emit: async (event: string, data: unknown) => {
              const frozen = clone(data)
              busEvents.push({ event, data: frozen })
              events.push({ kind: "bus", event, data: frozen })
            },
          },
        }
      },
    },
  }

  const plugin = options.packed.createPlugin(host.registration)
  let stopPlugin: () => Promise<void>
  try {
    stopPlugin = await plugin.setup(ctx)
  } catch (error) {
    host.close()
    throw error
  }

  async function observeCall<T>(run: () => Promise<T>): Promise<T> {
    const previousFileRecorder = activeFileRecorder
    const previousFileFault = activeFileFault
    const previousMapRecorder = activeMapRecorder
    const previousMapKey = activeSessionThemeKey
    activeFileRecorder = (event) => {
      if (event.paths === undefined || !event.paths.some((path) => path === options.workspace || path.startsWith(`${options.workspace}/`))) return
      events.push(event)
      fileEvents.push(event)
    }
    activeFileFault = fileFault
    activeMapRecorder = (event) => {
      events.push(event)
      mapEvents.push(event)
    }
    activeSessionThemeKey = sessionID
    try {
      return await run()
    } finally {
      activeFileRecorder = previousFileRecorder
      activeFileFault = previousFileFault
      activeMapRecorder = previousMapRecorder
      activeSessionThemeKey = previousMapKey
    }
  }

  async function callTool(method: string, input: unknown): Promise<{ readonly ok: boolean; readonly output?: unknown; readonly code?: string; readonly message?: string }> {
    const entry = tools.get(method)
    if (entry === undefined) throw new Error(`no registered tool ${method}`)
    const before = clone(input)
    events.push({ kind: "request", door: "tool", method, input: before })
    requestCount += 1
    const callContext = {
      sessionID,
      agent: "build",
      messageID: "msg_charts_fixture",
      id: `call_charts_fixture_${requestCount}`,
      signal: new AbortController().signal,
      progress: async () => undefined,
      codemode: false,
    }
    try {
      const raw = await observeCall(() => entry.execute(input, callContext))
      if (!isDeepStrictEqual(input, before)) throw new Error(`the packed ${method} tool mutated caller input`)
      const output = raw !== null && typeof raw === "object" && "output" in raw ? (raw as { output?: unknown }).output : raw
      return { ok: true, output }
    } catch (error) {
      if (!isDeepStrictEqual(input, before)) throw new Error(`the packed ${method} tool mutated caller input after refusal`)
      const message = error instanceof Error ? error.message : String(error)
      return { ok: false, code: parseCode(message), message }
    }
  }

  async function callRpc(method: string, input: unknown): Promise<{ readonly ok: boolean; readonly output?: unknown; readonly code?: string; readonly message?: string }> {
    const handler = rpcHandlers[method]
    if (handler === undefined) throw new Error(`no registered RPC handler ${method}`)
    const before = clone(input)
    events.push({ kind: "request", door: "rpc", method, input: before })
    requestCount += 1
    const call = {
      sessionID,
      signal: new AbortController().signal,
      error: (type: string, message: string, data: unknown) => ({ __rpcError: true, type, message, data }),
    }
    try {
      const raw = await observeCall(() => handler({ sessionID, input }, call))
      if (!isDeepStrictEqual(input, before)) throw new Error(`the packed ${method} RPC mutated caller input`)
      if (raw !== null && typeof raw === "object" && "__rpcError" in raw) {
        const failure = raw as unknown as { type: string; message: string; data?: { code?: string } }
        return { ok: false, code: failure.data?.code, message: failure.message }
      }
      return { ok: true, output: raw }
    } catch (error) {
      if (!isDeepStrictEqual(input, before)) throw new Error(`the packed ${method} RPC mutated caller input after refusal`)
      const message = error instanceof Error ? error.message : String(error)
      const held = error as { data?: { code?: string }; code?: string }
      return { ok: false, code: held?.data?.code ?? held?.code ?? parseCode(message), message }
    }
  }

  let closed = false
  return {
    workspace: options.workspace,
    sessionID,
    events,
    get permissionEvents() {
      return permissionEvents
    },
    get busEvents() {
      return busEvents
    },
    get fileEvents() {
      return fileEvents
    },
    get mapEvents() {
      return mapEvents
    },
    get agents() {
      return agents
    },
    get toolNames() {
      return [...tools.keys()].sort()
    },
    get rpcMethods() {
      return Object.keys(rpcDefinition?.methods ?? {}).sort()
    },
    get rpcEvents() {
      return Object.keys(rpcDefinition?.events ?? {}).sort()
    },
    get skills() {
      return [...skills].sort()
    },
    setAskProbe(probe) {
      askProbe = probe
    },
    setPolicy(next) {
      policy = next
    },
    setFileFault(fault) {
      fileFault = fault
    },
    callTool,
    callRpc,
    async stop() {
      if (closed) return
      closed = true
      await stopPlugin().catch(() => undefined)
      host.close()
    },
  }
}

export interface TreeEntry {
  readonly kind: "file" | "dir" | "symlink"
  readonly mode?: string
  readonly bytes?: number
  readonly sha256?: string
}

/** Complete workspace tree, including file mode and exact bytes digest, for before/after refusal checks. */
export function tree(root: string): Record<string, TreeEntry> {
  const out: Record<string, TreeEntry> = {}
  const walk = (at: string): void => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      const path = join(at, entry.name)
      const key = relative(root, path)
      if (entry.isSymbolicLink()) {
        out[key] = { kind: "symlink", mode: (lstatSync(path).mode & 0o777).toString(8) }
      } else if (entry.isDirectory()) {
        out[`${key}/`] = { kind: "dir", mode: (lstatSync(path).mode & 0o777).toString(8) }
        walk(path)
      } else {
        const info = lstatSync(path)
        const bytes = readFileSync(path)
        out[key] = { kind: "file", mode: (info.mode & 0o777).toString(8), bytes: bytes.byteLength, sha256: sha256(bytes) }
      }
    }
  }
  if (statSync(root).isDirectory()) walk(root)
  return out
}

/** Files that were added, removed or changed between two complete tree snapshots. */
export function treeDelta(before: Record<string, TreeEntry>, after: Record<string, TreeEntry>): { added: string[]; removed: string[]; changed: string[] } {
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()
  const added: string[] = []
  const removed: string[] = []
  const changed: string[] = []
  for (const key of keys) {
    if (!(key in before)) added.push(key)
    else if (!(key in after)) removed.push(key)
    else if (!isDeepStrictEqual(before[key], after[key])) changed.push(key)
  }
  return { added, removed, changed }
}

export function freshWorkspace(prefix = "charts-fixture-ws-"): { readonly dir: string; cleanup(): void } {
  const dir = realpathSync(mkdtempSync(join(realpathSync(tmpdir()), prefix)))
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) }
}
