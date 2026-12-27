import { randomBytes } from "node:crypto"
import { basename, dirname } from "node:path"
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import { conflictError, digestBytes, observeGeneration, observeTargets, publish, publishGeneration, type Artifact, type Generation, type PreviewTarget, type TargetObservation } from "../artifacts.js"
import { confine, type Workspace } from "../paths.js"
import type { PlanSink } from "../pipeline.js"

/**
 * The plan vault: a planning method renders a write with the same code, but the bytes stay here instead of reaching
 * the workspace. The plan answer carries an unguessable token as private data; the commit handler takes it and writes
 * exactly the bytes the preview reported. Plans live in memory for the same fifteen minutes as the contract's plan
 * store, and a reload forgets both together.
 */

/** How long a staged plan is kept: the contract's own plan lifetime. */
const STAGED_PLAN_TTL_MS = 15 * 60_000
/** The most one staged plan may hold: a cap on a process's memory, not the contract's 64 KB answer cap. */
const STAGED_PLAN_MAX_BYTES = 64 * 1024 * 1024

type StagedWrite =
  | { readonly kind: "flat"; readonly outDir: string; readonly artifacts: readonly Artifact[]; readonly expected: readonly TargetObservation[] }
  | { readonly kind: "generation"; readonly outDir: string; readonly name: string; readonly artifacts: readonly Artifact[]; readonly expected: readonly TargetObservation[] }
  | { readonly kind: "theme"; readonly relative: string; readonly bytes: string; readonly expected: readonly TargetObservation[] }

/** One plan's staged writes and the preview lines that name them. */
export interface PlanSession {
  readonly stage: string
  readonly method: string
  readonly changes: readonly string[]
  /** Exact flat, generation or theme targets and the observed old bytes a person reviews. */
  readonly targets: readonly PreviewTarget[]
  /** The host `edit` resources the commit must assert before it writes. */
  readonly edits: readonly string[]
  readonly sink: PlanSink
  /** Keep the write's full answer for the commit, beside the bytes; only the preview goes in the plan JSON. */
  keep(result: unknown): void
  readonly result: unknown
  commit(workspace: Workspace): Promise<void>
}

export interface PlanVault {
  begin(workspace: Workspace, method: string): PlanSession
  take(stage: string): PlanSession | undefined
}

interface Stored {
  readonly at: number
  readonly method: string
  readonly writes: StagedWrite[]
  readonly changes: string[]
  readonly targets: PreviewTarget[]
  readonly edits: string[]
  bytes: number
  result?: unknown
}

const sizeOf = (bytes: string | Uint8Array) => (typeof bytes === "string" ? Buffer.byteLength(bytes) : bytes.byteLength)

/** Publish every staged write: flat and theme files revalidate their observed bytes and never replace differing files. */
async function runWrites(target: Workspace, writes: readonly StagedWrite[]): Promise<void> {
  for (const write of writes) {
    if (write.kind === "flat") publish(target, write.outDir, write.artifacts, undefined, write.expected)
    else if (write.kind === "generation") publishGeneration(target, write.outDir, write.name, write.artifacts, undefined, write.expected)
    else publish(target, dirname(write.relative), [{ kind: "document", file: basename(write.relative), bytes: write.bytes }], undefined, write.expected)
  }
}

export function createPlanVault(now: () => number = Date.now): PlanVault {
  const plans = new Map<string, Stored>()
  const prune = () => {
    const at = now()
    for (const [key, plan] of plans) if (plan.at + STAGED_PLAN_TTL_MS <= at) plans.delete(key)
  }
  return {
    begin(workspace, method) {
      prune()
      let stage = randomBytes(16).toString("base64url")
      while (plans.has(stage)) stage = randomBytes(16).toString("base64url")
      const stored: Stored = { at: now(), method, writes: [], changes: [], targets: [], edits: [], bytes: 0 }
      plans.set(stage, stored)
      const add = (relative: string, bytes: string | Uint8Array, change?: string) => {
        const size = sizeOf(bytes)
        if (stored.bytes + size > STAGED_PLAN_MAX_BYTES) {
          plans.delete(stage)
          throw new RegisterError(refusal("PLAN_INVALID", `The planned write is over the ${STAGED_PLAN_MAX_BYTES}-byte staging limit.`, "Write fewer or smaller files in one call."))
        }
        stored.bytes += size
        if (stored.changes.length < 20) stored.changes.push(change ?? `Write ${relative}`)
      }
      const describeTarget = (target: PreviewTarget) => target.action === "create"
        ? `Create ${target.path} (${target.bytes} bytes, ${target.sha256})`
        : `Reuse ${target.path} (identical existing bytes: ${target.bytes} bytes, ${target.sha256})`
      const targetPlan = (shown: string, artifact: Artifact, current: ReturnType<typeof observeTargets>[number]): PreviewTarget => {
        const planned = { bytes: sizeOf(artifact.bytes), sha256: digestBytes(artifact.bytes) }
        if (!current.exists) return { path: shown, action: "create", ...planned, existing: null }
        const existing = { bytes: current.bytes!, sha256: current.sha256! }
        if (existing.bytes !== planned.bytes || existing.sha256 !== planned.sha256) throw conflictError(shown, existing, planned)
        return { path: shown, action: "reuse", ...planned, existing }
      }
      const sink: PlanSink = {
        flat(outDir, artifacts) {
          const dir = confine(workspace, outDir, "write")
          const shown = (file: string) => (dir.relative === "." ? file : `${dir.relative}/${file}`)
          const paths = artifacts.map(artifact => shown(artifact.file))
          const observed = observeTargets(workspace, dir.relative, artifacts.map(artifact => artifact.file))
          const expected: TargetObservation[] = []
          let creates = 0
          artifacts.forEach((artifact, index) => {
            const current = observed[index]!
            const target = targetPlan(paths[index]!, artifact, current)
            stored.targets.push(target)
            if (current.exists) expected.push({ file: artifact.file, exists: true, bytes: current.bytes!, sha256: current.sha256! })
            else {
              creates += 1
              expected.push({ file: artifact.file, exists: false })
            }
            add(paths[index]!, artifact.bytes, describeTarget(target))
          })
          stored.writes.push({ kind: "flat", outDir: dir.relative, artifacts, expected })
          if (creates > 0) stored.edits.push(`${dir.relative}/*`)
          return paths
        },
        generation(outDir, name, artifacts) {
          const dir = confine(workspace, outDir, "write")
          const preview = observeGeneration(workspace, dir.relative, name, artifacts)
          const files = artifacts.map(artifact => `${preview.directory}/${artifact.file}`)
          let creates = 0
          preview.targets.forEach((target, index) => {
            stored.targets.push(target)
            if (target.action === "create") creates += 1
            add(target.path, artifacts[index]!.bytes, describeTarget(target))
          })
          stored.writes.push({ kind: "generation", outDir: dir.relative, name, artifacts, expected: preview.expected })
          if (creates > 0) stored.edits.push(`${dir.relative}/*`)
          const generation: Generation = { directory: preview.directory, digest: preview.digest, reused: preview.reused, files }
          return generation
        },
        theme(relative, bytes) {
          const file = confine(workspace, relative, "write")
          const folder = dirname(file.relative) === "." ? "." : dirname(file.relative)
          const fileName = basename(file.relative)
          const [current] = observeTargets(workspace, folder, [fileName])
          const artifact: Artifact = { kind: "document", file: fileName, bytes }
          const target = targetPlan(file.relative, artifact, current!)
          stored.targets.push(target)
          const expected: TargetObservation[] = [current!.exists
            ? { file: fileName, exists: true, bytes: current!.bytes!, sha256: current!.sha256! }
            : { file: fileName, exists: false }]
          stored.writes.push({ kind: "theme", relative: file.relative, bytes, expected })
          if (!current!.exists) stored.edits.push(file.relative)
          add(file.relative, bytes, describeTarget(target))
          return file.relative
        },
      }
      return {
        stage,
        method,
        get changes() {
          return stored.changes
        },
        get targets() {
          return stored.targets
        },
        get edits() {
          return stored.edits
        },
        keep(result) {
          stored.result = result
        },
        get result() {
          return stored.result
        },
        sink,
        async commit(target) {
          await runWrites(target, stored.writes)
        },
      }
    },
    take(stage) {
      prune()
      const plan = plans.get(stage)
      if (plan === undefined) return undefined
      plans.delete(stage)
      // The session is rebuilt around the stored writes without the token: a commit is the only way to use it.
      return {
        stage,
        method: plan.method,
        get changes() {
          return plan.changes
        },
        get targets() {
          return plan.targets
        },
        get edits() {
          return plan.edits
        },
        keep() {
          throw new Error("a plan session is no longer capturing")
        },
        get result() {
          return plan.result
        },
        sink: {
          flat() {
            throw new Error("a plan session is no longer capturing")
          },
          generation() {
            throw new Error("a plan session is no longer capturing")
          },
          theme() {
            throw new Error("a plan session is no longer capturing")
          },
        },
        async commit(target) {
          await runWrites(target, plan.writes)
        },
      }
    },
  }
}
