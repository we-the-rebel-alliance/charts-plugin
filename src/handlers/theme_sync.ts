import { THEME_SYNC_OUTPUT } from "./theme-schemas.js"
import type { MethodDeclaration } from "./types.js"

/**
 * charts.theme_sync: the declaration of the theme write a host plans and commits for a session.
 *
 * A write, and it asks even under `access: all`: it changes what every later render in the session draws with. The
 * plan resolves the theme without applying it; the commit applies exactly those tokens.
 */
export function themeSyncHandler(): MethodDeclaration {
  return {
    description: "Commit a theme sync planned by tools.charts.plan_theme_sync with { planId }; applies the previewed tokens to this session's renders only, asking for permission. It does not accept theme or mode directly.",
    output: THEME_SYNC_OUTPUT,
  }
}
