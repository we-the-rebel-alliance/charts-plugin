import { afterAll, describe, expect, test } from "bun:test"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { rulesFor } from "@we-the-rebel-alliance/plugin-contract/access"
import { statusAnswer } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { createHandlers, runTool } from "../src/handlers/index.js"
import { manifest, version, packageRoot } from "../src/manifest.js"
import { options } from "../src/options.js"
import type { HandlerCall } from "../src/handlers/types.js"
import { assertThemeName } from "../src/themes/store.js"
import { THEME_NAME } from "../src/constants.js"
import { BAR, ROWS, ROOT, workspace } from "./helpers.js"

/**
 * The handler table and the access rules the register generates: every method declared once, every schema plain JSON,
 * and the status and theme bridge answering from the call with no state kept between setup and a run.
 */

const ws = workspace()
afterAll(async () => {
  const { closeVegaWorker } = await import("../src/engines/vega-pool.ts")
  await closeVegaWorker()
  ws.cleanup()
})

const CALL: HandlerCall = {
  sessionID: "ses_1",
  agent: "build",
  messageID: "msg_1",
  id: "call_1",
  signal: new AbortController().signal,
  account: "default",
  door: "tool",
  bus: { name: "charts", emit: async () => ({ ok: true }) },
  unguardedAgents: async () => ({ ok: true, agents: [] }),
}

function handlers(asserts: { action: string; resources: string[] }[] = []) {
  return createHandlers({
    manifest,
    version,
    hostVersion: "2.6.7",
    packageRoot,
    workspace: { directory: ws.dir, projectDirectory: ws.dir },
    options: options({ theme: "light" }),
    permission: { assert: async (input) => { asserts.push({ action: input.action, resources: [...input.resources] }) } },
  })
}

const env = { ...ws.env, assertFiles: async () => undefined }

describe("the handler table", () => {
  test("is exactly the manifest's methods, one handler each", () => {
    expect(Object.keys(handlers()).sort()).toEqual(Object.keys(manifest.methods).sort())
  })

  test("declares a JSON Schema object for every input and answer", () => {
    for (const [name, handler] of Object.entries(handlers())) {
      expect({ name, input: handler.input.type }).toEqual({ name, input: "object" })
      expect({ name, output: handler.output.type }).toEqual({ name, output: "object" })
    }
  })

  test("describes every method in one line of at most 300 characters", () => {
    for (const [name, handler] of Object.entries(handlers())) {
      expect({ name, singleLine: !handler.description.includes("\n") }).toEqual({ name, singleLine: true })
      expect({ name, withinLimit: handler.description.length <= 300 }).toEqual({ name, withinLimit: true })
      expect({ name, notEmpty: handler.description.trim().length > 40 }).toEqual({ name, notEmpty: true })
    }
  })

  test("classifies all 29 methods: 20 reads (eleven reads and nine plans) and 9 writes, none pinned, none an account method", () => {
    const methods = Object.entries(manifest.methods)
    expect(methods).toHaveLength(29)
    const reads = ["capabilities", "capabilities_snapshot", "catalogue", "catalogue_snapshot", "recommend", "state", "status", "theme_get", "themes", "themes_snapshot", "validate"]
    for (const write of ["render", "quick", "update", "board", "table", "diagram", "theme_save", "theme_sync", "theme_clear"]) reads.push(`plan_${write}`)
    expect(methods.filter(([, item]) => item.class === "read").map(([name]) => name).sort()).toEqual(reads.sort())
    expect(methods.filter(([, item]) => item.class === "write")).toHaveLength(9)
    for (const write of ["render", "quick", "update", "board", "table", "diagram", "theme_save", "theme_sync", "theme_clear"]) expect(manifest.methods[write]!.commits).toBe(`plan_${write}`)
    for (const [, item] of methods) {
      expect(item.accounts).toBe("none")
      expect((item as { pinned?: boolean }).pinned).toBeUndefined()
    }
  })
})

describe("the access rules", () => {
  const rule = (level: "all" | "ask-changes" | "read-only", action: string) => rulesFor(manifest, level).find((entry) => entry.action === action)!

  test("allow-by-default under all: every method is allowed, including the theme writes", () => {
    for (const name of Object.keys(manifest.methods)) {
      expect({ name, rule: rule("all", `charts.${name}`) }).toEqual({ name, rule: { action: `charts.${name}`, resource: "*", effect: "allow" } })
    }
  })

  test("ask-changes asks for every mutating method and lets every read run", () => {
    for (const [name, method] of Object.entries(manifest.methods)) {
      const mutating = method.class !== "read" || method.commits !== undefined
      expect({ name, effect: rule("ask-changes", `charts.${name}`)?.effect }).toEqual({ name, effect: mutating ? "ask" : "allow" })
    }
  })

  test("read-only denies every mutating method and lets every read run", () => {
    for (const [name, method] of Object.entries(manifest.methods)) {
      const mutating = method.class !== "read" || method.commits !== undefined
      expect({ name, effect: rule("read-only", `charts.${name}`)?.effect }).toEqual({ name, effect: mutating ? "deny" : "allow" })
    }
    expect(rule("read-only", "charts.validate")?.effect).toBe("allow")
  })
})

describe("the status answer", () => {
  test("is the contract's shape, with no account and the agents the rules miss", async () => {
    const status = (await handlers().status!.run({}, { ...CALL, unguardedAgents: async () => ({ ok: true, agents: ["reviewer"] }) })) as Record<string, any>
    expect(status).toEqual({
      name: "charts",
      version,
      host: { version: "2.6.7", range: "2.6.7", tested: [], note: "OpenCode 2.6.7 is the supported target for charts, and has not been recorded as tested yet." },
      state: "ready",
      accounts: [],
      unguardedAgents: ["reviewer"],
      nextStep: null,
    })
    expect(status).toEqual(statusAnswer({ manifest, version, hostVersion: "2.6.7", accounts: [], unguardedAgents: { ok: true, agents: ["reviewer"] } }) as unknown as Record<string, unknown>)
  })

  test("an unreadable agent list is unknown, never zero: error, with one redacted next step", async () => {
    const status = (await handlers().status!.run({}, { ...CALL, unguardedAgents: async () => ({ ok: false, error: "the agent list failed at https://example.test/hook?token=secret" }) })) as Record<string, any>
    expect(status.state).toBe("error")
    expect(status.unguardedAgents).toEqual([])
    expect(String(status.nextStep)).not.toContain("secret")
  })
})

describe("the theme bridge", () => {
  test("syncs, reads and clears a theme for the call's session", async () => {
    const table = handlers()
    const syncPlan = (await table.plan_theme_sync!.run({ theme: "dark" }, CALL)) as Record<string, any>
    const synced = (await table.theme_sync!.run({ planId: "plan" }, { ...CALL, plan: syncPlan })) as Record<string, any>
    expect(synced).toMatchObject({ ok: true, applied: true, mode: "dark", themeName: "dark" })
    const found = (await table.theme_get!.run({}, CALL)) as Record<string, any>
    expect(found).toMatchObject({ found: true, mode: "dark", themeName: "dark", theme: { theme: { name: "dark", mode: "dark" }, mode: "dark" } })
    const clearPlan = (await table.plan_theme_clear!.run({}, CALL)) as Record<string, any>
    expect(await table.theme_clear!.run({ planId: "plan" }, { ...CALL, plan: clearPlan })).toEqual({ cleared: true, trust: "untrusted" })
    expect(await table.theme_get!.run({}, CALL)).toEqual({ found: false, revision: null, theme: null, trust: "untrusted" })
  })

  test("an invalid theme name fails the declared schema cleanly, and the handler's own rule still refuses it", async () => {
    const fixture = JSON.parse(readFileSync(join(ROOT, "fixtures/conformance.json"), "utf8")) as { rpc: { inputs: Record<string, Record<string, unknown>> } }
    const input = { ...fixture.rpc.inputs["plan_theme_save"]!, name: "Not A Theme" }
    const error = (await handlers().plan_theme_save!.run(input, CALL).catch((caught: unknown) => caught)) as Error
    // The declared schema carries the name rule again, so the call is refused as INPUT_INVALID before any path is built;
    // the register still writes the refusal's event (T1.telemetry).
    expect(error.message).toMatch(/^INPUT_INVALID: The input does not match the method's parameters/)
    expect(error.message).toMatch(/\^\[a-z0-9\]\[a-z0-9-\]\{0,47\}\$/)
    // The handler keeps its own check as well: a name that reached it is refused with its own code, not the schema's.
    expect(() => assertThemeName("Not A Theme")).toThrow(/THEME_NAME_INVALID/)
  })

  test("a valid theme name replays: the recorded plan_theme_save input plans and its plan commits", async () => {
    const fixture = JSON.parse(readFileSync(join(ROOT, "fixtures/conformance.json"), "utf8")) as { rpc: { inputs: Record<string, Record<string, unknown>> } }
    const input = fixture.rpc.inputs["plan_theme_save"]!
    const name = String(input.name)
    // The recorded name is a real theme name: the declared pattern accepts it, which is what lets the recorder keep it.
    expect(THEME_NAME.test(name)).toBe(true)
    const table = handlers()
    const plan = (await table.plan_theme_save!.run(input, CALL)) as Record<string, any>
    expect(plan.method).toBe("theme_save")
    expect(plan.output.file).toBe(`.charts/themes/${name}.json`)
    const committed = (await table.theme_save!.run({ planId: "plan" }, { ...CALL, plan })) as Record<string, any>
    expect(committed.file).toBe(`.charts/themes/${name}.json`)
    expect(existsSync(join(ws.dir, ".charts", "themes", `${name}.json`))).toBe(true)
  })

  test("a theme_sync commit applies the tokens the plan resolved, even if the saved file changes", async () => {
    const table = handlers()
    const saved = (await table.plan_theme_save!.run({ name: "plan-freeze", theme: { extends: "light", colors: { text: "#111111" } } }, CALL)) as Record<string, any>
    await table.theme_save!.run({ planId: "plan" }, { ...CALL, plan: saved })
    const planned = (await table.plan_theme_sync!.run({ theme: "plan-freeze" }, CALL)) as Record<string, any>
    // Between the preview and the commit, the saved file changes to a different colour.
    writeFileSync(join(ws.dir, ".charts/themes/plan-freeze.json"), JSON.stringify({ name: "plan-freeze", extends: "light", colors: { text: "#999999" } }, null, 2) + "\n")
    const applied = (await table.theme_sync!.run({ planId: "plan" }, { ...CALL, plan: planned })) as Record<string, any>
    expect(applied).toMatchObject({ ok: true, applied: true, themeName: "plan-freeze" })
    const found = (await table.theme_get!.run({}, CALL)) as Record<string, any>
    expect(found.theme.theme.colors.text).toBe("#111111")
  })

  test("a commit emits charts.state changed; a plan emits nothing", async () => {
    const table = handlers()
    const emitted: { event: string; data: Record<string, unknown> }[] = []
    const call = {
      ...CALL,
      bus: { name: "charts", emit: async (event: string, data: Record<string, unknown>) => { emitted.push({ event, data }); return { ok: true } } },
    } as unknown as HandlerCall
    const plan = (await table.plan_theme_clear!.run({}, call)) as Record<string, any>
    expect(emitted).toEqual([])
    await table.theme_clear!.run({ planId: "plan" }, { ...call, plan })
    expect(emitted).toEqual([{ event: "changed", data: { capability: "charts.state", account: "default", reason: "write" } }])
    const fixture = JSON.parse(readFileSync(join(ROOT, "fixtures/conformance.json"), "utf8")) as { events: { emitted: string[] } }
    expect(fixture.events.emitted).toEqual(emitted.map(entry => entry.event))
  })
})

describe("a tool through the handler", () => {
  test("render writes files under outputs/charts and answers the files and markdown line", async () => {
    const { output } = await runTool(env as never, "render", { spec: BAR, data: { rows: ROWS }, title: "Handler test" })
    const answer = output as Record<string, any>
    expect(answer.files).toEqual({ png: ["outputs/charts/handler-test.png"], svg: "outputs/charts/handler-test.svg", spec: "outputs/charts/handler-test.vl.json" })
    expect(answer.markdown).toBe("![Handler test](outputs/charts/handler-test.png)")
    expect(answer.figure).toBeDefined()
    expect(answer).not.toHaveProperty("content")
  })

  test("a bad spec is the plugin's own code with its path and next step, for the unit seam", async () => {
    const error = (await runTool(env as never, "render", { spec: { data: { url: "https://x" }, mark: "bar" } }).catch((caught: unknown) => caught)) as Error & { code?: string; path?: string }
    expect(error.message).toMatch(/^SPEC_UNSAFE: .+ \(at \/data\/url\) Next step: .+\.$/)
    expect({ code: error.code, path: error.path }).toEqual({ code: "SPEC_UNSAFE", path: "/data/url" })
  })

  test("every call asserts the tool's own file rules through the environment it is given", async () => {
    const asserts: { action: string; resources: string[] }[] = []
    const table = handlers(asserts)
    await table.catalogue!.run({}, CALL)
    expect(asserts).toEqual([])
    const plan = (await table.plan_theme_save!.run({ name: "asked", theme: { extends: "light" } }, CALL)) as Record<string, any>
    expect(asserts).toEqual([])
    await table.theme_save!.run({ planId: "plan" }, { ...CALL, plan })
    expect(asserts).toEqual([{ action: "edit", resources: [".charts/themes/asked.json"] }])
  })
})

