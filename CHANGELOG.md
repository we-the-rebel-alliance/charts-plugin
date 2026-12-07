# Changelog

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
