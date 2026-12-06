# CI

Every check runs on the organisation's own runners. A public repository asks for `boxd-public`; no job asks for a
GitHub-hosted runner.

## The check

`.github/workflows/ci.yml` calls the organisation's reusable plugin CI and adds the suites it does not run:

| Job | Runs on | Does |
|---|---|---|
| `plugin` | `boxd-public` | Calls `reusable-plugin-ci.yml` at the reviewed commit: `check` (lint, typecheck, the committed `dist/`, the unit tests, `plugin-kit check` and the generated docs check), `docs` (`mkdocs build --strict`), `actionlint` and `install` (the OpenCode smoke test). Its checks report as `plugin / check`, `plugin / docs`, `plugin / actionlint`, `plugin / install` and `plugin / ci`. |
| `suites` | `boxd-public` | Runs the stages the reusable `check` does not: the recorded fixture, the browser, the evals, the host suite on the stock 2.4.1 binary, and the pack test. |
| `generated` | `boxd-public` | Runs `npm run bundle` and proves `dist/`, `THIRD_PARTY_NOTICES.md` and `licenses/` are what the build writes. |
| `docs` | `boxd-public` | Builds the site with `mkdocs build --strict` and proves it carries OpenMono and Inter and asks no font host. |
| `actionlint` | `boxd-public` | Lints every workflow against the organisation's runner labels. |
| `brand` | `boxd-public` | Runs `npm run check:brand`: no product name in the docs, skills, source, tests, scripts or changelog. |
| `ci` | `boxd-public` | Needs every job above; it fails when any of them did not pass. |

`ci` is the one required check on the default branch. It is a small aggregator on purpose: a single check that needs
every job cannot pass while a job it needs has failed. A called workflow's checks carry a ` / ` prefix, which is why the
calling job is `plugin` and not `ci`.

Actions are pinned by commit in the reusable workflows, and those workflows are pinned to
`494b0603415be54b4028b4c33e4f64b1a3d98266`. `actionlint` checks every workflow against the organisation's runner labels.

## The documentation site

A push to `master` runs `.github/workflows/docs.yml`, which builds the site with `docs/requirements.txt` and publishes
it to GitHub Pages. A manual run builds the site and never deploys: only a push to `master` publishes. Pull requests
build the site in the `docs` job of `ci.yml` and publish nothing.

The site is at <https://we-the-rebel-alliance.github.io/charts-plugin/>. `mkdocs.yml` names the site, the Material
theme, the plugins, the Markdown extensions and the navigation; `docs/requirements.txt` pins every requirement with
`==`, and `mkdocs.yml` sets `strict: true`, so a warning fails the build. `font: false` turns the theme's own loader
off, and `docs/stylesheets/extra.css` declares OpenMono for code and Inter for text from `docs/fonts/`, each with its
licence and SHA-256 pins.

## A release

A tag on `master` runs `.github/workflows/release.yml`, which calls the organisation's reusable plugin release. That
workflow checks the tag names the package's version and is on the default branch, runs the contract gate, and publishes
the GitHub Release. [Release](release.md) describes the files it carries.
