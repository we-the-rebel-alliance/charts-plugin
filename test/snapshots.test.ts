import { afterAll, describe, expect, test } from "bun:test"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import type { SourceItem } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { read } from "@we-the-rebel-alliance/plugin-contract/read"
import { readInstalledManifest } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { checkOutput } from "@we-the-rebel-alliance/plugin-contract/outputs"
import { capabilities } from "../src/capabilities.ts"
import { CATALOGUE } from "../src/catalogue.ts"
import { closeVegaWorker } from "../src/engines/vega-pool.ts"
import { createHandlers } from "../src/handlers/index.ts"
import type { HandlerCall } from "../src/handlers/types.ts"
import { manifest, packageRoot, version } from "../src/manifest.ts"
import { options } from "../src/options.ts"
import { isRecipeId } from "../src/recipes/registry.ts"
import { builtinThemes } from "../src/themes/store.ts"
import { ROOT, workspace } from "./helpers.ts"

/**
 * The snapshot sources beyond charts.state: the themes, catalogue and capabilities reads return the contract's
 * list, table and record outputs inside the snapshot envelope, stay under their maxBytes, assert the file rules they
 * need and read through the contract fence.
 */

const spaces: { cleanup: () => void }[] = []
afterAll(async () => {
  for (const space of spaces) space.cleanup()
  await closeVegaWorker()
})

const CALL: HandlerCall = {
  sessionID: "ses_snapshot",
  agent: "build",
  messageID: "msg_snapshot",
  id: "call_snapshot",
  signal: new AbortController().signal,
  account: "default",
  door: "tool",
  bus: { name: "charts", emit: async () => ({ ok: true }) },
  unguardedAgents: async () => ({ ok: true, agents: [] }),
}

function checkSnapshot(source: SourceItem, data: unknown) {
  if (source.kind !== "snapshot") throw new Error(`${source.id} is not a snapshot source`)
  return checkOutput(source.output, data, source.outputSchema)
}

function setup(optionsOverride: Parameters<typeof options>[0] = { theme: "light" }) {
  const ws = workspace()
  spaces.push(ws)
  const asserts: { action: string; resources: string[] }[] = []
  const handlers = createHandlers({
    manifest,
    version,
    hostVersion: "2.6.7",
    packageRoot,
    workspace: { directory: ws.dir, projectDirectory: ws.dir },
    options: options(optionsOverride),
    permission: { assert: async (input) => { asserts.push({ action: input.action, resources: [...input.resources] }) } },
  })
  return { ws, asserts, handlers }
}

describe("the extra snapshot sources", () => {
  test("themes_snapshot lists built-in, saved and configured themes as a contract list and asserts the theme read", async () => {
    const { ws, asserts, handlers } = setup({ theme: "light", themes: { "configured-theme": { extends: "dark" } } })
    mkdirSync(join(ws.dir, ".charts", "themes"), { recursive: true })
    writeFileSync(join(ws.dir, ".charts", "themes", "acme.json"), JSON.stringify({ name: "acme", extends: "light" }))
    const answer = (await handlers.themes_snapshot!.run({}, CALL)) as Record<string, any>
    expect(answer.trust).toBe("untrusted")
    expect(Number.isFinite(Date.parse(answer.asOf))).toBe(true)
    expect(answer.data.editable).toBe(false)
    const items = answer.data.items as { id: string; text: string; note?: string }[]
    expect(items.filter(item => item.id.startsWith("builtin:")).map(item => item.id)).toEqual(Object.keys(builtinThemes()).sort().map(name => `builtin:${name}`))
    expect(items.some(item => item.id === "theme:acme")).toBe(true)
    expect(items.some(item => item.id === "theme:configured-theme")).toBe(true)
    for (const item of items) {
      expect(item.id.length).toBeLessThanOrEqual(128)
      expect(item.text.length).toBeLessThanOrEqual(200)
      expect((item.note ?? "").length).toBeLessThanOrEqual(200)
    }
    expect(asserts).toEqual([{ action: "read", resources: [".charts/themes/*"] }])
    const source = manifest.sources.find(entry => entry.id === "charts.themes")!
    const checked = checkSnapshot(source, answer.data)
    expect(checked.ok, checked.ok ? "" : checked.problems.join("; ")).toBe(true)
    expect(Buffer.byteLength(JSON.stringify(answer), "utf8")).toBeLessThanOrEqual(source.maxBytes ?? 0)
  })

  test("catalogue_snapshot lists all 79 chart types as a contract table without reading files", async () => {
    const { asserts, handlers } = setup()
    const answer = (await handlers.catalogue_snapshot!.run({}, CALL)) as Record<string, any>
    expect(asserts).toEqual([])
    expect(answer.trust).toBe("untrusted")
    expect(answer.data.columns.map((column: { key: string }) => column.key)).toEqual(["id", "title", "family", "engine", "recipe", "when", "avoid"])
    expect(answer.data.rowCount).toBe(CATALOGUE.length)
    expect(answer.data.rows).toHaveLength(CATALOGUE.length)
    expect(answer.data.truncated).toBe(false)
    expect(answer.data.rows.map((row: { id: string }) => row.id)).toEqual(CATALOGUE.map(entry => entry.id))
    for (const [index, row] of (answer.data.rows as { recipe: boolean }[]).entries()) expect(row.recipe).toBe(isRecipeId(CATALOGUE[index]!.id))
    const source = manifest.sources.find(entry => entry.id === "charts.catalogue")!
    const checked = checkSnapshot(source, answer.data)
    expect(checked.ok, checked.ok ? "" : checked.problems.join("; ")).toBe(true)
    expect(Buffer.byteLength(JSON.stringify(answer), "utf8")).toBeLessThanOrEqual(source.maxBytes ?? 0)
  })

  test("capabilities_snapshot reports the build as a contract record and asserts the theme read", async () => {
    const { ws, asserts, handlers } = setup()
    mkdirSync(join(ws.dir, ".charts", "themes"), { recursive: true })
    writeFileSync(join(ws.dir, ".charts", "themes", "acme.json"), JSON.stringify({ name: "acme", extends: "light" }))
    const answer = (await handlers.capabilities_snapshot!.run({}, CALL)) as Record<string, any>
    expect(asserts).toEqual([{ action: "read", resources: [".charts/themes/*"] }])
    expect(answer.trust).toBe("untrusted")
    expect(answer.data.title).toBe("Charts capabilities")
    expect(answer.data.fields.length).toBeGreaterThan(10)
    expect(answer.data.fields.length).toBeLessThanOrEqual(24)
    for (const field of answer.data.fields as { label: string; value: string }[]) {
      expect(field.label.length).toBeLessThanOrEqual(60)
      expect(field.value.length).toBeLessThanOrEqual(400)
    }
    const fields = Object.fromEntries((answer.data.fields as { label: string; value: string }[]).map(field => [field.label, field.value]))
    expect(fields.Version).toBe(version)
    expect(fields["Chart types"]).toBe(String(capabilities(ws.env).catalogue.count))
    expect(fields.Themes).toContain("acme")
    const source = manifest.sources.find(entry => entry.id === "charts.capabilities")!
    const checked = checkSnapshot(source, answer.data)
    expect(checked.ok, checked.ok ? "" : checked.problems.join("; ")).toBe(true)
    expect(Buffer.byteLength(JSON.stringify(answer), "utf8")).toBeLessThanOrEqual(source.maxBytes ?? 0)
  })

  test("every new source reads through the contract fence with whole consent and returns untrusted data", async () => {
    const { ws, handlers } = setup()
    mkdirSync(join(ws.dir, ".charts", "themes"), { recursive: true })
    writeFileSync(join(ws.dir, ".charts", "themes", "acme.json"), JSON.stringify({ name: "acme", extends: "light" }))
    const installed = readInstalledManifest(ROOT, { version })
    if (!installed.ok) throw new Error(installed.problems.join("; "))
    const calls: { method: string; input: Record<string, unknown> }[] = []
    const destination = { id: "personal:snapshots", kind: "personal", authorized: true }
    const authority = {
      now: () => Date.UTC(2026, 11, 30),
      resolve: async (query: Record<string, any>) => ({
        ok: true,
        evidence: {
          principal: "person:test",
          consumer: query.consumer,
          tenant: "tenant:test",
          destination,
          bindingId: "binding:snapshot",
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
      openSession: async () => ({ sessionID: "ses_read", close: async () => undefined }),
      call: async (request: { method: string; input: Record<string, unknown>; sessionID: string }) => {
        calls.push({ method: request.method, input: request.input })
        return handlers[request.method]!.run(request.input, { ...CALL, sessionID: request.sessionID })
      },
    }
    for (const source of manifest.sources.filter(entry => entry.id !== "charts.state")) {
      const outcome = await read(host as never, {
        installed: installed.value,
        source: source.id,
        grant: { consumer: "snapshot-consumer", source: source.id, account: "default", manifestHash: installed.value.hash },
        consumer: "snapshot-consumer",
        policy: { grantId: `grant:${source.id}` },
        context: { now: Date.UTC(2026, 11, 30), timeZone: "UTC" },
      })
      expect({ source: source.id, ok: outcome.ok }).toEqual({ source: source.id, ok: true })
      if (outcome.ok && outcome.kind === "snapshot") {
        expect(outcome.snapshot.trust).toBe("untrusted")
        if (source.id === "charts.themes") expect(JSON.stringify(outcome.snapshot.data)).toContain("theme:acme")
      } else throw new Error(`${source.id} did not answer a snapshot`)
    }
    expect(calls.map(call => call.method)).toEqual(["themes_snapshot", "catalogue_snapshot", "capabilities_snapshot"])
    for (const call of calls) expect(call.input).toEqual({})
  })
})
