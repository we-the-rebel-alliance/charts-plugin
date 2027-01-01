// Direct packed-entry conformance coverage for Charts.
//
// This file drives the byte-checked built package loaded through @opencode/plugin/host and wired to the repository's
// public trusted host registration in disposable project state. It uses only synthetic data and local files. It
// exercises every declared method through the registered tool and RPC doors, all nine local actions, all four snapshot
// sources, exact output bytes and permission traces, explicit decline, approval, plan replay with zero second attempts,
// state and restart, malformed and wrong-payload refusal, failed publication attempts, read-only and file-permission
// refusal, and independent wrong-answer controls. It does not invoke the generic conformance worker or any model.
import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { basename, dirname, join, relative, resolve } from "node:path"
import { manifest } from "../src/manifest.js"
import {
  CHARTS_FIXTURE_INPUTS,
  CHARTS_FIXTURE_SOURCE_METHODS,
  chartsAnswerAsk,
  createFixture,
} from "./conformance/synthetic-fixture.js"
import {
  EXPECTED_ACTION_CHANGES,
  EXPECTED_ACTION_DIRS,
  EXPECTED_ACTION_TARGETS,
  EXPECTED_COMMIT_REPLIES,
  EXPECTED_READ_TRACES,
  EXPECTED_REPLIES,
  EXPECTED_RESTART_UPDATE_COMMIT,
  EXPECTED_RESTART_UPDATE_DIRS,
  EXPECTED_RESTART_UPDATE_TARGETS,
  EXPECTED_STATE_QUICK_COMMIT,
  EXPECTED_STATE_QUICK_DIRS,
  EXPECTED_STATE_QUICK_TARGETS,
  EXPECTED_THEME_MAP_EVENTS,
} from "./conformance/expected.js"
import {
  freshWorkspace,
  preparePackedCharts,
  restoreSyntheticObservers,
  sha256,
  sha256File,
  startChartsHarness,
  tree,
  treeDelta,
  type ChartsHarness,
  type ObservationEvent,
  type PackedCharts,
  type PermissionAssertInput,
  type TreeEntry,
} from "./support/synthetic-charts-harness.js"

type Json = Record<string, any>

interface ExpectedTarget {
  readonly path: string
  readonly action: string
  readonly bytes: number
  readonly sha256: string
  readonly existing: unknown
}

const ROOT = resolve(import.meta.dir, "..")
const METHOD_NAMES = Object.keys(manifest.methods).sort()
const METHOD_RESOURCES: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  Object.entries(manifest.methods).map(([method, item]) => [method, item.operations!.map((operation) => `default:${operation}`)]),
)
const ACTION_TARGETS: Readonly<Record<string, readonly ExpectedTarget[]>> = EXPECTED_ACTION_TARGETS as unknown as Readonly<Record<string, readonly ExpectedTarget[]>>
const ACTION_DIRS: Readonly<Record<string, readonly string[]>> = EXPECTED_ACTION_DIRS as unknown as Readonly<Record<string, readonly string[]>>
const ACTION_CHANGES: Readonly<Record<string, readonly string[]>> = EXPECTED_ACTION_CHANGES as unknown as Readonly<Record<string, readonly string[]>>
const COMMIT_REPLIES: Readonly<Record<string, unknown>> = EXPECTED_COMMIT_REPLIES as unknown as Readonly<Record<string, unknown>>
const READ_TRACES: Readonly<Record<string, readonly unknown[]>> = EXPECTED_READ_TRACES as unknown as Readonly<Record<string, readonly unknown[]>>
const THEME_MAP_EVENTS: Readonly<Record<string, ObservationEvent[]>> = EXPECTED_THEME_MAP_EVENTS as unknown as Readonly<Record<string, ObservationEvent[]>>
const ACTION_BY_COMMIT = Object.fromEntries(manifest.actions.map((action) => [action.commit, action])) as Record<string, (typeof manifest.actions)[number]>
const ACTION_ORDER = ["theme_save", "theme_sync", "render", "quick", "update", "board", "table", "diagram", "theme_clear"] as const
const FILE_ACTIONS = new Set(["render", "quick", "update", "board", "table", "diagram", "theme_save"])
const SNAPSHOT_METHODS = new Set(["state", "themes_snapshot", "catalogue_snapshot", "capabilities_snapshot"])
const BOUNDARY_KINDS = new Set(["request", "permission", "ask", "bus"])
const UPDATE_SOURCE = "fixtures/update-source.chart.json"

let packed: PackedCharts

beforeAll(async () => {
  packed = await preparePackedCharts(ROOT)
})

afterAll(() => {
  restoreSyntheticObservers()
  packed?.cleanup()
})

const clone = <T,>(value: T): T => structuredClone(value)

function seedUpdateSource(workspace: string): void {
  mkdirSync(join(workspace, "fixtures"), { recursive: true })
  cpSync(join(ROOT, "fixtures", "update-source.chart.json"), join(workspace, UPDATE_SOURCE))
}

function normalizePlanIds(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalizePlanIds)
  if (typeof value === "object" && value !== null) {
    const out: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) out[key] = key === "planId" ? "<planId>" : normalizePlanIds(item)
    return out
  }
  return value
}

function normalizeDynamic(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalizeDynamic)
  if (typeof value === "object" && value !== null) {
    const out: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (key === "ms" && typeof item === "number") out[key] = "<ms>"
      else if (key === "planId") out[key] = "<planId>"
      else out[key] = normalizeDynamic(item)
    }
    return out
  }
  return value
}

function assertNumericMs(value: unknown): void {
  if (Array.isArray(value)) {
    for (const item of value) assertNumericMs(item)
    return
  }
  if (typeof value === "object" && value !== null) {
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (key === "ms") {
        expect(typeof item, "ms is a number").toBe("number")
        expect(Number.isFinite(item as number), "ms is finite").toBe(true)
        expect(item as number, "ms is not negative").toBeGreaterThanOrEqual(0)
      } else {
        assertNumericMs(item)
      }
    }
  }
}

function normalizeReply(method: string, output: unknown): unknown {
  const raw = clone(output) as Json
  const value = normalizeDynamic(raw)
  if (SNAPSHOT_METHODS.has(method)) {
    expect(typeof raw["asOf"], `${method} asOf`).toBe("string")
    expect(Number.isFinite(Date.parse(raw["asOf"] as string)), `${method} asOf parse`).toBe(true)
    if (typeof raw["data"] === "object" && raw["data"] !== null && "asOf" in (raw["data"] as Json)) {
      expect((raw["data"] as Json)["asOf"], `${method} data asOf`).toBe(raw["asOf"])
    }
    const normalized = value as Json
    normalized["asOf"] = "<asOf>"
    if (typeof normalized["data"] === "object" && normalized["data"] !== null && "asOf" in (normalized["data"] as Json)) {
      ;(normalized["data"] as Json)["asOf"] = "<asOf>"
    }
    return normalized
  }
  return value
}

function expectWholeReply(method: string, output: unknown): void {
  if (method.startsWith("plan_")) {
    const planId = (output as Json)["planId"]
    expect(typeof planId, `${method} planId`).toBe("string")
    expect(String(planId).length, `${method} planId length`).toBeGreaterThan(0)
  }
  assertNumericMs(output)
  expect(normalizeReply(method, output), `${method} whole reply`).toEqual((EXPECTED_REPLIES as Record<string, unknown>)[method])
}

function expectedForDoor(trace: readonly unknown[], door: "tool" | "rpc"): unknown[] {
  const cloned = clone(trace) as Json[]
  if (door === "tool") return cloned
  return cloned.map((entry) => {
    if (entry["kind"] === "request") return { ...entry, door: "rpc" }
    if (entry["kind"] === "permission") {
      const input = entry["input"] as Json
      delete input["save"]
      if (typeof input["source"] === "object" && input["source"] !== null) {
        ;(input["source"] as Json)["messageID"] = "msg_rpc"
        ;(input["source"] as Json)["id"] = "<rpc>"
      }
      return { ...entry, input }
    }
    return entry
  })
}

function nextToolOrdinal(harness: ChartsHarness): number {
  return harness.events.filter((entry) => entry.kind === "request").length + 1
}

function normalizedBoundaryTrace(harness: ChartsHarness, from: number, door: "tool" | "rpc", toolOrdinal?: number): unknown[] {
  return harness.events
    .slice(from)
    .filter((entry) => BOUNDARY_KINDS.has(entry.kind))
    .map((entry) => {
      if (entry.kind === "request") {
        return { kind: "request", door: entry.door, method: entry.method, input: normalizePlanIds(clone(entry.input)) }
      }
      if (entry.kind === "permission") {
        const input = normalizePlanIds(clone(entry.input)) as Json
        const source = input["source"]
        if (typeof source === "object" && source !== null && typeof source["id"] === "string") {
          if (door === "tool") {
            expect(source["id"], "tool permission call id").toBe(`call_charts_fixture_${toolOrdinal}`)
            source["id"] = "<call>"
          } else {
            expect(source["id"], "RPC permission call id").toMatch(/^rpc:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
            source["id"] = "<rpc>"
          }
        }
        return { kind: "permission", input, effect: entry.effect, decision: entry.decision }
      }
      if (entry.kind === "ask") return { kind: "ask", input: clone(entry.input), decision: entry.decision }
      return { kind: "bus", event: entry.event, data: clone(entry.data) }
    })
}

function expectTrace(harness: ChartsHarness, from: number, expected: readonly unknown[], door: "tool" | "rpc", ordinal?: number): void {
  expect(normalizedBoundaryTrace(harness, from, door, ordinal)).toEqual(expectedForDoor(expected, door))
}

function expectedEditResource(commit: string): string {
  if (commit === "theme_save") return ACTION_TARGETS["theme_save"]![0]!.path
  const preview = ACTION_BY_COMMIT[commit]!.preview
  return `${String(CHARTS_FIXTURE_INPUTS[preview]?.["outDir"])}/*`
}

function toolCommitTrace(commit: string, phase: "decline" | "approve" | "replay", changes: readonly string[]): unknown[] {
  const resources = [...METHOD_RESOURCES[commit]!]
  const request = { kind: "request", door: "tool", method: commit, input: { planId: "<planId>" } }
  const gateMetadata = {
    required: true,
    input: {
      account: "default",
      planId: "<planId>",
      ...(phase === "replay" ? {} : { changes: JSON.stringify(changes) }),
    },
  }
  const gate = {
    kind: "permission",
    input: {
      sessionID: "ses_charts_fixture",
      agent: "build",
      action: `charts.${commit}`,
      resources,
      metadata: gateMetadata,
      source: { type: "tool", messageID: "msg_charts_fixture", id: "<call>" },
    },
    effect: "ask",
    decision: phase === "decline" ? "deny" : "allow",
  }
  const ask = {
    kind: "ask",
    input: { action: `charts.${commit}`, resources, probe: phase === "decline" ? "refusal" : "approval" },
    decision: phase === "decline" ? "refuse" : "approve",
  }
  const trace: unknown[] = [request, gate, ask]
  if (phase === "approve" && FILE_ACTIONS.has(commit)) {
    trace.push({
      kind: "permission",
      input: {
        sessionID: "ses_charts_fixture",
        agent: "build",
        action: "edit",
        resources: [expectedEditResource(commit)],
        save: ["*"],
        source: { type: "tool", messageID: "msg_charts_fixture", id: "<call>" },
      },
      effect: "allow",
      decision: "allow",
    })
  }
  if (phase === "approve") {
    trace.push({ kind: "bus", event: "changed", data: { capability: "charts.state", account: "default", reason: "write" } })
  }
  return trace
}

function expectedTreeFor(
  initial: Record<string, TreeEntry>,
  dirs: readonly string[],
  targets: readonly { readonly path: string; readonly bytes: number; readonly sha256: string }[],
): Record<string, TreeEntry> {
  const after = clone(initial)
  const fileMode = (0o666 & ~process.umask()).toString(8)
  const dirMode = (0o777 & ~process.umask()).toString(8)
  for (const dir of dirs) after[dir] = { kind: "dir", mode: dirMode }
  for (const target of targets) {
    after[target.path] = {
      kind: "file",
      mode: fileMode,
      bytes: target.bytes,
      sha256: target.sha256.replace(/^sha256:/, ""),
    }
  }
  return after
}

function expectedTreeAfter(initial: Record<string, TreeEntry>, commit: string): Record<string, TreeEntry> {
  return expectedTreeFor(initial, ACTION_DIRS[commit]!, ACTION_TARGETS[commit]!)
}

function expectTreeAfter(initial: Record<string, TreeEntry>, workspace: string, commit: string): Record<string, TreeEntry> {
  const actual = tree(workspace)
  const delta = treeDelta(initial, actual)
  const expected = expectedTreeAfter(initial, commit)
  expect(delta.removed, `${commit} removed`).toEqual([])
  expect(delta.changed, `${commit} changed`).toEqual([])
  expect(delta.added.slice().sort(), `${commit} added entries`).toEqual(
    [...ACTION_DIRS[commit]!, ...ACTION_TARGETS[commit]!.map((target) => target.path)].sort(),
  )
  expect(actual, `${commit} complete tree`).toEqual(expected)
  for (const target of ACTION_TARGETS[commit]!) {
    const bytes = readFileSync(join(workspace, target.path))
    expect(bytes.byteLength, `${commit} ${target.path} bytes`).toBe(target.bytes)
    expect(`sha256:${sha256(bytes)}`, `${commit} ${target.path} sha256`).toBe(target.sha256)
  }
  return actual
}

interface ExpectedFileAttempt {
  readonly kind: "file"
  readonly op: string
  readonly paths: readonly string[]
  readonly failed?: true
}

function canonicalFileAttempt(workspace: string, event: ObservationEvent): ExpectedFileAttempt {
  const paths = (event.paths ?? []).map((path) => {
    let canonical = path.startsWith(`${workspace}/`) ? relative(workspace, path).replaceAll("\\", "/") : path
    canonical = canonical.replace(/\.charts-quarantine-[A-Za-z0-9]+/g, ".charts-quarantine-<id>")
    canonical = canonical.replace(/\.[0-9a-z]+-[0-9a-f]{12}\.tmp/g, ".token.tmp")
    return canonical
  })
  return {
    kind: "file",
    op: event.op ?? "<missing>",
    paths,
    ...(event.failed === true ? { failed: true as const } : {}),
  }
}

function flatFileAttempts(targets: readonly { readonly path: string }[]): ExpectedFileAttempt[] {
  if (targets.length === 0) return []
  const dir = dirname(targets[0]!.path)
  const tempOf = (target: { readonly path: string }) => `${dir}/.${basename(target.path)}.token.tmp`
  const attempts: ExpectedFileAttempt[] = [{ kind: "file", op: "mkdirSync", paths: [dir] }]
  for (const target of targets) {
    const temp = tempOf(target)
    attempts.push(
      { kind: "file", op: "openSync", paths: [temp] },
      { kind: "file", op: "writeSync", paths: [temp] },
    )
  }
  for (const target of targets) attempts.push({ kind: "file", op: "linkSync", paths: [tempOf(target), target.path] })
  for (const target of targets) {
    const temp = tempOf(target)
    const quarantineDir = `${dir}/.charts-quarantine-<id>`
    const quarantine = `${quarantineDir}/${basename(temp)}`
    attempts.push(
      { kind: "file", op: "mkdtempSync", paths: [`${dir}/.charts-quarantine-`] },
      { kind: "file", op: "renameSync", paths: [temp, quarantine] },
      { kind: "file", op: "unlinkSync", paths: [quarantine] },
      { kind: "file", op: "rmdirSync", paths: [quarantineDir] },
    )
  }
  return attempts
}

function updateFileAttempts(targets: readonly { readonly path: string }[]): ExpectedFileAttempt[] {
  const folder = dirname(targets[0]!.path)
  const outDir = dirname(folder)
  const staging = `${outDir}/.${basename(folder)}.token.tmp`
  return [
    { kind: "file", op: "mkdirSync", paths: [outDir] },
    { kind: "file", op: "mkdirSync", paths: [staging] },
    ...targets.map((target): ExpectedFileAttempt => ({ kind: "file", op: "writeFileSync", paths: [`${staging}/${basename(target.path)}`] })),
    { kind: "file", op: "renameSync", paths: [staging, folder] },
  ]
}

function actionFileAttempts(commit: string): ExpectedFileAttempt[] {
  const targets = ACTION_TARGETS[commit]!
  if (commit === "theme_sync" || commit === "theme_clear") return []
  return commit === "update" ? updateFileAttempts(targets) : flatFileAttempts(targets)
}

function failedFlatLinkAttempts(targetPath: string): ExpectedFileAttempt[] {
  const dir = dirname(targetPath)
  const temp = `${dir}/.${basename(targetPath)}.token.tmp`
  const quarantineDir = `${dir}/.charts-quarantine-<id>`
  const quarantine = `${quarantineDir}/${basename(temp)}`
  return [
    { kind: "file", op: "mkdirSync", paths: [dir] },
    { kind: "file", op: "openSync", paths: [temp] },
    { kind: "file", op: "writeSync", paths: [temp] },
    { kind: "file", op: "linkSync", paths: [temp, targetPath], failed: true },
    { kind: "file", op: "mkdtempSync", paths: [`${dir}/.charts-quarantine-`] },
    { kind: "file", op: "renameSync", paths: [temp, quarantine] },
    { kind: "file", op: "unlinkSync", paths: [quarantine] },
    { kind: "file", op: "rmdirSync", paths: [quarantineDir] },
  ]
}

function failedUpdateWriteAttempts(targetPath: string): ExpectedFileAttempt[] {
  const folder = dirname(targetPath)
  const outDir = dirname(folder)
  const staging = `${outDir}/.${basename(folder)}.token.tmp`
  return [
    { kind: "file", op: "mkdirSync", paths: [outDir] },
    { kind: "file", op: "mkdirSync", paths: [staging] },
    { kind: "file", op: "writeFileSync", paths: [`${staging}/${basename(targetPath)}`], failed: true },
    { kind: "file", op: "rmSync", paths: [staging] },
  ]
}

function expectFileAttempts(harness: ChartsHarness, workspace: string, from: number, label: string, expected: readonly ExpectedFileAttempt[]): void {
  const actual = harness.fileEvents.slice(from).map((event) => canonicalFileAttempt(workspace, event))
  expect(actual, `${label} complete ordered file attempts`).toEqual([...expected])
}

function expectPublication(harness: ChartsHarness, workspace: string, from: number, commit: string): void {
  expectFileAttempts(harness, workspace, from, commit, actionFileAttempts(commit))
}

function expectThemeMapEvents(harness: ChartsHarness, from: number, commit: string): void {
  const events = harness.mapEvents.slice(from)
  if (commit === "theme_sync") expect(events, `${commit} map events`).toEqual(THEME_MAP_EVENTS["theme_sync"]!)
  else if (commit === "theme_clear") expect(events, `${commit} map events`).toEqual(THEME_MAP_EVENTS["theme_clear"]!)
  else expect(events, `${commit} map events`).toEqual([])
}

function expectDispatchOrder(events: readonly ObservationEvent[], from: number, commit: string, approved: boolean, asked = true): void {
  const slice = events.slice(from)
  const gate = slice.findIndex((entry) => entry.kind === "permission" && (entry.input as PermissionAssertInput).action === `charts.${commit}`)
  const ask = slice.findIndex((entry) => entry.kind === "ask")
  const edit = slice.findIndex((entry) => entry.kind === "permission" && (entry.input as PermissionAssertInput).action === "edit")
  const mutation = slice.findIndex((entry) => entry.kind === "file" || entry.kind === "map")
  const bus = slice.findIndex((entry) => entry.kind === "bus")
  if (approved) {
    expect(gate).toBeGreaterThanOrEqual(0)
    if (asked) expect(gate).toBeLessThan(ask)
    else expect(ask).toBe(-1)
    const beforeMutation = asked ? ask : gate
    if (FILE_ACTIONS.has(commit)) {
      expect(beforeMutation).toBeLessThan(edit)
      expect(edit).toBeLessThan(mutation)
    } else {
      expect(edit).toBe(-1)
      expect(beforeMutation).toBeLessThan(mutation)
    }
    expect(mutation).toBeLessThan(bus)
  } else {
    expect(gate).toBeGreaterThanOrEqual(0)
    expect(gate).toBeLessThan(ask)
    expect(edit).toBe(-1)
    expect(mutation).toBe(-1)
    expect(bus).toBe(-1)
  }
}

function statSignature(path: string): string {
  const info = statSync(path, { bigint: true })
  return JSON.stringify({
    ino: info.ino.toString(),
    size: info.size.toString(),
    mtimeNs: info.mtimeNs.toString(),
    mode: (Number(info.mode) & 0o777).toString(8),
    directory: info.isDirectory(),
  })
}

function captureTargetStats(workspace: string, commit: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const dir of ACTION_DIRS[commit]!) out[dir] = statSignature(join(workspace, dir))
  for (const target of ACTION_TARGETS[commit]!) out[target.path] = statSignature(join(workspace, target.path))
  return out
}

async function exerciseAction(commit: string, door: "tool" | "rpc"): Promise<void> {
  const action = ACTION_BY_COMMIT[commit]!
  const preview = action.preview
  const changes = ACTION_CHANGES[commit]! as unknown as readonly string[]
  const ws = freshWorkspace(`charts-action-${door}-${commit}-`)
  if (commit === "update") seedUpdateSource(ws.dir)
  const harness = await startChartsHarness({ packed, workspace: ws.dir, access: "ask-changes" })
  const call = (method: string, input: unknown) => (door === "tool" ? harness.callTool(method, input) : harness.callRpc(method, input))
  try {
    const initialTree = tree(ws.dir)
    const input = structuredClone(CHARTS_FIXTURE_INPUTS[preview]!) as Json
    const planOrdinal = nextToolOrdinal(harness)
    const planFrom = harness.events.length
    const planFileFrom = harness.fileEvents.length
    const planMapFrom = harness.mapEvents.length
    const planBusFrom = harness.busEvents.length
    const planned = await call(preview, input)
    expect(planned.ok, `${door} ${preview}: ${planned.message ?? ""}`).toBe(true)
    expectWholeReply(preview, planned.output)
    const planAnswer = planned.output as Json
    const planInside = planAnswer["output"] as Json
    expect(planInside["targets"] ?? [], `${commit} plan targets`).toEqual(ACTION_TARGETS[commit]!)
    expect(planAnswer["changes"], `${commit} plan changes`).toEqual(changes)
    expect(tree(ws.dir), `${commit} plan writes nothing`).toEqual(initialTree)
    expect(harness.fileEvents.slice(planFileFrom)).toEqual([])
    expect(harness.mapEvents.slice(planMapFrom)).toEqual([])
    expect(harness.busEvents.length).toBe(planBusFrom)
    expectTrace(harness, planFrom, READ_TRACES[preview]!, door, door === "tool" ? planOrdinal : undefined)

    // Explicit decline.
    harness.setAskProbe("refusal")
    const declineOrdinal = nextToolOrdinal(harness)
    const declineFrom = harness.events.length
    const declineFileFrom = harness.fileEvents.length
    const declineMapFrom = harness.mapEvents.length
    const declineBusFrom = harness.busEvents.length
    const declined = await call(commit, { planId: planAnswer["planId"] })
    expect({ door, commit, ok: declined.ok, code: declined.code }).toEqual({ door, commit, ok: false, code: "PERMISSION_DENIED" })
    expect(tree(ws.dir), `${commit} decline state`).toEqual(initialTree)
    expect(harness.fileEvents.slice(declineFileFrom)).toEqual([])
    expect(harness.mapEvents.slice(declineMapFrom)).toEqual([])
    expect(harness.busEvents.length).toBe(declineBusFrom)
    expectTrace(harness, declineFrom, toolCommitTrace(commit, "decline", changes), door, door === "tool" ? declineOrdinal : undefined)
    expectDispatchOrder(harness.events, declineFrom, commit, false)

    // Fresh plan and actual approval.
    harness.setAskProbe("approval")
    const plan2Ordinal = nextToolOrdinal(harness)
    const plan2From = harness.events.length
    const plannedAgain = await call(preview, input)
    expect(plannedAgain.ok, `${door} ${preview} again: ${plannedAgain.message ?? ""}`).toBe(true)
    expectWholeReply(preview, plannedAgain.output)
    const plan2Answer = plannedAgain.output as Json
    expectTrace(harness, plan2From, READ_TRACES[preview]!, door, door === "tool" ? plan2Ordinal : undefined)
    expect(tree(ws.dir), `${commit} second plan writes nothing`).toEqual(initialTree)

    const approveOrdinal = nextToolOrdinal(harness)
    const approveFrom = harness.events.length
    const approveFileFrom = harness.fileEvents.length
    const approveMapFrom = harness.mapEvents.length
    const approveBusFrom = harness.busEvents.length
    const approved = await call(commit, { planId: plan2Answer["planId"] })
    expect(approved.ok, `${door} ${commit}: ${approved.message ?? ""}`).toBe(true)
    expect(normalizeDynamic(approved.output), `${door} ${commit} whole reply`).toEqual((COMMIT_REPLIES as Record<string, unknown>)[commit])
    expect((approved.output as Json)["trust"], `${commit} trust`).toBe("untrusted")
    const afterTree = expectTreeAfter(initialTree, ws.dir, commit)
    expectPublication(harness, ws.dir, approveFileFrom, commit)
    expectThemeMapEvents(harness, approveMapFrom, commit)
    expect(harness.busEvents.slice(approveBusFrom)).toEqual([
      { event: "changed", data: { capability: "charts.state", account: "default", reason: "write" } },
    ])
    expectTrace(harness, approveFrom, toolCommitTrace(commit, "approve", changes), door, door === "tool" ? approveOrdinal : undefined)
    expectDispatchOrder(harness.events, approveFrom, commit, true)
    if (commit === "update") {
      expect((approved.output as Json)["update"]).toMatchObject({ from: { documentPath: UPDATE_SOURCE } })
      expect((approved.output as Json)["generation"]).toMatchObject({ reused: false })
    }
    if (commit === "theme_sync") {
      expect((approved.output as Json)).toMatchObject({ ok: true, applied: true, mode: "light", themeName: "light" })
      const themeGet = await harness.callTool("theme_get", {})
      expect(themeGet.ok).toBe(true)
      expect(Object.keys(themeGet.output as Json).sort()).toEqual(["found", "mode", "revision", "theme", "themeName", "trust"])
      expect(themeGet.output).toMatchObject({ found: true, mode: "light", themeName: "light", trust: "untrusted" })
    } else if (commit === "theme_clear") {
      expect(approved.output as Json).toMatchObject({ cleared: false })
      const themeGet = await harness.callTool("theme_get", {})
      expect(themeGet.output).toEqual({ found: false, revision: null, theme: null, trust: "untrusted" })
    }
    if (commit === "theme_save") {
      expect((approved.output as Json)["file"]).toBe(".charts/themes/charts-fixture-theme.json")
      const saved = JSON.parse(readFileSync(join(ws.dir, ".charts", "themes", "charts-fixture-theme.json"), "utf8")) as Json
      expect(saved["name"]).toBe("charts-fixture-theme")
    }

    // Replay the completed planId: same answer, zero second publication, theme mutation, edit or bus attempts.
    const replayOrdinal = nextToolOrdinal(harness)
    const replayFrom = harness.events.length
    const replayFileFrom = harness.fileEvents.length
    const replayMapFrom = harness.mapEvents.length
    const replayBusFrom = harness.busEvents.length
    const beforeReplayStats = captureTargetStats(ws.dir, commit)
    const replay = await call(commit, { planId: plan2Answer["planId"] })
    expect(replay.ok, `${door} ${commit} replay: ${replay.message ?? ""}`).toBe(true)
    expect(replay.output, `${commit} replay answer`).toEqual(approved.output)
    expect(tree(ws.dir), `${commit} replay tree`).toEqual(afterTree)
    expect(captureTargetStats(ws.dir, commit), `${commit} replay stats`).toEqual(beforeReplayStats)
    expect(harness.fileEvents.slice(replayFileFrom)).toEqual([])
    expect(harness.mapEvents.slice(replayMapFrom)).toEqual([])
    expect(harness.busEvents.length).toBe(replayBusFrom)
    expectTrace(harness, replayFrom, toolCommitTrace(commit, "replay", changes), door, door === "tool" ? replayOrdinal : undefined)
  } finally {
    await harness.stop()
    ws.cleanup()
  }
}

describe("packed entry and direct fixture identity", () => {
  test("loads the byte-checked packed package with every shipped file and a distinct trusted fixture identity", () => {
    expect(packed.defaultId).toBe("charts")
    expect(packed.entry.startsWith(packed.packageDir)).toBe(true)
    expect(sha256File(join(packed.packageDir, "dist", "index.js"))).toBe(sha256File(join(ROOT, "dist", "index.js")))
    expect(existsSync(join(packed.packageDir, "dist", "renderer.js"))).toBe(true)
    expect(existsSync(join(packed.packageDir, "skills", "charts", "SKILL.md"))).toBe(true)
    const fixture = createFixture()
    expect(fixture.plugin).toBe("charts")
    expect(fixture.accounts).toEqual([])
    expect(fixture.state).toEqual({})
    expect(fixture.expectedEffects).toEqual({})
    expect(Object.keys(fixture.inputs).sort()).toEqual([
      "capabilities",
      "capabilities_snapshot",
      "catalogue",
      "catalogue_snapshot",
      "plan_board",
      "plan_diagram",
      "plan_quick",
      "plan_render",
      "plan_table",
      "plan_theme_clear",
      "plan_theme_save",
      "plan_theme_sync",
      "plan_update",
      "recommend",
      "state",
      "status",
      "theme_get",
      "themes",
      "themes_snapshot",
      "validate",
    ])
    expect(chartsAnswerAsk({ action: "charts.render", resources: [...METHOD_RESOURCES.render!], probe: "approval" })).toBe("approve")
    expect(() => chartsAnswerAsk({ action: "charts.render", resources: ["work:charts.render"], probe: "approval" } as never)).toThrow(/INPUT_INVALID/)
    expect(() => chartsAnswerAsk({ action: "charts.constructor", resources: ["default:*"], probe: "approval" })).toThrow(/INPUT_INVALID/)
    expect(() => chartsAnswerAsk({ action: "charts.toString", resources: ["default:*"], probe: "approval" })).toThrow(/INPUT_INVALID/)
  })
})

describe("all methods, actions, sources and permissions through both registered doors", () => {
  test("all twenty read and preview methods answer whole expected replies through tool and RPC with fresh exact traces", async () => {
    const covered = new Set<string>()
    for (const door of ["tool", "rpc"] as const) {
      const ws = freshWorkspace(`charts-reads-${door}-`)
      seedUpdateSource(ws.dir)
      const harness = await startChartsHarness({ packed, workspace: ws.dir, access: "all" })
      try {
        expect(harness.toolNames).toEqual(METHOD_NAMES)
        expect(harness.rpcMethods).toEqual(METHOD_NAMES)
        expect(harness.rpcEvents).toEqual(["changed"])
        expect(harness.skills).toEqual(["charts", "charts-cookbook"])
        const buildRules = harness.agents.find((agent) => agent.id === "build")!.permissions
        for (const method of METHOD_NAMES) {
          expect(buildRules.some((rule) => rule.action === `charts.${method}` && rule.resource === "*" && rule.effect === "allow"), method).toBe(true)
        }
        for (const method of Object.keys(CHARTS_FIXTURE_INPUTS).sort()) {
          const input = structuredClone(CHARTS_FIXTURE_INPUTS[method]!) as Json
          const inputBefore = clone(input)
          const treeBefore = tree(ws.dir)
          const eventsBefore = harness.events.length
          const fileBefore = harness.fileEvents.length
          const mapBefore = harness.mapEvents.length
          const busBefore = harness.busEvents.length
          const ordinal = nextToolOrdinal(harness)
          const result = door === "tool" ? await harness.callTool(method, input) : await harness.callRpc(method, input)
          expect(result.ok, `${door} ${method}: ${result.message ?? ""}`).toBe(true)
          expect(input, `${door} ${method} caller input`).toEqual(inputBefore)
          expect(tree(ws.dir), `${door} ${method} tree`).toEqual(treeBefore)
          expect(harness.fileEvents.slice(fileBefore), `${door} ${method} file attempts`).toEqual([])
          expect(harness.mapEvents.slice(mapBefore), `${door} ${method} map attempts`).toEqual([])
          expect(harness.busEvents.length, `${door} ${method} bus`).toBe(busBefore)
          expectWholeReply(method, result.output)
          expectTrace(harness, eventsBefore, READ_TRACES[method]!, door, door === "tool" ? ordinal : undefined)
          covered.add(`${door}:${method}`)
        }
        // Repeating a read records a fresh permission decision for each call.
        for (const expected of [1, 2]) {
          const from = harness.events.length
          const before = harness.permissionEvents.length
          const answer = door === "tool" ? await harness.callTool("themes", clone(CHARTS_FIXTURE_INPUTS.themes!)) : await harness.callRpc("themes", clone(CHARTS_FIXTURE_INPUTS.themes!))
          expect(answer.ok).toBe(true)
          expectWholeReply("themes", answer.output)
          expect(harness.permissionEvents.length - before).toBe(1)
          expect(harness.permissionEvents.slice(before).filter((entry) => (entry.input as PermissionAssertInput).action === "charts.themes")).toHaveLength(1)
          expect(normalizedBoundaryTrace(harness, from, door, door === "tool" ? harness.events.filter((entry) => entry.kind === "request").length : undefined)).toHaveLength(2)
          expect(expected).toBeGreaterThan(0)
        }
      } finally {
        await harness.stop()
        ws.cleanup()
      }
    }
    expect(covered.size).toBe(40)
    expect([...covered].filter((entry) => entry.startsWith("tool:")).length).toBe(20)
    expect([...covered].filter((entry) => entry.startsWith("rpc:")).length).toBe(20)
  }, 120_000)

  test("all nine actions prove decline, approval, exact files, targets, directories, replay and both doors", async () => {
    for (const commit of ACTION_ORDER) {
      await exerciseAction(commit, "tool")
      await exerciseAction(commit, "rpc")
    }
  }, 180_000)

  test("the four snapshot sources answer whole replies locally, and persisted state and theme state survive a restart", async () => {
    const ws = freshWorkspace("charts-sources-")
    const first = await startChartsHarness({ packed, workspace: ws.dir, access: "all" })
    let savedDocument = ""
    let savedRevision = ""
    let savedDocumentBytes = Buffer.alloc(0)
    const expectedThemeRevision = (EXPECTED_REPLIES.plan_theme_sync.output as unknown as Json)["revision"] as string
    try {
      const quickInput = structuredClone(CHARTS_FIXTURE_INPUTS.plan_quick!) as Json
      quickInput["name"] = "charts-fixture-state"
      quickInput["formats"] = ["svg", "document"]
      delete quickInput["outDir"]
      const quickFileFrom = first.fileEvents.length
      const quickPlan = await first.callTool("plan_quick", quickInput)
      expect(quickPlan.ok, quickPlan.message).toBe(true)
      const quickPlanOutput = quickPlan.output as Json
      expect(quickPlanOutput["output"]["targets"]).toEqual(EXPECTED_STATE_QUICK_TARGETS)
      const quickCommit = await first.callTool("quick", { planId: quickPlanOutput["planId"] })
      expect(quickCommit.ok, quickCommit.message).toBe(true)
      expectFileAttempts(first, ws.dir, quickFileFrom, "state quick", flatFileAttempts(EXPECTED_STATE_QUICK_TARGETS))
      expect(normalizeDynamic(quickCommit.output)).toEqual(EXPECTED_STATE_QUICK_COMMIT)
      const quickOut = quickCommit.output as Json
      savedDocument = String((quickOut["files"] as Json)["document"])
      savedRevision = String(quickOut["revision"])
      expect(savedDocument).toBe("outputs/charts/charts-fixture-state.chart.json")
      expect(savedRevision).toMatch(/^sha256:[0-9a-f]{64}$/)
      savedDocumentBytes = readFileSync(join(ws.dir, savedDocument))
      const quickTree = expectedTreeFor({}, EXPECTED_STATE_QUICK_DIRS, EXPECTED_STATE_QUICK_TARGETS)
      expect(tree(ws.dir)).toEqual(quickTree)

      const themeFileFrom = first.fileEvents.length
      const themePlan = await first.callTool("plan_theme_save", structuredClone(CHARTS_FIXTURE_INPUTS.plan_theme_save!))
      expect(themePlan.ok, themePlan.message).toBe(true)
      const themeCommit = await first.callTool("theme_save", { planId: (themePlan.output as Json)["planId"] })
      expect(themeCommit.ok, themeCommit.message).toBe(true)
      expectFileAttempts(first, ws.dir, themeFileFrom, "state theme_save", flatFileAttempts(ACTION_TARGETS["theme_save"]!))
      expect(normalizeDynamic(themeCommit.output)).toEqual(COMMIT_REPLIES["theme_save"]!)
      expect(tree(ws.dir)).toEqual(expectedTreeAfter(quickTree, "theme_save"))

      const stateFrom = first.events.length
      const stateFileFrom = first.fileEvents.length
      const stateMapFrom = first.mapEvents.length
      const stateAnswer = await first.callTool("state", {})
      expect(stateAnswer.ok).toBe(true)
      const stateOutput = stateAnswer.output as Json
      const expectedStateItems = [
        ...EXPECTED_STATE_QUICK_TARGETS.map((target) => target.path).sort().map((path) => ({ id: path, text: path })),
        { id: "theme:charts-fixture-theme", text: "Saved theme charts-fixture-theme" },
      ]
      expect(normalizeReply("state", stateOutput)).toEqual({
        data: { items: expectedStateItems, editable: false },
        asOf: "<asOf>",
        trust: "untrusted",
      })
      expect(first.fileEvents.slice(stateFileFrom)).toEqual([])
      expect(first.mapEvents.slice(stateMapFrom)).toEqual([])
      expectTrace(first, stateFrom, READ_TRACES["state"]!, "tool", nextToolOrdinal(first) - 1)

      const themesFrom = first.events.length
      const themesAnswer = await first.callTool("themes_snapshot", {})
      expect(themesAnswer.ok).toBe(true)
      const savedThemesExpected = JSON.parse(JSON.stringify(EXPECTED_REPLIES.themes_snapshot)) as Json
      ;(savedThemesExpected["data"] as Json)["items"] = [
        ...((EXPECTED_REPLIES.themes_snapshot as unknown as Json)["data"] as Json)["items"],
        { id: "theme:charts-fixture-theme", text: "Saved or configured theme charts-fixture-theme" },
      ]
      expect(normalizeReply("themes_snapshot", themesAnswer.output)).toEqual(savedThemesExpected)
      expect(first.mapEvents.length).toBe(stateMapFrom)
      expectTrace(first, themesFrom, READ_TRACES["themes_snapshot"]!, "tool", nextToolOrdinal(first) - 1)

      const catalogueFrom = first.events.length
      const catalogueAnswer = await first.callTool("catalogue_snapshot", {})
      expect(catalogueAnswer.ok).toBe(true)
      expectWholeReply("catalogue_snapshot", catalogueAnswer.output)
      expectTrace(first, catalogueFrom, READ_TRACES["catalogue_snapshot"]!, "tool", nextToolOrdinal(first) - 1)

      const capabilitiesFrom = first.events.length
      const capabilitiesAnswer = await first.callTool("capabilities_snapshot", {})
      expect(capabilitiesAnswer.ok).toBe(true)
      const expectedCapabilities = JSON.parse(JSON.stringify(EXPECTED_REPLIES.capabilities_snapshot)) as Json
      const themesField = (expectedCapabilities["data"] as Json)["fields"].find((field: Json) => field["label"] === "Themes") as Json
      themesField["value"] = `${String(themesField["value"])}; saved: charts-fixture-theme`
      expect(normalizeReply("capabilities_snapshot", capabilitiesAnswer.output)).toEqual(expectedCapabilities)
      expectTrace(first, capabilitiesFrom, READ_TRACES["capabilities_snapshot"]!, "tool", nextToolOrdinal(first) - 1)
      expect(first.fileEvents.slice(stateFileFrom)).toEqual([])
      expect(first.mapEvents.slice(stateMapFrom)).toEqual([])
      expect(CHARTS_FIXTURE_SOURCE_METHODS.slice().sort() as string[]).toEqual(manifest.sources.map((source) => source.method).sort())

      // Theme sync mutates the in-memory session store only after the approved gate and leaves no file change.
      const syncPlan = await first.callTool("plan_theme_sync", structuredClone(CHARTS_FIXTURE_INPUTS.plan_theme_sync!))
      expect(syncPlan.ok, syncPlan.message).toBe(true)
      const treeBeforeSyncCommit = tree(ws.dir)
      const syncFrom = first.events.length
      const syncMapFrom = first.mapEvents.length
      const syncCommit = await first.callTool("theme_sync", { planId: (syncPlan.output as Json)["planId"] })
      expect(syncCommit.ok, syncCommit.message).toBe(true)
      expect(normalizeDynamic(syncCommit.output)).toEqual(COMMIT_REPLIES["theme_sync"]!)
      expect(tree(ws.dir)).toEqual(treeBeforeSyncCommit)
      expect(first.fileEvents.slice(stateFileFrom)).toEqual([])
      expect(first.mapEvents.slice(syncMapFrom)).toEqual(THEME_MAP_EVENTS["theme_sync"]!)
      expect((syncCommit.output as Json)["revision"]).toBe(expectedThemeRevision)
      expect(normalizeDynamic((await first.callTool("theme_get", {})).output)).toMatchObject({ found: true, mode: "light", themeName: "light", revision: expectedThemeRevision, trust: "untrusted" })
      expectDispatchOrder(first.events, syncFrom, "theme_sync", true, false)

      const restartInput = structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!) as Json
      restartInput["name"] = "charts-fixture-restart"
      const pending = await first.callTool("plan_render", restartInput)
      expect(pending.ok, pending.message).toBe(true)
      const oldPlanId = String((pending.output as Json)["planId"])
      const treeBeforeStop = tree(ws.dir)
      await first.stop()
      expect(tree(ws.dir)).toEqual(treeBeforeStop)

      const second = await startChartsHarness({ packed, workspace: ws.dir, access: "all" })
      try {
        expect(tree(ws.dir)).toEqual(treeBeforeStop)
        const resumedState = await second.callTool("state", {})
        expect(resumedState.ok).toBe(true)
        expect(normalizeReply("state", resumedState.output)).toEqual(normalizeReply("state", stateAnswer.output))
        const themeGet = await second.callTool("theme_get", {})
        expect(themeGet.output).toEqual({ found: false, revision: null, theme: null, trust: "untrusted" })
        const resumedThemes = await second.callTool("themes_snapshot", {})
        expect(normalizeReply("themes_snapshot", resumedThemes.output)).toEqual(savedThemesExpected)

        const oldFrom = second.events.length
        const oldCommit = await second.callTool("render", { planId: oldPlanId })
        expect({ ok: oldCommit.ok, code: oldCommit.code }).toEqual({ ok: false, code: "PLAN_INVALID" })
        expect(tree(ws.dir)).toEqual(treeBeforeStop)
        expect(second.events.slice(oldFrom)).toEqual([{ kind: "request", door: "tool", method: "render", input: { planId: oldPlanId } }])

        const updateInput = {
          documentPath: savedDocument,
          expectedRevision: savedRevision,
          patch: { appearance: { theme: "dark" } },
          formats: ["svg", "document"],
          inspect: false,
          name: "charts-fixture-restarted",
          outDir: ".tmp/charts-fixture/restart-update",
        }
        const beforeUpdateTree = tree(ws.dir)
        const updateFileFrom = second.fileEvents.length
        const updatePlan = await second.callTool("plan_update", updateInput)
        expect(updatePlan.ok, updatePlan.message).toBe(true)
        const updatePlanOutput = updatePlan.output as Json
        expect(updatePlanOutput["output"]["targets"]).toEqual(EXPECTED_RESTART_UPDATE_TARGETS)
        const updateCommit = await second.callTool("update", { planId: updatePlanOutput["planId"] })
        expect(updateCommit.ok, updateCommit.message).toBe(true)
        expectFileAttempts(second, ws.dir, updateFileFrom, "restart update", updateFileAttempts(EXPECTED_RESTART_UPDATE_TARGETS))
        expect(normalizeDynamic(updateCommit.output)).toEqual(EXPECTED_RESTART_UPDATE_COMMIT)
        expect(readFileSync(join(ws.dir, savedDocument))).toEqual(savedDocumentBytes)
        const delta = treeDelta(beforeUpdateTree, tree(ws.dir))
        expect(delta.removed).toEqual([])
        expect(delta.changed).toEqual([])
        expect(delta.added.slice().sort()).toEqual(
          [...EXPECTED_RESTART_UPDATE_DIRS, ...EXPECTED_RESTART_UPDATE_TARGETS.map((target) => target.path)].sort(),
        )
        for (const target of EXPECTED_RESTART_UPDATE_TARGETS) {
          const bytes = readFileSync(join(ws.dir, target.path))
          expect(bytes.byteLength).toBe(target.bytes)
          expect(`sha256:${sha256(bytes)}`).toBe(target.sha256)
        }
      } finally {
        await second.stop()
      }
    } finally {
      await first.stop().catch(() => undefined)
      ws.cleanup()
    }
  }, 120_000)

  test("malformed calls, stale state, failed writes, read-only and file-permission refusals fail closed", async () => {
    const ws = freshWorkspace("charts-refusals-")
    seedUpdateSource(ws.dir)
    const harness = await startChartsHarness({ packed, workspace: ws.dir, access: "all" })
    try {
      const baseTree = tree(ws.dir)
      const baseBus = harness.busEvents.length
      const baseEvents = harness.events.length
      const refusedCases: { readonly method: string; readonly input: unknown; readonly code: RegExp; readonly label: string }[] = [
        { label: "wrong alias", method: "status", input: { account: "work" }, code: /^INPUT_INVALID$/ },
        { label: "foreign server", method: "status", input: { server: "foreign" }, code: /^INPUT_INVALID$/ },
        { label: "unknown extra argument", method: "state", input: { extra: true }, code: /^INPUT_INVALID$/ },
        { label: "explicit null extra", method: "validate", input: { ...structuredClone(CHARTS_FIXTURE_INPUTS.validate!), extra: null }, code: /^INPUT_INVALID$/ },
        { label: "preview extra account", method: "plan_render", input: { ...structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!), account: "work" }, code: /^INPUT_INVALID$/ },
        { label: "preview extra null", method: "plan_render", input: { ...structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!), extra: null }, code: /^INPUT_INVALID$/ },
        { label: "bad theme name", method: "plan_theme_save", input: { name: "Not A Theme", theme: { extends: "light" } }, code: /^INPUT_INVALID$/ },
        { label: "null planId", method: "render", input: { planId: null }, code: /^(?:INPUT_INVALID|PLAN_INVALID)$/ },
        { label: "unknown planId", method: "render", input: { planId: "missing-plan" }, code: /^PLAN_INVALID$/ },
        { label: "commit extra account", method: "render", input: { planId: "missing-plan", account: "work" }, code: /^PLAN_INVALID$/ },
        { label: "theme_get extra", method: "theme_get", input: { extra: "x" }, code: /^INPUT_INVALID$/ },
        { label: "undeclared constructor method", method: "status", input: { method: "constructor" }, code: /^INPUT_INVALID$/ },
      ]
      for (const item of refusedCases) {
        const inputBefore = clone(item.input)
        const permissionBefore = harness.permissionEvents.length
        const eventsBefore = harness.events.length
        const fileBefore = harness.fileEvents.length
        const mapBefore = harness.mapEvents.length
        const result = await harness.callTool(item.method, item.input)
        expect({ label: item.label, ok: result.ok }, item.label).toEqual({ label: item.label, ok: false })
        expect(result.code, item.label).toMatch(item.code)
        expect(item.input, item.label).toEqual(inputBefore)
        expect(tree(ws.dir), item.label).toEqual(baseTree)
        expect(harness.busEvents.length, item.label).toBe(baseBus)
        expect(harness.permissionEvents.length, item.label).toBe(permissionBefore)
        expect(harness.fileEvents.length, item.label).toBe(fileBefore)
        expect(harness.mapEvents.length, item.label).toBe(mapBefore)
        expect(harness.events.slice(eventsBefore), item.label).toEqual([
          { kind: "request", door: "tool", method: item.method, input: inputBefore },
        ])
      }
      const newRequests = harness.events.slice(baseEvents).filter((entry) => entry.kind === "request")
      expect(newRequests.map((entry) => entry.input)).toEqual(refusedCases.map((item) => item.input))

      const unsafeFrom = harness.events.length
      const unsafeTree = tree(ws.dir)
      const unsafeBus = harness.busEvents.length
      const unsafe = await harness.callTool("plan_render", {
        spec: { data: { url: "https://example.invalid/data.csv" }, mark: "bar" },
        formats: ["svg"],
        inspect: false,
        name: "charts-fixture-unsafe",
        outDir: ".tmp/charts-fixture/unsafe",
      })
      expect(unsafe.ok).toBe(false)
      expect(unsafe.code).toBe("INPUT_INVALID")
      expect(String(unsafe.message)).toContain("SPEC_UNSAFE")
      expect(tree(ws.dir)).toEqual(unsafeTree)
      expect(harness.busEvents.length).toBe(unsafeBus)
      expect(harness.events.slice(unsafeFrom).some((entry) => entry.kind === "bus" || entry.kind === "file" || entry.kind === "map")).toBe(false)

      const staleRevision = await harness.callTool("plan_update", {
        ...structuredClone(CHARTS_FIXTURE_INPUTS.plan_update!),
        expectedRevision: `sha256:${"0".repeat(64)}`,
      })
      expect(staleRevision.ok).toBe(false)
      expect(staleRevision.code).toBe("INPUT_INVALID")
      expect(tree(ws.dir)).toEqual(unsafeTree)

      const escaped = await harness.callTool("plan_render", {
        ...structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!),
        name: "charts-fixture-escape",
        outDir: "../charts-fixture-escape",
      })
      expect(escaped.ok).toBe(false)
      expect(escaped.code).toBe("INPUT_INVALID")
      expect(tree(ws.dir)).toEqual(unsafeTree)
      expect(existsSync(join(dirname(ws.dir), "charts-fixture-escape"))).toBe(false)

      // A changed target between preview and commit is refused before any publication attempt.
      const raceInput = structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!) as Json
      raceInput["name"] = "charts-fixture-race"
      const racePlan = await harness.callTool("plan_render", raceInput)
      expect(racePlan.ok, racePlan.message).toBe(true)
      const racePlanInside = (racePlan.output as Json)["output"] as Json
      const raceTarget = (racePlanInside["targets"] as Json[])[0]!["path"] as string
      const racePath = join(ws.dir, raceTarget)
      mkdirSync(dirname(racePath), { recursive: true })
      writeFileSync(racePath, "<svg>synthetic tamper</svg>")
      const tamperedTree = tree(ws.dir)
      const tamperedBus = harness.busEvents.length
      const raceFrom = harness.events.length
      const raceFileFrom = harness.fileEvents.length
      const raced = await harness.callTool("render", { planId: (racePlan.output as Json)["planId"] })
      expect(raced.ok).toBe(false)
      expect(raced.code).toBe("INPUT_INVALID")
      expect(String(raced.message)).toContain("OUTPUT_WRITE_FAILED")
      expect(String(raced.message)).toContain("changed since the preview")
      expect(tree(ws.dir)).toEqual(tamperedTree)
      expect(readFileSync(racePath, "utf8")).toBe("<svg>synthetic tamper</svg>")
      expect(harness.busEvents.length).toBe(tamperedBus)
      expect(harness.fileEvents.slice(raceFileFrom)).toEqual([])
      expect(harness.events.slice(raceFrom).filter((entry) => entry.kind === "permission" && (entry.input as PermissionAssertInput).action === "edit")).toHaveLength(1)

      // A failed flat publication records the attempt, rolls back staging and leaves no target file.
      const failInput = structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!) as Json
      failInput["name"] = "charts-fixture-failwrite"
      failInput["outDir"] = ".tmp/charts-fixture/failwrite"
      const failPlan = await harness.callTool("plan_render", failInput)
      expect(failPlan.ok, failPlan.message).toBe(true)
      const failPlanInside = (failPlan.output as Json)["output"] as Json
      const failTarget = (failPlanInside["targets"] as Json[])[0]!["path"] as string
      const failPath = join(ws.dir, failTarget)
      const preFailTree = tree(ws.dir)
      const failFileFrom = harness.fileEvents.length
      const failBusFrom = harness.busEvents.length
      const failFrom = harness.events.length
      harness.setFileFault((event) => event.op === "linkSync" && event.paths[1] === failPath)
      const failedWrite = await harness.callTool("render", { planId: (failPlan.output as Json)["planId"] })
      harness.setFileFault(undefined)
      expect(failedWrite.ok).toBe(false)
      expect(failedWrite.code).toBe("INPUT_INVALID")
      expect(String(failedWrite.message)).toContain("OUTPUT_WRITE_FAILED")
      expect(tree(ws.dir), "failed flat write state").toEqual({
        ...preFailTree,
        ".tmp/": { kind: "dir", mode: (0o777 & ~process.umask()).toString(8) },
        ".tmp/charts-fixture/": { kind: "dir", mode: (0o777 & ~process.umask()).toString(8) },
        ".tmp/charts-fixture/failwrite/": { kind: "dir", mode: (0o777 & ~process.umask()).toString(8) },
      })
      expect(existsSync(failPath)).toBe(false)
      expect(readFileSync(racePath, "utf8")).toBe("<svg>synthetic tamper</svg>")
      expect(harness.busEvents.length).toBe(failBusFrom)
      const failSlice = harness.events.slice(failFrom)
      const failGate = failSlice.findIndex((entry) => entry.kind === "permission" && (entry.input as PermissionAssertInput).action === "charts.render")
      const failEdit = failSlice.findIndex((entry) => entry.kind === "permission" && (entry.input as PermissionAssertInput).action === "edit")
      const failMutation = failSlice.findIndex((entry) => entry.kind === "file" || entry.kind === "map")
      expect(failGate).toBeGreaterThanOrEqual(0)
      expect(failGate).toBeLessThan(failEdit)
      expect(failEdit).toBeLessThan(failMutation)
      expectFileAttempts(harness, ws.dir, failFileFrom, "failed flat publication", failedFlatLinkAttempts(failTarget))

      // A failed generation write records the attempt, removes staging and publishes no folder.
      const failUpdate = await harness.callTool("plan_update", structuredClone(CHARTS_FIXTURE_INPUTS.plan_update!))
      expect(failUpdate.ok, failUpdate.message).toBe(true)
      const failUpdateInside = (failUpdate.output as Json)["output"] as Json
      const failUpdateTarget = (failUpdateInside["targets"] as Json[])[0]!["path"] as string
      const preGenerationTree = tree(ws.dir)
      const genFileFrom = harness.fileEvents.length
      const genBusFrom = harness.busEvents.length
      harness.setFileFault((event) => event.op === "writeFileSync" && (event.paths[0] ?? "").endsWith("/update-source.svg"))
      const failedGeneration = await harness.callTool("update", { planId: (failUpdate.output as Json)["planId"] })
      harness.setFileFault(undefined)
      expect(failedGeneration.ok).toBe(false)
      expect(failedGeneration.code).toBe("INPUT_INVALID")
      expect(String(failedGeneration.message)).toContain("OUTPUT_WRITE_FAILED")
      expect(tree(ws.dir), "failed generation write state").toEqual({
        ...preGenerationTree,
        ".tmp/": { kind: "dir", mode: (0o777 & ~process.umask()).toString(8) },
        ".tmp/charts-fixture/": { kind: "dir", mode: (0o777 & ~process.umask()).toString(8) },
        ".tmp/charts-fixture/update/": { kind: "dir", mode: (0o777 & ~process.umask()).toString(8) },
      })
      expect(existsSync(join(ws.dir, dirname(failUpdateTarget)))).toBe(false)
      expect(harness.busEvents.length).toBe(genBusFrom)
      expectFileAttempts(harness, ws.dir, genFileFrom, "failed generation publication", failedUpdateWriteAttempts(failUpdateTarget))
    } finally {
      await harness.stop()
      ws.cleanup()
    }

    // Read-only access refuses a commit before any permission assertion or publication attempt.
    const roWs = freshWorkspace("charts-readonly-")
    const ro = await startChartsHarness({ packed, workspace: roWs.dir, access: "read-only" })
    try {
      const roTree = tree(roWs.dir)
      const roPlan = await ro.callTool("plan_render", structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!))
      expect(roPlan.ok, roPlan.message).toBe(true)
      const roFrom = ro.events.length
      const roResult = await ro.callTool("render", { planId: (roPlan.output as Json)["planId"] })
      expect({ ok: roResult.ok, code: roResult.code }).toEqual({ ok: false, code: "PERMISSION_DENIED" })
      expect(tree(roWs.dir)).toEqual(roTree)
      expect(ro.events.slice(roFrom)).toEqual([{ kind: "request", door: "tool", method: "render", input: { planId: (roPlan.output as Json)["planId"] } }])
      expect(ro.permissionEvents.filter((entry) => (entry.input as PermissionAssertInput).action === "charts.render")).toHaveLength(0)
      expect(ro.busEvents).toEqual([])
    } finally {
      await ro.stop()
      roWs.cleanup()
    }

    // File-permission decisions are fresh on each call, gate before dispatch, and can refuse edit and read.
    const permWs = freshWorkspace("charts-file-permission-")
    const perm = await startChartsHarness({ packed, workspace: permWs.dir, access: "all" })
    try {
      const permTree = tree(permWs.dir)
      const plan = await perm.callTool("plan_theme_save", structuredClone(CHARTS_FIXTURE_INPUTS.plan_theme_save!))
      expect(plan.ok, plan.message).toBe(true)
      perm.setPolicy((input) => (input.action === "edit" ? "deny" : undefined))
      const editFrom = perm.events.length
      const editFileFrom = perm.fileEvents.length
      const editMapFrom = perm.mapEvents.length
      const editResult = await perm.callTool("theme_save", { planId: (plan.output as Json)["planId"] })
      perm.setPolicy(undefined)
      expect({ ok: editResult.ok, code: editResult.code }).toEqual({ ok: false, code: "PERMISSION_DENIED" })
      expect(tree(permWs.dir)).toEqual(permTree)
      expect(perm.fileEvents.slice(editFileFrom)).toEqual([])
      expect(perm.mapEvents.slice(editMapFrom)).toEqual([])
      expect(perm.busEvents).toEqual([])
      const editTrace = normalizedBoundaryTrace(perm, editFrom, "tool", nextToolOrdinal(perm) - 1)
      expect(editTrace).toHaveLength(3)
      expect(editTrace[0]).toMatchObject({ kind: "request", door: "tool", method: "theme_save" })
      expect(editTrace[1]).toMatchObject({ kind: "permission", effect: "allow", decision: "allow", input: { action: "charts.theme_save", resources: METHOD_RESOURCES.theme_save } })
      expect(editTrace[2]).toMatchObject({ kind: "permission", effect: "deny", decision: "deny", input: { action: "edit", resources: [".charts/themes/charts-fixture-theme.json"] } })

      perm.setPolicy((input) => (input.action === "read" ? "deny" : undefined))
      const readFrom = perm.events.length
      const readResult = await perm.callTool("themes_snapshot", {})
      perm.setPolicy(undefined)
      expect({ ok: readResult.ok, code: readResult.code }).toEqual({ ok: false, code: "PERMISSION_DENIED" })
      expect(tree(permWs.dir)).toEqual(permTree)
      expect(perm.busEvents).toEqual([])
      const readTrace = normalizedBoundaryTrace(perm, readFrom, "tool", nextToolOrdinal(perm) - 1)
      expect(readTrace).toHaveLength(3)
      expect(readTrace[2]).toMatchObject({ kind: "permission", effect: "deny", decision: "deny", input: { action: "read", resources: [".charts/themes/*"] } })

      const allowedFrom = perm.events.length
      const allowed = await perm.callTool("themes_snapshot", {})
      expect(allowed.ok).toBe(true)
      expectWholeReply("themes_snapshot", allowed.output)
      expectTrace(perm, allowedFrom, READ_TRACES["themes_snapshot"]!, "tool", nextToolOrdinal(perm) - 1)
    } finally {
      await perm.stop()
      permWs.cleanup()
    }
  }, 120_000)

  test("independent wrong-answer controls reject changed result, state, permission, rejection and attempt counts", async () => {
    interface ActionObservation {
      readonly result: { readonly ok: boolean; readonly code?: string; readonly output?: unknown }
      readonly treeBefore: Record<string, TreeEntry>
      readonly treeAfter: Record<string, TreeEntry>
      readonly boundaryTrace: readonly unknown[]
      readonly gate: { readonly action: string; readonly resources: readonly string[] }
      readonly edits: readonly { readonly action: string; readonly resources: readonly string[] }[]
      readonly publications: readonly string[]
      readonly fileAttempts: readonly ExpectedFileAttempt[]
      readonly failedPublications: number
      readonly mapMutations: number
      readonly busEvents: readonly { readonly event: string; readonly data: unknown }[]
    }
    function verifyObservation(actual: ActionObservation, expected: ActionObservation): void {
      if (actual.result.ok !== expected.result.ok) throw new Error(`rejection mismatch: ${actual.result.ok} != ${expected.result.ok}`)
      if (actual.result.code !== expected.result.code) throw new Error(`rejection code mismatch: ${actual.result.code} != ${expected.result.code}`)
      if (JSON.stringify(actual.result.output) !== JSON.stringify(expected.result.output)) throw new Error("result mismatch")
      if (JSON.stringify(actual.treeBefore) !== JSON.stringify(expected.treeBefore) || JSON.stringify(actual.treeAfter) !== JSON.stringify(expected.treeAfter)) {
        throw new Error("state mismatch")
      }
      if (JSON.stringify(actual.boundaryTrace) !== JSON.stringify(expected.boundaryTrace)) throw new Error("trace mismatch")
      if (JSON.stringify(actual.gate) !== JSON.stringify(expected.gate)) throw new Error("permission mismatch")
      if (JSON.stringify(actual.edits) !== JSON.stringify(expected.edits)) throw new Error("permission edit mismatch")
      if (JSON.stringify(actual.publications) !== JSON.stringify(expected.publications)) throw new Error("attempt count mismatch: publications")
      if (JSON.stringify(actual.fileAttempts) !== JSON.stringify(expected.fileAttempts)) throw new Error("file attempt mismatch")
      if (actual.failedPublications !== expected.failedPublications) throw new Error("attempt count mismatch: failed publications")
      if (actual.mapMutations !== expected.mapMutations) throw new Error("attempt count mismatch: theme mutations")
      if (JSON.stringify(actual.busEvents) !== JSON.stringify(expected.busEvents)) throw new Error("bus attempt mismatch")
    }
    const ws = freshWorkspace("charts-observer-")
    const harness = await startChartsHarness({ packed, workspace: ws.dir, access: "ask-changes" })
    try {
      const initial = tree(ws.dir)
      const expectedAfter = expectedTreeAfter(initial, "render")
      const changes = ACTION_CHANGES["render"]! as unknown as readonly string[]
      const input = structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!) as Json
      const plan = await harness.callTool("plan_render", input)
      expect(plan.ok, plan.message).toBe(true)
      const planId = (plan.output as Json)["planId"] as string

      const observe = (fromEvents: number, fromFiles: number, fromMaps: number, fromBus: number, result: { ok: boolean; code?: string; output?: unknown }, ordinal: number): ActionObservation => {
        const trace = normalizedBoundaryTrace(harness, fromEvents, "tool", ordinal)
        const gate = trace.find((entry) => (entry as Json)["kind"] === "permission" && String(((entry as Json)["input"] as Json)["action"]).startsWith("charts.")) as Json
        const gateInput = gate["input"] as Json
        const edits = trace
          .filter((entry) => (entry as Json)["kind"] === "permission" && ((entry as Json)["input"] as Json)["action"] === "edit")
          .map((entry) => {
            const assertion = (entry as Json)["input"] as Json
            return { action: String(assertion["action"]), resources: [...(assertion["resources"] as string[])] }
          })
        const fileEvents = harness.fileEvents.slice(fromFiles)
        const targetPaths = new Set(ACTION_TARGETS.render!.map((target) => join(ws.dir, target.path)))
        const publications = fileEvents.filter((entry) => entry.op === "linkSync" && targetPaths.has(entry.paths?.[1] ?? "")).map((entry) => entry.paths![1]!)
        const fileAttempts = fileEvents.map((event) => canonicalFileAttempt(ws.dir, event))
        const failedPublications = fileEvents.filter((entry) => entry.failed === true).length
        return {
          result: { ok: result.ok, ...(result.code === undefined ? {} : { code: result.code }), ...(result.ok ? { output: normalizeDynamic(result.output) } : {}) },
          treeBefore: initial,
          treeAfter: tree(ws.dir),
          boundaryTrace: trace,
          gate: { action: String(gateInput["action"]), resources: [...(gateInput["resources"] as string[])] },
          edits,
          publications,
          fileAttempts,
          failedPublications,
          mapMutations: harness.mapEvents.slice(fromMaps).length,
          busEvents: clone(harness.busEvents.slice(fromBus)),
        }
      }

      harness.setAskProbe("refusal")
      const declineOrdinal = nextToolOrdinal(harness)
      const dEvents = harness.events.length
      const dFiles = harness.fileEvents.length
      const dMaps = harness.mapEvents.length
      const dBus = harness.busEvents.length
      const declined = await harness.callTool("render", { planId })
      const declinedObservation = observe(dEvents, dFiles, dMaps, dBus, declined, declineOrdinal)
      const expectedDeclined: ActionObservation = {
        result: { ok: false, code: "PERMISSION_DENIED" },
        treeBefore: initial,
        treeAfter: initial,
        boundaryTrace: toolCommitTrace("render", "decline", changes),
        gate: { action: "charts.render", resources: [...METHOD_RESOURCES.render!] },
        edits: [],
        publications: [],
        fileAttempts: [],
        failedPublications: 0,
        mapMutations: 0,
        busEvents: [],
      }
      expect(() => verifyObservation(declinedObservation, expectedDeclined)).not.toThrow()

      harness.setAskProbe("approval")
      const plan2 = await harness.callTool("plan_render", input)
      expect(plan2.ok).toBe(true)
      const plan2Id = (plan2.output as Json)["planId"] as string
      const approveOrdinal = nextToolOrdinal(harness)
      const aEvents = harness.events.length
      const aFiles = harness.fileEvents.length
      const aMaps = harness.mapEvents.length
      const aBus = harness.busEvents.length
      const approved = await harness.callTool("render", { planId: plan2Id })
      const approvedFileEvents = harness.fileEvents.slice(aFiles)
      const approvedObservation = observe(aEvents, aFiles, aMaps, aBus, approved, approveOrdinal)
      const expectedApproved: ActionObservation = {
        result: { ok: true, output: COMMIT_REPLIES["render"]! },
        treeBefore: initial,
        treeAfter: expectedAfter,
        boundaryTrace: toolCommitTrace("render", "approve", changes),
        gate: { action: "charts.render", resources: [...METHOD_RESOURCES.render!] },
        edits: [{ action: "edit", resources: [expectedEditResource("render")] }],
        publications: ACTION_TARGETS.render!.map((target) => join(ws.dir, target.path)),
        fileAttempts: flatFileAttempts(ACTION_TARGETS.render!),
        failedPublications: 0,
        mapMutations: 0,
        busEvents: [{ event: "changed", data: { capability: "charts.state", account: "default", reason: "write" } }],
      }
      expect(() => verifyObservation(approvedObservation, expectedApproved)).not.toThrow()

      const verifyRealHarnessAttempts = (events: readonly ObservationEvent[]): void => {
        expect(events.map((event) => canonicalFileAttempt(ws.dir, event)), "real harness file attempts").toEqual([...flatFileAttempts(ACTION_TARGETS.render!)])
      }
      expect(() => verifyRealHarnessAttempts(approvedFileEvents)).not.toThrow()
      expect(() => verifyRealHarnessAttempts([...approvedFileEvents].reverse())).toThrow(/real harness file attempts/)
      const extraRawWriteFileSync: ObservationEvent = {
        kind: "file",
        op: "writeFileSync",
        paths: [join(ws.dir, ".tmp/charts-fixture/render/unplanned.svg")],
      }
      expect(() => verifyRealHarnessAttempts([...approvedFileEvents, extraRawWriteFileSync])).toThrow(/real harness file attempts/)
      const reversedRealRender = [...approvedObservation.fileAttempts].reverse()
      expect(reversedRealRender).not.toEqual(approvedObservation.fileAttempts)
      expect(() => verifyObservation({ ...approvedObservation, fileAttempts: reversedRealRender }, expectedApproved)).toThrow(/file attempt mismatch/)
      const extraWriteFileSyncAttempt = [...approvedObservation.fileAttempts, { kind: "file", op: "writeFileSync", paths: [".tmp/charts-fixture/render/unplanned.svg"] } as const]
      expect(() => verifyObservation({ ...approvedObservation, fileAttempts: extraWriteFileSyncAttempt }, expectedApproved)).toThrow(/file attempt mismatch/)
      const extraFailedMutationAttempt = [...approvedObservation.fileAttempts, { kind: "file", op: "rmSync", paths: [".tmp/charts-fixture/render/unplanned"], failed: true } as const]
      expect(() => verifyObservation({ ...approvedObservation, fileAttempts: extraFailedMutationAttempt }, expectedApproved)).toThrow(/file attempt mismatch/)

      expect(() => verifyObservation({ ...approvedObservation, result: { ok: true, output: { ...(approvedObservation.result.output as Json), files: {} } } }, expectedApproved)).toThrow(/result mismatch/)
      expect(() => verifyObservation({ ...approvedObservation, treeAfter: { ...approvedObservation.treeAfter, extra: { kind: "file" } } }, expectedApproved)).toThrow(/state mismatch/)
      expect(() => verifyObservation({ ...approvedObservation, gate: { action: "charts.other", resources: approvedObservation.gate.resources } }, expectedApproved)).toThrow(/permission mismatch/)
      expect(() => verifyObservation({ ...approvedObservation, edits: [] }, expectedApproved)).toThrow(/permission edit mismatch/)
      expect(() => verifyObservation({ ...approvedObservation, publications: [] }, expectedApproved)).toThrow(/attempt count mismatch: publications/)
      expect(() => verifyObservation({ ...approvedObservation, failedPublications: 1 }, expectedApproved)).toThrow(/attempt count mismatch: failed publications/)
      expect(() => verifyObservation({ ...approvedObservation, mapMutations: 1 }, expectedApproved)).toThrow(/attempt count mismatch: theme mutations/)
      expect(() => verifyObservation({ ...approvedObservation, busEvents: [] }, expectedApproved)).toThrow(/bus attempt mismatch/)
      expect(() => verifyObservation({ ...declinedObservation, result: { ok: true, output: {} } }, expectedDeclined)).toThrow(/rejection mismatch/)
      expect(() => verifyObservation({ ...declinedObservation, result: { ok: false, code: "INPUT_INVALID" } }, expectedDeclined)).toThrow(/rejection code mismatch/)
      expect(() => verifyObservation({ ...declinedObservation, treeAfter: expectedAfter }, expectedDeclined)).toThrow(/state mismatch/)
      expect(() => verifyObservation({ ...declinedObservation, boundaryTrace: [] }, expectedDeclined)).toThrow(/trace mismatch/)
    } finally {
      await harness.stop()
      ws.cleanup()
    }
  }, 120_000)
})
