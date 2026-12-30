# Installation

Charts is an OpenCode plugin. It has no provider, no account and no credentials, so there is nothing to sign in to.

## Requirements

- OpenCode `2.6.7` is the supported target. Other versions start and report untested status; only a missing required host API is refused, naming it. The manifest's `tested` list is empty.
- A workspace with the data files a call names. Charts reads them and writes its output inside the same workspace.

## Install

Install from a release tag:

```sh
opencode plugin add github:we-the-rebel-alliance/charts-plugin#v0.0.14
```

The package is `@we-the-rebel-alliance/charts-plugin`. It exports the server entry and the terminal UI, and it has no
runtime dependencies. The repository commits `dist/`, so a Git install needs no build step.

## Configure

Options are read from the plugin's entry in `opencode.json(c)`:

```json
{
  "plugins": [
    ["github:we-the-rebel-alliance/charts-plugin#v0.0.14", { "theme": "light", "outDir": "outputs/charts" }]
  ]
}
```

Every option has a default. The full table is in [Configuration](../configuration.md).

## Check it works

Ask the session for the plugin's status, or call `tools.charts.status` from Code Mode.

`status` answers the plugin's version, its tested host range and the empty account list the contract defines for a
plugin with no accounts. `tools.charts.capabilities` lists every method, and `tools.charts.catalogue` lists the 79
chart types, each with a working example.

## Access

`access` decides how much the plugin's methods may do:

| Level | Reads | Writes |
|---|---|---|
| `all` (default) | run | run |
| `ask-changes` | run | ask first |
| `read-only` | run | are off |

A read is `validate`, `recommend`, `capabilities`, `catalogue`, `themes`, `status`, `state`, `theme_get`,
`themes_snapshot`, `catalogue_snapshot`, `capabilities_snapshot` and the nine `plan_*` methods. The nine commits
(`render`, `quick`, `update`, `board`, `table`, `diagram`, `theme_save`, `theme_sync`, `theme_clear`) are writes.
Every commit takes only the `planId` its plan answered.

Under `all` every method is allowed by default unless a user OpenCode rule asks or denies it or the method sets
`effect: "deny"`. `ask-changes` asks before every mutating method; `read-only` denies mutating methods. An agent's
own rules and a per-tool rule still apply: a rule wins for that one tool for that account.

## Update

Install a newer release tag with the same command, naming the new tag. An update changes nothing in the files a chart
wrote; previews and results are kept in a local SQLite file under the person's data folder (see
[Security](../reference/security.md)).
