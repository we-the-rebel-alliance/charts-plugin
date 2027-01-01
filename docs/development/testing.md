# Testing

The repository has one local entry point, `npm run check`, which runs every stage in order and stops at the first
failure. CI calls the reusable plugin check and also runs `node scripts/check.mjs record browser evals host pack` in its
`suites` job.

## Set up

```sh
npm ci
npx playwright-core install --only-shell chromium   # once; on Linux add --with-deps
npm run check
```

Node 24 is what CI uses, with the runner's own Bun, 1.4.5 or newer; Bun 1.4.4 or newer runs the same
stages locally. The browser stage needs playwright-core's headless Chromium, at the build the exact
`playwright-core` version in `package-lock.json` pins.

## The stages

| Stage | Checks |
|---|---|
| `bundle` | Writes `dist/`: the entry, the lazy renderer, the worker, the TUI and the browser runtimes. |
| `typecheck` | `tsc` over the repository; an unused local or parameter is an error. |
| `kit` | `plugin-kit check`: conformance T0 and T1, the doc file set, forbidden text and no bundled kit. |
| `brand` | No product name in the docs, skills, source, tests, scripts or changelog. |
| `record` | The conformance fixture holds no secret or personal data. |
| `unit` | The unit suites in `test/` and `test/unit/`. |
| `browser` | Interactive HTML made through the built plugin in headless Chromium: each page starts under its own CSP with no violation and no request. |
| `evals` | Every catalogue example renders to a checked picture, and the advice gates hold against the committed baseline. |
| `host` | A stock OpenCode 2.6.7 binary loads the built plugin from a local path. |
| `pack` | The packed package holds what it should. |

A stage never skips in CI. A missing Chromium or a missing host binary fails the run, because a release that did not run
is not evidence.

`npm test` runs the presentation check (`node scripts/check-presentation.mjs`) before the unit stage; it resolves the
packed icons and metadata and renders the neutral and branded views offline though it is not part of the default
`npm run check` order. It can also be run alone with `node scripts/check.mjs presentation`.

## Programmatic synthetic provider fixture

`test/conformance/synthetic-fixture.ts` exports `createFixture(factory = syntheticProviderFixture)` with an optional
newer-kit controls overload for `options` and `mcpStatus`. An injected matching public factory keeps that factory's own
trust identity for a separate `runConformance`, while the repository's pinned contract still constructs and measures the
fixture locally. Reserved authority and execution options are refused. Charts declares no accounts, no provider, no MCP
tool and no network, so `accounts` is empty, `state` is empty and `expectedEffects` is empty: local file writes and
in-memory session theme writes are not provider mutations and no generic provider effect is fabricated. The fixture
supplies exact positive inputs for the eleven reads and nine previews, a deterministic answer to every declared
`charts.<method>` permission ask with its exact default-account resources, and a fail-closed synthetic network adapter
that refuses every request without changing state or recording an effect. Commits take only the planId the register
mints, so they have no independent fixture input.

`test/unit/synthetic-fixture.test.ts` proves the trusted fixture shape against an immutable reference captured before
the factory runs, with exact own data descriptors, exact array lengths and dense own indices, recursive freezing,
plugin identity and complete public fields. The factory is called once with the spec as its sole argument and receives
a frozen spec that stays intact. Public fixture results with wrong identity, state, inputs, accounts, uncertainty, extra
or hidden fields, symbols, sparse arrays or unfrozen values are refused, while an authentic separately loaded copy of
the exact distribution checks its own trust identity. A second disposable copy adds only a test-only export of that
copy's own `serializeSyntheticFixture`; it observes the real adapters and empty MCP tool list behind that module's
WeakMap, checks adapter function identities against the original references and exercises the returned callbacks. The
caller-side combined test proves a substituted fetch, ask callback or MCP tool declaration fails the observation
boundary while the original spec stays intact. Opt-in newer-kit `options` and `mcpStatus` controls are passed through
only when supplied; malformed asks including inherited object property names such as constructor and toString or
sparse resource arrays are refused, and the network adapter fails closed with zero state or effect.

`test/synthetic-conformance.test.ts` loads a byte-checked copy of the packed package through `@opencode/plugin/host` and
wires its public `createPlugin` to the repository's trusted host registration with a disposable SQLite journal and
project workspace. It drives all 29 methods through both the registered tool and RPC doors, all nine local actions and
all four snapshot sources: every read, preview and snapshot reply is compared whole against an independent committed
reference, and every request, permission check, ask, publication attempt, session-theme store attempt and bus event is
compared in order with fresh scoped permissions before dispatch. Each action runs in a fresh workspace against
independent expected targets, complete trees, directories, file bytes, digests and modes: previews write nothing, a
declined ask refuses with no dispatch or change, an approved ask writes one exact set of files and one `changed` event,
replaying the completed planId returns the first answer with zero second edit, publication, theme-mutation or bus
attempts, and the publication observer records complete ordered real attempts through a mocked `node:fs` boundary:
directory creation, descriptor staging writes (`writeSync`), file writes (`writeFileSync`), links, generation staging
renames, and quarantine creation (`mkdtempSync`), rename, unlink and removal. The exact sequence is compared for every
approved action and every failed flat link or generation write, including failed operations, rollback cleanup and any
unplanned mutation. Failed flat and generation writes, stale targets, escaped output folders, wrong revisions, extra
arguments, explicit nulls, wrong aliases or foreign server fields fail closed against the complete workspace tree;
read-only access refuses writes before any permission assertion and fresh file edit and read denials refuse with no
side effect. Persisted outputs, saved themes and saved chart documents survive a restart while a pre-restart planId and
an in-memory session theme do not. Independent wrong-answer controls on real harness observations verify that a changed
result, state, permission, rejection, publication count, reversed real publication attempts, extra `writeFileSync` or
failed mutation attempts, theme-mutation count or bus event fails the assertion. Both test files run in the existing
unit stage.

Local-only limits remain. Pinned plugin-contract v0.8.3 has no local-file effect transport and ignores the optional
newer-kit fixture controls, so the generic conformance checks `T1.effect-plan`, `T1.effect-approved`,
`T1.effect-replay`, `T1.replay-safe`, `T1.rpc-confirmation` and `T1.synthetic-fixture` cannot prove Charts' local file
writes there and still require shared host support; the direct packed-entry proofs above do not claim those generic
checks. Public fixture data and descriptors belong to the fixture's own validation; the hidden adapters and tool list
belong to the matching module's caller-side instrumented graph; neither side claims to observe inaccessible state from
another module. Charts has no accounts, aliases, providers, MCP servers or cursors and its snapshot sources have no time
filter, so account routing, sibling isolation, provider transport and cursor restart checks do not apply. No real
account, browser, data, service, production file, model, install, workflow or release qualification is used or claimed.

## The browser and host stages

The browser stage installs playwright-core's headless Chromium; the `browser` stage is the run. The host stage needs
`OPENCODE_BIN_2_6_7`, or the binary under `$OPENCODE_STOCK_ROOT/2.6.7`; CI installs the stock 2.6.7 package itself.

## Adding a chart

1. Add the catalogue entry and its working example in `src/catalogue.ts`; the golden suite holds its drawing.
2. Regenerate what is generated: `node scripts/data.mjs` for locales and atlases, `bun scripts/cookbook.ts` for the
   cookbook skill and the recipe table. Both outputs are committed.
3. A golden SVG changes only with `UPDATE_GOLDEN=1` and a reviewed gallery.

## Adding a method

1. Declare it in `package.json` `capabilities`, with its class, accounts and operations.
2. Write `src/handlers/<method>.ts`, and add it to the registry in `src/registry.ts`.
3. Run `npx plugin-kit docs` to regenerate the doc sections, then `npm run check`.

## Text

Model-facing text and docs describe what the code does now: no process narrative, no internal decision references, no
machine-local paths, no secrets. An error is `CODE: what happened. Next step: what to do.`
