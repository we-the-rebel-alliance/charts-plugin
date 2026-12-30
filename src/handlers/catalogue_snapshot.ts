import { renderer } from "../renderer-load.js"
import { SNAPSHOT_INPUT, TABLE_OUTPUT } from "./snapshots.js"
import type { MethodHandler } from "./types.js"

/** charts.catalogue_snapshot: every chart type as the contract's table snapshot. */
export const catalogueSnapshotHandler: MethodHandler = {
  description: "List every chart type as a contract table snapshot with id, name, family, engine, recipe flag, when to use and avoid. No input; reads no files and writes nothing. Use catalogue with an id for a working example.",
  input: SNAPSHOT_INPUT,
  output: TABLE_OUTPUT,
  async run() {
    const { runCatalogueSnapshot } = await renderer()
    return runCatalogueSnapshot()
  },
}
