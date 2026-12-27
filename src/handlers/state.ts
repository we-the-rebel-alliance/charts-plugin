import { existsSync, lstatSync, readdirSync, type Dirent } from "node:fs"
import { join } from "node:path"
import type { Json } from "../engines/common.js"
import { confine } from "../paths.js"
import type { HostThemeStore } from "../themes/host.js"
import { savedThemeNames, THEME_DIR } from "../themes/store.js"
import type { MethodHandler } from "./types.js"

/** The snapshot the `charts.state` source answers: the output files and the theme state. */
const STATE_OUTPUT = {
  type: "object",
  properties: {
    data: {
      type: "object",
      properties: {
        items: {
          type: "array",
          maxItems: 50,
          items: {
            type: "object",
            properties: { id: { type: "string", maxLength: 128 }, text: { type: "string", maxLength: 200 }, done: { type: "boolean" }, note: { type: "string", maxLength: 200 }, due: { type: "string" } },
            required: ["id", "text"],
            additionalProperties: false,
          },
        },
        editable: { type: "boolean" },
      },
      required: ["items", "editable"],
      additionalProperties: false,
    },
    asOf: { type: "string" },
    trust: { const: "untrusted" },
  },
  required: ["data", "asOf", "trust"],
  additionalProperties: false,
} as const

const cut = (value: string, max: number) => (value.length <= max ? value : value.slice(0, max))

/** Every regular file under the confined output folder, relative to the workspace, at most 50; links are never followed. */
function outputFiles(outDir: string, directory: string): string[] {
  if (!existsSync(directory)) return []
  const found: string[] = []
  const shown = (relative: string) => (outDir === "" ? relative : `${outDir}/${relative}`)
  const walk = (at: string, prefix: string): void => {
    if (found.length >= 50) return
    let entries: Dirent[]
    try {
      entries = readdirSync(at, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (found.length >= 50) return
      const relative = prefix === "" ? entry.name : `${prefix}/${entry.name}`
      const path = join(at, entry.name)
      let info: ReturnType<typeof lstatSync>
      try {
        info = lstatSync(path)
      } catch {
        continue
      }
      if (info.isSymbolicLink()) continue
      if (info.isDirectory()) walk(path, relative)
      else if (info.isFile()) found.push(shown(relative))
    }
  }
  walk(directory, "")
  return found.sort()
}

/**
 * charts.state: the snapshot source `charts.state` reads. It lists the files a render wrote (the output folder), the
 * saved themes and the theme synced for this session. Every write emits `changed` for this capability, so an app
 * re-reads here and remains pull-first.
 *
 * The output folder is confined to the workspace as a real path before it is read: `..`, an absolute path elsewhere or
 * a symbolic link that leads out is refused with PATH_OUTSIDE_WORKSPACE, and links inside the folder are skipped.
 */
export function stateHandler(store: HostThemeStore): MethodHandler {
  return {
    description: "List up to 50 output files under the configured outDir, saved theme names and this session's synced theme. No input; reads only the declared workspace folders and writes nothing. The charts.state snapshot source.",
    input: { type: "object", properties: {}, additionalProperties: false },
    output: STATE_OUTPUT,
    async run(env, _input, call) {
      const outDir = confine(env.workspace, env.defaults.outDir, "write")
      const folder = outDir.relative === "." ? "" : outDir.relative
      const resource = folder === "" ? "*" : `${folder}/*`
      // The output folder is a directory read: assert before listing, not after the entries are in hand.
      await env.assertFiles("read", [resource])
      const files = outputFiles(folder, outDir.absolute)
      await env.assertFiles("read", [`${THEME_DIR}/*`])
      const themes = savedThemeNames({ workspace: env.workspace, configured: env.configuredThemes })
      const items: { id: string; text: string }[] = files.map((file) => ({ id: cut(file, 128), text: cut(file, 200) }))
      for (const theme of themes.slice(0, 20)) items.push({ id: cut(`theme:${theme}`, 128), text: cut(`Saved theme ${theme}`, 200) })
      const synced = store.forSession(call.sessionID)
      if (synced !== undefined) items.push({ id: cut(`session-theme:${synced.revision}`, 128), text: `Session theme ${synced.mode}` })
      return {
        data: { items: items.slice(0, 50), editable: false },
        asOf: new Date().toISOString(),
        trust: "untrusted",
      } as unknown as Json
    },
  }
}
