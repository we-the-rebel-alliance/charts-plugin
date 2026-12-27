# Contract

The same five lines as the [README](https://github.com/we-the-rebel-alliance/charts-plugin#contract), in full: what
Charts is for, where its concerns end, what it publishes and consumes, and how it reaches people.

## For

Charts is for OpenCode agents and the people who work with them. It draws publication-grade charts, maps, tables,
diagrams and dashboards from a spec, a chart document or workspace files. Its output is deterministic SVG, PNG, GIF or
offline HTML, written under `outputs/charts/` (or the configured `outDir`) in the session's workspace. Its manifest
declares nine local actions, one for each write, each previewing through its plan and committing through its write.

## Not for

Charts does not publish, host or share what it draws, and it is not the contract a plugin implements. `artifacts`
publishes and shares a page, dashboard or app, and `plugin-contract` holds the manifest, the permissions, the errors and
the conformance kit that Charts implements. Charts reads no network service, holds no account and declares no provider
or MCP server.

## Publishes

A release is the GitHub Release `v0.0.0-beta`, created by `.github/workflows/release.yml` from a beta tag on `master`
whose `v0.0.N-beta` tag matches the `0.0.N-beta` version in `package.json`. It carries three files:

- `we-the-rebel-alliance-charts-plugin-0.0.0-beta.tgz`: the packed `@we-the-rebel-alliance/charts-plugin` 0.0.0-beta
  package from `npm pack`. Its `capabilities` manifest is schema version 2, and its host API supports OpenCode `2.6.7`;
  the `tested` list stays empty until a stock 2.6.7 binary passes.
- `conformance.json`: the `plugin-kit check --json` report for that manifest.
- `SHA256SUMS`: the SHA-256 checksums of the other two files.

Nothing is published to npm. The documentation site is built from `docs/` and published to GitHub Pages on a push to
`master`.

## Consumes

Charts takes `@we-the-rebel-alliance/plugin-contract` v0.0.0-beta.1, at commit `db6f0b6c3d407022e0ec8527df9063589a33fc10`
as a development dependency: its manifest, register and conformance kit. Its code is bundled into `dist/` at build time.

The OpenCode host API is `2.6.7`, `@opencode/plugin` and `@opencode/sdk`, at exact versions and with their lockfile
integrity. The manifest supports exact OpenCode `2.6.7`, and the host suite runs on the stock 2.6.7 binary.
OpenCode supplies `@opencode/plugin` at runtime; `@opencode/sdk` runs the host tests.

Its chart engines and other third-party packages are at the exact versions in `package.json`, bundled into `dist/` at
build time, and their licences are recorded in `NOTICE` and `THIRD_PARTY_NOTICES.md`. There is no vendor API and no MCP
server, and nothing is fetched at runtime.

## Run by

Charts reaches people two ways. A person installs it in their own OpenCode from a release tag. The managed host runs
it at the release `deploy` pins: `v0.0.8`, in `envs/prod.yaml` and `envs/staging.yaml`, through the product's curated
pin. The pin stays on `v0.0.8` until it moves to this repository's 0.0.x line.
