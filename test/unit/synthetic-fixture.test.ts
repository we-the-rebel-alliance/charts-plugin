// Direct tests for the programmatic Charts synthetic fixture.
//
// They prove the trusted fixture shape, factory identity delegation, opt-in newer-kit controls, the exact positive
// inputs covering every non-commit method, deterministic permission ask answers with exact default-account resources,
// strict malformed-call refusal, the fail-closed synthetic network adapter with no state or effect, and that no
// provider mutation effect is fabricated for local file writes. No generic worker, network, host, model or real
// service is involved.
import { describe, expect, test } from "bun:test"
import {
  isTrustedSyntheticFixture,
  syntheticProviderFixture,
  type SyntheticEffectInput,
  type SyntheticFetchRequest,
  type SyntheticProviderContext,
  type SyntheticProviderFixture,
  type SyntheticProviderFixtureSpec,
} from "@we-the-rebel-alliance/plugin-contract/conformance"
import { manifest } from "../../src/manifest.js"
import {
  CHARTS_FIXTURE_COMMITS,
  CHARTS_FIXTURE_INPUTS,
  CHARTS_FIXTURE_PLAN_METHODS,
  CHARTS_FIXTURE_READ_METHODS,
  CHARTS_FIXTURE_SOURCE_METHODS,
  CHARTS_FIXTURE_STATE,
  chartsAnswerAsk,
  chartsExpectedAskResources,
  chartsFixtureFetch,
  chartsSyntheticFixture,
  createFixture,
} from "../conformance/synthetic-fixture.js"

type Json = Record<string, unknown>

function contextFor(state: Json, effects: SyntheticEffectInput[]): SyntheticProviderContext {
  return {
    state,
    credentials: {},
    recordEffect(input) {
      effects.push(input)
    },
  }
}

function requestOf(overrides: Partial<SyntheticFetchRequest> = {}): SyntheticFetchRequest {
  return {
    url: "https://example.invalid/charts-fixture",
    method: "GET",
    headers: {},
    body: "",
    json: null,
    ...overrides,
  }
}

function frozenDeep(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return true
  return Object.isFrozen(value) && Object.values(value as Record<string, unknown>).every(frozenDeep)
}

describe("the programmatic Charts synthetic fixture", () => {
  test("matches an immutable reference captured before the factory runs, covering all 29 methods locally", () => {
    // Capture the reference before invoking any factory.
    const reference = {
      plugin: "charts",
      accounts: [] as const,
      state: {},
      inputs: JSON.parse(JSON.stringify(CHARTS_FIXTURE_INPUTS)) as Json,
      expectedEffects: {},
    }
    const referenceJson = JSON.stringify(reference)
    const captured: Json[] = []
    const fixture = createFixture((spec) => {
      captured.push(JSON.parse(JSON.stringify({ ...spec, answerAsk: undefined, fetch: undefined })) as Json)
      return syntheticProviderFixture(spec)
    })
    expect(captured).toHaveLength(1)
    expect(captured[0]).toEqual({ ...reference, answerAsk: undefined, fetch: undefined })
    expect(JSON.stringify(reference)).toBe(referenceJson)
    expect(fixture.plugin).toBe(reference.plugin)
    expect(fixture.plugin).toBe(manifest.plugin.name)
    expect(fixture.kind).toBe("synthetic-provider-fixture")
    expect(isTrustedSyntheticFixture(fixture)).toBe(true)
    expect(fixture.accounts).toEqual(reference.accounts)
    expect(fixture.state).toEqual(reference.state)
    expect(fixture.inputs as unknown).toEqual(reference.inputs)
    expect(fixture.expectedEffects).toEqual(reference.expectedEffects)
    expect(fixture.expectedEffects).toEqual({})
    expect(fixture.state).toEqual({})
    expect(fixture.accounts).toEqual([])
    expect(manifest.accounts).toBeUndefined()
    expect(manifest.egress).toBeUndefined()
    expect(Object.hasOwn(manifest, "accounts")).toBe(false)
    expect(chartsSyntheticFixture.plugin).toBe("charts")
    expect(chartsSyntheticFixture.inputs as unknown).toEqual(reference.inputs)
    expect(isTrustedSyntheticFixture(chartsSyntheticFixture)).toBe(true)
    const throughPublicFactory = createFixture(syntheticProviderFixture)
    expect(isTrustedSyntheticFixture(throughPublicFactory)).toBe(true)
    expect(throughPublicFactory.plugin).toBe(reference.plugin)
    expect(throughPublicFactory.inputs as unknown).toEqual(reference.inputs)
    expect(throughPublicFactory.accounts).toEqual(reference.accounts)
    expect(throughPublicFactory.state).toEqual(reference.state)
    expect(throughPublicFactory.expectedEffects).toEqual(reference.expectedEffects)
    expect(frozenDeep(fixture.state)).toBe(true)
    expect(frozenDeep(fixture.inputs)).toBe(true)
    expect(frozenDeep(fixture.expectedEffects)).toBe(true)
    expect(frozenDeep(CHARTS_FIXTURE_INPUTS)).toBe(true)
    expect(frozenDeep(CHARTS_FIXTURE_STATE)).toBe(true)

    const declared = Object.keys(manifest.methods).sort()
    const commitNames = Object.keys(CHARTS_FIXTURE_COMMITS).sort()
    const covered = [...CHARTS_FIXTURE_READ_METHODS, ...CHARTS_FIXTURE_PLAN_METHODS].sort()
    expect(declared).toHaveLength(29)
    expect(covered).toHaveLength(20)
    expect(commitNames).toHaveLength(9)
    expect([...covered, ...commitNames].sort()).toEqual(declared)
    expect(Object.keys(fixture.inputs).sort()).toEqual(covered)
    expect(CHARTS_FIXTURE_PLAN_METHODS.slice().sort()).toEqual(Object.values(CHARTS_FIXTURE_COMMITS).sort())
    expect(CHARTS_FIXTURE_SOURCE_METHODS.slice().sort()).toEqual(["capabilities_snapshot", "catalogue_snapshot", "state", "themes_snapshot"])
    for (const source of manifest.sources) expect(CHARTS_FIXTURE_SOURCE_METHODS as readonly string[]).toContain(source.method)
    expect(manifest.actions).toHaveLength(9)
    for (const action of manifest.actions) {
      expect(action.effects).toEqual(["local"])
      expect(Object.values(CHARTS_FIXTURE_COMMITS) as readonly string[]).toContain(action.preview)
      expect(Object.keys(CHARTS_FIXTURE_COMMITS) as readonly string[]).toContain(action.commit)
    }
    expect(JSON.stringify(fixture.inputs)).not.toContain("account")
    expect(JSON.stringify(fixture.state)).not.toContain("synthetic-")
  })

  test("delegates trust to the injected public factory and keeps newer-kit controls opt-in", () => {
    const captured: Json[] = []
    const defaultAgain = createFixture((spec) => {
      captured.push(spec as unknown as Json)
      return syntheticProviderFixture(spec)
    })
    expect(isTrustedSyntheticFixture(defaultAgain)).toBe(true)
    expect(captured).toHaveLength(1)
    expect(captured[0]).not.toHaveProperty("options")
    expect(captured[0]).not.toHaveProperty("mcpStatus")
    expect(Object.keys(captured[0] ?? {}).sort()).toEqual(["accounts", "answerAsk", "expectedEffects", "fetch", "inputs", "plugin", "state"])
    expect(captured[0]?.["plugin"]).toBe("charts")
    expect(captured[0]?.["accounts"]).toEqual([])
    expect(captured[0]?.["expectedEffects"]).toEqual({})
    expect(captured[0]?.["state"]).toEqual({})
    expect(captured[0]?.["inputs"]).toEqual(CHARTS_FIXTURE_INPUTS as unknown)

    // A separately supplied public factory's returned trusted identity is passed through unchanged.
    const sentinel = { kind: "external-kit-fixture", trustedBy: "caller" } as unknown as SyntheticProviderFixture
    let sentinelSpec: Json | undefined
    const returned = createFixture((spec) => {
      sentinelSpec = spec as unknown as Json
      return sentinel
    })
    expect(returned).toBe(sentinel)
    expect(isTrustedSyntheticFixture(returned)).toBe(false)
    expect(sentinelSpec?.["plugin"]).toBe("charts")
    expect(sentinelSpec?.["expectedEffects"]).toEqual({})

    const plainReturned = createFixture((spec) => ({ ...syntheticProviderFixture(spec) }) as SyntheticProviderFixture)
    expect(isTrustedSyntheticFixture(plainReturned)).toBe(false)

    const options = { theme: "dark", locale: "en-US", outDir: "outputs/synthetic-fixture" }
    const mcpStatus = { "charts-fixture": { status: "connected" as const } }
    let injectedSpec: Json | undefined
    const injected = createFixture(
      ((spec: SyntheticProviderFixtureSpec) => {
        injectedSpec = spec as unknown as Json
        return syntheticProviderFixture(spec)
      }) as (spec: SyntheticProviderFixtureSpec) => SyntheticProviderFixture,
      { options, mcpStatus },
    )
    expect(isTrustedSyntheticFixture(injected)).toBe(true)
    expect(injectedSpec?.["options"]).toEqual(options)
    expect(injectedSpec?.["mcpStatus"]).toEqual(mcpStatus)
    options.theme = "Changed Later"
    mcpStatus["charts-fixture"].status = "disabled" as never
    expect((injectedSpec?.["options"] as Json)?.["theme"]).toBe("dark")
    expect((injectedSpec?.["mcpStatus"] as Json)?.["charts-fixture"]).toEqual({ status: "connected" })

    let overloadedSpec: Json | undefined
    const overloaded = createFixture({
      options: { theme: "print" },
      mcpStatus: { "charts-fixture": { status: "disabled" } },
    })
    expect(isTrustedSyntheticFixture(overloaded)).toBe(true)
    const overloadedFactory = createFixture(
      ((spec: SyntheticProviderFixtureSpec) => {
        overloadedSpec = spec as unknown as Json
        return syntheticProviderFixture(spec)
      }) as (spec: SyntheticProviderFixtureSpec) => SyntheticProviderFixture,
      { options: { theme: "print" }, mcpStatus: { "charts-fixture": { status: "disabled" } } },
    )
    expect(isTrustedSyntheticFixture(overloadedFactory)).toBe(true)
    expect(overloadedSpec?.["options"]).toEqual({ theme: "print" })
    expect(overloadedSpec?.["mcpStatus"]).toEqual({ "charts-fixture": { status: "disabled" } })
  })

  test("rejects malformed controls and authority options without widening permissions", () => {
    const invalidControls: readonly { readonly label: string; readonly make: () => unknown }[] = [
      { label: "null controls", make: () => createFixture(null as never) },
      { label: "array controls", make: () => createFixture([] as never) },
      { label: "unknown control key", make: () => createFixture({ permission: { allow: "*" } } as never) },
      { label: "null options", make: () => createFixture({ options: null as never }) },
      { label: "array options", make: () => createFixture({ options: [] as never }) },
      { label: "access option", make: () => createFixture({ options: { access: "all" } }) },
      { label: "accounts option", make: () => createFixture({ options: { accounts: {} } }) },
      { label: "allowUntestedHost option", make: () => createFixture({ options: { allowUntestedHost: true } }) },
      { label: "execution option", make: () => createFixture({ options: { execution: {} } }) },
      { label: "authority option", make: () => createFixture({ options: { authority: { grant: "synthetic" } } }) },
      { label: "permissions option", make: () => createFixture({ options: { permissions: [] } }) },
      { label: "nested reserved option", make: () => createFixture({ options: { theme: { access: "all" } } }) },
      { label: "constructor option", make: () => createFixture({ options: { constructor: "x" } }) },
      { label: "null mcpStatus", make: () => createFixture({ mcpStatus: null as never }) },
      { label: "array mcpStatus", make: () => createFixture({ mcpStatus: [] as never }) },
      { label: "invalid mcp status", make: () => createFixture({ mcpStatus: { "charts-fixture": { status: "broken" } } as never }) },
      { label: "failed mcp status without error", make: () => createFixture({ mcpStatus: { "charts-fixture": { status: "failed" } } as never }) },
      { label: "failed mcp status with extra field", make: () => createFixture({ mcpStatus: { "charts-fixture": { status: "failed", error: "synthetic", extra: true } } as never }) },
      { label: "connected mcp status with extra field", make: () => createFixture({ mcpStatus: { "charts-fixture": { status: "connected", error: "synthetic" } } as never }) },
      { label: "forbidden mcp status name", make: () => createFixture({ mcpStatus: { constructor: { status: "connected" } } as never }) },
    ]
    for (const item of invalidControls) {
      expect(() => item.make(), item.label).toThrow(/SYNTHETIC_FIXTURE_INVALID/)
    }
  })

  test("answers only declared charts.<method> asks with their exact default-account resources", () => {
    for (const method of Object.keys(manifest.methods)) {
      const resources = chartsExpectedAskResources(method)
      expect(resources, method).toBeDefined()
      expect(chartsAnswerAsk({ action: `charts.${method}`, resources: resources!, probe: "refusal" }), method).toBe("deny")
      for (const probe of ["normal", "approval", "repeat", "uncertain"] as const) {
        expect(chartsAnswerAsk({ action: `charts.${method}`, resources: resources!, probe }), `${method} ${probe}`).toBe("approve")
      }
    }
    const before = { action: "charts.render", resources: ["default:charts.render", "default:file.read", "default:file.write"], probe: "refusal" }
    expect(chartsAnswerAsk(before as never)).toBe("deny")
    expect(before).toEqual({ action: "charts.render", resources: ["default:charts.render", "default:file.read", "default:file.write"], probe: "refusal" })

    const invalid: readonly unknown[] = [
      null,
      {},
      { action: "charts.not_a_method", resources: ["default:*"], probe: "approval" },
      { action: "other.render", resources: ["default:charts.render"], probe: "approval" },
      { action: "charts.render", resources: ["work:charts.render", "work:file.read", "work:file.write"], probe: "approval" },
      { action: "charts.render", resources: ["default:charts.render"], probe: "approval" },
      { action: "charts.render", resources: ["default:charts.render", "default:file.read", "default:file.write", "default:extra"], probe: "approval" },
      { action: "charts.render", resources: "not-a-list", probe: "approval" },
      { action: "charts.render", resources: [1], probe: "approval" },
      { action: "charts.render", resources: [""], probe: "approval" },
      { action: "charts.render", resources: ["default:charts.render", "default:file.read", "default:file.write"], probe: "bogus" },
      { action: "charts.render", resources: ["default:charts.render", "default:file.read", "default:file.write"], probe: "refusal", extra: true },
    ]
    for (const ask of invalid) {
      expect(() => chartsAnswerAsk(ask as never)).toThrow(/INPUT_INVALID/)
    }
  })

  test("the fail-closed synthetic network adapter rejects every request with no state or effect", () => {
    const state = structuredClone(CHARTS_FIXTURE_STATE) as Json
    const before = structuredClone(state)
    const effects: SyntheticEffectInput[] = []
    const context = contextFor(state, effects)
    const attempts: SyntheticFetchRequest[] = []
    const requests = [
      requestOf(),
      requestOf({ method: "POST", url: "https://example.invalid/render", body: "synthetic" }),
      requestOf({ method: "GET", url: "https://example.invalid/unexpected" }),
    ]
    for (const request of requests) {
      const frozen = structuredClone(request)
      attempts.push(frozen)
      expect(() => chartsFixtureFetch(request, context), `${request.method} ${request.url}`).toThrow(/UNAVAILABLE/)
      expect(request).toEqual(frozen)
      expect(state).toEqual(before)
      expect(effects).toEqual([])
    }
    expect(attempts).toHaveLength(3)
    expect(state).toEqual(before)
    expect(effects).toEqual([])
  })

  test("the synthetic network adapter rejects malformed requests and contexts before any effect", () => {
    const state = structuredClone(CHARTS_FIXTURE_STATE) as Json
    const effects: SyntheticEffectInput[] = []
    const context = contextFor(state, effects)
    const bad = [
      () => chartsFixtureFetch(null as never, context),
      () => chartsFixtureFetch([] as never, context),
      () => chartsFixtureFetch({ ...requestOf(), method: 1 } as never, context),
      () => chartsFixtureFetch({ ...requestOf(), method: "   " }, context),
      () => chartsFixtureFetch({ ...requestOf(), url: 1 } as never, context),
      () => chartsFixtureFetch({ ...requestOf(), url: "" }, context),
      () => chartsFixtureFetch(requestOf(), null as never),
      () => chartsFixtureFetch(requestOf(), { state, credentials: {} } as never),
      () => chartsFixtureFetch(requestOf(), { state: [], credentials: {}, recordEffect() {} } as never),
    ]
    for (const attempt of bad) {
      expect(attempt).toThrow(/SYNTHETIC_FIXTURE_INVALID/)
    }
    expect(state).toEqual({})
    expect(effects).toEqual([])
  })
})
