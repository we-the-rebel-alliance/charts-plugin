import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

/**
 * The brand guard: no product name reaches the text this repository ships.
 *
 * The standard (principle 4.5) says a plugin is host-neutral, so its docs, skills, source, tests, scripts and changelog
 * name no product. The generated bundle is not read here: it carries the pinned contract's own modules, which a host
 * replaces under its brand. A `.plugin-kit/forbidden-allow` exception is read too, so an exception for a brand fails
 * the same way the name itself does.
 */

export const ROOT = fileURLToPath(new URL("../", import.meta.url))

/** The paths a person reads or a host loads: source, skills, docs, tests, scripts, CI and the root pages. */
const ROOTS = ["src", "test", "skills", "docs", "scripts", "eval", ".github"]
const FILES = [
  "README.md",
  "AGENTS.md",
  "CONTRIBUTING.md",
  "CHANGELOG.md",
  "NOTICE",
  "THIRD_PARTY_NOTICES.md",
  "package.json",
  "mkdocs.yml",
  ".plugin-kit/forbidden-allow",
]
/** Generated, installed or output folders: not this repository's own text. */
const SKIP = new Set(["node_modules", ".git", "dist", "site", "release", ".eval", "outputs", ".venv"])
const TEXT = /\.(?:md|ts|tsx|js|jsx|mjs|cjs|json|yml|yaml|css|html|txt|sh|toml)$/
// Assembled so this guard's own source passes the same scan it runs on every other file.
const BRAND_WORDS = ["j" + "elly", "to" + "qan", "ru" + "ne"]
const BRAND = new RegExp(`\\b(?:${BRAND_WORDS.join("|")})\\b`, "gi")

export interface BrandFinding {
  readonly path: string
  readonly line: number
  readonly word: string
}

function walk(directory: string, root: string, findings: BrandFinding[]): void {
  for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP.has(entry.name)) continue
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      walk(path, root, findings)
      continue
    }
    if (!entry.isFile() || !TEXT.test(entry.name)) continue
    scan(path, root, findings)
  }
}

function scan(path: string, root: string, findings: BrandFinding[]): void {
  let text: string
  try {
    text = readFileSync(path, "utf8")
  } catch {
    return
  }
  const shown = relative(root, path).replaceAll("\\", "/")
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    for (const match of line.matchAll(BRAND)) findings.push({ path: shown, line: index + 1, word: match[0].toLowerCase() })
  }
}

/** Every product name in the text this repository ships, in path and line order. */
export function brandFindings(root = ROOT): BrandFinding[] {
  const findings: BrandFinding[] = []
  for (const name of FILES) {
    const path = join(root, name)
    try {
      if (!statSync(path).isFile()) continue
    } catch {
      continue
    }
    scan(path, root, findings)
  }
  for (const name of ROOTS) {
    const path = join(root, name)
    try {
      if (!statSync(path).isDirectory()) continue
    } catch {
      continue
    }
    walk(path, root, findings)
  }
  return findings.sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line || a.word.localeCompare(b.word))
}

const invoked = process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]
if (invoked) {
  const findings = brandFindings()
  for (const finding of findings) console.error(`${finding.path}:${finding.line}: ${finding.word}`)
  if (findings.length > 0) {
    console.error(`brand guard: ${findings.length} product name${findings.length === 1 ? "" : "s"}; a plugin names no product`)
    process.exit(1)
  }
  console.log("brand guard: clean")
}
