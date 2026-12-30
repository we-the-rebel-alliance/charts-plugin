# Capabilities

Every method, source, action and bus event the manifest declares.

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

## The methods

- **`render`** draws any chart from a spec, a chart document or a saved artifact and writes the files it asks for.
- **`quick`** builds a standard chart from a type and field names, or a typed recipe document.
- **`plan_render`**, **`plan_quick`**, **`plan_update`**, **`plan_board`**, **`plan_table`**, **`plan_diagram`**,
  **`plan_theme_save`**, **`plan_theme_sync`** and **`plan_theme_clear`** preview those writes: same input, no file or
  session change, a `planId` and the files/changes the commit will apply.
- **`validate`** runs the same checks and writes nothing.
- **`update`** changes a saved chart's presentation into a new generation folder.
- **`board`**, **`table`** and **`diagram`** draw their own product: a dashboard, a data-graphic table, a diagram.
- **`recommend`** ranks chart types for a question and data and never renders.
- **`capabilities`**, **`catalogue`** and **`themes`** describe the build and its themes; they write nothing.
- **`theme_save`** writes a named theme to `.charts/themes/<name>.json`.
- **`status`** is the contract's status answer for this plugin.
- **`state`** is the `charts.state` snapshot: the output files, the saved themes and this session's synced theme.
- **`themes_snapshot`**, **`catalogue_snapshot`** and **`capabilities_snapshot`** are the other snapshot reads: the
  built-in and named themes as a contract list, the 79 chart types as a contract table, and this build's capabilities
  as a contract record.
- **`theme_sync`**, **`theme_get`** and **`theme_clear`** are the host theme bridge: the theme a host shows, applied to
  this session's renders.

Every method is a tool in Code Mode and an RPC method under the one id `charts`; none is RPC-only and none is pinned.
`search({ namespace: "charts", query })` and the two skills find them.

## Classes

The contract's `export` class means data that leaves the provider. Charts has no provider and writes only local files,
so its nine writes are `write`. Every write has a `plan_<write>` read that previews it and a commit that takes the
plan's id. Under `access: "all"` every method is allowed by default; `ask-changes` asks for mutating methods and
`read-only` denies them. A method's `effect: "deny"` and user OpenCode rules always apply.

## Operations

For a local plugin the manifest's `operations` are the method's own action (`charts.<method>`) plus the host file rules
the handler asserts: `file.read` for an input a call names, `file.write` for the folder it writes. The exact paths (a
data file, a generation folder under `outDir`, `.charts/themes/<name>.json`) stay in the handler code and in the docs
that describe them; a JSON Schema operation cannot be a path glob.

## Sources, actions and bus events

Charts declares four snapshot sources. `charts.state` lists the output files, the saved themes and the session's
synced theme as a contract `list`. `charts.themes` lists the built-in and saved or configured themes as a contract
`list`. `charts.catalogue` lists every chart type with its family, engine, recipe flag, when to use and avoid as a
contract `table`. `charts.capabilities` reports the build's formats, engines, themes, fonts, limits, documents and
recipes as a contract `record`.

The state, themes and capabilities snapshots are classified as personal sources because their output can include local
workspace paths or theme names; the catalogue is non-personal metadata. Each declares no scope keys, so consent covers
the whole source, and each has no feed, cursor or read-time parameter. Every write emits `changed` for `charts.state`,
and the theme writes also change the themes and capabilities snapshots, so an app re-reads a snapshot rather than relying
on a push payload. Each read asserts only the file rules it needs: `file.read` for the theme folder where a snapshot
lists saved themes, and none for the catalogue.

It declares nine local actions, one for each write, each previewing through its `plan_<write>` method and committing
through the write. Every action carries a title, a description, `reversible: false` (no separate undo action exists)
and the exclusive `effects: ["local"]` consequence, and its input is a JSON Schema whose properties have titles. The
previews write nothing and report exact flat or theme targets with observed existing bytes. A commit revalidates those
observations and never destructively replaces a differing file: identical bytes are reused, and a conflicting or
changed target is refused before writing. Generation folders stay immutable and refuse collisions.

## Plan and commit

Each of the nine writes is a pair. The planning method (`plan_render`, `plan_quick`, `plan_update`, `plan_board`,
`plan_table`, `plan_diagram`, `plan_theme_save`, `plan_theme_sync`, `plan_theme_clear`) has the write's input, is class
`read`, and answers the preview fields `output` and `changes` without writing; flat and theme previews also list each
target with the observed old bytes (`existing`, or `null` when absent). Its commit (`render`, `quick`, `update`,
`board`, `table`, `diagram`, `theme_save`, `theme_sync`, `theme_clear`) takes exactly `{ planId }` and applies what the
preview showed. A plan is valid for fifteen minutes and only through the method it names. A completed commit replayed
with the same `planId` returns its first result without running the handler again; an unknown, expired or wrong-method
id is `PLAN_INVALID`, and an in-flight or failed-after-start id is `PLAN_USED`. Make a new plan only after confirming
the earlier write did not happen. `validate` is a read-only dry run with no plan id.
