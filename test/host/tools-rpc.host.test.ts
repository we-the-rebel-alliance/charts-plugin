// Host tests for the plugin's one RPC, on the isolated stock OpenCode 2.6.7 binary.
//
// These are the tests the unit suite cannot be: the permission rules are the host's, the session is the host's, and the
// plugin is installed from the built package rather than called through a fake context. The plugin is loaded only in
// project A, so the location case is the real one. Every non-read method over RPC needs a permission ask or a grant
// (contract §8), so the write calls here prove the refusal and the Code Mode suite proves the write.
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from "bun:test"
import { existsSync, mkdirSync, statSync, symlinkSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { rpc, session, startHost, TESTED_HOST, unwrap, refusedCode, type Host } from "./harness.js"

setDefaultTimeout(30_000)

interface PendingPermission {
  readonly id: string
  readonly sessionID?: string
  readonly action: string
  readonly resources: readonly string[]
}

/** Pending permission questions waiting on a session. */
async function pendingPermissions(host: Host, sessionID: string): Promise<{ status: number; data: unknown; list: PendingPermission[] }> {
  const res = await host.api("GET", "/api/permission/request", undefined, host.a)
  const data = (res.data as { data?: PendingPermission[] })?.data
  const list = Array.isArray(data) ? data.filter(request => !request.sessionID || request.sessionID === sessionID) : []
  return { status: res.status, data: res.data, list }
}

/** Answers one pending permission question as a person would. */
async function replyPermission(host: Host, sessionID: string, requestID: string, decision: "once" | "reject"): Promise<void> {
  const res = await host.api("POST", `/api/session/${encodeURIComponent(sessionID)}/permission/${encodeURIComponent(requestID)}/reply`, { decision }, host.a)
  if (res.status < 200 || res.status >= 300) {
    const all = await host.api("GET", "/api/permission/request", undefined, host.a)
    throw new Error(`permission reply failed (${res.status}) for ${sessionID}/${requestID}: ${JSON.stringify(res.data).slice(0, 300)}; pending=${JSON.stringify(all.data).slice(0, 400)}`)
  }
}

/** Waits until the host lists a pending question for `action`. */
async function waitForAsk(host: Host, sessionID: string, action: string, timeoutMs = 15_000): Promise<PendingPermission> {
  const deadline = Date.now() + timeoutMs
  let last = ""
  while (Date.now() < deadline) {
    const res = await pendingPermissions(host, sessionID)
    const found = res.list.find(request => request.action === action)
    if (found) return found
    last = `${res.status}: ${JSON.stringify(res.data).slice(0, 300)}`
    await Bun.sleep(50)
  }
  throw new Error(`timed out waiting for permission ask ${action} on session ${sessionID} (last: ${last})`)
}

/** Runs an RPC call that waits for a person's answer, replies with `decision`, and returns the call's answer. */
async function rpcWithReply(host: Host, method: string, sessionID: string, input: unknown, decision: "once" | "reject") {
  const call = rpc(host, method, sessionID, input)
  call.catch(() => undefined)
  const ask = await waitForAsk(host, sessionID, `charts.${method}`)
  await replyPermission(host, ask.sessionID ?? sessionID, ask.id, decision)
  return { ask, result: await call }
}

/** A plan's id, from the read method that previews a write. */
async function planId(host: Host, method: string, sessionID: string, input: unknown): Promise<string> {
  const planned = await rpc(host, `plan_${method}`, sessionID, input)
  const answer = unwrap(planned.data)
  if (planned.status !== 200 || typeof answer.planId !== "string") throw new Error(`plan_${method} answered ${planned.status}: ${JSON.stringify(planned.data).slice(0, 400)}`)
  return answer.planId
}

// The stock binary is required: a tested release that did not run is not evidence, so this suite fails when it is
// missing instead of skipping.
describe(`the Charts RPC on stock ${TESTED_HOST}`, () => {
  let host: Host
  let askHost: Host
  let readonlyHost: Host
  let reader = ""
  let writer = ""
  let askWriter = ""
  let locked = ""
  let readonly = ""

  beforeAll(async () => {
    host = await startHost(TESTED_HOST)
    askHost = await startHost(TESTED_HOST, { access: "ask-changes" })
    readonlyHost = await startHost(TESTED_HOST, { access: "read-only" })
    console.log(`stock OpenCode ${TESTED_HOST}: started`)
    reader = await session(host, "reader")
    writer = await session(host, "writer")
    askWriter = await session(askHost, "writer")
    locked = await session(host, "locked")
    readonly = await session(readonlyHost, "writer")
  }, 240_000)

  afterAll(async () => { await host?.close(); await askHost?.close(); await readonlyHost?.close() })

  test("the one RPC answers status with the contract's shape, and capabilities lists the build", async () => {
    const status = await rpc(host, "status", reader, {})
    expect(status.status).toBe(200)
    expect(unwrap(status.data)).toMatchObject({
      name: "charts",
      host: { version: "2.6.7", range: "2.6.7", tested: [] },
      state: "ready",
      accounts: [],
      nextStep: null,
    })
    const capabilities = await rpc(host, "capabilities", reader, {})
    expect(capabilities.status).toBe(200)
    expect(unwrap(capabilities.data).catalogue.count).toBeGreaterThan(50)
  })

  test("a read the agent denies is refused before dispatch, with no prompt", async () => {
    const result = await rpc(host, "catalogue", locked, { id: "bar" })
    expect(refusedCode(result.data)).toBe("PERMISSION_DENIED")
    expect(JSON.stringify(result.data).toLowerCase()).toContain("denied")
  })

  test("allow-by-default: a write over RPC runs under access all with no prompt", async () => {
    const input = { spec: { mark: "bar", encoding: { x: { field: "k", type: "nominal" }, y: { field: "v", type: "quantitative" } } }, data: { rows: [{ k: "a", v: 1 }] }, formats: ["svg"], name: "rpc-allow" }
    const planned = await planId(host, "render", writer, input)
    const called = await rpc(host, "render", writer, { planId: planned })
    expect(called.status, JSON.stringify(called.data).slice(0, 300)).toBe(200)
    expect((await pendingPermissions(host, writer)).list).toEqual([])
  })

  test("under ask-changes, a write over RPC asks the person: no answer writes nothing, no writes nothing, yes writes once", async () => {
    const input = { spec: { mark: "bar", encoding: { x: { field: "k", type: "nominal" }, y: { field: "v", type: "quantitative" } } }, data: { rows: [{ k: "a", v: 1 }] }, formats: ["svg"], name: "rpc-ask" }
    const outDir = join(askHost.a, "outputs")
    const before = existsSync(outDir)

    // No answer: the call waits on the person's question, and nothing is written.
    const plannedPending = await planId(askHost, "render", askWriter, input)
    const waiting = rpc(askHost, "render", askWriter, { planId: plannedPending })
    waiting.catch(() => undefined)
    const ask = await waitForAsk(askHost, askWriter, "charts.render")
    await Bun.sleep(150)
    expect(existsSync(outDir)).toBe(before)
    await replyPermission(askHost, ask.sessionID ?? askWriter, ask.id, "reject")
    const rejectedPending = await waiting
    expect(refusedCode(rejectedPending.data)).toBe("PERMISSION_DENIED")
    expect(existsSync(outDir)).toBe(before)

    // "no": refused with PERMISSION_DENIED, nothing written.
    const plannedNo = await planId(askHost, "render", askWriter, input)
    const no = await rpcWithReply(askHost, "render", askWriter, { planId: plannedNo }, "reject")
    expect(refusedCode(no.result.data)).toBe("PERMISSION_DENIED")
    expect(existsSync(outDir)).toBe(before)

    // "yes": written once; replaying the same planId is refused.
    const plannedYes = await planId(askHost, "render", askWriter, input)
    const yes = await rpcWithReply(askHost, "render", askWriter, { planId: plannedYes }, "once")
    expect(yes.result.status, JSON.stringify(yes.result.data).slice(0, 300)).toBe(200)
    const files = unwrap(yes.result.data).files as Record<string, string>
    const svgPath = join(askHost.a, files.svg ?? "")
    expect(existsSync(svgPath)).toBe(true)
    const firstStat = statSync(svgPath)
    const replay = await rpcWithReply(askHost, "render", askWriter, { planId: plannedYes }, "once")
    const replayCode = refusedCode(replay.result.data)
    if (replayCode === undefined) {
      // Idempotent replay of an already-committed plan must not rewrite the file.
      expect(replay.result.status, JSON.stringify(replay.result.data).slice(0, 300)).toBe(200)
      const secondStat = statSync(svgPath)
      expect(secondStat.ino).toBe(firstStat.ino)
      expect(secondStat.mtimeMs).toBe(firstStat.mtimeMs)
    } else {
      expect(["PLAN_USED", "PLAN_INVALID"]).toContain(String(replayCode))
    }
  })

  test("the theme bridge: a read answers not-found, allows writes under access all, and asks under ask-changes", async () => {
    expect(unwrap((await rpc(host, "theme_get", reader, {})).data)).toMatchObject({ found: false, revision: null, theme: null, trust: "untrusted" })
    for (const [method, input] of [["theme_sync", { theme: "light" }], ["theme_clear", {}]] as const) {
      const plannedNo = await planId(askHost, method, askWriter, input)
      const denied = await rpcWithReply(askHost, method, askWriter, { planId: plannedNo }, "reject")
      expect({ method, code: refusedCode(denied.result.data) }).toEqual({ method, code: "PERMISSION_DENIED" })
    }
    const plannedSync = await planId(askHost, "theme_sync", askWriter, { theme: "dark" })
    const synced = await rpcWithReply(askHost, "theme_sync", askWriter, { planId: plannedSync }, "once")
    expect(synced.result.status).toBe(200)
    expect(unwrap((await rpc(askHost, "theme_get", askWriter, {})).data)).toMatchObject({ found: true })
    const plannedClear = await planId(askHost, "theme_clear", askWriter, {})
    const cleared = await rpcWithReply(askHost, "theme_clear", askWriter, { planId: plannedClear }, "once")
    expect(cleared.result.status).toBe(200)
    expect(unwrap((await rpc(askHost, "theme_get", askWriter, {})).data)).toMatchObject({ found: false })
    const allowedPlan = await planId(host, "theme_sync", writer, { theme: "dark" })
    const allowed = await rpc(host, "theme_sync", writer, { planId: allowedPlan })
    expect(allowed.status, JSON.stringify(allowed.data).slice(0, 300)).toBe(200)
    expect(unwrap((await rpc(host, "theme_get", writer, {})).data)).toMatchObject({ found: true })
    const clearedPlan = await planId(host, "theme_clear", writer, {})
    const clearedAll = await rpc(host, "theme_clear", writer, { planId: clearedPlan })
    expect(clearedAll.status, JSON.stringify(clearedAll.data).slice(0, 300)).toBe(200)
    expect(unwrap((await rpc(host, "theme_get", writer, {})).data)).toMatchObject({ found: false })
  })

  test("validate answers valid: false with the issues that name the problem", async () => {
    const result = await rpc(host, "validate", reader, { spec: { mark: "banana", encoding: {} } })
    expect(result.status).toBe(200)
    const output = unwrap(result.data)
    expect(output.valid).toBe(false)
    expect(JSON.stringify(output.issues)).toContain("banana")
  })

  test("every read's answer is accepted against the output schema it declares", async () => {
    // The RPC validates each result against the handler's own output schema on the way out, so a 200 is a result the
    // real host accepts and a schema the host's validator accepts.
    const calls: [string, unknown][] = [
      ["state", {}],
      ["status", {}],
      ["themes_snapshot", {}],
      ["catalogue_snapshot", {}],
      ["capabilities_snapshot", {}],
      ["capabilities", {}],
      ["catalogue", {}],
      ["catalogue", { id: "bar" }],
      ["themes", {}],
      ["themes", { name: "light" }],
      ["theme_get", {}],
      ["recommend", { request: "which region has the most revenue?", data: { rows: [{ region: "North", revenue: 10 }, { region: "South", revenue: 20 }] } }],
      ["validate", { spec: { mark: "bar", encoding: { x: { field: "region", type: "nominal" }, y: { field: "revenue", type: "quantitative" } } }, data: { rows: [{ region: "North", revenue: 10 }] }, inspect: false }],
      ["validate", { spec: { mark: "banana", encoding: {} }, inspect: false }],
    ]
    for (const [method, input] of calls) {
      const result = await rpc(host, method, reader, input)
      expect(result.status, `${method} was refused: ${JSON.stringify(result.data).slice(0, 300)}`).toBe(200)
      expect(unwrap(result.data), `${method} returned no answer`).toBeDefined()
    }
  })

  test("state, themes and the theme snapshots assert read before listing saved files, so a denied read refuses with PERMISSION_DENIED", async () => {
    const noRead = await session(host, "reader", [{ action: "read", resource: "*", effect: "deny" }])
    for (const method of ["state", "themes", "themes_snapshot", "capabilities_snapshot"] as const) {
      const result = await rpc(host, method, noRead, {})
      expect({ method, code: refusedCode(result.data) }).toEqual({ method, code: "PERMISSION_DENIED" })
      expect({ method, denied: JSON.stringify(result.data).includes("Permission denied") }).toEqual({ method, denied: true })
      expect({ method, retry: JSON.stringify(result.data).includes("Try again") }).toEqual({ method, retry: false })
    }
  })

  test("a read deny rule holds for ./, .. and symlink spellings, refusing with PERMISSION_DENIED", async () => {
    const secretDir = join(host.a, "secret")
    mkdirSync(secretDir, { recursive: true })
    writeFileSync(join(secretDir, "k.csv"), "k,v\nkey1,10\n")
    const linkPath = join(host.a, "pub.csv")
    if (!existsSync(linkPath)) symlinkSync(join("secret", "k.csv"), linkPath)
    const noSecret = await session(host, "reader", [
      { action: "charts.plan_render", resource: "*", effect: "allow" },
      { action: "read", resource: "secret/*", effect: "deny" },
    ])
    const spec = { mark: "bar", encoding: { x: { field: "k", type: "nominal" }, y: { field: "v", type: "quantitative" } } }
    for (const path of ["secret/k.csv", "secret/../secret/k.csv", "./secret/k.csv", "pub.csv"]) {
      for (const [method, input] of [
        ["validate", { spec, data: { path } }],
        ["plan_render", { spec, data: { path }, formats: ["svg"] }],
        ["recommend", { request: "compare k by v", data: { path } }],
      ] as const) {
        const result = await rpc(host, method, noSecret, input)
        expect({ method, path, code: refusedCode(result.data) }).toEqual({ method, path, code: "PERMISSION_DENIED" })
        const body = JSON.stringify(result.data)
        expect(body).not.toContain("key1")
        expect(body).not.toContain("Try again")
      }
    }
  })

  test("access read-only refuses a file write over RPC, and writes nothing", async () => {
    const input = { spec: { mark: "bar", encoding: { x: { field: "k", type: "nominal" }, y: { field: "v", type: "quantitative" } } }, data: { rows: [{ k: "a", v: 1 }] }, formats: ["svg"] }
    const before = existsSync(join(readonlyHost.a, "outputs"))
    const planned = await planId(readonlyHost, "render", readonly, input)
    const result = await rpc(readonlyHost, "render", readonly, { planId: planned })
    expect(refusedCode(result.data)).toBe("PERMISSION_DENIED")
    expect(JSON.stringify(result.data)).toContain("read-only")
    expect(existsSync(join(readonlyHost.a, "outputs"))).toBe(before)
  })

  test("a method whose session is unknown is refused with a code and a next step", async () => {
    const result = await rpc(host, "capabilities", "ses_doesnotexist", {})
    expect(["UNAVAILABLE", "PERMISSION_DENIED"]).toContain(String(refusedCode(result.data)))
    expect(JSON.stringify(result.data)).toContain("Next step:")
  })
})
