# Charts

<!-- header:start -->
<!-- header:meta {"title":"Charts","tagline_1":"Deterministic charts for OpenCode.","tagline_2":"79 chart types, tables, diagrams and boards.","strip":"plugin-contract \u00b7 offline SVG/PNG/HTML \u00b7 OpenMono docs","licence":"MIT","lang":"TypeScript","has_release":true} -->

<div align="center">

[![ci](https://github.com/we-the-rebel-alliance/charts-plugin/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/we-the-rebel-alliance/charts-plugin/actions/workflows/ci.yml)
[![docs](https://img.shields.io/badge/docs-mkdocs%20material-blue.svg)](https://we-the-rebel-alliance.github.io/charts-plugin/)
[![release](https://img.shields.io/github/v/release/we-the-rebel-alliance/charts-plugin?include_prereleases&label=release&logo=github)](https://github.com/we-the-rebel-alliance/charts-plugin/releases)
[![licence](https://img.shields.io/badge/licence-MIT-yellow.svg)](LICENSE)
[![runtime](https://img.shields.io/badge/runtime-TypeScript-orange.svg)](#development)

</div>

```text
  ____ _                _
 / ___| |__   __ _ _ __| |_ ___
| |   | '_ \ / _` | '__| __/ __|
| |___| | | | (_| | |  | |_\__ \
 \____|_| |_|\__,_|_|   \__|___/

   Deterministic charts for OpenCode.
   79 chart types, tables, diagrams and boards.
```

<div align="center">

**Deterministic charts for OpenCode. 79 chart types, tables, diagrams and boards.**
plugin-contract · offline SVG/PNG/HTML · OpenMono docs

[Docs](https://we-the-rebel-alliance.github.io/charts-plugin/) · [Quickstart](#30-second-start) · [Contract](docs/reference/contract.md) · [Development](#development) · [Security](https://github.com/we-the-rebel-alliance/charts-plugin/security/policy)

</div>

<!-- header:end -->

Charts draws publication-grade charts, maps, tables, diagrams and dashboards for OpenCode agents from a spec, a chart
document or workspace files. Every picture is deterministic SVG, PNG, GIF or offline HTML, and nothing touches the
network.

## What it does

- **Charts**: 79 chart types across six engines, from bars, lines and scatters to maps, Sankey, chord, radar,
  treemaps, networks and word clouds.
- **Tables**: publication data-graphic tables with inline nanoplots, spanners, row groups, summary rows and a sortable,
  accessible HTML version.
- **Diagrams**: Mermaid flowcharts, sequence, state, class and ER diagrams, plus mindmaps, org charts, fishbones and
  architecture sketches, each with a Unicode outline for a terminal.
- **Boards**: a dashboard document with datasets, filters, KPI cards and chart or table panels, published as a retina
  PNG, its poster SVG, an offline page and the board JSON it was built from.
- **Chart documents**: a typed recipe or an engine chart, validated with a JSON path for each problem, saved as an
  editable `<name>.chart.json` and replayable or updatable without changing its data.
- **Advice and checks**: a catalogue of working calls, a recommendation for a question, and a linter that refuses a
  misleading chart before anything is written.

## Contract

- **For:** OpenCode agents and the people who work with them, drawing publication-grade charts, maps, tables, diagrams and dashboards from a spec, a chart document or workspace files, as deterministic SVG, PNG, GIF or offline HTML.
- **Not for:** publishing, hosting or sharing what it draws, or the plugin contract itself. `artifacts` publishes and shares a page, dashboard or app, and `plugin-contract` holds the manifest, permissions and conformance kit Charts implements. Charts reads no network service and holds no account.
- **Publishes:** the GitHub Release `v0.0.15`, with the packed `@we-the-rebel-alliance/charts-plugin` 0.0.15 tarball whose `capabilities` manifest is schema version 2 and targets OpenCode `2.6.7` as the supported host (`tested` stays empty; other versions start and report untested status, refusing only when a required API is missing), `conformance.json` from `plugin-kit check --json`, and `SHA256SUMS` over the other two. Nothing is published to npm.
- **Consumes:** `@we-the-rebel-alliance/plugin-contract` v0.8.3, at commit `cccf84a31421717b335bde9f7d06bf86e5a863ec` (`package-lock.json` resolves the same commit) as a development dependency; the OpenCode host API 2.6.7 (`@opencode/plugin` and `@opencode/sdk`, exact and locked); and its chart engines at the exact versions in `package.json`, bundled into `dist/` and recorded in `NOTICE`. It reaches no vendor API or MCP server, and downloads nothing at runtime.
- **Run by:** a person's own OpenCode, from a release tag; and the managed host, at its curated release pin (`v0.0.8`), until the pin moves to this repository's 0.0.x line.

### Connection display

Hosts can load `./package.json` and `./presentation.v1.json` from the installed package without starting the plugin.
Use `./icon.svg`, `./icon-128.png` or `./icon-256.png` for the plugin. Supply your own product name, logo and theme through
[the presentation API](https://github.com/we-the-rebel-alliance/plugin-contract/blob/cccf84a31421717b335bde9f7d06bf86e5a863ec/docs/reference/presentation.md).
This plugin declares no separate account flow. Check service and local prerequisites before showing it as ready.

## Highlights

- **Offline by construction.** Nothing is fetched: the bundled fonts, atlases and locales are the only runtime data,
  and an interactive page carries its own scripts and fonts.
- **Deterministic.** The same spec, data, theme and seed give the same bytes on the same platform.
- **Six engines behind one surface.** Vega-Lite, Vega, ECharts, Observable Plot, a table engine and a diagram engine,
  all themed from one token set.
- **Every write is plan, then commit.** The nine plans preview the files and changes; the nine commits write exactly
  what the plan showed, and a completed commit replayed with the same `planId` returns its first result.
- **Strict validation and layout.** Field names with did-you-mean, explicit aggregation, misleading axes, contrast,
  overlapping labels and an exact canvas size, with a JSON path and one next step for each problem.
- **Nine built-in themes, saved themes and a host bridge.** A call, a saved theme, a host or the plugin's configuration
  can pick the look.
- **No accounts and no credentials.** The manifest declares no provider; the only input is a workspace file a call
  names.
- **Everything stays in the workspace.** Outputs go under `outputs/charts/` and a path outside the workspace is
  refused.

## 30-second start

```sh
# 1. Install from the release tag.
opencode plugin add github:we-the-rebel-alliance/charts-plugin#v0.0.15

# 2. Optional: set the theme and output folder in opencode.json.
#    ["github:we-the-rebel-alliance/charts-plugin#v0.0.15", { "theme": "light", "outDir": "outputs/charts" }]

# 3. In a session, ask:
#    Draw a line chart of data/revenue.csv: month against revenue_eur, coloured by region.
```

Nothing to sign in to. `access` is `all` by default; set it to `ask-changes` to ask before every mutating method or
`read-only` to deny mutating methods. User OpenCode rules and a method's `effect: "deny"` still apply.

## Documentation

- **The site**: [we-the-rebel-alliance.github.io/charts-plugin](https://we-the-rebel-alliance.github.io/charts-plugin/)
  carries every page below, published on a push to `master`.
- **Getting started**: [installation](docs/getting-started/installation.md) and a [quick start](docs/getting-started/quickstart.md).
- **Guides**: [charts](docs/guides/charts.md), [chart documents](docs/guides/documents.md), [tables](docs/guides/tables.md),
  [diagrams](docs/guides/diagrams.md), [boards](docs/guides/boards.md), [themes](docs/guides/themes.md) and
  [automations](docs/automations.md).
- **Reference**: [contract](docs/reference/contract.md), [capabilities](docs/capabilities.md),
  [configuration](docs/configuration.md), [accounts](docs/accounts.md), [errors](docs/reference/errors.md) and
  [security](docs/reference/security.md).
- **Development**: [architecture](docs/development/architecture.md), [testing](docs/development/testing.md),
  [CI](docs/development/ci.md) and [release](docs/development/release.md).

## Capabilities

Every method, its class, its operations, the sources and the actions come from the installed manifest.

<!-- generated:capabilities -->
### Methods

| Method | Class | Accounts | Operations |
|---|---|---|---|
| `status` | read | none | `charts.status` |
| `state` | read | none | `file.read` |
| `themes_snapshot` | read | none | `file.read` |
| `catalogue_snapshot` | read | none | `charts.catalogue_snapshot` |
| `capabilities_snapshot` | read | none | `charts.capabilities_snapshot`, `file.read` |
| `plan_render` | read | none | `charts.plan_render`, `charts.render`, `file.read` |
| `render` | write | none | `charts.render`, `file.read`, `file.write` |
| `plan_quick` | read | none | `charts.plan_quick`, `charts.quick`, `file.read` |
| `quick` | write | none | `charts.quick`, `file.read`, `file.write` |
| `plan_update` | read | none | `charts.plan_update`, `charts.update`, `file.read` |
| `update` | write | none | `charts.update`, `file.read`, `file.write` |
| `plan_board` | read | none | `charts.plan_board`, `charts.board`, `file.read` |
| `board` | write | none | `charts.board`, `file.read`, `file.write` |
| `plan_table` | read | none | `charts.plan_table`, `charts.table`, `file.read` |
| `table` | write | none | `charts.table`, `file.read`, `file.write` |
| `plan_diagram` | read | none | `charts.plan_diagram`, `charts.diagram`, `file.read` |
| `diagram` | write | none | `charts.diagram`, `file.read`, `file.write` |
| `plan_theme_save` | read | none | `charts.plan_theme_save`, `charts.theme_save`, `file.read` |
| `theme_save` | write | none | `charts.theme_save`, `file.read`, `file.write` |
| `plan_theme_sync` | read | none | `charts.plan_theme_sync`, `charts.theme_sync`, `file.read` |
| `theme_sync` | write | none | `charts.theme_sync`, `file.read` |
| `plan_theme_clear` | read | none | `charts.plan_theme_clear`, `charts.theme_clear` |
| `theme_clear` | write | none | `charts.theme_clear` |
| `validate` | read | none | `charts.validate`, `file.read` |
| `recommend` | read | none | `charts.recommend`, `file.read` |
| `capabilities` | read | none | `charts.capabilities` |
| `catalogue` | read | none | `charts.catalogue` |
| `themes` | read | none | `charts.themes`, `file.read` |
| `theme_get` | read | none | `charts.theme_get` |

### Sources

| Source | Kind | Reads or output | Method | Category | Private | Operations | Cost |
|---|---|---|---|---|---|---|---|
| `charts.state` | snapshot | `list` | `state` | file | true | `file.read` | free |
| `charts.themes` | snapshot | `list` | `themes_snapshot` | file | true | `file.read` | free |
| `charts.catalogue` | snapshot | `table` | `catalogue_snapshot` | work | false | `charts.catalogue_snapshot` | free |
| `charts.capabilities` | snapshot | `record` | `capabilities_snapshot` | work | true | `file.read` | free |

### Actions

| Action | Effects | Preview | Commit |
|---|---|---|---|
| `charts.render` | local | `plan_render` | `render` |
| `charts.quick` | local | `plan_quick` | `quick` |
| `charts.update` | local | `plan_update` | `update` |
| `charts.board` | local | `plan_board` | `board` |
| `charts.table` | local | `plan_table` | `table` |
| `charts.diagram` | local | `plan_diagram` | `diagram` |
| `charts.theme-save` | local | `plan_theme_save` | `theme_save` |
| `charts.theme-sync` | local | `plan_theme_sync` | `theme_sync` |
| `charts.theme-clear` | local | `plan_theme_clear` | `theme_clear` |

### Bus events

`rpc.charts.changed`
<!-- /generated:capabilities -->

## Errors

Every failure reads `CODE: What happened. Next step: What to do.` The contract's codes come from the manifest.

<!-- generated:errors -->
| Code | Meaning |
|---|---|
| `NEEDS_SIGN_IN` | the account is not signed in |
| `SCOPE_MISSING` | the call needs a scope the person has not confirmed |
| `ACCOUNT_REQUIRED` | the plugin serves several accounts and the call names none |
| `ACCOUNT_UNKNOWN` | the call names an alias the plugin does not serve |
| `ACCOUNT_MISMATCH` | the item belongs to another account |
| `CURSOR_INVALID` | the cursor is malformed, or belongs to another source, account or scope |
| `CURSOR_EXPIRED` | the provider no longer keeps the history the cursor names |
| `RATE_LIMITED` | the provider asked the plugin to slow down |
| `BUDGET_EXCEEDED` | the read would cost more than the person allows |
| `SOURCE_DISABLED` | the person turned this source or action off |
| `TOO_LARGE` | the answer is larger than the source's maxBytes |
| `INPUT_INVALID` | the input does not match the method's schema |
| `SOURCE_UNKNOWN` | the plugin declares no such source |
| `NOT_FOUND` | the requested item does not exist |
| `SCHEMA_VIOLATION` | an answer does not keep the contract's shape |
| `PERMISSION_DENIED` | the person's grant does not cover the call, or the person declined the change |
| `PLAN_INVALID` | the plan is missing, or belongs to another method |
| `PLAN_USED` | the plan is already in flight or failed after starting |
| `GRANT_INVALID` | the action grant did not verify, or was already spent |
| `HOST_UNTESTED` | OpenCode is outside the plugin's tested range |
| `OPTIONS_INVALID` | the plugin's options do not match their schema |
| `UNAVAILABLE` | the provider could not be reached |
<!-- /generated:errors -->

A chart problem also carries its own code in the sentence, such as `SPEC_UNSAFE` or `DATA_EMPTY`, with the path it is
at and one next step. [Errors](docs/reference/errors.md) lists them.

### Troubleshooting

- **`status` reports `error`, or its `nextStep` names the agent list.** An agent's rules could not be read; check the
  OpenCode server log and reload the plugin.
- **A call is refused with `PERMISSION_DENIED`.** The person's `access` level or an agent rule denies it. Reads always
  run; `ask-changes` asks for mutating methods, and `read-only` denies them. Under `all` every method is allowed unless
  a user rule asks or denies it or the method sets `effect: "deny"`.
- **No files appear.** A render writes under `outputs/charts/` (or the configured `outDir`) in the session's workspace.
  Charts refuses an output folder outside the workspace; keep `outDir` inside it.
- **A PNG or HTML file is missing.** The PNG rasteriser and the browser runtimes ship in `dist/`; reinstall the release
  if `capabilities` says one is unavailable.
- **A saved chart will not update.** `update` needs the `revision` the call that wrote it returned; a stale revision is
  `DOCUMENT_REVISION_MISMATCH` before anything is drawn. A change of data or meaning is a new document.
- **A theme is not used.** A host's synced theme applies to that session only; a call's own `theme` wins, then the
  session's synced theme, then the plugin's configured default.

## Development

Charts is TypeScript, built with esbuild and tested with Bun. CI uses Node 24 and the runner's own Bun, 1.4.5 or newer;
Bun 1.4.4 or newer runs the same stages locally.

```sh
npm ci
npx playwright-core install --only-shell chromium   # once; on Linux add --with-deps
npm run lint
npm run check
```

`npm run lint` checks the sources with Biome. `npm run check` runs the full code gate: bundle, typecheck,
`plugin-kit check`, the brand guard, the recorded fixture, unit, browser, evals, host and pack. The typecheck refuses
an unused local and an unused parameter. [CONTRIBUTING.md](CONTRIBUTING.md) describes the stages, and
[Testing](docs/development/testing.md) describes the browser and host suites.

## Release

A release is the tag `v<version>` on a `master` commit whose check passed, matching the plain `X.Y.Z` version in `package.json`.
The release workflow runs the contract gate on the tagged commit, then publishes the GitHub Release with the packed
tarball, `conformance.json` and `SHA256SUMS`. Consumers install from the tag; the repository commits `dist/`, so a Git
install needs no build. Releases are not published to npm. [Release](docs/development/release.md) has the detail.

## Licence

MIT. See [LICENSE](LICENSE).
