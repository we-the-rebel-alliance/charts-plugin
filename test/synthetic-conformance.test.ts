// Direct packed-entry conformance coverage for Charts.
//
// This file drives the byte-checked built package loaded through @opencode/plugin/host and wired to the repository's
// public trusted host registration in disposable project state. It uses only synthetic data and local files. It proves
// all 29 declared methods, all nine local actions, all four snapshot sources, exact output bytes and permission
// assertions, explicit decline, approval, plan replay with zero second attempts, state and restart, malformed and
// wrong-payload refusal, and wrong-answer controls. It does not invoke the generic conformance worker or any model.
import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { manifest, version } from "../src/manifest.js"
import {
  CHARTS_FIXTURE_INPUTS,
  CHARTS_FIXTURE_SOURCE_METHODS,
  chartsAnswerAsk,
  createFixture,
} from "./conformance/synthetic-fixture.js"
import {
  freshWorkspace,
  preparePackedCharts,
  sha256,
  sha256File,
  startChartsHarness,
  tree,
  treeDelta,
  type ChartsHarness,
  type ObservationEvent,
  type PackedCharts,
  type PermissionAssertInput,
} from "./support/synthetic-charts-harness.js"

const ROOT = resolve(import.meta.dir, "..")
const METHOD_NAMES = Object.keys(manifest.methods).sort()
const METHOD_RESOURCES: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  Object.entries(manifest.methods).map(([method, item]) => [method, item.operations!.map((operation) => `default:${operation}`)]),
)
const ACTION_BY_COMMIT = Object.fromEntries(manifest.actions.map((action) => [action.commit, action])) as Record<string, (typeof manifest.actions)[number]>
const ACTION_ORDER = ["theme_save", "theme_sync", "render", "quick", "update", "board", "table", "diagram", "theme_clear"] as const
const FILE_ACTIONS = new Set(["render", "quick", "update", "board", "table", "diagram", "theme_save"])
const EXPECTED_LOCAL_TARGETS: Readonly<Record<string, (paths: string[]) => void>> = {
  render: (paths) => expect(paths).toEqual([".tmp/charts-fixture/render/charts-fixture-render.svg"]),
  quick: (paths) => expect(paths).toEqual([".tmp/charts-fixture/quick/charts-fixture-quick.svg"]),
  table: (paths) => expect(paths).toEqual([".tmp/charts-fixture/table/charts-fixture-table.svg"]),
  diagram: (paths) => expect(paths).toEqual([".tmp/charts-fixture/diagram/charts-fixture-diagram.svg"]),
  theme_save: (paths) => expect(paths).toEqual([".charts/themes/charts-fixture-theme.json"]),
  update: (paths) => {
    expect(paths).toHaveLength(1)
    expect(paths[0]).toMatch(/^\.tmp\/charts-fixture\/update\/update-source-[0-9a-f]{16}\/update-source\.svg$/)
  },
  board: (paths) => {
    expect(paths.length).toBeGreaterThan(1)
    for (const path of paths) expect(path).toMatch(/^\.tmp\/charts-fixture\/board\/charts-fixture-board(?:\.board)?\.(?:svg|png|html|json)$/)
  },
}

let packed: PackedCharts

beforeAll(async () => {
  packed = await preparePackedCharts(ROOT)
})

afterAll(() => packed?.cleanup())

function seedUpdateSource(workspace: string): void {
  mkdirSync(join(workspace, "fixtures"), { recursive: true })
  cpSync(join(ROOT, "fixtures", "update-source.chart.json"), join(workspace, "fixtures", "update-source.chart.json"))
}

function permissionEvents(events: readonly ObservationEvent[], from = 0): ObservationEvent[] {
  return events.slice(from).filter((entry) => entry.kind === "permission")
}

function gateOf(events: readonly ObservationEvent[], from: number, method: string): ObservationEvent | undefined {
  return permissionEvents(events, from).find((entry) => (entry.input as PermissionAssertInput).action === `charts.${method}`)
}

function editPermissions(events: readonly ObservationEvent[], from = 0): PermissionAssertInput[] {
  return permissionEvents(events, from)
    .map((entry) => entry.input as PermissionAssertInput)
    .filter((assertion) => assertion.action === "edit")
}

function expectGate(events: readonly ObservationEvent[], from: number, method: string, expected: { effect: "allow" | "ask"; decision: "allow" | "deny" }): void {
  const gate = gateOf(events, from, method)
  expect(gate, `gate for ${method}`).toBeDefined()
  const assertion = gate!.input as PermissionAssertInput
  expect({ method, action: assertion.action, resources: assertion.resources, sessionID: assertion.sessionID, agent: assertion.agent }).toEqual({
    method,
    action: `charts.${method}`,
    resources: METHOD_RESOURCES[method]!,
    sessionID: "ses_charts_fixture",
    agent: "build",
  })
  expect({ method, effect: gate!.effect, decision: gate!.decision }).toEqual({ method, effect: expected.effect, decision: expected.decision })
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
    expect(chartsAnswerAsk({ action: "charts.render", resources: METHOD_RESOURCES.render!, probe: "approval" })).toBe("approve")
    expect(() => chartsAnswerAsk({ action: "charts.render", resources: ["work:charts.render"], probe: "approval" } as never)).toThrow(/INPUT_INVALID/)
    expect(() => chartsAnswerAsk({ action: "charts.unknown", resources: ["default:charts.unknown"], probe: "approval" })).toThrow(/INPUT_INVALID/)
  })
})

describe("all methods, actions, sources and permissions through the packed entry", () => {
  test("the twenty read and preview fixture inputs answer through the packed tool and RPC doors with fresh exact gates", async () => {
    const ws = freshWorkspace("charts-reads-")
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

      const covered: string[] = []
      for (const method of Object.keys(CHARTS_FIXTURE_INPUTS).sort()) {
        const input = structuredClone(CHARTS_FIXTURE_INPUTS[method]!) as Record<string, unknown>
        const inputBefore = structuredClone(input)
        const treeBefore = tree(ws.dir)
        const eventsBefore = harness.events.length
        const busBefore = harness.busEvents.length
        const result = await harness.callTool(method, input)
        expect(result.ok, `${method}: ${result.message ?? ""}`).toBe(true)
        expect(input).toEqual(inputBefore)
        expect(tree(ws.dir)).toEqual(treeBefore)
        expect(harness.busEvents.length).toBe(busBefore)
        const trace = harness.events.slice(eventsBefore)
        expect(trace[0]).toEqual({ kind: "request", door: "tool", method, input: inputBefore })
        expectGate(harness.events, eventsBefore, method, { effect: "allow", decision: "allow" })
        for (const assertion of permissionEvents(harness.events, eventsBefore).slice(1)) {
          const item = assertion.input as PermissionAssertInput
          expect(["read", "edit"], `${method} handler permission ${item.action}`).toContain(item.action)
          expect(item.resources.length, `${method} handler resources`).toBeGreaterThan(0)
          expect(assertion.decision).toBe("allow")
        }
        expect(trace.some((entry) => entry.kind === "ask" || entry.kind === "bus")).toBe(false)
        const output = result.output as Record<string, unknown>
        if (method === "status") {
          expect(output).toEqual({
            name: "charts",
            version,
            host: { version: "2.6.7", range: "2.6.7", tested: [], note: "OpenCode 2.6.7 is the supported target for charts, and has not been recorded as tested yet." },
            state: "ready",
            accounts: [],
            unguardedAgents: [],
            nextStep: null,
          })
        } else {
          expect(output.trust, method).toBe("untrusted")
        }
        const action = manifest.actions.find((entry) => entry.preview === method)
        if (action !== undefined) {
          expect(output.method, method).toBe(action.commit)
          expect(typeof output.planId, method).toBe("string")
          expect(String(output.planId).length).toBeGreaterThan(0)
          expect(Array.isArray(output.changes), `${method} changes`).toBe(true)
        }
        covered.push(method)
      }
      expect(covered).toHaveLength(20)

      // Fresh permission decisions are recorded on each call, including repeated reads of the same method.
      const repeatTree = tree(ws.dir)
      for (const expectedCount of [1, 2]) {
        const from = harness.events.length
        const answer = await harness.callTool("themes", structuredClone(CHARTS_FIXTURE_INPUTS.themes!))
        expect(answer.ok).toBe(true)
        expect(permissionEvents(harness.events, from).filter((entry) => (entry.input as PermissionAssertInput).action === "charts.themes")).toHaveLength(1)
        expect(gateOf(harness.events, from, "themes")!.decision).toBe("allow")
        expect(permissionEvents(harness.events, 0).filter((entry) => (entry.input as PermissionAssertInput).action === "charts.themes")).toHaveLength(expectedCount + 1)
      }
      expect(tree(ws.dir)).toEqual(repeatTree)

      // The RPC door answers the same status and refuses an extra account argument before dispatch.
      const rpcFrom = harness.events.length
      const status = await harness.callRpc("status", structuredClone(CHARTS_FIXTURE_INPUTS.status!))
      expect(status.ok).toBe(true)
      expect(status.output).toMatchObject({ name: "charts", version, state: "ready", accounts: [] })
      expect(harness.events[eventsBeforeFor(harness, rpcFrom)]).toEqual({ kind: "request", door: "rpc", method: "status", input: {} })
      expectGate(harness.events, rpcFrom, "status", { effect: "allow", decision: "allow" })

      const beforeRefusal = harness.permissionEvents.length
      const refusedRpc = await harness.callRpc("status", { account: "work", server: "foreign" })
      expect(refusedRpc.ok).toBe(false)
      expect(refusedRpc.code).toBe("INPUT_INVALID")
      expect(harness.permissionEvents.length).toBe(beforeRefusal)
      expect(tree(ws.dir)).toEqual(repeatTree)

      // RPC plan and commit also pass the registered gate and emit the one changed event.
      const rpcPlanFrom = harness.events.length
      const planned = await harness.callRpc("plan_theme_clear", {})
      expect(planned.ok, planned.message).toBe(true)
      const planOutput = planned.output as Record<string, unknown>
      expect(typeof planOutput.planId).toBe("string")
      const committed = await harness.callRpc("theme_clear", { planId: planOutput.planId })
      expect(committed.ok, committed.message).toBe(true)
      expect(committed.output).toMatchObject({ cleared: false, trust: "untrusted" })
      expectGate(harness.events, rpcPlanFrom, "plan_theme_clear", { effect: "allow", decision: "allow" })
      expectGate(harness.events, rpcPlanFrom, "theme_clear", { effect: "allow", decision: "allow" })
      expect(harness.events.slice(rpcPlanFrom).filter((entry) => entry.kind === "bus")).toEqual([
        { kind: "bus", event: "changed", data: { capability: "charts.state", account: "default", reason: "write" } },
      ])
    } finally {
      await harness.stop()
      ws.cleanup()
    }
  })

  test("all nine actions prove decline, approval, exact files/bytes and replay with zero second attempts", async () => {
    const ws = freshWorkspace("charts-actions-")
    seedUpdateSource(ws.dir)
    const harness = await startChartsHarness({ packed, workspace: ws.dir, access: "ask-changes" })
    try {
      const coveredPreviews: string[] = []
      const coveredCommits: string[] = []
      const actionByPreview = Object.fromEntries(manifest.actions.map((action) => [action.preview, action])) as Record<string, (typeof manifest.actions)[number]>
      for (const commit of ACTION_ORDER) {
        const action = ACTION_BY_COMMIT[commit]!
        expect(action).toBeDefined()
        expect(action.effects).toEqual(["local"])
        expect(actionByPreview[action.preview]).toBe(action)
        const preview = action.preview
        const input = structuredClone(CHARTS_FIXTURE_INPUTS[preview]!) as Record<string, unknown>
        const treeBeforePlan = tree(ws.dir)
        const eventsBeforePlan = harness.events.length
        const busBeforePlan = harness.busEvents.length
        const planned = await harness.callTool(preview, input)
        expect(planned.ok, `${preview}: ${planned.message ?? ""}`).toBe(true)
        const previewOutput = planned.output as Record<string, unknown>
        const planId = previewOutput.planId
        expect(typeof planId, preview).toBe("string")
        expect(previewOutput.method, preview).toBe(commit)
        expect(previewOutput.trust, preview).toBe("untrusted")
        expect(tree(ws.dir)).toEqual(treeBeforePlan)
        expect(harness.busEvents.length).toBe(busBeforePlan)
        expectGate(harness.events, eventsBeforePlan, preview, { effect: "allow", decision: "allow" })
        expect(harness.events.slice(eventsBeforePlan).some((entry) => entry.kind === "bus" || entry.kind === "ask")).toBe(false)

        // Explicit decline: the gate asks and the fake person rejects; nothing dispatches or changes.
        const declineFrom = harness.events.length
        const editBeforeDecline = editPermissions(harness.events).length
        harness.setAskProbe("refusal")
        const declined = await harness.callTool(commit, { planId })
        expect({ commit, ok: declined.ok, code: declined.code }).toEqual({ commit, ok: false, code: "PERMISSION_DENIED" })
        expect(tree(ws.dir)).toEqual(treeBeforePlan)
        expect(harness.busEvents.length).toBe(busBeforePlan)
        expect(editPermissions(harness.events).length).toBe(editBeforeDecline)
        expectGate(harness.events, declineFrom, commit, { effect: "ask", decision: "deny" })
        const declineAsk = harness.events.slice(declineFrom).find((entry) => entry.kind === "ask")
        expect(declineAsk).toEqual({
          kind: "ask",
          input: { action: `charts.${commit}`, resources: METHOD_RESOURCES[commit], probe: "refusal" },
          decision: "refuse",
        })
        expect(permissionEvents(harness.events, declineFrom)).toHaveLength(1)

        // A fresh plan and explicit approval publish exactly the previewed bytes once.
        harness.setAskProbe("approval")
        const planBeforeApproval = harness.events.length
        const plannedAgain = await harness.callTool(preview, input)
        expect(plannedAgain.ok, `${preview} again: ${plannedAgain.message ?? ""}`).toBe(true)
        const approvedPreview = plannedAgain.output as Record<string, unknown>
        const approvedPlanId = approvedPreview.planId as string
        expect(typeof approvedPlanId).toBe("string")
        expect(tree(ws.dir)).toEqual(treeBeforePlan)
        expect(harness.events.slice(planBeforeApproval).some((entry) => entry.kind === "bus" || entry.kind === "ask")).toBe(false)

        const approveFrom = harness.events.length
        const approved = await harness.callTool(commit, { planId: approvedPlanId })
        expect(approved.ok, `${commit}: ${approved.message ?? ""}`).toBe(true)
        const committed = approved.output as Record<string, unknown>
        expect(committed.trust, commit).toBe("untrusted")
        expect(harness.busEvents.length).toBe(busBeforePlan + 1)
        expect(harness.busEvents.at(-1)).toEqual({ event: "changed", data: { capability: "charts.state", account: "default", reason: "write" } })
        expectGate(harness.events, approveFrom, commit, { effect: "ask", decision: "allow" })
        const approveAsk = harness.events.slice(approveFrom).filter((entry) => entry.kind === "ask")
        expect(approveAsk).toEqual([
          { kind: "ask", input: { action: `charts.${commit}`, resources: METHOD_RESOURCES[commit], probe: "approval" }, decision: "approve" },
        ])

        const treeAfterCommit = tree(ws.dir)
        const previewInside = approvedPreview.output as Record<string, unknown>
        if (FILE_ACTIONS.has(commit)) {
          const targets = previewInside.targets as { path: string; action: string; bytes: number; sha256: string; existing: unknown }[]
          expect(Array.isArray(targets), `${commit} targets`).toBe(true)
          expect(targets.length, `${commit} target count`).toBeGreaterThan(0)
          const targetPaths = targets.map((target) => target.path).sort()
          EXPECTED_LOCAL_TARGETS[commit]!(targetPaths)
          for (const target of targets) {
            expect(target.action, `${commit} ${target.path}`).toBe("create")
            expect(target.existing, `${commit} ${target.path}`).toBeNull()
            const path = join(ws.dir, target.path)
            const bytes = readFileSync(path)
            expect(bytes.byteLength, `${commit} ${target.path} bytes`).toBe(target.bytes)
            expect(`sha256:${sha256(bytes)}`, `${commit} ${target.path} sha256`).toBe(target.sha256)
            const mode = (statSync(path).mode & 0o777).toString(8)
            expect(mode, `${commit} ${target.path} mode`).toBe((0o666 & ~process.umask()).toString(8))
            const entry = treeAfterCommit[target.path]
            expect(entry?.kind).toBe("file")
            expect(entry?.bytes).toBe(target.bytes)
            expect(entry?.sha256).toBe(sha256(bytes))
          }
          const delta = treeDelta(treeBeforePlan, treeAfterCommit)
          expect(delta.removed, `${commit} removed`).toEqual([])
          expect(delta.changed, `${commit} changed`).toEqual([])
          expect(delta.added.filter((path) => !path.endsWith("/")).sort(), `${commit} added files`).toEqual(targetPaths)
          for (const path of delta.added) {
            if (!path.endsWith("/")) continue
            expect(treeAfterCommit[path]!.mode, `${commit} ${path} dir mode`).toBe((0o777 & ~process.umask()).toString(8))
          }
          if (commit === "theme_save") {
            expect(committed.file, `${commit} response file`).toBe(targetPaths[0])
          } else {
            const files = committed.files as Record<string, unknown>
            const shown = Object.values(files).flat().map(String).sort()
            expect(shown, `${commit} response files`).toEqual(targetPaths)
          }
          const edits = editPermissions(harness.events, approveFrom)
          expect(edits, `${commit} edit assertions`).toHaveLength(1)
          const expectedEdit = commit === "theme_save" ? targets[0]!.path : `${String(input["outDir"] ?? "outputs/charts")}/*`
          expect(edits[0]).toMatchObject({ action: "edit", resources: [expectedEdit] })
          expect(permissionEvents(harness.events, approveFrom).filter((entry) => entry.decision !== "allow")).toEqual([])
        } else {
          expect(committed.files, `${commit} writes no files`).toBeUndefined()
          expect(treeAfterCommit, `${commit} tree unchanged`).toEqual(treeBeforePlan)
          expect(editPermissions(harness.events, approveFrom), `${commit} edit assertions`).toEqual([])
          if (commit === "theme_sync") {
            expect(previewInside).toMatchObject({ ok: true, applied: true, mode: "light", themeName: "light" })
            expect(committed).toMatchObject({ ok: true, applied: true, mode: "light", themeName: "light" })
            expect(committed.revision).toBe(previewInside.revision)
            const themeGet = await harness.callTool("theme_get", {})
            expect(themeGet.ok).toBe(true)
            expect(themeGet.output).toMatchObject({ found: true, mode: "light", themeName: "light", revision: previewInside.revision, trust: "untrusted" })
          } else {
            expect(previewInside).toMatchObject({ cleared: true })
            expect(committed).toMatchObject({ cleared: true })
            const themeGet = await harness.callTool("theme_get", {})
            expect(themeGet.ok).toBe(true)
            expect(themeGet.output).toEqual({ found: false, revision: null, theme: null, trust: "untrusted" })
          }
        }
        if (commit === "update") {
          const sourceBytes = readFileSync(join(ws.dir, "fixtures", "update-source.chart.json"))
          expect(treeBeforePlan["fixtures/update-source.chart.json"]?.sha256).toBe(sha256(sourceBytes))
          expect(treeAfterCommit["fixtures/update-source.chart.json"]?.sha256).toBe(sha256(sourceBytes))
          expect(committed.update).toMatchObject({ from: { documentPath: "fixtures/update-source.chart.json" } })
          expect(committed.generation).toMatchObject({ reused: false })
        }
        if (commit === "theme_save") {
          expect(committed.file).toBe(".charts/themes/charts-fixture-theme.json")
          const saved = JSON.parse(readFileSync(join(ws.dir, ".charts", "themes", "charts-fixture-theme.json"), "utf8")) as Record<string, unknown>
          expect(saved.name).toBe("charts-fixture-theme")
        }

        // Replay of the completed plan returns the first result with zero second edit or bus attempts.
        const replayFrom = harness.events.length
        const filePath = FILE_ACTIONS.has(commit) ? join(ws.dir, (previewInside.targets as { path: string }[])[0]!.path) : undefined
        const beforeReplayStat = filePath === undefined ? undefined : { ino: statSync(filePath).ino, mtimeMs: statSync(filePath).mtimeMs, size: statSync(filePath).size }
        const busBeforeReplay = harness.busEvents.length
        const replay = await harness.callTool(commit, { planId: approvedPlanId })
        expect(replay.ok, `${commit} replay: ${replay.message ?? ""}`).toBe(true)
        expect(replay.output).toEqual(approved.output)
        expect(tree(ws.dir)).toEqual(treeAfterCommit)
        expect(harness.busEvents.length).toBe(busBeforeReplay)
        expect(editPermissions(harness.events, replayFrom), `${commit} replay edits`).toEqual([])
        expectGate(harness.events, replayFrom, commit, { effect: "ask", decision: "allow" })
        expect(harness.events.slice(replayFrom).filter((entry) => entry.kind === "ask")).toEqual([
          { kind: "ask", input: { action: `charts.${commit}`, resources: METHOD_RESOURCES[commit], probe: "approval" }, decision: "approve" },
        ])
        expect(harness.events.slice(replayFrom).some((entry) => entry.kind === "bus")).toBe(false)
        if (filePath !== undefined && beforeReplayStat !== undefined) {
          const after = statSync(filePath)
          expect({ ino: after.ino, mtimeMs: after.mtimeMs, size: after.size }).toEqual(beforeReplayStat)
        }
        coveredPreviews.push(preview)
        coveredCommits.push(commit)
      }
      expect(coveredPreviews.sort()).toEqual(manifest.actions.map((action) => action.preview).sort())
      expect(coveredCommits.sort()).toEqual(manifest.actions.map((action) => action.commit).sort())
    } finally {
      await harness.stop()
      ws.cleanup()
    }
  })

  test("the four snapshot sources answer locally, and persisted state and theme state survive a restart", async () => {
    const ws = freshWorkspace("charts-sources-")
    const first = await startChartsHarness({ packed, workspace: ws.dir, access: "all" })
    let savedDocument = ""
    let savedRevision = ""
    let savedDocumentBytes = Buffer.alloc(0)
    try {
      const quickInput = structuredClone(CHARTS_FIXTURE_INPUTS.plan_quick!) as Record<string, unknown>
      quickInput["name"] = "charts-fixture-state"
      quickInput["formats"] = ["svg", "document"]
      delete quickInput["outDir"]
      const quickPlan = await first.callTool("plan_quick", quickInput)
      expect(quickPlan.ok, quickPlan.message).toBe(true)
      const quickPlanOutput = quickPlan.output as Record<string, unknown>
      const quickCommit = await first.callTool("quick", { planId: quickPlanOutput.planId })
      expect(quickCommit.ok, quickCommit.message).toBe(true)
      const quickOut = quickCommit.output as Record<string, unknown>
      savedDocument = String((quickOut.files as Record<string, unknown>).document)
      savedRevision = String(quickOut.revision)
      expect(savedDocument).toBe("outputs/charts/charts-fixture-state.chart.json")
      expect(savedRevision).toMatch(/^sha256:[0-9a-f]{64}$/)
      savedDocumentBytes = readFileSync(join(ws.dir, savedDocument))

      const themePlan = await first.callTool("plan_theme_save", structuredClone(CHARTS_FIXTURE_INPUTS.plan_theme_save!))
      expect(themePlan.ok, themePlan.message).toBe(true)
      const themeCommit = await first.callTool("theme_save", { planId: (themePlan.output as Record<string, unknown>).planId })
      expect(themeCommit.ok, themeCommit.message).toBe(true)
      expect(themeCommit.output).toMatchObject({ file: ".charts/themes/charts-fixture-theme.json", trust: "untrusted" })

      const syncPlan = await first.callTool("plan_theme_sync", structuredClone(CHARTS_FIXTURE_INPUTS.plan_theme_sync!))
      expect(syncPlan.ok, syncPlan.message).toBe(true)
      const syncCommit = await first.callTool("theme_sync", { planId: (syncPlan.output as Record<string, unknown>).planId })
      expect(syncCommit.ok, syncCommit.message).toBe(true)
      const synced = syncCommit.output as Record<string, unknown>
      expect(synced).toMatchObject({ ok: true, applied: true, mode: "light", themeName: "light" })

      const treeBeforeSources = tree(ws.dir)
      const sourceFrom = first.events.length
      const stateAnswer = await first.callTool("state", {})
      const themesAnswer = await first.callTool("themes_snapshot", {})
      const catalogueAnswer = await first.callTool("catalogue_snapshot", {})
      const capabilitiesAnswer = await first.callTool("capabilities_snapshot", {})
      for (const [method, answer] of [
        ["state", stateAnswer],
        ["themes_snapshot", themesAnswer],
        ["catalogue_snapshot", catalogueAnswer],
        ["capabilities_snapshot", capabilitiesAnswer],
      ] as const) {
        expect(answer.ok, `${method}: ${answer.message ?? ""}`).toBe(true)
        const output = answer.output as Record<string, unknown>
        expect(output.trust, method).toBe("untrusted")
        expect(Number.isFinite(Date.parse(String(output.asOf))), `${method} asOf`).toBe(true)
        expectGate(first.events, sourceFrom, method, { effect: "allow", decision: "allow" })
      }
      expect(tree(ws.dir)).toEqual(treeBeforeSources)
      expect(CHARTS_FIXTURE_SOURCE_METHODS.slice().sort() as string[]).toEqual(manifest.sources.map((source) => source.method).sort())

      const state = stateAnswer.output as { data: { items: { id: string; text: string; note?: string }[]; editable: boolean } }
      expect(state.data.editable).toBe(false)
      const stateIds = state.data.items.map((item) => item.id)
      expect(stateIds).toContain("theme:charts-fixture-theme")
      expect(stateIds).toContain(`session-theme:${synced.revision}`)
      expect(stateIds).toContain(savedDocument)
      expect(state.data.items.find((item) => item.id === "theme:charts-fixture-theme")?.text).toBe("Saved theme charts-fixture-theme")

      const themes = themesAnswer.output as { data: { items: { id: string; text: string; note?: string }[]; editable: boolean } }
      expect(themes.data.editable).toBe(false)
      expect(themes.data.items).toContainEqual({ id: "builtin:light", text: "Built-in theme light (light)", note: "Calm and quiet on white; Paul Tol's colour-blind-safe palette. The default." })
      expect(themes.data.items).toContainEqual({ id: "theme:charts-fixture-theme", text: "Saved or configured theme charts-fixture-theme" })

      const catalogue = catalogueAnswer.output as { data: { columns: { key: string; label: string }[]; rows: Record<string, unknown>[]; rowCount: number; truncated: boolean; asOf: string } }
      expect(catalogue.data.columns.map((column) => column.key)).toEqual(["id", "title", "family", "engine", "recipe", "when", "avoid"])
      expect(catalogue.data.rowCount).toBe(79)
      expect(catalogue.data.rows).toHaveLength(79)
      expect(catalogue.data.truncated).toBe(false)
      expect(catalogue.data.rows.find((row) => row.id === "bar")).toMatchObject({ title: "Bar chart", family: "comparison", engine: "vega-lite", recipe: true })
      expect(catalogue.data.asOf).toBe((catalogueAnswer.output as { asOf: string }).asOf)

      const capabilities = capabilitiesAnswer.output as { data: { title: string; fields: { label: string; value: string }[] } }
      expect(capabilities.data.title).toBe("Charts capabilities")
      expect(capabilities.data.fields).toContainEqual({ label: "Version", value: version })
      expect(capabilities.data.fields).toContainEqual({ label: "Contract", value: "1.0.0" })
      expect(capabilities.data.fields.find((field) => field.label === "Themes")?.value).toContain("saved: charts-fixture-theme")

      // Each source method asserts its own declared file rule before reading; catalogue reads no files.
      const sourcePermissions = permissionEvents(first.events, sourceFrom).map((entry) => entry.input as PermissionAssertInput)
      expect(sourcePermissions.filter((item) => item.action === "read").map((item) => item.resources)).toEqual([
        ["outputs/charts/*"],
        [".charts/themes/*"],
        [".charts/themes/*"],
        [".charts/themes/*"],
      ])

      // Plan a write, then stop the plugin before committing it.
      const restartInput = structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!) as Record<string, unknown>
      restartInput["name"] = "charts-fixture-restart"
      const pending = await first.callTool("plan_render", restartInput)
      expect(pending.ok, pending.message).toBe(true)
      const oldPlanId = String((pending.output as Record<string, unknown>).planId)
      const treeBeforeStop = tree(ws.dir)
      await first.stop()
      expect(tree(ws.dir)).toEqual(treeBeforeStop)

      const second = await startChartsHarness({ packed, workspace: ws.dir, access: "all" })
      try {
        expect(tree(ws.dir)).toEqual(treeBeforeStop)
        const resumedState = await second.callTool("state", {})
        expect(resumedState.ok).toBe(true)
        const resumedIds = (resumedState.output as { data: { items: { id: string }[] } }).data.items.map((item) => item.id)
        expect(resumedIds).toContain(savedDocument)
        expect(resumedIds).toContain("theme:charts-fixture-theme")
        expect(resumedIds.some((id) => id.startsWith("session-theme:"))).toBe(false)
        const themeGet = await second.callTool("theme_get", {})
        expect(themeGet.output).toEqual({ found: false, revision: null, theme: null, trust: "untrusted" })
        const resumedThemes = await second.callTool("themes_snapshot", {})
        expect(resumedThemes.ok).toBe(true)
        expect((resumedThemes.output as { data: { items: { id: string }[] } }).data.items.some((item) => item.id === "theme:charts-fixture-theme")).toBe(true)

        // A plan minted before restart is not valid in the new process and writes nothing.
        const eventsBeforeOld = second.events.length
        const oldCommit = await second.callTool("render", { planId: oldPlanId })
        expect({ ok: oldCommit.ok, code: oldCommit.code }).toEqual({ ok: false, code: "PLAN_INVALID" })
        expect(tree(ws.dir)).toEqual(treeBeforeStop)
        expect(second.events.slice(eventsBeforeOld)).toEqual([{ kind: "request", door: "tool", method: "render", input: { planId: oldPlanId } }])

        // The saved document is usable after restart and updates into a fresh generation.
        const updateInput = {
          documentPath: savedDocument,
          expectedRevision: savedRevision,
          patch: { appearance: { theme: "dark" } },
          formats: ["svg", "document"],
          inspect: false,
          name: "charts-fixture-restarted",
          outDir: ".tmp/charts-fixture/restart-update",
        }
        const updatePlan = await second.callTool("plan_update", updateInput)
        expect(updatePlan.ok, updatePlan.message).toBe(true)
        const updatePlanOutput = updatePlan.output as Record<string, unknown>
        const updatePlanInside = updatePlanOutput.output as Record<string, unknown>
        const updateCommit = await second.callTool("update", { planId: updatePlanOutput.planId })
        expect(updateCommit.ok, updateCommit.message).toBe(true)
        const updated = updateCommit.output as Record<string, unknown>
        expect(updated.update).toMatchObject({ from: { documentPath: savedDocument, revision: savedRevision } })
        expect(updated.revision).not.toBe(savedRevision)
        expect(updated.generation).toMatchObject({ reused: false })
        expect(readFileSync(join(ws.dir, savedDocument))).toEqual(savedDocumentBytes)
        const targets = updatePlanInside.targets as { path: string; bytes: number; sha256: string }[]
        for (const target of targets) {
          const bytes = readFileSync(join(ws.dir, target.path))
          expect(bytes.byteLength).toBe(target.bytes)
          expect(`sha256:${sha256(bytes)}`).toBe(target.sha256)
        }
      } finally {
        await second.stop()
      }
    } finally {
      await first.stop()
      ws.cleanup()
    }
  })

  test("malformed calls, wrong payloads, stale state and wrong-answer controls all fail closed", async () => {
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
      ]
      for (const item of refusedCases) {
        const inputBefore = structuredClone(item.input)
        const permissionBefore = harness.permissionEvents.length
        const eventsBefore = harness.events.length
        const result = await harness.callTool(item.method, item.input)
        expect({ label: item.label, ok: result.ok }, item.label).toEqual({ label: item.label, ok: false })
        expect(result.code, item.label).toMatch(item.code)
        expect(item.input, item.label).toEqual(inputBefore)
        expect(tree(ws.dir), item.label).toEqual(baseTree)
        expect(harness.busEvents.length, item.label).toBe(baseBus)
        expect(harness.permissionEvents.length, item.label).toBe(permissionBefore)
        expect(harness.events.slice(eventsBefore), item.label).toEqual([
          { kind: "request", door: "tool", method: item.method, input: inputBefore },
        ])
      }
      const newRequests = harness.events.slice(baseEvents).filter((entry) => entry.kind === "request")
      expect(newRequests.map((entry) => entry.input)).toEqual(refusedCases.map((item) => item.input))

      // An unsafe spec is refused by the handler after the plan gate, with no file change or bus event.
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
      expect(harness.events.slice(unsafeFrom).some((entry) => entry.kind === "bus")).toBe(false)

      // A stale expected revision is refused before any file is written.
      const staleRevision = await harness.callTool("plan_update", {
        ...structuredClone(CHARTS_FIXTURE_INPUTS.plan_update!),
        expectedRevision: `sha256:${"0".repeat(64)}`,
      })
      expect(staleRevision.ok).toBe(false)
      expect(staleRevision.code).toBe("INPUT_INVALID")
      expect(tree(ws.dir)).toEqual(unsafeTree)

      // An escaped outDir is refused and writes nothing outside the workspace.
      const escaped = await harness.callTool("plan_render", {
        ...structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!),
        name: "charts-fixture-escape",
        outDir: "../charts-fixture-escape",
      })
      expect(escaped.ok).toBe(false)
      expect(escaped.code).toBe("INPUT_INVALID")
      expect(tree(ws.dir)).toEqual(unsafeTree)
      expect(existsSync(join(dirname(ws.dir), "charts-fixture-escape"))).toBe(false)

      // A changed target between preview and commit is refused without overwriting the file.
      const raceInput = structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!) as Record<string, unknown>
      raceInput["name"] = "charts-fixture-race"
      const racePlan = await harness.callTool("plan_render", raceInput)
      expect(racePlan.ok, racePlan.message).toBe(true)
      const racePlanOutput = racePlan.output as Record<string, unknown>
      const racePlanInside = racePlanOutput.output as Record<string, unknown>
      const raceTarget = (racePlanInside.targets as { path: string }[])[0]!.path
      const racePath = join(ws.dir, raceTarget)
      mkdirSync(dirname(racePath), { recursive: true })
      writeFileSync(racePath, "<svg>synthetic tamper</svg>")
      const tamperedTree = tree(ws.dir)
      const tamperedBus = harness.busEvents.length
      const editBeforeRace = editPermissions(harness.events).length
      const raced = await harness.callTool("render", { planId: racePlanOutput.planId })
      expect(raced.ok).toBe(false)
      expect(raced.code).toBe("INPUT_INVALID")
      expect(String(raced.message)).toContain("OUTPUT_WRITE_FAILED")
      expect(String(raced.message)).toContain("changed since the preview")
      expect(tree(ws.dir)).toEqual(tamperedTree)
      expect(readFileSync(racePath, "utf8")).toBe("<svg>synthetic tamper</svg>")
      expect(harness.busEvents.length).toBe(tamperedBus)
      expect(editPermissions(harness.events).length).toBe(editBeforeRace + 1)

      // Wrong-answer controls: a strict observer rejects each wrong result, state, permission, rejection or count.
      interface Observation {
        readonly result: { readonly ok: boolean; readonly code?: string; readonly output?: unknown }
        readonly treeBefore: Record<string, unknown>
        readonly treeAfter: Record<string, unknown>
        readonly busDelta: number
        readonly gate: { readonly action: string; readonly resources: readonly string[] }
        readonly edits: number
        readonly rejection: { readonly code?: string }
      }
      function verifyObservation(actual: Observation, expected: Observation): void {
        if (actual.result.ok !== expected.result.ok) throw new Error(`rejection mismatch: ${actual.result.ok}`)
        if (!expected.result.ok && actual.result.code !== expected.rejection.code) throw new Error(`rejection code mismatch: ${actual.result.code}`)
        if (JSON.stringify(actual.result.output) !== JSON.stringify(expected.result.output)) throw new Error("result mismatch")
        if (JSON.stringify(actual.treeBefore) !== JSON.stringify(expected.treeBefore) || JSON.stringify(actual.treeAfter) !== JSON.stringify(expected.treeAfter)) {
          throw new Error("state mismatch")
        }
        if (JSON.stringify(actual.gate) !== JSON.stringify(expected.gate)) throw new Error("permission mismatch")
        if (actual.edits !== expected.edits) throw new Error(`attempt count mismatch: ${actual.edits}`)
        if (actual.busDelta !== expected.busDelta) throw new Error("bus attempt mismatch")
        if (JSON.stringify(actual.rejection.code) !== JSON.stringify(expected.rejection.code)) throw new Error("rejection mismatch")
      }
      const goodInput = structuredClone(CHARTS_FIXTURE_INPUTS.plan_render!) as Record<string, unknown>
      goodInput["name"] = "charts-fixture-observer"
      const goodPlanFrom = harness.events.length
      const goodPlan = await harness.callTool("plan_render", goodInput)
      expect(goodPlan.ok).toBe(true)
      const goodPlanOutput = goodPlan.output as Record<string, unknown>
      const goodFrom = harness.events.length
      const goodTreeBefore = tree(ws.dir)
      const goodCommit = await harness.callTool("render", { planId: goodPlanOutput.planId })
      expect(goodCommit.ok).toBe(true)
      const goodTreeAfter = tree(ws.dir)
      const goodGate = gateOf(harness.events, goodFrom, "render")!.input as PermissionAssertInput
      const good: Observation = {
        result: { ok: goodCommit.ok, output: goodCommit.output },
        treeBefore: goodTreeBefore,
        treeAfter: goodTreeAfter,
        busDelta: harness.events.slice(goodFrom).filter((entry) => entry.kind === "bus").length,
        gate: { action: goodGate.action, resources: goodGate.resources },
        edits: editPermissions(harness.events, goodFrom).length,
        rejection: {},
      }
      expect(() => verifyObservation(good, good)).not.toThrow()
      expect(good.edits).toBe(1)
      expect(good.busDelta).toBe(1)
      expect(() => verifyObservation({ ...good, result: { ok: true, output: { ...(goodCommit.output as Record<string, unknown>), files: {} } } }, good)).toThrow(/result mismatch/)
      expect(() => verifyObservation({ ...good, treeAfter: { ...goodTreeAfter, extra: { kind: "file" } } }, good)).toThrow(/state mismatch/)
      expect(() => verifyObservation({ ...good, gate: { action: "charts.other", resources: good.gate.resources } }, good)).toThrow(/permission mismatch/)
      expect(() => verifyObservation({ ...good, edits: 2 }, good)).toThrow(/attempt count mismatch/)
      expect(() => verifyObservation({ ...good, result: { ok: true, output: goodCommit.output }, rejection: {} }, { ...good, result: { ok: false, code: "PERMISSION_DENIED", output: undefined }, rejection: { code: "PERMISSION_DENIED" } })).toThrow(/rejection mismatch/)
      expect(goodPlanFrom).toBeLessThan(goodFrom)
      expect(harness.events.slice(goodPlanFrom).filter((entry) => entry.kind === "request")).toHaveLength(2)
    } finally {
      await harness.stop()
      ws.cleanup()
    }
  })
})

function eventsBeforeFor(harness: ChartsHarness, from: number): number {
  for (let index = from; index < harness.events.length; index += 1) {
    if (harness.events[index]!.kind === "request") return index
  }
  return from
}
