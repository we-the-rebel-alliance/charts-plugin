import { renderer } from "../renderer-load.js"
import { LIST_OUTPUT, SNAPSHOT_INPUT } from "./snapshots.js"
import type { MethodHandler } from "./types.js"

/** charts.themes_snapshot: the built-in and named themes as the contract's list snapshot. */
export const themesSnapshotHandler: MethodHandler = {
  description: "List the built-in themes and the saved or configured theme names as a contract list snapshot, with each theme's mode and description. No input; reads only the declared theme folder and writes nothing.",
  input: SNAPSHOT_INPUT,
  output: LIST_OUTPUT,
  async run(env, _input) {
    const { runThemesSnapshot } = await renderer()
    return runThemesSnapshot(env)
  },
}
