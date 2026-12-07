/** The plugin's id: the status RPC's id, the tools RPC's prefix, and the stem of its command. */
export const PLUGIN_ID = "charts"

/** The bundled font families. Kept here, free of file access, so the theme tokens can be imported anywhere. */
export const SANS = "Inter"
export const MONO = "JetBrains Mono"
/** Vercel's Geist, the display sans a product-interface theme reaches for. */
export const GEIST = "Geist"
/** Geist's monospaced companion, for figures, code and tabular labels. */
export const GEIST_MONO = "Geist Mono"

/** Saved themes live in the workspace, so a brand theme is defined once and used by name in every chart. */
export const THEME_DIR = ".charts/themes"

/**
 * A theme's name, which is also its file name: lowercase letters, digits and dashes, starting with a letter or digit,
 * at most 48 characters. It lives here, free of file access, because the declared input schema and the handler both
 * check it: the schema refuses a bad name before any path is built, and the handler refuses it again.
 */
export const THEME_NAME_PATTERN = "^[a-z0-9][a-z0-9-]{0,47}$"
export const THEME_NAME = new RegExp(THEME_NAME_PATTERN)
