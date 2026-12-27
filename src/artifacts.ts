import { createHash, randomBytes } from "node:crypto"
import { closeSync, fstatSync, linkSync, lstatSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, renameSync, rmSync, rmdirSync, unlinkSync, writeFileSync, writeSync } from "node:fs"
import { basename, dirname, join } from "node:path"
import { ChartsError } from "./errors.js"
import { confine, ensureDirectory, type Workspace } from "./paths.js"

/** One finished file of a render, held in memory until every requested file is ready. `board` is a board's own JSON document. */
export interface Artifact {
  readonly kind: "svg" | "png" | "gif" | "html" | "spec" | "document" | "board"
  /** The file name inside the output folder. */
  readonly file: string
  readonly bytes: string | Uint8Array
}

/** Called before each file is moved into place; throwing simulates that step failing. A test seam only. */
export type CommitProbe = (file: string) => void

/** A target's observed state before a publication: absent, or an existing regular file with its byte length and digest. */
export interface TargetObservation {
  readonly file: string
  readonly exists: boolean
  readonly bytes?: number
  readonly sha256?: string
}

/** The public, structured target report a plan preview shows for each flat file, saved theme or generation file. */
export interface PreviewTarget {
  readonly path: string
  readonly action: "create" | "reuse"
  readonly bytes: number
  readonly sha256: string
  readonly existing: { readonly bytes: number; readonly sha256: string } | null
}

export const digestBytes = (bytes: string | Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`
const byteLength = (bytes: string | Uint8Array) => (typeof bytes === "string" ? Buffer.byteLength(bytes) : bytes.byteLength)

/** Read a target's current state without following a symbolic link. */
export function observeTargets(workspace: Workspace, outDir: string, files: readonly string[]): TargetObservation[] {
  const dir = confine(workspace, outDir, "write")
  const base = dir.relative === "." ? "" : `${dir.relative}/`
  return files.map((file) => {
    const target = join(dir.absolute, file)
    let info: ReturnType<typeof lstatSync>
    try {
      info = lstatSync(target)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { file, exists: false }
      throw error
    }
    const shown = `${base}${file}`
    if (info.isSymbolicLink()) {
      throw new ChartsError("OUTPUT_WRITE_FAILED", `${shown} is a symbolic link; a chart or theme file is never written or read through a link, and nothing was written.`, `Remove the link ${shown}, or choose another name or outDir, then plan again.`, "/outDir")
    }
    if (!info.isFile()) {
      throw new ChartsError("OUTPUT_WRITE_FAILED", `${shown} is not a regular file; it was not overwritten, and nothing was written.`, `Move or remove ${shown} if it is not a file you need, or choose another name or outDir, then plan again.`, "/outDir")
    }
    const bytes = readFileSync(target)
    return { file, exists: true, bytes: bytes.byteLength, sha256: digestBytes(bytes) }
  })
}

/** Refuse to replace a differing file: the message names the exact target and both the observed and planned bytes. */
export function conflictError(shown: string, existing: { readonly bytes: number; readonly sha256: string }, planned: { readonly bytes: number; readonly sha256: string }): ChartsError {
  return new ChartsError(
    "OUTPUT_WRITE_FAILED",
    `${shown} already exists with different contents (observed ${existing.bytes} bytes, ${existing.sha256}; planned ${planned.bytes} bytes, ${planned.sha256}); it was not overwritten, and nothing was written.`,
    `Move or remove ${shown}, or choose another name or outDir, then plan again. Identical existing bytes are reused without writing.`,
    "/outDir",
  )
}

function currentTarget(dir: { absolute: string; relative: string }, file: string): TargetObservation {
  const target = join(dir.absolute, file)
  const shown = `${dir.relative === "." ? "" : `${dir.relative}/`}${file}`
  let info: ReturnType<typeof lstatSync>
  try {
    info = lstatSync(target)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { file, exists: false }
    throw error
  }
  if (info.isSymbolicLink()) {
    throw new ChartsError("OUTPUT_WRITE_FAILED", `${shown} is a symbolic link; a chart or theme file is never written or read through a link, and nothing was written.`, `Remove the link ${shown}, or choose another name or outDir, then plan again.`, "/outDir")
  }
  if (!info.isFile()) {
    throw new ChartsError("OUTPUT_WRITE_FAILED", `${shown} is not a regular file; it was not overwritten, and nothing was written.`, `Move or remove ${shown} if it is not a file you need, or choose another name or outDir, then plan again.`, "/outDir")
  }
  const bytes = readFileSync(target)
  return { file, exists: true, bytes: bytes.byteLength, sha256: digestBytes(bytes) }
}

function changedTarget(shown: string): ChartsError {
  return new ChartsError("OUTPUT_WRITE_FAILED", `${shown} changed since the preview; nothing was written.`, "Plan the write again and review the fresh preview before committing.", "/outDir")
}

interface FileIdentity {
  readonly dev: bigint
  readonly ino: bigint
}

const identityOf = (info: { readonly dev: bigint; readonly ino: bigint }): FileIdentity => ({ dev: info.dev, ino: info.ino })
const sameIdentity = (info: { readonly dev: bigint; readonly ino: bigint }, identity: FileIdentity) => info.dev === identity.dev && info.ino === identity.ino

type ReleaseOutcome = "removed" | "missing" | "replaced" | "failed"

/** Unlinks `path` only after rechecking its inode; a fallback for clean-up when a quarantine folder cannot be made. */
function unlinkVerified(path: string, identity: FileIdentity): ReleaseOutcome {
  let info: ReturnType<typeof lstatSync>
  try {
    info = lstatSync(path, { bigint: true })
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ENOENT" ? "missing" : "failed"
  }
  if (!sameIdentity(info, identity)) return "replaced"
  try {
    unlinkSync(path)
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ENOENT" ? "missing" : "failed"
  }
  return "removed"
}

/**
 * Removes `path` only while it still names the file with `identity`. The name is moved into a private quarantine folder
 * and the moved inode verified before anything is unlinked, so a concurrent replacement is never deleted. A captured
 * mismatch is restored with no-replace linking, and its quarantined link is kept so a late replacement can never erase
 * unrelated bytes. `allowDirectUnlink` lets private staging names still be cleaned up when a full disk prevents creating
 * the quarantine folder.
 */
function releaseOwned(path: string, identity: FileIdentity, allowDirectUnlink = false): ReleaseOutcome {
  let before: ReturnType<typeof lstatSync>
  try {
    before = lstatSync(path, { bigint: true })
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ENOENT" ? "missing" : "failed"
  }
  if (!sameIdentity(before, identity)) return "replaced"
  let quarantineDir: string
  try {
    quarantineDir = mkdtempSync(join(dirname(path), ".charts-quarantine-"))
  } catch {
    return allowDirectUnlink ? unlinkVerified(path, identity) : "failed"
  }
  const quarantine = join(quarantineDir, basename(path))
  try {
    renameSync(path, quarantine)
  } catch (error) {
    try { rmdirSync(quarantineDir) } catch { /* best effort */ }
    const code = (error as NodeJS.ErrnoException).code
    if (code === "ENOENT") return "missing"
    return allowDirectUnlink ? unlinkVerified(path, identity) : "failed"
  }
  let moved: ReturnType<typeof lstatSync>
  try {
    moved = lstatSync(quarantine, { bigint: true })
  } catch {
    return "failed"
  }
  if (sameIdentity(moved, identity)) {
    try { unlinkSync(quarantine) } catch { return "failed" }
    try { rmdirSync(quarantineDir) } catch { /* best effort */ }
    return "removed"
  }
  try { linkSync(quarantine, path) } catch { /* a late replacement is already there; the quarantine keeps this file */ }
  return "replaced"
}

/** Writes every byte to an open descriptor, tolerating partial writes. */
function writeAll(fd: number, bytes: string | Uint8Array): void {
  const buffer = typeof bytes === "string" ? Buffer.from(bytes) : bytes
  let offset = 0
  while (offset < buffer.byteLength) {
    const written = writeSync(fd, buffer, offset, buffer.byteLength - offset)
    if (written <= 0) throw new Error("the staging write made no progress")
    offset += written
  }
}

/**
 * Publishes a render's flat files without ever destructively replacing a file.
 *
 * Every requested file is complete in memory before this runs. A target that does not exist is created; a target that
 * already holds exactly these bytes is reused without writing; a target with different contents is refused, naming
 * the exact path and both observed and planned byte lengths and SHA-256 digests. When `expected` comes from a preview,
 * every target must still have the observed state before anything is written: a file that appeared, disappeared or
 * changed between preview and commit is refused and requires a new plan. New files are staged as hidden temporary
 * files beside their targets and linked into place with no-replace semantics, so a concurrent writer cannot be
 * overwritten either. A failure removes the new files already linked and every staging file.
 */
export function publish(workspace: Workspace, outDir: string, artifacts: readonly Artifact[], probe?: CommitProbe, expected?: readonly TargetObservation[]): string[] {
  const dir = confine(workspace, outDir, "write")
  const shown = (file: string) => `${dir.relative === "." ? "" : `${dir.relative}/`}${file}`
  const token = `${process.pid.toString(36)}-${randomBytes(6).toString("hex")}`
  const expectedByFile = expected === undefined ? undefined : new Map(expected.map(item => [item.file, item]))
  if (expectedByFile !== undefined && (expectedByFile.size !== artifacts.length || artifacts.some(artifact => !expectedByFile.has(artifact.file)))) {
    throw new ChartsError("OUTPUT_WRITE_FAILED", `The preview's targets do not match the planned files in ${dir.relative}; nothing was written.`, "Plan the write again and review the fresh preview.", "/outDir")
  }

  const decisions = artifacts.map((artifact) => {
    const planned = { bytes: byteLength(artifact.bytes), sha256: digestBytes(artifact.bytes) }
    const current = currentTarget(dir, artifact.file)
    const path = shown(artifact.file)
    const observed = expectedByFile?.get(artifact.file)
    if (observed !== undefined) {
      const same = current.exists === observed.exists && (!current.exists || (current.bytes === observed.bytes && current.sha256 === observed.sha256))
      if (!same) throw changedTarget(path)
    }
    if (current.exists) {
      const existing = { bytes: current.bytes!, sha256: current.sha256! }
      if (existing.bytes !== planned.bytes || existing.sha256 !== planned.sha256) throw conflictError(path, existing, planned)
      return { artifact, target: join(dir.absolute, artifact.file), path, write: false }
    }
    return { artifact, target: join(dir.absolute, artifact.file), path, write: true }
  })

  if (decisions.every(item => !item.write)) return artifacts.map(artifact => shown(artifact.file))
  const targetDir = ensureDirectory(workspace, outDir)
  const staged: { readonly item: (typeof decisions)[number]; readonly temp: string; readonly identity: FileIdentity }[] = []
  const discard = (entries: readonly (typeof staged)[number][]) => { for (const entry of entries) releaseOwned(entry.temp, entry.identity, true) }
  try {
    for (const item of decisions) {
      if (!item.write) continue
      const temp = join(targetDir.absolute, `.${item.artifact.file}.${token}.tmp`)
      const fd = openSync(temp, "wx")
      let identity: FileIdentity
      try {
        identity = identityOf(fstatSync(fd, { bigint: true }))
      } catch (error) {
        try { closeSync(fd) } catch { /* best effort */ }
        try {
          const info = lstatSync(temp, { bigint: true })
          releaseOwned(temp, identityOf(info), true)
        } catch { /* best effort */ }
        throw error
      }
      staged.push({ item, temp, identity })
      try {
        writeAll(fd, item.artifact.bytes)
      } finally {
        try { closeSync(fd) } catch { /* best effort */ }
      }
    }
  } catch (error) {
    discard(staged)
    throw new ChartsError("OUTPUT_WRITE_FAILED", `Staging the chart files in ${dir.relative} failed (${(error as Error).message}); no file was replaced or created.`, "Check that the output folder is writable and has free space, then call again.", "/outDir")
  }

  const moved: (typeof staged)[number][] = []
  let current = ""
  try {
    for (const entry of staged) {
      current = entry.item!.artifact.file
      probe?.(current)
      linkSync(entry.temp, entry.item!.target)
      moved.push(entry)
    }
  } catch (error) {
    const unrestored: string[] = []
    for (const entry of moved.reverse()) {
      if (releaseOwned(entry.item.target, entry.identity) === "failed") unrestored.push(shown(entry.item.artifact.file))
    }
    discard(staged)
    const outcome = unrestored.length
      ? `These files could not be removed and may hold the new chart: ${unrestored.join(", ")}.`
      : moved.length ? `The ${moved.length} file(s) already written were removed.` : "No file was replaced or created."
    throw new ChartsError("OUTPUT_WRITE_FAILED", `Writing ${shown(current)} failed (${(error as Error).message}). ${outcome}`, "Check that the output folder is writable, has free space and has no folder where a chart file goes, then call again.", "/outDir")
  }
  discard(staged)
  return artifacts.map(a => shown(a.file))
}

/** A published generation: its folder (workspace-relative), the bundle digest it is named by, and whether it existed. */
export interface Generation {
  readonly directory: string
  /** `sha256:` over the bundle's file manifest (each file's name, size and digest). */
  readonly digest: string
  /** True when an identical generation was already there and was verified byte for byte instead of written again. */
  readonly reused: boolean
  /** The files, workspace-relative, in the order given. */
  readonly files: readonly string[]
}

/** Hex digits of the bundle digest in a generation folder's name: 64 bits, verified in full on reuse. */
export const GENERATION_DIGEST_CHARS = 16
const GENERATION_DOMAIN = "charts-generation/1\n"

const digestOf = (bytes: string | Uint8Array) => `sha256:${createHash("sha256").update(bytes).digest("hex")}`

/** The bundle's manifest, by file name: what a generation folder is named by and verified against. */
export function bundleManifest(artifacts: readonly Artifact[]): { readonly digest: string; readonly entries: readonly { file: string; bytes: number; sha256: string }[] } {
  const entries = artifacts.map(a => ({ file: a.file, bytes: typeof a.bytes === "string" ? Buffer.byteLength(a.bytes) : a.bytes.byteLength, sha256: digestOf(a.bytes) }))
    .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0))
  const digest = digestOf(GENERATION_DOMAIN + entries.map(e => `${e.file}\u0000${e.bytes}\u0000${e.sha256}`).join("\n"))
  return { digest, entries }
}

function generationDetails(workspace: Workspace, outDir: string, name: string, artifacts: readonly Artifact[], create: boolean) {
  const dir = create ? ensureDirectory(workspace, outDir) : confine(workspace, outDir, "write")
  const { digest, entries } = bundleManifest(artifacts)
  const folder = `${name}-${digest.slice("sha256:".length, "sha256:".length + GENERATION_DIGEST_CHARS)}`
  const target = join(dir.absolute, folder)
  const shownFolder = `${dir.relative === "." ? "" : `${dir.relative}/`}${folder}`
  return { dir, digest, entries, folder, target, shownFolder }
}

function generationSymlinkError(shownFolder: string): ChartsError {
  return new ChartsError("OUTPUT_WRITE_FAILED", `${shownFolder} is a symbolic link; a chart generation is never read or written through a link, so nothing was written.`, `Remove the link ${shownFolder}, or write to another outDir, then call again.`, "/outDir")
}

function generationCollisionError(shownFolder: string): ChartsError {
  return new ChartsError("OUTPUT_WRITE_FAILED", `${shownFolder} already exists and does not hold this chart's files (a different file set or different bytes); it was not overwritten, and nothing was written.`, `Move or remove ${shownFolder} if it is not a chart generation you need, or write to another outDir, then call again.`, "/outDir")
}

/**
 * Whether the generation folder is there, looked at without following a link: a symbolic link where the folder goes
 * (wherever it points, inside the workspace or out) is refused and never read through, so a reused generation's paths
 * are always the real folder inside the output folder.
 */
function generationPresent(target: string, shownFolder: string): boolean {
  let info: ReturnType<typeof lstatSync>
  try { info = lstatSync(target) } catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return false; throw error }
  if (info.isSymbolicLink()) throw generationSymlinkError(shownFolder)
  return true
}

/** Whether the existing folder holds exactly this bundle; anything else is a collision, never overwritten. */
function generationMatches(target: string, entries: ReturnType<typeof bundleManifest>["entries"]): boolean {
  let names: string[]
  try { names = readdirSync(target).filter(n => !n.startsWith(".")).sort() } catch { return false }
  if (names.join("\u0000") !== entries.map(e => e.file).join("\u0000")) return false
  return entries.every(e => {
    try { const path = join(target, e.file); return lstatSync(path).isFile() && digestOf(readFileSync(path)) === e.sha256 } catch { return false }
  })
}

/** The read-only preview of a generation publication: exact file targets, and each target's observed state. */
export interface GenerationPreview {
  readonly directory: string
  readonly digest: string
  readonly reused: boolean
  readonly targets: readonly PreviewTarget[]
  readonly expected: readonly TargetObservation[]
}

/**
 * Observes where a generation would be published without creating or changing anything. A missing folder is planned
 * as created files; an identical verified folder is planned as reused files; a link or differing folder is refused.
 */
export function observeGeneration(workspace: Workspace, outDir: string, name: string, artifacts: readonly Artifact[]): GenerationPreview {
  const { digest, entries, target, shownFolder } = generationDetails(workspace, outDir, name, artifacts, false)
  let reused = false
  if (generationPresent(target, shownFolder)) {
    if (!generationMatches(target, entries)) throw generationCollisionError(shownFolder)
    reused = true
  }
  const targets: PreviewTarget[] = []
  const expected: TargetObservation[] = []
  for (const artifact of artifacts) {
    const planned = { bytes: byteLength(artifact.bytes), sha256: digestBytes(artifact.bytes) }
    const shown = `${shownFolder}/${artifact.file}`
    if (reused) {
      targets.push({ path: shown, action: "reuse", ...planned, existing: { ...planned } })
      expected.push({ file: artifact.file, exists: true, bytes: planned.bytes, sha256: planned.sha256 })
    } else {
      targets.push({ path: shown, action: "create", ...planned, existing: null })
      expected.push({ file: artifact.file, exists: false })
    }
  }
  return { directory: shownFolder, digest, reused, targets, expected }
}

/** Revalidates a planned generation's exact file targets before any directory or file is created. */
function verifyGenerationExpected(details: ReturnType<typeof generationDetails>, artifacts: readonly Artifact[], expected: readonly TargetObservation[]): void {
  const expectedByFile = new Map(expected.map(item => [item.file, item]))
  if (expectedByFile.size !== artifacts.length || expected.length !== artifacts.length || artifacts.some(artifact => !expectedByFile.has(artifact.file))) {
    throw new ChartsError("OUTPUT_WRITE_FAILED", `The preview's targets do not match the planned files in ${details.dir.relative}; nothing was written.`, "Plan the write again and review the fresh preview.", "/outDir")
  }
  const present = generationPresent(details.target, details.shownFolder)
  for (const artifact of artifacts) {
    const observed = expectedByFile.get(artifact.file)!
    const shown = `${details.shownFolder}/${artifact.file}`
    let current: TargetObservation
    if (!present) current = { file: artifact.file, exists: false }
    else {
      try { current = currentTarget({ absolute: details.target, relative: details.shownFolder }, artifact.file) }
      catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOTDIR") current = { file: artifact.file, exists: false }
        else throw error
      }
    }
    const same = current.exists === observed.exists && (!current.exists || (current.bytes === observed.bytes && current.sha256 === observed.sha256))
    if (!same) throw changedTarget(shown)
  }
}

/**
 * Publishes a complete bundle as a new immutable generation folder, `<outDir>/<name>-<digest prefix>/`, for tools.charts.update.
 *
 * The folder is named by the digest of the bundle's own file manifest, so it is content-addressed: an earlier
 * generation, and the artifact an update started from, are never overwritten. The files are written into a hidden
 * staging folder beside it (`.<folder>.<token>.tmp`, same filesystem) and the folder appears in one rename, only once
 * every file is there; a failure removes the staging folder and leaves no partial generation. When the folder already
 * exists (a no-op update, or the same update made twice at once), every file in it is compared with the bundle's bytes:
 * an identical generation is reused, and anything else (another file set, different bytes) is OUTPUT_WRITE_FAILED with
 * nothing touched. Hidden entries in a folder (names starting with ".") are not part of a generation. Files outside the
 * folder are never touched. When `expected` comes from a preview, every planned file must still have the observed state
 * before anything is created or written.
 */
export function publishGeneration(workspace: Workspace, outDir: string, name: string, artifacts: readonly Artifact[], probe?: CommitProbe, expected?: readonly TargetObservation[]): Generation {
  if (expected !== undefined) verifyGenerationExpected(generationDetails(workspace, outDir, name, artifacts, false), artifacts, expected)
  const { dir, digest, entries, folder, target, shownFolder } = generationDetails(workspace, outDir, name, artifacts, true)
  const result = (reused: boolean): Generation => ({ directory: shownFolder, digest, reused, files: artifacts.map(a => `${shownFolder}/${a.file}`) })
  const verify = () => generationMatches(target, entries)
  const present = () => generationPresent(target, shownFolder)
  const collision = () => generationCollisionError(shownFolder)
  if (present()) {
    if (verify()) return result(true)
    throw collision()
  }

  const token = `${process.pid.toString(36)}-${randomBytes(6).toString("hex")}`
  const staging = join(dir.absolute, `.${folder}.${token}.tmp`)
  const clean = () => { try { rmSync(staging, { recursive: true, force: true }) } catch { /* best effort */ } }
  let current = folder
  try {
    mkdirSync(staging)
    for (const artifact of artifacts) {
      current = artifact.file
      probe?.(artifact.file)
      writeFileSync(join(staging, artifact.file), artifact.bytes, { flag: "wx" })
    }
    current = folder
    probe?.(folder)
    renameSync(staging, target)
  } catch (error) {
    clean()
    // Another call may have published the same generation meanwhile: reuse it when it is identical.
    if (present()) {
      if (verify()) return result(true)
      throw collision()
    }
    throw new ChartsError("OUTPUT_WRITE_FAILED", `Writing the generation ${shownFolder} failed at ${current} (${(error as Error).message}); its staging folder was removed and no generation was published.`, "Check that the output folder is writable and has free space, then call again.", "/outDir")
  }
  return result(false)
}
