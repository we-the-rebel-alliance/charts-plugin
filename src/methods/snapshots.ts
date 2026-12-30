import { capabilities } from "../capabilities.js"
import { CATALOGUE } from "../catalogue.js"
import type { Json } from "../engines/common.js"
import { isRecipeId } from "../recipes/registry.js"
import { builtinThemes, savedThemeNames, THEME_DIR } from "../themes/store.js"
import { clip } from "../handlers/snapshots.js"
import type { ToolEnvironment } from "../tools.js"

/** The three snapshot reads that need the renderer: themes, catalogue and capabilities. */

export async function runThemesSnapshot(env: ToolEnvironment): Promise<Json> {
  await env.assertFiles("read", [`${THEME_DIR}/*`])
  const items: { id: string; text: string; note?: string }[] = []
  for (const theme of Object.values(builtinThemes()).sort((left, right) => left.name.localeCompare(right.name))) {
    items.push({
      id: clip(`builtin:${theme.name}`, 128),
      text: clip(`Built-in theme ${theme.name} (${theme.mode})`, 200),
      ...(theme.description ? { note: clip(theme.description, 200) } : {}),
    })
  }
  for (const name of savedThemeNames({ workspace: env.workspace, configured: env.configuredThemes })) {
    items.push({ id: clip(`theme:${name}`, 128), text: clip(`Saved or configured theme ${name}`, 200) })
  }
  return {
    data: { items: items.slice(0, 50), editable: false },
    asOf: new Date().toISOString(),
    trust: "untrusted",
  } as unknown as Json
}

const MAX_SNAPSHOT_BYTES = 65536

const CATALOGUE_COLUMNS = [
  { key: "id", label: "Id" },
  { key: "title", label: "Name" },
  { key: "family", label: "Family" },
  { key: "engine", label: "Engine" },
  { key: "recipe", label: "Recipe" },
  { key: "when", label: "When to use" },
  { key: "avoid", label: "Avoid" },
] as const

type Row = Record<string, string | boolean | null>

export async function runCatalogueSnapshot(): Promise<Json> {
  const asOf = new Date().toISOString()
  const rows: Row[] = []
  let truncated = false
  for (const entry of CATALOGUE) {
    const row: Row = {
      id: entry.id,
      title: clip(entry.name, 200),
      family: entry.family,
      engine: entry.engine,
      recipe: isRecipeId(entry.id),
      when: clip(entry.when, 400),
      avoid: entry.avoid === undefined ? null : clip(entry.avoid, 400),
    }
    rows.push(row)
    const candidate = {
      data: { columns: [...CATALOGUE_COLUMNS], rows, asOf, rowCount: rows.length, truncated },
      asOf,
      trust: "untrusted",
    }
    if (Buffer.byteLength(JSON.stringify(candidate), "utf8") > MAX_SNAPSHOT_BYTES) {
      rows.pop()
      truncated = true
      break
    }
  }
  return {
    data: { columns: [...CATALOGUE_COLUMNS], rows, asOf, rowCount: rows.length, truncated },
    asOf,
    trust: "untrusted",
  } as unknown as Json
}

export async function runCapabilitiesSnapshot(env: ToolEnvironment): Promise<Json> {
  await env.assertFiles("read", [`${THEME_DIR}/*`])
  const view = capabilities(env)
  const fields: { label: string; value: string }[] = []
  const add = (label: string, value: string) => fields.push({ label: clip(label, 60), value: clip(value, 400) })
  add("Version", view.version)
  add("Contract", view.contract)
  add("Chart types", String(view.catalogue.count))
  add("Engines", view.engines.map(engine => `${engine.id} (${engine.draws.length})`).join(", "))
  add("Output formats", [view.formats.svg ? "svg" : "", view.formats.png ? "png" : "", view.formats.gif ? "gif" : "", view.formats.html ? "html" : "", view.formats.spec ? "spec" : "", view.formats.document ? "document" : ""].filter(Boolean).join(", "))
  add("Themes", `${view.themes.map(theme => `${theme.name}/${theme.mode}`).join(", ")}${view.savedThemes.length ? `; saved: ${view.savedThemes.join(", ")}` : ""}`)
  add("Fonts", view.fonts.map(font => `${font.family} ${font.weights.join("/")}`).join("; "))
  add("Scripts", view.fonts[0]?.scripts.join(", ") ?? "none")
  add("Data formats", view.dataFormats.join(", "))
  add("Limits", `rows ${view.limits.rows}; data ${view.limits.dataBytes} bytes; spec ${view.limits.specBytes} bytes; dimension ${view.limits.dimension}px; png ${view.limits.pngPixels}px`)
  add("Locales", String(view.locales))
  add("Atlases", view.atlases.map(atlas => atlas.name).join(", "))
  add("Tools", String(view.tools.length))
  add("Documents", `versions ${view.documents.versions.join(", ")}; artifact ${view.documents.artifact.file} (${view.documents.artifact.format} v${view.documents.artifact.version}); update ${view.documents.tools.update}`)
  add("Recipes", `${view.recipes.length} typed recipes`)
  add("Layouts", `${view.layouts.profiles.map(profile => profile.target).join(", ")}; default ${view.layouts.defaultTarget}`)
  add("Interactive HTML", view.interactions.html.map(interaction => interaction.id).join(", "))
  add("Determinism", view.determinism.exact.join(" and "))
  add("Known limits", view.knownLimits.join(" "))
  add("Scriptable", view.scriptable ? "yes" : "no")
  return {
    data: { title: "Charts capabilities", fields },
    asOf: new Date().toISOString(),
    trust: "untrusted",
  } as unknown as Json
}
