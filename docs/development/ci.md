# CI

Every check runs on the organisation's own runners. A public repository asks for `boxd-public`; no job asks for a
GitHub-hosted runner.

## The check

`.github/workflows/ci.yml` calls the organisation's reusable plugin CI and adds the suites it does not run:

| Job | Runs on | Does |
|---|---|---|
| `plugin` | `boxd-public` | Calls `reusable-plugin-ci.yml` at `master`: `check` (lint, typecheck, the committed `dist/`, the unit tests, `plugin-kit check` and the generated docs check), `docs` (`mkdocs build --strict`), `actionlint` and `install` (the OpenCode 2.6.7 smoke test). Its checks report as `plugin / check`, `plugin / docs`, `plugin / actionlint`, `plugin / install` and `plugin / ci`. |
| `suites` | `boxd-public` | Runs the stages the reusable `check` and the `brand` job do not: the recorded fixture, the browser, the evals, the host suite on the stock 2.6.7 binary, and the pack test. |
| `generated` | `boxd-public` | Runs `npm run bundle` and proves `dist/`, `THIRD_PARTY_NOTICES.md` and `licenses/` are what the build writes. |
| `docs` | `boxd-public` | Builds the site with `mkdocs build --strict` and proves it carries OpenMono and Inter and asks no font host. |
| `actionlint` | `boxd-public` | Lints every workflow against the organisation's runner labels. |
| `repo-check` | `boxd-public` | Calls `reusable-repository-check-v2.yml` pinned at `1d5cdcc4ce63e6419b3a53ed2f0ce13aa1f173d1` with `scripts_ref` at the same commit, `check_site_assets: true` and `check_llms: true`: the managed README header, AGENTS.md baseline, CODEOWNERS, workflow pins, built site assets, `llms.txt` and house style. |
| `brand` | `boxd-public` | Runs `npm run check:brand`: no product name in the docs, skills, source, tests, scripts or changelog. |
| `ci` | `boxd-public` | Needs every job above; it fails when any of them did not pass. |

`ci` is the one required check on the default branch. It is a small aggregator on purpose: a single check that needs
every job cannot pass while a job it needs has failed. A called workflow's checks carry a ` / ` prefix, which is why the
calling job is `plugin` and not `ci`.

Actions are pinned by commit. The reusable plugin workflow is called at `master`; repository check v2 and the release
workflow are pinned to the reviewed commits `1d5cdcc4ce63e6419b3a53ed2f0ce13aa1f173d1` and
`676c58ee37ae4d3661ffca68150f37bfe84adabc`. `actionlint` checks every workflow against the organisation's runner labels.

The workflow sets `NODE_EXTRA_CA_CERTS` to `/etc/ssl/certs/ca-certificates.crt`, so `actions/setup-node`, `npm ci` and
the Chromium and stock OpenCode downloads in `suites` trust the certificate of the `boxd-public` runner's egress proxy.
The called workflow sets its own.

### Bun on the runner

Every `boxd-public` runner brings Bun already, first on `JOB_PATH` at `/opt/bun/bin/bun`, at 1.4.5 or newer. The
`suites` job uses that copy, because the setup action downloads the release through GitHub Actions' Node HTTP client,
which refuses the runner's proxy certificate and stops with `self-signed certificate in certificate chain`.

The job reads `bun --version` and compares it with the pin, 1.4.5. A runner with no `bun` on `PATH`, or with one older
than the pin, gets the pin from `https://bun.sh/install` instead, and `GITHUB_PATH` carries it to the later steps. The
last line prints the version in use, so the log names the Bun that ran the suites.

## The documentation site

A push to `master` runs `.github/workflows/docs.yml`, which builds the site with `docs/requirements.txt` and publishes
it to GitHub Pages. A manual run builds the site and never deploys: only a push to `master` publishes. Pull requests
build the site in the `docs` job of `ci.yml` and publish nothing. `docs.yml` sets the same `NODE_EXTRA_CA_CERTS`, so the
Pages actions trust the runner's proxy certificate.

The site is at <https://we-the-rebel-alliance.github.io/charts-plugin/>. `mkdocs.yml` names the site, the Material
theme, the plugins, the Markdown extensions and the navigation; `docs/requirements.txt` pins every requirement with
`==`, and `mkdocs.yml` sets `strict: true`, so a warning fails the build. `font: false` turns the theme's own loader
off, and `docs/stylesheets/extra.css` declares OpenMono for code and Inter for text from `docs/fonts/`, each with its
licence and SHA-256 pins.

## A release

A tag on `master` runs `.github/workflows/release.yml`, which calls the organisation's reusable plugin release. That
workflow checks the tag names the package's version and is on the default branch, runs the contract gate, and publishes
the GitHub Release. [Release](release.md) describes the files it carries.
