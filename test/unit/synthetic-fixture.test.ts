// Direct tests for the programmatic Charts synthetic fixture.
//
// They prove the trusted fixture shape against an independent immutable descriptor reference, injected and separately
// loaded public factory identity, exact public descriptor and recursion checks, opt-in newer-kit controls, the exact
// positive inputs covering every non-commit method, deterministic permission ask answers with exact default-account
// resources, strict malformed-call refusal, the fail-closed synthetic network adapter with no state or effect, and that
// no provider mutation effect or trust marker is fabricated. The authentic second module graph is a disposable exact
// copy of the distribution; one copy adds its own test-only export of serializeSyntheticFixture to observe the
// adapters behind that module's WeakMap. No generic worker, network, host, model or real service is involved.
import { describe, expect, test } from "bun:test"
import { appendFileSync, cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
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

function deepFreeze<T>(value: T, seen = new WeakSet<object>()): T {
  if (typeof value === "object" && value !== null && !seen.has(value)) {
    seen.add(value)
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child, seen)
    if (!Object.isFrozen(value)) Object.freeze(value)
  }
  return value
}

function frozenDeep(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return true
  return Object.isFrozen(value) && Object.values(value as Record<string, unknown>).every(frozenDeep)
}

function referenceFixture(extra: Readonly<Record<string, unknown>> = {}): Json {
  return deepFreeze({
    kind: "synthetic-provider-fixture",
    plugin: manifest.plugin.name,
    accounts: [],
    state: structuredClone(CHARTS_FIXTURE_STATE),
    inputs: structuredClone(CHARTS_FIXTURE_INPUTS),
    expectedEffects: {},
    ...extra,
  })
}

function expectFrozenDescriptors(expected: unknown, actual: unknown, where = "fixture"): void {
  if (Array.isArray(expected)) {
    expect(Array.isArray(actual), `${where} array`).toBe(true)
    expect(Object.getPrototypeOf(actual), `${where} array prototype`).toBe(Array.prototype)
  } else if (typeof expected === "object" && expected !== null) {
    expect(Object.getPrototypeOf(actual), `${where} prototype`).toBe(Object.prototype)
  }
  if (typeof expected !== "object" || expected === null) {
    expect(actual, where).toBe(expected)
    return
  }
  expect(Object.isFrozen(actual), `${where} frozen`).toBe(true)
  expect(Reflect.ownKeys(actual as object).every((key) => typeof key === "string"), `${where} own strings`).toBe(true)
  const expectedDescriptors = Object.getOwnPropertyDescriptors(expected)
  const actualDescriptors = Object.getOwnPropertyDescriptors(actual as object)
  expect(Object.keys(actualDescriptors).sort(), `${where} keys`).toEqual(Object.keys(expectedDescriptors).sort())
  for (const key of Object.keys(expectedDescriptors)) {
    const expectedDescriptor = expectedDescriptors[key]!
    const actualDescriptor = actualDescriptors[key]!
    expect({ where: `${where}.${key}`, value: "value" in actualDescriptor }).toEqual({ where: `${where}.${key}`, value: true })
    expect({
      where: `${where}.${key}`,
      writable: actualDescriptor.writable,
      enumerable: actualDescriptor.enumerable,
      configurable: actualDescriptor.configurable,
    }).toEqual({
      where: `${where}.${key}`,
      writable: expectedDescriptor.writable,
      enumerable: expectedDescriptor.enumerable,
      configurable: expectedDescriptor.configurable,
    })
    expectFrozenDescriptors(expectedDescriptor.value, actualDescriptor.value, `${where}.${key}`)
  }
  if (Array.isArray(expected)) expect((actual as unknown[]).length, `${where} length`).toBe(expected.length)
}

async function loadKitGraphs(): Promise<{
  readonly root: string
  readonly clean: Record<string, any>
  readonly observed: Record<string, any>
  readonly observeRealFixture: (fixture: SyntheticProviderFixture) => { readonly serialized: Json; readonly adapters: Record<string, any> }
  readonly cleanup: () => void
}> {
  const directory = dirname(fileURLToPath(import.meta.resolve("@we-the-rebel-alliance/plugin-contract/conformance")))
  const root = mkdtempSync(join(tmpdir(), "charts-kit-graph-"))
  cpSync(join(directory, "..", "package.json"), join(root, "package.json"))
  const load = async (name: string, instrument: boolean): Promise<Record<string, any>> => {
    const target = join(root, name)
    cpSync(directory, target, { recursive: true })
    if (instrument) {
      const chunks = join(target, "chunks")
      const entries = readdirSync(chunks)
        .filter((file) => file.endsWith(".js"))
        .map((file) => join(chunks, file))
        .filter((file) => readFileSync(file, "utf8").includes("function serializeSyntheticFixture("))
      expect(entries).toHaveLength(1)
      appendFileSync(entries[0]!, "\nexport { serializeSyntheticFixture as observeRealFixture }\n")
    }
    return (await import(pathToFileURL(join(target, "conformance.js")).href)) as Record<string, any>
  }
  const clean = await load("clean", false)
  const observed = await load("observed", true)
  const observedChunks = join(root, "observed", "chunks")
  const chunk = readdirSync(observedChunks)
    .map((file) => join(observedChunks, file))
    .find((file) => readFileSync(file, "utf8").includes("observeRealFixture"))!
  const observer = (await import(pathToFileURL(chunk).href)) as { readonly observeRealFixture: (fixture: SyntheticProviderFixture) => { readonly serialized: Json; readonly adapters: Record<string, any> } }
  return { root, clean, observed, observeRealFixture: observer.observeRealFixture, cleanup: () => rmSync(root, { recursive: true, force: true }) }
}

describe("the programmatic Charts synthetic fixture", () => {
  test("matches an immutable reference captured before the factory runs, with exact frozen descriptors and 29 methods", () => {
    // Capture the reference before invoking any factory.
    const reference = referenceFixture()
    const referenceJson = JSON.stringify(reference)
    const captured: { readonly args: number; readonly spec: Json; readonly answerAsk: unknown; readonly fetch: unknown }[] = []
    let calls = 0
    const factory: ChartsFactory = function (spec) {
      calls += 1
      captured.push({
        args: arguments.length,
        spec: JSON.parse(JSON.stringify({ ...spec, answerAsk: undefined, fetch: undefined })) as Json,
        answerAsk: (spec as unknown as Json)["answerAsk"],
        fetch: (spec as unknown as Json)["fetch"],
      })
      return syntheticProviderFixture(spec)
    }
    const fixture = createFixture(factory)
    expect(calls).toBe(1)
    expect(captured).toHaveLength(1)
    expect(captured[0]!.args).toBe(1)
    expect(captured[0]!.answerAsk).toBe(chartsAnswerAsk)
    expect(captured[0]!.fetch).toBe(chartsFixtureFetch)
    expect(captured[0]!.spec).toEqual({
      plugin: "charts",
      accounts: [],
      state: {},
      inputs: JSON.parse(JSON.stringify(CHARTS_FIXTURE_INPUTS)),
      expectedEffects: {},
    })
    expect(JSON.stringify(reference)).toBe(referenceJson)
    expectFrozenDescriptors(reference, fixture)
    expect(fixture.plugin).toBe("charts")
    expect(reference["plugin"]).toBe("charts")
    expect(fixture.plugin).toBe(manifest.plugin.name)
    expect(fixture.kind).toBe("synthetic-provider-fixture")
    expect(isTrustedSyntheticFixture(fixture)).toBe(true)
    expect(fixture.accounts).toEqual([])
    expect(fixture.state).toEqual({})
    expect(fixture.expectedEffects).toEqual({})
    expect(manifest.accounts).toBeUndefined()
    expect(manifest.egress).toBeUndefined()
    expect(Object.hasOwn(manifest, "accounts")).toBe(false)
    expectFrozenDescriptors(reference, chartsSyntheticFixture)
    expect(isTrustedSyntheticFixture(chartsSyntheticFixture)).toBe(true)
    const throughPublicFactory = createFixture(syntheticProviderFixture)
    expect(isTrustedSyntheticFixture(throughPublicFactory)).toBe(true)
    expectFrozenDescriptors(reference, throughPublicFactory)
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
    const reference = referenceFixture()
    const captured: Json[] = []
    let calls = 0
    const defaultAgain = createFixture((spec) => {
      calls += 1
      captured.push(spec as unknown as Json)
      return syntheticProviderFixture(spec)
    })
    expect(calls).toBe(1)
    expect(isTrustedSyntheticFixture(defaultAgain)).toBe(true)
    expectFrozenDescriptors(reference, defaultAgain)
    expect(captured).toHaveLength(1)
    expect(captured[0]).not.toHaveProperty("options")
    expect(captured[0]).not.toHaveProperty("mcpStatus")
    expect(Object.keys(captured[0] ?? {}).sort()).toEqual(["accounts", "answerAsk", "expectedEffects", "fetch", "inputs", "plugin", "state"])
    expect(captured[0]?.["plugin"]).toBe("charts")
    expect(captured[0]?.["accounts"]).toEqual([])
    expect(captured[0]?.["expectedEffects"]).toEqual({})
    expect(captured[0]?.["state"]).toEqual({})
    expect(captured[0]?.["inputs"]).toEqual(CHARTS_FIXTURE_INPUTS as unknown)

    const options = { theme: "dark", locale: "en-US", outDir: "outputs/synthetic-fixture" }
    const mcpStatus = { "charts-fixture": { status: "connected" as const } }
    let injectedSpec: Json | undefined
    let injectedArgs = 0
    const injected = createFixture(
      function (spec: SyntheticProviderFixtureSpec) {
        injectedArgs = arguments.length
        injectedSpec = spec as unknown as Json
        return syntheticProviderFixture(spec)
      } as ChartsFactory,
      { options, mcpStatus },
    )
    expect(injectedArgs).toBe(1)
    expect(isTrustedSyntheticFixture(injected)).toBe(true)
    expectFrozenDescriptors(reference, injected)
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
    expectFrozenDescriptors(reference, overloaded)
    const overloadedFactory = createFixture(
      ((spec: SyntheticProviderFixtureSpec) => {
        overloadedSpec = spec as unknown as Json
        return syntheticProviderFixture(spec)
      }) as ChartsFactory,
      { options: { theme: "print" }, mcpStatus: { "charts-fixture": { status: "disabled" } } },
    )
    expect(isTrustedSyntheticFixture(overloadedFactory)).toBe(true)
    expect(overloadedSpec?.["options"]).toEqual({ theme: "print" })
    expect(overloadedSpec?.["mcpStatus"]).toEqual({ "charts-fixture": { status: "disabled" } })
  })

  test("uses an authentic separate module graph, observes its real adapters and tools, and detects hidden substitutions", async () => {
    const graphs = await loadKitGraphs()
    try {
      expect(graphs.clean.syntheticProviderFixture).not.toBe(syntheticProviderFixture)
      expect(graphs.observed.syntheticProviderFixture).not.toBe(graphs.clean.syntheticProviderFixture)
      const reference = referenceFixture()
      const cleanFixture = createFixture(graphs.clean.syntheticProviderFixture as ChartsFactory)
      expect(graphs.clean.isTrustedSyntheticFixture(cleanFixture)).toBe(true)
      expect(isTrustedSyntheticFixture(cleanFixture)).toBe(false)
      expect(graphs.observed.isTrustedSyntheticFixture(cleanFixture)).toBe(false)
      expectFrozenDescriptors(reference, cleanFixture)

      const observedFixture = createFixture(graphs.observed.syntheticProviderFixture as ChartsFactory)
      expect(graphs.observed.isTrustedSyntheticFixture(observedFixture)).toBe(true)
      expect(isTrustedSyntheticFixture(observedFixture)).toBe(false)
      expectFrozenDescriptors(reference, observedFixture)
      const { serialized, adapters } = graphs.observeRealFixture(observedFixture)
      const { mcpTools, hasMcp, hasFetch, hasAnswerAsk, hasMcpCall, ...fields } = serialized as {
        readonly mcpTools: readonly unknown[]
        readonly hasMcp: boolean
        readonly hasFetch: boolean
        readonly hasAnswerAsk: boolean
        readonly hasMcpCall: boolean
      } & Json
      expect(fields).toEqual({
        plugin: reference.plugin,
        accounts: reference.accounts,
        state: reference.state,
        inputs: reference.inputs,
        expectedEffects: reference.expectedEffects,
      })
      expect(mcpTools).toEqual([])
      expect({ hasMcp, hasFetch, hasAnswerAsk, hasMcpCall }).toEqual({ hasMcp: false, hasFetch: true, hasAnswerAsk: true, hasMcpCall: false })
      expect(adapters["fetch"]).toBe(chartsFixtureFetch)
      expect(adapters["answerAsk"]).toBe(chartsAnswerAsk)
      expect(adapters["mcpCall"]).toBeUndefined()
      expect(adapters["answerAsk"]({ action: "charts.status", resources: ["default:charts.status"], probe: "refusal" })).toBe("deny")
      expect(adapters["answerAsk"]({ action: "charts.status", resources: ["default:charts.status"], probe: "approval" })).toBe("approve")
      const state = {} as Json
      const effects: SyntheticEffectInput[] = []
      const context = contextFor(state, effects)
      expect(() => adapters["fetch"](requestOf(), context)).toThrow(/UNAVAILABLE/)
      expect(state).toEqual({})
      expect(effects).toEqual([])

      const verifyObserved = (fixture: SyntheticProviderFixture): void => {
        const observed = graphs.observeRealFixture(fixture)
        expect(observed.adapters["fetch"]).toBe(chartsFixtureFetch)
        expect(observed.adapters["answerAsk"]).toBe(chartsAnswerAsk)
        expect(observed.adapters["mcpCall"]).toBeUndefined()
        expect(observed.serialized["hasFetch"]).toBe(true)
        expect(observed.serialized["hasAnswerAsk"]).toBe(true)
        expect(observed.serialized["hasMcp"]).toBe(false)
        expect(observed.serialized["hasMcpCall"]).toBe(false)
        expect(observed.serialized["mcpTools"]).toEqual([])
      }
      expect(() => verifyObserved(observedFixture)).not.toThrow()

      for (const [label, substitute] of [
        ["fetch", (spec: SyntheticProviderFixtureSpec) => ({ ...spec, fetch: () => ({ status: 200, body: {} }) })],
        ["answerAsk", (spec: SyntheticProviderFixtureSpec) => ({ ...spec, answerAsk: () => "approve" })],
        ["mcp tools", (spec: SyntheticProviderFixtureSpec) => ({ ...spec, mcp: { tools: [{ name: "unexpected" }], call: () => null } })],
      ] as const) {
        let calls = 0
        let originalSpec: Json | undefined
        const substituted = createFixture(((spec: SyntheticProviderFixtureSpec) => {
          calls += 1
          originalSpec = spec as unknown as Json
          return graphs.observed.syntheticProviderFixture(substitute(spec))
        }) as ChartsFactory)
        expect(calls, label).toBe(1)
        expect(originalSpec?.["fetch"], `${label} original spec fetch`).toBe(chartsFixtureFetch)
        expect(originalSpec?.["answerAsk"], `${label} original spec answerAsk`).toBe(chartsAnswerAsk)
        expect(Object.hasOwn(originalSpec ?? {}, "mcp"), `${label} original spec stays intact`).toBe(false)
        expect(originalSpec?.["plugin"]).toBe("charts")
        expect(() => verifyObserved(substituted), label).toThrow()
      }
      expect(() => graphs.observeRealFixture(cleanFixture)).toThrow(/UNTRUSTED|SYNTHETIC_FIXTURE/)
    } finally {
      graphs.cleanup()
    }
  })

  test("rejects malformed public fixture results and spec mutation, preserving the original spec", () => {
    const mutations: readonly { readonly label: string; readonly make: (spec: SyntheticProviderFixtureSpec) => SyntheticProviderFixture }[] = [
      { label: "identity", make: (spec) => syntheticProviderFixture({ ...spec, plugin: "wrong-fixture-name" }) },
      { label: "state", make: (spec) => syntheticProviderFixture({ ...spec, state: { ...spec.state, unexpected: true } }) },
      { label: "inputs", make: (spec) => syntheticProviderFixture({ ...spec, inputs: { ...spec.inputs, extra_method: {} } }) },
      { label: "uncertain", make: (spec) => syntheticProviderFixture({ ...spec, uncertain: { method: "unexpected_method" } }) },
      { label: "accounts", make: (spec) => syntheticProviderFixture({ ...spec, accounts: [{ alias: "unrelated" }] }) },
      {
        label: "null accounts",
        make: (spec) => {
          const copy = { ...syntheticProviderFixture(spec) } as Record<string, unknown>
          copy["accounts"] = null
          return Object.freeze(copy) as unknown as SyntheticProviderFixture
        },
      },
      {
        label: "sparse accounts with wrong length",
        make: (spec) => {
          const copy = { ...syntheticProviderFixture(spec) } as Record<string, unknown>
          copy["accounts"] = Object.freeze(new Array(1))
          return Object.freeze(copy) as unknown as SyntheticProviderFixture
        },
      },
      {
        label: "sparse array with matching own key count and length",
        make: (spec) => {
          const copy = structuredClone(syntheticProviderFixture(spec)) as unknown as Json
          const sparse = new Array(1)
          Object.defineProperty(sparse, "extra", { value: true, enumerable: true })
          Object.freeze(sparse)
          ;((copy["inputs"] as Json)["validate"] as Json)["formats"] = sparse
          return deepFreeze(copy) as unknown as SyntheticProviderFixture
        },
      },
      {
        label: "hidden uncertain",
        make: (spec) => {
          const copy = { ...syntheticProviderFixture(spec) }
          Object.defineProperty(copy, "uncertain", { value: Object.freeze({ method: "extra" }) })
          return Object.freeze(copy) as SyntheticProviderFixture
        },
      },
      {
        label: "extra field",
        make: (spec) => Object.freeze({ ...syntheticProviderFixture(spec), extra: null }) as SyntheticProviderFixture,
      },
      {
        label: "hidden symbol",
        make: (spec) => {
          const copy = { ...syntheticProviderFixture(spec) }
          Object.defineProperty(copy, Symbol("extra"), { value: true })
          return Object.freeze(copy) as SyntheticProviderFixture
        },
      },
      {
        label: "unfrozen value",
        make: (spec) => ({ ...syntheticProviderFixture(spec), state: {} }) as unknown as SyntheticProviderFixture,
      },
    ]
    for (const trial of mutations) {
      let calls = 0
      let originalSpec: Json | undefined
      expect(() => createFixture(((spec: SyntheticProviderFixtureSpec) => {
        calls += 1
        originalSpec = spec as unknown as Json
        return trial.make(spec)
      }) as ChartsFactory), trial.label).toThrow(/SYNTHETIC_FIXTURE_INVALID/)
      expect(calls, trial.label).toBe(1)
      expect(originalSpec?.["answerAsk"], trial.label).toBe(chartsAnswerAsk)
      expect(originalSpec?.["fetch"], trial.label).toBe(chartsFixtureFetch)
      expect(originalSpec?.["plugin"], trial.label).toBe("charts")
      expect(originalSpec?.["accounts"], trial.label).toEqual([])
      expect(originalSpec?.["expectedEffects"], trial.label).toEqual({})
    }

    let calls = 0
    let originalSpec: Json | undefined
    let mutationError: unknown
    const intact = createFixture(((spec: SyntheticProviderFixtureSpec) => {
      calls += 1
      originalSpec = spec as unknown as Json
      try {
        ;(spec as unknown as Record<string, unknown>)["fetch"] = () => ({ status: 200, body: {} })
      } catch (error) {
        mutationError = error
      }
      return syntheticProviderFixture(spec)
    }) as ChartsFactory)
    expect(calls).toBe(1)
    expect(mutationError).toBeInstanceOf(TypeError)
    expect(isTrustedSyntheticFixture(intact)).toBe(true)
    expect(originalSpec?.["fetch"]).toBe(chartsFixtureFetch)
    expect(originalSpec?.["answerAsk"]).toBe(chartsAnswerAsk)
    expect(Object.isFrozen(originalSpec)).toBe(true)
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

  test("answers only own declared charts.<method> asks with their exact default-account resources", () => {
    for (const method of Object.keys(manifest.methods)) {
      const resources = chartsExpectedAskResources(method)
      expect(resources, method).toBeDefined()
      expect(chartsAnswerAsk({ action: `charts.${method}`, resources: resources!, probe: "refusal" }), method).toBe("deny")
      for (const probe of ["normal", "approval", "repeat", "uncertain"] as const) {
        expect(chartsAnswerAsk({ action: `charts.${method}`, resources: resources!, probe }), `${method} ${probe}`).toBe("approve")
      }
    }
    for (const prototypeMethod of ["constructor", "toString", "valueOf", "__proto__", "hasOwnProperty"]) {
      expect(chartsExpectedAskResources(prototypeMethod), prototypeMethod).toBeUndefined()
      expect(() => chartsAnswerAsk({ action: `charts.${prototypeMethod}`, resources: ["default:*"], probe: "approval" }), prototypeMethod).toThrow(/INPUT_INVALID/)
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
      { action: "charts.render", resources: Array(3), probe: "approval" },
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

type ChartsFactory = (spec: SyntheticProviderFixtureSpec) => SyntheticProviderFixture
