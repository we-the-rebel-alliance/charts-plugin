import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import type { manifest } from "../src/manifest.js"
import { inputSchema, type ToolName } from "../src/registry.js"
import { ROOT } from "./helpers.js"

/**
 * Every write a person can take is a declared action: the manifest carries a preview and a commit for it, each input
 * property has a title a generic app can show, and the writing methods are exactly the actions' commits.
 */

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as { capabilities: typeof manifest }
const actions = pkg.capabilities.actions
const writes = Object.entries(pkg.capabilities.methods).filter(([, method]) => method.class !== "read")

type Schema = Record<string, unknown>

/** Every property, at any depth, with its path. */
function properties(schema: Schema, path = "input"): { path: string; value: Schema }[] {
  const found: { path: string; value: Schema }[] = []
  const own = schema.properties
  if (typeof own === "object" && own !== null && !Array.isArray(own)) {
    for (const [name, value] of Object.entries(own as Record<string, Schema>)) {
      found.push({ path: `${path}.${name}`, value })
      found.push(...properties(value, `${path}.${name}`))
    }
  }
  const items = schema.items
  if (typeof items === "object" && items !== null && !Array.isArray(items)) found.push(...properties(items as Schema, `${path}[]`))
  for (const arm of ["anyOf", "oneOf", "allOf"] as const) {
    const list = schema[arm]
    if (Array.isArray(list)) for (const [index, value] of list.entries()) if (typeof value === "object" && value !== null) found.push(...properties(value as Schema, `${path}.${arm}[${index}]`))
  }
  return found
}

describe("the declared actions", () => {
  test("there is one action for every write, and no action commits a read", () => {
    expect(actions.length).toBe(writes.length)
    expect(writes.length).toBeGreaterThan(0)
    for (const [name, method] of writes) {
      const found = actions.filter((action) => action.commit === name)
      expect({ name, actions: found.length }).toEqual({ name, actions: 1 })
      expect(found[0]?.preview).toBe(method.commits)
    }
    for (const action of actions) expect(pkg.capabilities.methods[action.commit]?.class).not.toBe("read")
  })

  test("every action names its plan and its write, and stays local to the workspace", () => {
    for (const action of actions) {
      expect(action.id).toBe(`charts.${action.commit.replaceAll("_", "-")}`)
      expect(action.effects).toEqual(["local"])
      expect((action as { effect?: unknown }).effect).toBeUndefined()
      expect(action.title.trim().length).toBeGreaterThan(0)
      expect(action.description.trim().length).toBeGreaterThan(0)
      expect(action.description.length).toBeLessThanOrEqual(300)
      expect(action.description.includes("\n")).toBe(false)
      expect(action.reversible).toBe(false)
      expect((action as { undo?: unknown }).undo).toBeUndefined()
      const preview = pkg.capabilities.methods[action.preview]
      const commit = pkg.capabilities.methods[action.commit]
      expect({ id: action.id, preview: preview?.class, plans: preview?.plans }).toEqual({ id: action.id, preview: "read", plans: true })
      expect({ id: action.id, commit: commit?.class, commits: commit?.commits }).toEqual({ id: action.id, commit: "write", commits: action.preview })
    }
  })

  test("every input property, at every depth, has a title", () => {
    for (const action of actions) {
      const schema = action.input as Schema
      expect({ id: action.id, type: schema.type }).toEqual({ id: action.id, type: "object" })
      for (const { path, value } of properties(schema)) {
        expect({ id: action.id, path, title: typeof value.title === "string" && value.title.trim().length > 0 }).toEqual({ id: action.id, path, title: true })
      }
    }
  })

  test("each action's input names exactly the fields its preview takes", () => {
    for (const action of actions) {
      const declared = Object.keys((action.input as Schema).properties as Record<string, unknown>).sort()
      const preview = Object.keys((inputSchema(action.preview as ToolName) as Schema).properties as Record<string, unknown>).sort()
      expect({ id: action.id, declared }).toEqual({ id: action.id, declared: preview })
    }
  })
})
