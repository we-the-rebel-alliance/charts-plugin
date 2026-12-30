# Changelog

## [0.0.15] - 2026-12-30

- **Documentation:** README has the canonical ten-section layout with top-level Capabilities and Errors sections, and install pins name `v0.0.15`.
- **Skills:** the charts skill names the four snapshot sources and all nine actions, with the allow-by-default access rules of `plugin-contract` v0.8.3.
- **Release:** plain `0.0.15` version and `v0.0.15` tag; documentation, conformance fixture and bundle updated for the release.

## [0.0.14] - 2026-12-30

- **Contract:** moves to `plugin-contract` v0.8.3, commit `cccf84a31421717b335bde9f7d06bf86e5a863ec`.
- **Permissions:** allow-by-default under `access: "all"`; `ask-changes` asks for mutating methods, `read-only` denies them, and `effect: "deny"` and user OpenCode rules still apply. The theme writes no longer set `effect: "ask"`.
- **Snapshot sources:** adds `charts.themes` (`list`, `themes_snapshot`), `charts.catalogue` (`table`, `catalogue_snapshot`) and `charts.capabilities` (`record`, `capabilities_snapshot`) beside `charts.state`; all four are free, bounded, private/local as classified and recorded in the conformance fixture.
- **Release:** plain `0.0.14` version and `v0.0.14` tag; documentation, skills, conformance fixture, bundle and licence notices updated for the release.

## 0.0.0-beta.3 (2026-12-28)

- **Contract:** moves to `plugin-contract` v0.0.0-beta.6, commit `c8fbd1b6d9af4bdb8459ef82f6979051c16aed23`.

## 0.0.0-beta.2 (2026-12-27)

- **Contract:** moves to `plugin-contract` v0.0.0-beta.3, commit `adf52f959f68bab604d8a28c457f7d60a1517986`.
- **Documentation:** describes the managed host's curated release pin without naming deployment files.
- **Release workflow:** updates the pinned `reusable-plugin-release.yml` commit.

## 0.0.0-beta.1 (2026-12-27)

- **Contract:** moves to `plugin-contract` v0.0.0-beta.2, commit `e6eb2d0715665d27fbe5f921171c5de224d2c3bd`.
- **Storage of previews:** the content of a preview is deleted from the local file when its commit ends, or at the next
  preview or start after its 15 minutes if nobody commits it. The answer of a successful commit stays for at least seven
  days, so a repeated commit gets the same answer and nothing runs twice.

## 0.0.0-beta (2026-12-27)

- **Contract:** moves to `plugin-contract` v0.0.0-beta.1, commit `db6f0b6c3d407022e0ec8527df9063589a33fc10`.

`v0.0.0-beta` is a beta release for OpenCode 2.6.7.

- **OpenCode baseline:** bumped from `2.6.6` to `2.6.7`. `tested` is empty; `@opencode/plugin` and `@opencode/sdk` are `2.6.7`.
- **Manifest v2:** `capabilities.version` is 2 and the package version is `0.0.0-beta`. The host is exact OpenCode
  `2.6.7`.
- **Source classification:** `charts.state` is an explicit personal `file` snapshot with whole-source consent and no
  scope filters. Every write still emits `changed`.
- **Actions:** all nine local actions carry a title, description, `reversible: false` and the exclusive
  `effects: ["local"]` list; previews write nothing and each plan commits once.
- **Catalogue and skills:** the 79 chart types stay reconciled with the six engines, including the ECharts entries, and
  the skills, generated docs, packaged exports and conformance fixture follow the v2 manifest.

## 0.0.13 (2026-12-20)

- Export `presentation.v1.json` and the SVG and PNG icons for neutral and branded hosts.
- Pin `plugin-contract` `v0.10.0`, commit `2b82d278d07186852382fba26b51f974f3529466`.
- Check the connection metadata and exported artwork in the packed plugin.

## 0.0.12 (2026-12-19)

- **OpenCode 2.6.4 and contract pin (`v0.9.0`):** upgrades `@opencode/plugin` and `@opencode/sdk` to `2.6.4`, sets `host.opencode` to `>=2.5.1 <2.7.0` (`tested: ["2.6.4"]`), and pins `@we-the-rebel-alliance/plugin-contract` (`plugin-contract` v0.9.0) at commit `d4a0d0db5b48e06d883555ab9fb39ba94e6c692a` over `git+https://`.

## 0.0.11 (2026-12-14)

The move to OpenCode 2.5.1, `plugin-contract` `v0.6.0` and Decision 0058; nothing the plugin declares changed.

- **Tested host**: the tested OpenCode release moves to 2.5.1. `@opencode/plugin` and `@opencode/sdk` are `2.5.1`, and
  the manifest's tested list, which `TESTED_HOSTS` reads, is `["2.5.1"]`. The supported range moves to `>=2.4.5 <2.6.0`,
  so 2.4.5 to 2.5.1 are in range and only 2.5.1 is tested. The host suite spawns the stock 2.5.1 binary, from
  `OPENCODE_BIN_2_5_1` or `$OPENCODE_STOCK_ROOT/2.5.1`, and CI installs that release.
- **Contract pin**: `plugin-contract` moves to `v0.6.0`, commit `b3af392c48abf670a85706b13230af0db119d63e`, over
  `git+https://`. `dist/`, `NOTICE`, `THIRD_PARTY_NOTICES.md`, `licenses/`, `fixtures/conformance.json` and the
  generated docs are rebuilt from it.
- **Reusable workflows**: `ci.yml` calls `reusable-plugin-ci.yml` at `master` with `opencode-version: "2.5.1"`, and adds
  the organisation's `repo-check` job; `release.yml` pins `reusable-plugin-release.yml` to the reviewed commit
  `df619fa03ec7fcd69cf0c415170edc204c6418b9`.
- **Repository standard**: Decision 0058 adds the managed README header, the AGENTS.md organisation baseline, the
  standard CODEOWNERS and a 120-line AGENTS.md budget. `LICENSE` names `we-the-rebel-alliance` as the copyright holder.
- **Version**: `package.json`, `package-lock.json`, the bundle, the conformance fixture and the install pins in the
  README and the docs move to `0.0.11`.

## 0.0.10 (2026-12-08)

The move to OpenCode 2.4.5 and `plugin-contract` `v0.4.3`; nothing the plugin declares changed.

- **Tested host**: the tested OpenCode release moves to 2.4.5. `@opencode/plugin` and `@opencode/sdk` are `2.4.5`, and
  the manifest's tested list, which `TESTED_HOSTS` reads, is `["2.4.5"]`. The supported range stays `>=2.4.1 <2.5.0`,
  so a 2.4.5 host is tested and 2.4.2 to 2.4.4 stay in range but untested. The host suite spawns the stock 2.4.5 binary,
  from `OPENCODE_BIN_2_4_5` or `$OPENCODE_STOCK_ROOT/2.4.5`, and CI installs that release.
- **Contract pin**: `plugin-contract` moves to `v0.4.3`, commit `a1c2ddc6f4337d061285081cb70a884ce8891f90`, over
  `git+https://`. `dist/`, `NOTICE`, `THIRD_PARTY_NOTICES.md`, `licenses/`, `fixtures/conformance.json` and the
  generated docs are rebuilt from it.
- **Reusable workflows**: `ci.yml` and `release.yml` call the organisation's workflows at the reviewed `.github` commit
  `9845d9676dc7424f09171cec82ebefa97e77b88a`, whose install smoke test runs OpenCode 2.4.5.
- **Runner trust**: `ci.yml` and `docs.yml` set `NODE_EXTRA_CA_CERTS` to the runner's CA bundle, so their own Node
  steps, the Chromium and stock OpenCode downloads and the Pages actions trust the `boxd-public` proxy. The `suites` job
  no longer runs the Bun setup action, whose download that proxy's certificate breaks: it uses the runner's own Bun
  when that is 1.4.5 or newer, and installs 1.4.5 from `bun.sh` otherwise.
- **Version**: `package.json`, `package-lock.json`, the bundle, the conformance fixture and the install pins in the
  README and the docs move to `0.0.10`.

## 0.0.9 (2026-12-07)

`theme_save` declares its name rule in its own schema again, on the fleet contract line.

- **The declared input schema is the source of truth again**: `charts.theme-save`'s `name` in
  `capabilities.actions` carries `pattern` (`^[a-z0-9][a-z0-9-]{0,47}$`), `minLength` 1 and `maxLength` 48, and the
  `plan_theme_save` tool schema in `src/registry.ts` is built from the same constants. A name that cannot be a theme's
  file name now fails schema validation cleanly, with `INPUT_INVALID` naming the pattern and its JSON path.
- **The handler keeps its own check**: `saveTheme` still asserts the name before any path is built, so a call that
  reached it a second way is refused with `THEME_NAME_INVALID` and no permission ask.
- **The rule is written once**: `THEME_NAME_PATTERN` and `THEME_NAME` in `src/constants.ts` are the pattern the schema,
  the handler and the tests all read, so the two layers cannot drift.
- **The recorded fixture replays**: `plan_theme_save` records a real theme name (`recorded-theme`), which the declared
  schema fixes, so `plugin-kit record` keeps it and `plugin-kit conformance` replays it.
- **Verified**: `plugin-kit check` (0 errors, 0 warnings), `plugin-kit conformance` (0 findings), `plugin-kit record
  --check` (unchanged), `plugin-kit docs --check` (current), plus lint, typecheck, unit, browser, eval, host and pack.

## 0.0.0 (2026-12-06)

The first release of Charts on the organisation's `v0.0.0` line: one plugin, one manifest and one release workflow.

- **The release is the reusable plugin release**: a tag on `master` calls
  `reusable-plugin-release.yml` at the reviewed commit, with the public runner and `contents: write` on the job. It
  checks the tag and the package's version, writes `conformance.json`, packs the committed `dist/` and publishes a
  non-draft GitHub Release whose checksums name each file by its bare name, so `sha256sum -c` passes in the download
  folder. Nothing is published to npm.
- **Every write is a declared action**: `capabilities.actions` carries nine local actions, one for each write, each
  previewing through its `plan_<write>` method and committing through the write under a host-signed grant. Every
  action's input is a JSON Schema whose properties have titles, so a generic app can preview the fields.
- **26 methods through one `register`**: eight reads (`status`, `state`, `validate`, `recommend`, `capabilities`,
  `catalogue`, `themes`, `theme_get`), nine plans and their nine commits; every one is an agent tool, a Code Mode entry
  and an RPC method under the id `charts`.
- **Deterministic output**: Vega-Lite, Vega, ECharts, Observable Plot, tables and diagrams as SVG, PNG, GIF, offline HTML
  and editable `.chart.json` documents, drawn from bundled fonts and atlases with no network.
- **Chart documents**: typed recipes and engine charts, saved with a revision, replayed from their captured data, and
  revised presentation-first with `update` without changing what they show.
- **Access**: `all`, `ask-changes` and `read-only`; `theme_save`, `theme_sync` and `theme_clear` ask for confirmation.
- **Changed nudges**: every write emits `changed` for the `charts.state` snapshot source (the output files, saved
  themes and the session theme).
- **The documentation sets code in OpenMono and text in Inter**, both self-hosted under `docs/fonts/` with their
  licences and SHA-256 pins, and the theme's own font loader is off.
- **The text names no product**: the docs, skills, source, tests, scripts and changelog carry no product brand, and the
  `brand` stage holds them to it.
- **The contract is pinned at `v0.4.1`**: `plugin-contract` at commit `ae5b758c92cc6652d8738ce130b766026cfbbabd` over
  `git+https://`, the wave release that carries the additive action metadata and the package rules.
- **Verified**: plugin-kit conformance T0 and T1 on OpenCode 2.4.1, unit, browser, eval, host and pack suites, and a
  recorded conformance fixture with the status answer and every non-read method's valid input.
