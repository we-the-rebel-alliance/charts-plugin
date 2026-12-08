import type { ToolClass, ToolName } from "./registry.js"
export type { ToolName }
import { toolTable } from "./tool-table-source.js"

/**
 * What the plugin registers at every engine start: each tool's name, class, description and JSON Schemas, as plain
 * data, with no zod and no engine behind it.
 *
 * In the bundle this table is the one the build computed from the registry (scripts/build.mjs puts it in place of
 * ./tool-table-source.js); from source it is computed from the registry. Either way it is the registry's own: the
 * tools' zod schemas stay the one definition, and test/lazy-start.test.ts checks the bundle's table equals them.
 */
export interface ToolTable {
  readonly tools: readonly ToolEntry[]
}
export interface ToolEntry {
  readonly name: ToolName
  readonly class: ToolClass
  readonly readOnly: boolean
  readonly description: string
  /** The input's JSON Schema (zod's, for its input side), which the model and the tools RPC are given. */
  readonly input: Record<string, unknown>
  readonly output: Record<string, unknown>
}

const TABLE = toolTable()
const BY_NAME = new Map(TABLE.tools.map(tool => [tool.name, tool]))

export const toolEntry = (name: ToolName): ToolEntry => BY_NAME.get(name)!

/** The tool names and whether each only reads: what the handler table and `capabilities` iterate. */
export const TOOLS: Readonly<Record<ToolName, { readonly readOnly: boolean; readonly class: ToolClass }>> = Object.fromEntries(
  TABLE.tools.map(tool => [tool.name, { readOnly: tool.readOnly, class: tool.class }]),
) as Readonly<Record<ToolName, { readonly readOnly: boolean; readonly class: ToolClass }>>
