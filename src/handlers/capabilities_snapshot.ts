import { renderer } from "../renderer-load.js"
import { RECORD_OUTPUT, SNAPSHOT_INPUT } from "./snapshots.js"
import type { MethodHandler } from "./types.js"

/** charts.capabilities_snapshot: what this build can do, as the contract's record snapshot. */
export const capabilitiesSnapshotHandler: MethodHandler = {
  description: "Report this build's version, formats, engines, themes, fonts, limits, documents, recipes and known limits as a contract record snapshot. No input; reads only the declared theme folder and writes nothing.",
  input: SNAPSHOT_INPUT,
  output: RECORD_OUTPUT,
  async run(env, _input) {
    const { runCapabilitiesSnapshot } = await renderer()
    return runCapabilitiesSnapshot(env)
  },
}
