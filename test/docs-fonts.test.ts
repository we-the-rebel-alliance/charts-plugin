import { describe, expect, test } from "bun:test"
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { ROOT } from "./helpers.ts"

/**
 * The documentation sets code in OpenMono and text in Inter, both kept in the repository and pinned by SHA-256, with
 * the theme's own font loader off (principles decision 0040). A replaced face fails here before a page ships.
 */

const read = (path: string) => readFileSync(join(ROOT, path), "utf8")
const sha256 = (path: string) => createHash("sha256").update(readFileSync(join(ROOT, path))).digest("hex")

const FONTS = {
  openmono: ["OpenMono-Regular.woff2", "OpenMono-Italic.woff2", "OpenMono-SemiBold.woff2", "OpenMono-Bold.woff2"],
  inter: ["InterVariable.woff2", "InterVariable-Italic.woff2"],
} as const

describe("the documentation typefaces", () => {
  test("each face is kept with its licence and attribution", () => {
    for (const [family, files] of Object.entries(FONTS)) {
      for (const file of files) expect({ file, exists: existsSync(join(ROOT, `docs/fonts/${family}/${file}`)) }).toEqual({ file, exists: true })
      expect(existsSync(join(ROOT, `docs/fonts/${family}/OFL.txt`))).toBe(true)
      expect(existsSync(join(ROOT, `docs/fonts/${family}/ATTRIBUTION.md`))).toBe(true)
    }
    expect(read("docs/fonts/openmono/ATTRIBUTION.md")).toContain("anomalyco/openmono")
  })

  test("every attribution pins the bytes it ships", () => {
    for (const [family, files] of Object.entries(FONTS)) {
      const attribution = read(`docs/fonts/${family}/ATTRIBUTION.md`)
      for (const file of files) {
        const pin = new RegExp(`\\|\\s*\`${file.replaceAll(".", "\\.")}\`\\s*\\|[^|]*\\|[^|]*\\|\\s*\`([0-9a-f]{64})\`\\s*\\|`).exec(attribution)?.[1]
        expect({ file, pinned: pin !== undefined }).toEqual({ file, pinned: true })
        if (pin === undefined) continue
        expect({ file, sha256: sha256(`docs/fonts/${family}/${file}`) }).toEqual({ file, sha256: pin })
      }
    }
  })

  test("the theme loads none of its own, and the stylesheet declares both faces", () => {
    expect(read("mkdocs.yml")).toContain("font: false")
    const css = read("docs/stylesheets/extra.css")
    expect(css).toContain('--md-code-font: "OpenMono"')
    expect(css).toContain('--md-text-font: "Inter"')
    for (const [family, files] of Object.entries(FONTS)) {
      for (const file of files) expect(css).toContain(`url("../fonts/${family}/${file}")`)
    }
    expect(css).not.toContain("fonts.googleapis.com")
    expect(css).not.toContain("fonts.gstatic.com")
  })
})
