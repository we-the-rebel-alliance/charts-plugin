// GHSA-ghv9-86vm-4v8m (CVE-2026-137199) covers cross-spawn >=7.0.0 <7.1.0: on Windows it runs a batch file's arguments
// as a command line. `@opencode/util` pins 7.1.2 exactly, the first release with the fix, and package.json overrides
// cross-spawn so no lower range can reintroduce the advisory. `npm ci` installs from the lockfile, so the floor is
// asserted there, and the override is held to it too.
import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { ROOT } from "./helpers.ts"

/** The first release that closes the advisory, and the floor this repository keeps. */
const FLOOR = "7.1.2"

const read = <T>(path: string) => JSON.parse(readFileSync(join(ROOT, path), "utf8")) as T

function atLeast(version: string, floor: string): boolean {
  const [got, wanted] = [version.split("."), floor.split(".")]
  for (let index = 0; index < wanted.length; index += 1) {
    const a = Number(got[index] ?? 0)
    const b = Number(wanted[index] ?? 0)
    if (a !== b) return a > b
  }
  return true
}

const lock = read<{ packages: Record<string, { version?: string; dependencies?: Record<string, string> }> }>("package-lock.json")
const resolved = Object.entries(lock.packages)
  .filter(([path]) => path === "node_modules/cross-spawn" || path.endsWith("/node_modules/cross-spawn"))
  .map(([path, entry]) => ({ path, version: entry.version ?? "0.0.0" }))

describe("the supply chain", () => {
  test("the lockfile resolves cross-spawn at the floor or later, so the advisory has no instance", () => {
    expect(resolved.length).toBeGreaterThan(0)
    expect(resolved.filter(({ version }) => !atLeast(version, FLOOR))).toEqual([])
  })

  test("package.json overrides cross-spawn, and the override is past the advisory", () => {
    const pkg = read<{ overrides?: Record<string, string> }>("package.json")
    const override = pkg.overrides?.["cross-spawn"]
    expect(override).toBeDefined()
    expect(atLeast(override!, FLOOR)).toBe(true)
  })

  test("the override holds the floor, and @opencode/util pins cross-spawn exactly at it", () => {
    expect(lock.packages["node_modules/@opencode/util"]?.dependencies?.["cross-spawn"]).toBe(FLOOR)
  })
})
