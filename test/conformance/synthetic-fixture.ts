/**
 * The programmatic Charts synthetic fixture for plugin-contract conformance.
 *
 * Charts is a local, tools-only plugin: it declares no accounts, no provider, no MCP tools and no network. Its nine
 * mutations are local file writes (and two in-memory session theme writes), so this fixture deliberately keeps
 * `accounts`, `state` and `expectedEffects` empty rather than fabricating provider state or provider effects. The
 * fixture supplies exact positive inputs for the twenty methods that take independent input (eleven reads and nine
 * previews), a deterministic answer to every declared charts.<method> permission ask, and a fail-closed synthetic
 * network adapter that rejects every request before changing state or recording an effect.
 *
 * `createFixture(factory = syntheticProviderFixture)` builds the fixture through the caller's public factory, so the
 * fixture and a separate `runConformance` share that kit's own trust identity. Newer-kit `options` and `mcpStatus`
 * controls are opt-in and passed through only when supplied; authority and execution options are refused. Pinned
 * contract v0.8.3 has no local-file effect transport, so direct packed-entry tests beside this fixture prove the local
 * state transitions, permissions, replays and refusals; no generic provider conformance check or release
 * qualification is claimed here.
 */
import {
  syntheticProviderFixture,
  type SyntheticAsk,
  type SyntheticAskDecision,
  type SyntheticFetchRequest,
  type SyntheticFetchResponse,
  type SyntheticProviderContext,
  type SyntheticProviderFixture,
  type SyntheticProviderFixtureSpec,
} from "@we-the-rebel-alliance/plugin-contract/conformance"
import { manifest } from "../../src/manifest.js"

const plain = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)

function deepFreeze<T>(value: T, seen = new WeakSet<object>()): T {
  if (typeof value === "object" && value !== null && !seen.has(value)) {
    seen.add(value)
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child, seen)
    if (!Object.isFrozen(value)) Object.freeze(value)
  }
  return value
}

function invalidFixture(what: string): never {
  throw new Error(`SYNTHETIC_FIXTURE_INVALID: ${what}. Next step: return the exact frozen fixture data from the supplied syntheticProviderFixture factory.`)
}

function exactFrozenValue(expected: unknown, actual: unknown, where: string): void {
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || !Object.isFrozen(actual)) invalidFixture(`${where} must be a frozen array`)
    const keys = Reflect.ownKeys(actual)
    if (keys.length !== expected.length + 1 || !keys.includes("length")) invalidFixture(`${where} has unexpected own keys`)
    const length = Object.getOwnPropertyDescriptor(actual, "length")
    if (length === undefined || length.writable !== false || length.enumerable !== false || length.configurable !== false) {
      invalidFixture(`${where}.length has an unexpected descriptor`)
    }
    if (length.value !== expected.length) invalidFixture(`${where} has the wrong length`)
    for (let index = 0; index < expected.length; index += 1) {
      const key = String(index)
      if (!Object.hasOwn(actual, key)) invalidFixture(`${where} must be dense and own every index`)
      const descriptor = Object.getOwnPropertyDescriptor(actual, key)
      if (descriptor === undefined || !("value" in descriptor) || descriptor.writable !== false || descriptor.enumerable !== true || descriptor.configurable !== false) {
        invalidFixture(`${where}[${index}] has an unexpected descriptor`)
      }
      exactFrozenValue(expected[index], descriptor.value, `${where}[${index}]`)
    }
    return
  }
  if (plain(expected)) {
    if (!plain(actual) || Object.getPrototypeOf(actual) !== Object.prototype || !Object.isFrozen(actual)) {
      invalidFixture(`${where} must be a frozen plain object`)
    }
    const expectedKeys = Object.keys(expected)
    const actualKeys = Reflect.ownKeys(actual)
    if (actualKeys.length !== expectedKeys.length || actualKeys.some((key) => typeof key !== "string" || !Object.hasOwn(expected, key))) {
      invalidFixture(`${where} has unexpected own keys`)
    }
    for (const key of expectedKeys) {
      const descriptor = Object.getOwnPropertyDescriptor(actual, key)
      if (descriptor === undefined || !("value" in descriptor) || descriptor.writable !== false || descriptor.enumerable !== true || descriptor.configurable !== false) {
        invalidFixture(`${where}.${key} has an unexpected descriptor`)
      }
      exactFrozenValue(expected[key], descriptor.value, `${where}.${key}`)
    }
    return
  }
  if (!Object.is(expected, actual)) invalidFixture(`${where} does not match the independent fixture reference`)
}

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype", "toJSON"])
const RESERVED_OPTIONS = new Set([
  "access",
  "accounts",
  "allowUntestedHost",
  "authority",
  "execution",
  "grant",
  "grants",
  "permissions",
  "principal",
])
const ASK_PROBES = new Set(["normal", "refusal", "approval", "repeat", "uncertain"])

/** The eleven read methods that take independent input. */
export const CHARTS_FIXTURE_READ_METHODS = deepFreeze([
  "capabilities",
  "capabilities_snapshot",
  "catalogue",
  "catalogue_snapshot",
  "recommend",
  "state",
  "status",
  "theme_get",
  "themes",
  "themes_snapshot",
  "validate",
] as const)

/** The nine planning methods; their commits take only the planId the host mints. */
export const CHARTS_FIXTURE_PLAN_METHODS = deepFreeze([
  "plan_board",
  "plan_diagram",
  "plan_quick",
  "plan_render",
  "plan_table",
  "plan_theme_clear",
  "plan_theme_save",
  "plan_theme_sync",
  "plan_update",
] as const)

/** The nine commit methods, each paired with the planning method it commits. */
export const CHARTS_FIXTURE_COMMITS = deepFreeze({
  board: "plan_board",
  diagram: "plan_diagram",
  quick: "plan_quick",
  render: "plan_render",
  table: "plan_table",
  theme_clear: "plan_theme_clear",
  theme_save: "plan_theme_save",
  theme_sync: "plan_theme_sync",
  update: "plan_update",
} as const)

/** The four snapshot source methods Charts declares. */
export const CHARTS_FIXTURE_SOURCE_METHODS = deepFreeze(["state", "themes_snapshot", "catalogue_snapshot", "capabilities_snapshot"] as const)

const SYNTHETIC_ROWS = [
  { category: "Atlas", value: 42, note: null },
  { category: "Borealis", value: 31 },
  { category: "Cinder", value: 18 },
  { category: "Delta", value: 27 },
] as const

const BAR_SPEC = {
  mark: "bar",
  encoding: {
    x: { field: "category", type: "nominal" },
    y: { field: "value", type: "quantitative" },
  },
} as const

/** Exact positive inputs for every method with independent input: eleven reads and nine previews. */
export const CHARTS_FIXTURE_INPUTS: Readonly<Record<string, Readonly<Record<string, unknown>>>> = deepFreeze({
  status: Object.freeze({}),
  state: Object.freeze({}),
  themes_snapshot: Object.freeze({}),
  catalogue_snapshot: Object.freeze({}),
  capabilities_snapshot: Object.freeze({}),
  validate: Object.freeze({
    spec: structuredClone(BAR_SPEC),
    data: Object.freeze({ rows: structuredClone(SYNTHETIC_ROWS) }),
    formats: Object.freeze(["svg"]),
    inspect: false,
    name: "charts-fixture-validate",
  }),
  recommend: Object.freeze({
    request: "Compare value across categories",
    data: Object.freeze({ rows: structuredClone(SYNTHETIC_ROWS) }),
    medium: "report",
    detail: "compact",
  }),
  capabilities: Object.freeze({}),
  catalogue: Object.freeze({ id: "bar" }),
  themes: Object.freeze({ name: "light" }),
  theme_get: Object.freeze({}),
  plan_render: Object.freeze({
    spec: structuredClone(BAR_SPEC),
    data: Object.freeze({ rows: structuredClone(SYNTHETIC_ROWS) }),
    title: "Synthetic fixture render",
    name: "charts-fixture-render",
    formats: Object.freeze(["svg"]),
    inspect: false,
    outDir: ".tmp/charts-fixture/render",
  }),
  plan_quick: Object.freeze({
    type: "bar",
    data: Object.freeze({ rows: structuredClone(SYNTHETIC_ROWS) }),
    x: "category",
    y: "value",
    title: "Synthetic fixture quick",
    name: "charts-fixture-quick",
    formats: Object.freeze(["svg"]),
    inspect: false,
    outDir: ".tmp/charts-fixture/quick",
  }),
  plan_update: Object.freeze({
    documentPath: "fixtures/update-source.chart.json",
    expectedRevision: "sha256:7e612e21b31b64a85907fcd63bf75ab365df48512cf687f426398e4d8329d330",
    patch: Object.freeze({}),
    formats: Object.freeze(["svg"]),
    inspect: false,
    outDir: ".tmp/charts-fixture/update",
  }),
  plan_board: Object.freeze({
    board: Object.freeze({
      version: 1,
      title: "Synthetic fixture board",
      datasets: Object.freeze({
        rows: Object.freeze({ rows: structuredClone(SYNTHETIC_ROWS) }),
      }),
      panels: Object.freeze([
        Object.freeze({
          id: "value",
          title: "Value",
          dataset: "rows",
          chart: Object.freeze({ quick: Object.freeze({ type: "bar", x: "category", y: "value" }) }),
        }),
      ]),
    }),
    name: "charts-fixture-board",
    inspect: false,
    outDir: ".tmp/charts-fixture/board",
  }),
  plan_table: Object.freeze({
    data: Object.freeze({ rows: structuredClone(SYNTHETIC_ROWS) }),
    columns: Object.freeze([Object.freeze({ field: "category" }), Object.freeze({ field: "value" })]),
    title: "Synthetic fixture table",
    name: "charts-fixture-table",
    formats: Object.freeze(["svg"]),
    inspect: false,
    outDir: ".tmp/charts-fixture/table",
  }),
  plan_diagram: Object.freeze({
    dsl: "flowchart LR\n  a[Start] --> b[Done]",
    name: "charts-fixture-diagram",
    formats: Object.freeze(["svg"]),
    inspect: false,
    outDir: ".tmp/charts-fixture/diagram",
  }),
  plan_theme_save: Object.freeze({
    name: "charts-fixture-theme",
    theme: Object.freeze({ extends: "light" }),
  }),
  plan_theme_sync: Object.freeze({ theme: "light" }),
  plan_theme_clear: Object.freeze({}),
})

/** Charts owns no provider state; local file and session state is observed on the disposable workspace instead. */
export const CHARTS_FIXTURE_STATE: Readonly<Record<string, unknown>> = deepFreeze({})

/** One OpenCode 2.6.7 MCP status shape, compatible with newer-kit `mcpStatus` controls. Charts has no MCP server. */
export type ChartsFixtureMcpStatus =
  | { readonly status: "connected" }
  | { readonly status: "pending" }
  | { readonly status: "disabled" }
  | { readonly status: "failed"; readonly error: string }
  | { readonly status: "needs_auth"; readonly error: string }

/** Newer-kit controls kept compatible with the pinned factory; they are passed through only when supplied. */
export interface ChartsFixtureControls {
  /** Plugin-specific non-secret options; authority and execution fields stay refused. */
  readonly options?: Readonly<Record<string, unknown>> | undefined
  /** Controlled MCP server status per configured server name; present for newer-kit compatibility only. */
  readonly mcpStatus?: Readonly<Record<string, ChartsFixtureMcpStatus>> | undefined
}

export type ChartsFixtureFactory = (spec: SyntheticProviderFixtureSpec) => SyntheticProviderFixture

interface ExtendedChartsFixtureSpec extends SyntheticProviderFixtureSpec {
  readonly options?: Readonly<Record<string, unknown>> | undefined
  readonly mcpStatus?: Readonly<Record<string, ChartsFixtureMcpStatus>> | undefined
}

function checkOptions(value: unknown, where: string): void {
  if (!plain(value)) throw new Error(`SYNTHETIC_FIXTURE_INVALID: ${where} must be an object`)
  for (const [key, item] of Object.entries(value)) {
    if (RESERVED_OPTIONS.has(key)) throw new Error(`SYNTHETIC_FIXTURE_INVALID: ${where}.${key} is reserved and cannot be supplied by the fixture`)
    if (FORBIDDEN_KEYS.has(key)) throw new Error(`SYNTHETIC_FIXTURE_INVALID: ${where}.${key} is a forbidden key`)
    if (plain(item)) checkOptions(item, `${where}.${key}`)
    if (Array.isArray(item)) for (const entry of item) if (plain(entry)) checkOptions(entry, `${where}.${key}`)
  }
}

function checkControls(controls: unknown): ChartsFixtureControls {
  if (!plain(controls)) throw new Error("SYNTHETIC_FIXTURE_INVALID: the fixture controls must be an object")
  for (const key of Object.keys(controls)) {
    if (key !== "options" && key !== "mcpStatus") throw new Error(`SYNTHETIC_FIXTURE_INVALID: controls has unknown field ${key}`)
  }
  if (controls["options"] !== undefined) checkOptions(controls["options"], "options")
  const mcpStatus = controls["mcpStatus"]
  if (mcpStatus !== undefined) {
    if (!plain(mcpStatus)) throw new Error("SYNTHETIC_FIXTURE_INVALID: mcpStatus must be a map")
    for (const [name, status] of Object.entries(mcpStatus)) {
      if (FORBIDDEN_KEYS.has(name)) throw new Error(`SYNTHETIC_FIXTURE_INVALID: mcpStatus.${name} is a forbidden key`)
      if (!plain(status)) throw new Error(`SYNTHETIC_FIXTURE_INVALID: mcpStatus.${name} must be an object`)
      for (const key of Object.keys(status)) {
        if (FORBIDDEN_KEYS.has(key)) throw new Error(`SYNTHETIC_FIXTURE_INVALID: mcpStatus.${name}.${key} is a forbidden key`)
        if (key !== "status" && key !== "error") throw new Error(`SYNTHETIC_FIXTURE_INVALID: mcpStatus.${name} carries an unexpected field`)
      }
      const kind = status["status"]
      if (kind !== "connected" && kind !== "pending" && kind !== "disabled" && kind !== "failed" && kind !== "needs_auth") {
        throw new Error(`SYNTHETIC_FIXTURE_INVALID: mcpStatus.${name}.status is invalid`)
      }
      if (kind === "failed" || kind === "needs_auth") {
        if (typeof status["error"] !== "string" || status["error"].trim() === "") {
          throw new Error(`SYNTHETIC_FIXTURE_INVALID: mcpStatus.${name}.error is required`)
        }
      } else if (Object.keys(status).length !== 1) {
        throw new Error(`SYNTHETIC_FIXTURE_INVALID: mcpStatus.${name} must carry only status`)
      }
    }
  }
  return controls as ChartsFixtureControls
}

/** The exact default-account resources the plugin register asserts for one declared method. */
export function chartsExpectedAskResources(method: string): readonly string[] | undefined {
  if (method.startsWith("mcp:") || !Object.hasOwn(manifest.methods, method)) return undefined
  const item = manifest.methods[method]
  if (item === undefined) return undefined
  const operations = item.operations ?? []
  return operations.length === 0 ? ["default:*"] : operations.map((operation) => `default:${operation}`)
}

/**
 * The deterministic fake person's answer to a Charts permission ask: a refusal probe denies and every other valid
 * probe approves. Foreign actions, unknown methods, a wrong account resource, missing resources or extra fields are
 * refused rather than silently approved.
 */
export function chartsAnswerAsk(ask: SyntheticAsk): SyntheticAskDecision {
  if (!plain(ask)) throw new Error("INPUT_INVALID: a permission ask must be an object. Next step: pass a charts.<method> ask.")
  for (const key of Object.keys(ask)) {
    if (key !== "action" && key !== "resources" && key !== "probe") {
      throw new Error(`INPUT_INVALID: a charts permission ask does not accept field ${key}. Next step: pass only action, resources and probe.`)
    }
  }
  const action = ask["action"]
  if (typeof action !== "string" || !action.startsWith("charts.")) {
    throw new Error(`INPUT_INVALID: the charts fixture answers only charts.<method> asks, not ${String(action)}. Next step: ask a declared charts method.`)
  }
  const method = action.slice("charts.".length)
  const expectedResources = chartsExpectedAskResources(method)
  if (expectedResources === undefined) {
    throw new Error(`INPUT_INVALID: the charts fixture has no declared method ${action}. Next step: ask a declared charts method.`)
  }
  const resources = ask["resources"]
  if (!Array.isArray(resources) || resources.length !== expectedResources.length) {
    throw new Error(
      `INPUT_INVALID: the ${action} ask resources are ${JSON.stringify(resources)}, not ${JSON.stringify(expectedResources)}. Next step: use the default account and the method's declared operations.`,
    )
  }
  for (let index = 0; index < expectedResources.length; index += 1) {
    if (!Object.hasOwn(resources, index)) {
      throw new Error(`INPUT_INVALID: a ${action} ask must list every resource at its own dense index. Next step: fix the permission ask.`)
    }
    const resource = resources[index]
    if (typeof resource !== "string" || resource.trim() === "") {
      throw new Error(`INPUT_INVALID: a ${action} ask must list non-empty string resources. Next step: fix the permission ask.`)
    }
    if (resource !== expectedResources[index]) {
      throw new Error(
        `INPUT_INVALID: the ${action} ask resources are ${JSON.stringify(resources)}, not ${JSON.stringify(expectedResources)}. Next step: use the default account and the method's declared operations.`,
      )
    }
  }
  const probe = ask["probe"]
  if (typeof probe !== "string" || !ASK_PROBES.has(probe)) {
    throw new Error(`INPUT_INVALID: the charts fixture has no ask probe ${JSON.stringify(probe)}. Next step: use a declared ask probe.`)
  }
  return probe === "refusal" ? "deny" : "approve"
}

/**
 * Fail-closed synthetic network adapter: Charts capability methods never call a provider or the network, so any fetch
 * is an unexpected attempt. It throws before touching state or recording an effect.
 */
export function chartsFixtureFetch(request: SyntheticFetchRequest, context: SyntheticProviderContext): SyntheticFetchResponse {
  if (!plain(request) || typeof request["method"] !== "string" || request["method"].trim() === "" || typeof request["url"] !== "string" || request["url"].trim() === "") {
    throw new Error("SYNTHETIC_FIXTURE_INVALID: the charts fetch adapter needs a request with method and url. Next step: pass a fetch request.")
  }
  if (!plain(context) || typeof context["recordEffect"] !== "function" || !plain(context["state"])) {
    throw new Error("SYNTHETIC_FIXTURE_INVALID: the charts fetch adapter needs a fixture context. Next step: pass the conformance context.")
  }
  throw new Error(
    `UNAVAILABLE: the charts capability fixture allows no network request (${request["method"]} ${request["url"]}). Next step: keep outputs local under the workspace output folder; Charts has no provider or network.`,
  )
}

function baseReference(): Record<string, unknown> {
  return {
    kind: "synthetic-provider-fixture",
    plugin: manifest.plugin.name,
    accounts: [],
    state: structuredClone(CHARTS_FIXTURE_STATE),
    inputs: structuredClone(CHARTS_FIXTURE_INPUTS) as Record<string, Record<string, unknown>>,
    expectedEffects: {},
  }
}

/**
 * Build the exact fixture with any public syntheticProviderFixture factory. Passing a newer contract's factory lets a
 * separate runConformance exercise this same fixture without changing the repository's pinned dependency. Newer-kit
 * `options` and `mcpStatus` controls are opt-in: no authority options are added by default.
 */
export function createFixture(options?: ChartsFixtureControls): SyntheticProviderFixture
export function createFixture(factory?: ChartsFixtureFactory, controls?: ChartsFixtureControls): SyntheticProviderFixture
export function createFixture(
  factoryOrControls: ChartsFixtureFactory | ChartsFixtureControls = syntheticProviderFixture,
  maybeControls: ChartsFixtureControls = {},
): SyntheticProviderFixture {
  const factory = typeof factoryOrControls === "function" ? factoryOrControls : syntheticProviderFixture
  const controls = checkControls(typeof factoryOrControls === "function" ? maybeControls : factoryOrControls)
  const options = controls.options === undefined ? undefined : structuredClone(controls.options)
  const mcpStatus = controls.mcpStatus === undefined ? undefined : structuredClone(controls.mcpStatus)
  // Capture the independent public reference and the spec before invoking the caller's factory.
  const base = deepFreeze(baseReference())
  const newer = deepFreeze({
    ...baseReference(),
    options: options ?? {},
    mcpStatus: mcpStatus ?? {},
  })
  const spec: ExtendedChartsFixtureSpec = deepFreeze({
    plugin: manifest.plugin.name,
    accounts: [],
    state: structuredClone(CHARTS_FIXTURE_STATE),
    inputs: structuredClone(CHARTS_FIXTURE_INPUTS) as Record<string, Record<string, unknown>>,
    expectedEffects: {},
    answerAsk: chartsAnswerAsk,
    fetch: chartsFixtureFetch,
    ...(options === undefined ? {} : { options: structuredClone(options) }),
    ...(mcpStatus === undefined ? {} : { mcpStatus: structuredClone(mcpStatus) }),
  })
  const specData = () => JSON.stringify({
    plugin: spec.plugin,
    accounts: spec.accounts,
    state: spec.state,
    inputs: spec.inputs,
    expectedEffects: spec.expectedEffects,
    ...(Object.hasOwn(spec, "options") ? { options: spec.options } : {}),
    ...(Object.hasOwn(spec, "mcpStatus") ? { mcpStatus: spec.mcpStatus } : {}),
  })
  const expectedKeys = Object.keys(spec).sort()
  const before = specData()
  const result = factory(spec as SyntheticProviderFixtureSpec)
  if (spec.answerAsk !== chartsAnswerAsk || spec.fetch !== chartsFixtureFetch) invalidFixture("the factory changed the spec adapters")
  const afterKeys = Reflect.ownKeys(spec)
  if (afterKeys.length !== expectedKeys.length || afterKeys.some((key) => typeof key !== "string" || !expectedKeys.includes(key))) {
    invalidFixture("the factory changed the spec fields")
  }
  if (Object.hasOwn(spec, "options") !== (options !== undefined) || Object.hasOwn(spec, "mcpStatus") !== (mcpStatus !== undefined)) {
    invalidFixture("the factory changed the spec controls")
  }
  if (specData() !== before) invalidFixture("the factory mutated the spec data")
  if (!plain(result)) invalidFixture("the factory must return a trusted synthetic provider fixture object")
  const keys = Reflect.ownKeys(result)
  if (keys.some((key) => typeof key !== "string")) invalidFixture("the fixture has an unexpected symbol property")
  const hasOptions = keys.includes("options")
  const hasMcpStatus = keys.includes("mcpStatus")
  if (hasOptions !== hasMcpStatus) invalidFixture("the fixture must carry both options and mcpStatus or neither")
  exactFrozenValue(hasOptions ? newer : base, result, "fixture")
  return result as SyntheticProviderFixture
}

/** The trusted programmatic fixture, consumable by the public conformance surface. */
export const chartsSyntheticFixture: SyntheticProviderFixture = createFixture()
