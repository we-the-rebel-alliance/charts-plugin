# Release

A beta release is an annotated tag `v<version>` on a green commit of `master`, matching the version in `package.json`:
`0.0.N-beta`, then `0.0.N-beta.1` and so on. Pushing the tag starts `release.yml`. `v0.0.0-beta.1` is a beta release for OpenCode 2.6.7.

## The tag

`package.json`'s `version` and the tag must agree under the beta grammar, such as `0.0.0-beta.1` with `v0.0.0-beta.1`. A
tag that does not name the package's version fails the release before anything is published. The tag must be on a
`master` commit, and a beta tag is never moved or reused.

## What the release carries

`.github/workflows/release.yml` calls the organisation's reusable plugin release on the tagged commit. The reusable
workflow checks the tag and the version, runs the contract gate, checks the files against `SHA256SUMS`, then creates the
GitHub Release with exactly three files:

- the packed tarball from `npm pack`;
- `conformance.json`, from `plugin-kit check --json`;
- `SHA256SUMS`, over the other two, each named by its bare file name so `sha256sum -c SHA256SUMS` passes in the folder
  a person downloads.

A consumer installs from the tag:

```sh
opencode plugin add github:we-the-rebel-alliance/charts-plugin#v0.0.0-beta.1
```

The repository commits `dist/`, so a Git install needs no build and no lifecycle script. Releases are not published to
npm.

## Before a release

- `CHANGELOG.md` carries the version's section.
- `npm run check` passes on the commit the tag will name.
- `dist/`, `NOTICE`, `THIRD_PARTY_NOTICES.md` and `licenses/` are what the bundle writes, with no uncommitted change.

## After a release

The GitHub Release is the product. A later release is a new tag on a later `master` commit; the tag is never moved.
