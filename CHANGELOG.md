# Changelog

## 0.0.9 (2026-12-02)

The repository runs the organisation's reusable workflows, and its gate is the canonical plugin check plus the suites
that check does not run.

- **CI, docs and release call the organisation's reusable workflows**, pinned to the reviewed commit
  `494b0603415be54b4028b4c33e4f64b1a3d98266`: `plugin` runs the canonical plugin check on Node 24 with the OpenCode
  install smoke test, `suites` runs the recorded fixture, browser, eval, host and pack stages, and `generated` proves
  `dist/`, `THIRD_PARTY_NOTICES.md` and `licenses/` are what the bundle writes. `ci` needs all three (#64).
- **A lint gate**: Biome 2.6.9 with the organisation's `biome.json`. Generated golden SVGs, `.eval` and `outputs` are
  out of its scope, and `suspicious/noControlCharactersInRegex` is off because this code base matches control
  characters on purpose.
- **A smaller repository baseline**: the organisation's issue forms, pull request template and `SECURITY.md` are
  deleted, `package.json` is private, its description is under 120 characters with no full stop, `mkdocs.yml` builds
  strictly, the README names the documentation site, and `AGENTS.md` points at `docs/reference/`.
- **`plugin-contract` is fetched over HTTPS**: the lockfile names `git+https://`, so a runner needs no SSH key.
- **Version 0.0.9** is the first release above the existing `v0.0.8` tag, and every install line names it.

## 0.0.3 (2026-12-01)

The release carries the event envelope, and its checksums name the files a person downloads.

- **Every account and every refusal writes its event** in plugin-contract v0.1.1's envelope: the status path records
  each account's state, and a refused plan leaves its `plugin.refused` event. `theme_save`'s name rule is checked in the
  handler before any path is built, and the schema's description names it (#52, #55).
- **`SHA256SUMS` names each file without the `release/` folder**, and the release checks the files against it before
  it publishes, so `sha256sum -c SHA256SUMS` passes in the folder a person downloads (#54, #56).
- **`cross-spawn` is 7.1.2**, past GHSA-ghv9-86vm-4v8m (#58).

## 0.0.2 (2026-12-01)

The release job installs the browser as CI does, so a tag publishes the GitHub Release.

- **The release installs headless Chromium the way CI does**: `--with-deps` only on a GitHub-hosted runner, and the
  browser alone on the self-hosted public runner, which has the system libraries and no passwordless sudo.
- **`v0.0.1` has no Release**: its run failed at that step, so install from this one. The code it was cut from is
  unchanged here.

## 0.0.1 (2026-12-01)

Documentation only: the code, the tools and their behaviour are unchanged.

- **A README in the repository's style**: what Charts does, its highlights, a 30-second start, and links to the guides,
  reference and development pages, installed from the release tag.
- **The contract, stated**: what Charts is for and not for, what it publishes and consumes, and how it is run, in the
  README and on the documentation site.

## 0.0.0 (2026-11-25)

The first release of Charts on plugin-contract v0, installable from
`github:we-the-rebel-alliance/charts-plugin#v0.0.0`.

- **26 methods through one `register`**: eight reads (`status`, `state`, `validate`, `recommend`, `capabilities`,
  `catalogue`, `themes`, `theme_get`), nine plans (`plan_render`, `plan_quick`, `plan_update`, `plan_board`,
  `plan_table`, `plan_diagram`, `plan_theme_save`, `plan_theme_sync`, `plan_theme_clear`) and their nine commits
  (`render`, `quick`, `update`, `board`, `table`, `diagram`, `theme_save`, `theme_sync`, `theme_clear`); every one is
  an agent tool, a Code Mode entry and an RPC method under the id `charts`.
- **Deterministic output**: Vega-Lite, Vega, ECharts, Observable Plot, tables and diagrams as SVG, PNG, GIF, offline HTML
  and editable `.chart.json` documents, drawn from bundled fonts and atlases with no network.
- **Chart documents**: typed recipes and engine charts, saved with a revision, replayed from their captured data, and
  revised presentation-first with `update` without changing what they show.
- **Access**: `all`, `ask-changes` and `read-only`; `theme_save`, `theme_sync` and `theme_clear` ask for confirmation.
- **Changed nudges**: every write emits `changed` for the `charts.state` snapshot source (the output files, saved
  themes and the session theme).
- **Verified**: plugin-kit conformance T0 and T1 on OpenCode 2.4.1, unit, browser, eval, host and pack suites, and a
  recorded conformance fixture with the status answer and every non-read method's valid input.

