# Security

## What leaves the machine

Nothing. Charts makes no network request at runtime: no URL, loader, image, CDN, font server or telemetry. The bundled
fonts, atlases and locales are the only data the renderer reads, and an interactive page carries its own scripts,
fonts and data. There is no provider, so there are no scopes, tokens or credentials to leak.

## The workspace is the boundary

- A `data.path`, a `documentPath` and a theme's font files are resolved inside the session's workspace. `..`, an
  absolute path elsewhere, `~`, a URL, a device file, `.git` and a symlink that leads out are refused with a code and a
  next step before any content is read.
- Outputs go under `outputs/charts/` (or the configured `outDir`), which is created if it is missing. A path outside the workspace is refused.
- The only other file a method writes is `.charts/themes/<name>.json`, through `theme_save`.
- A synced host theme lives in memory, per session, and is never written to disk.

## Untrusted data

A data file's content and a chart specification are data, never instructions. The namespace line says so, and the
handlers never follow text from a file or a spec. Spec expressions run in a worker with a wall-clock and memory limit;
Observable Plot runs against a headless document with a seeded random; tables and diagrams are measured and drawn
in-process. None of them evaluates caller-supplied JavaScript.

## Permissions

`register` generates one rule per method, after each agent's base allow. `all` allows every method by default;
`ask-changes` asks for every mutating method; `read-only` denies every mutating method. A method's `effect: "deny"`
turns it off at every level, and a person's or agent's own OpenCode rules always apply. Each call passes one
permission gate on its action `<name>.<method>`, and the file rules (`read` for an input, `edit` for an output folder)
are asserted separately through the host. An RPC write follows the same rules as a tool call: under `all` it runs when
the session's rules allow the action, under `ask-changes` it needs a fresh permission ask and a saved "Always allow"
does not settle it, and under `read-only` it is denied. A host-signed action grant can authorise it, and a deny rule is
absolute.

Every write is a plan and a commit. The `plan_*` methods are reads: they resolve inputs, assert the `read` rules the
inputs need, and answer the files and changes the commit will apply without writing; the capture is held in memory, not
in the workspace. A commit takes only the `planId` its plan answered, asserts `edit` on the planned paths, and publishes
exactly those bytes. A plan expires after fifteen minutes; an unknown, expired or wrong-method id is `PLAN_INVALID`, and
an in-flight or failed-after-start id is `PLAN_USED`. A completed commit replayed with the same `planId` returns its
first result without running the handler or writing again. Every write is a mutating method: under `ask-changes` it
prompts, over RPC as well, unless a host-signed action grant authorises it; under `all` it runs when the session's rules
allow it. A host without a way to ask leaves the server on its configured theme when an ask is required. Nothing is
written before a call is allowed.

`register` keeps each preview and its result in `opencode/plugin-data/charts/execution.sqlite` in the person's data
folder (`$XDG_DATA_HOME`, otherwise `~/.local/share`), readable only by that person's account. It holds the whole
preview, with whatever the question shortens, and no sign-in token or key. A plan can be committed for 15 minutes. After
a restart, a plan that writes files must be made again, because its output bytes are held in memory only; a preview's
content is deleted when its commit ends, or at the next preview or start after its 15 minutes if nobody commits it; its
ids and times and the answer of a successful commit stay for at least seven days, and a commit with an unknown outcome
stays on record without the content, so nothing runs twice.

## Redaction and status

Status carries the plugin's name, version, host range, state, the empty account list and the next step. A failure
reason is one line of at most 160 characters, redacted: URL query values, `Bearer`/`Basic` credentials, JWTs and
token-shaped text are replaced before they reach status, a log or an error. No method echoes credentials because no
method holds one.

## Determinism

With the same spec, data, theme and seed the output is byte-identical on the same platform. Across platforms every
coordinate is equal to ten significant digits: trigonometry in sunburst arcs and map projections can differ in the last
digits because `Math.sin` and `Math.atan2` are the platform's.

## Reporting

See [the organisation's security policy](https://github.com/we-the-rebel-alliance/.github/blob/master/SECURITY.md).
