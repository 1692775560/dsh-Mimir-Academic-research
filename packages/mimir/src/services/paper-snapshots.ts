/**
 * Paper-snapshot domain: list/read/revert the per-project compile snapshots
 * stored under `<workspaceDir>/snapshots/<projectId>/`, plus the capture hook
 * `compile` runs after a successful build. Snapshots are pure filesystem
 * storage — the wiki domain schema stays untouched. Thin forwarding of the
 * `paper.*` snapshot Remote methods lives in `service.ts`.
 * @module dsh-mimir/src/services/paper-snapshots
 */

import { lstat, mkdir, readFile, realpath, rm, stat, utimes } from 'node:fs/promises'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { withFileLock, writeFileAtomic } from '@deepseek-ai/dsh-atomic-write'
import { isNotFound, realpathConfined, resolvePaperDirReal } from '../paper-source.ts'
import {
  capturePaperSnapshot,
  isValidSnapshotId,
  listPaperSnapshots as listSnapshotManifests,
  readPaperSnapshot,
  resolveSnapshotsRoot,
} from '../paper-snapshots.ts'
import type { ResearchWikiDomain } from '../store.ts'
import type {
  ResearchFailure,
  ResearchPaperSnapshotResult,
  ResearchPaperSnapshotsResult,
  ResearchRejected,
  ResearchRevertPaperSnapshotResult,
} from '../types.ts'
import { entryFileOf, rejected, success } from './common.ts'

/** Everything the paper-snapshot domain functions need from the service scope. */
export interface PaperSnapshotDeps {
  readonly workspaceDir: string
  readonly domain: ResearchWikiDomain
}

/**
 * Resolve the snapshots root of one addressed project, or the rejection to
 * return: `project-not-found` for an unknown id, `invalid-input` for an id
 * that would escape `<workspaceDir>/snapshots`. The failure branch is typed
 * as the raw rejection so every snapshot method can return it as-is.
 */
function snapshotsRootOf(
  deps: PaperSnapshotDeps,
  projectId: string,
): { readonly root: string } | { readonly failure: ResearchRejected<ResearchFailure> } {
  const record = deps.domain.table('projects').get(projectId)
  if (record === undefined) {
    return { failure: rejected({ code: 'project-not-found', projectId }) }
  }
  const root = resolveSnapshotsRoot(deps.workspaceDir, projectId)
  if (root === undefined) {
    return { failure: rejected({ code: 'invalid-input', message: `project id '${projectId}' escapes the snapshots root` }) }
  }
  return { root }
}

/**
 * Capture the addressed paper directory's sources as one snapshot of the
 * given project — the post-successful-compile hook. Best-effort by contract:
 * the caller (`compile`) swallows failures so a snapshot I/O problem never
 * fails the compile it rides on.
 * @param deps - workspace root and open wiki domain.
 * @param projectId - the compiled project (snapshots are per project; the
 * unkeyed compile slot never snapshots).
 * @param paperDir - the already-resolved absolute paper directory.
 */
export async function captureCompileSnapshot(
  deps: PaperSnapshotDeps,
  projectId: string,
  paperDir: string,
): Promise<void> {
  const root = resolveSnapshotsRoot(deps.workspaceDir, projectId)
  if (root === undefined) return
  await capturePaperSnapshot(root, paperDir)
}

/**
 * List one project's snapshots, newest first.
 * @param deps - workspace root and open wiki domain.
 * @param request - the selected project.
 * @returns the snapshot views (id, capture time, file list, total size), or
 * `project-not-found`/`invalid-input` for a bad address.
 */
export async function listPaperSnapshots(
  deps: PaperSnapshotDeps,
  request: { projectId: string },
): Promise<ResearchPaperSnapshotsResult> {
  const resolved = snapshotsRootOf(deps, request.projectId)
  if ('failure' in resolved) return resolved.failure
  const manifests = await listSnapshotManifests(resolved.root)
  return success({
    snapshots: Object.freeze(manifests.map(manifest => Object.freeze({
      id: manifest.id,
      createdAt: manifest.createdAt,
      files: Object.freeze(manifest.files.map(file => Object.freeze({ ...file }))),
      sizeBytes: manifest.files.reduce((sum, file) => sum + file.sizeBytes, 0),
    }))),
  })
}

/**
 * Read one snapshot's files with their content (the panel's diff source).
 * @param deps - workspace root and open wiki domain.
 * @param request - the selected project and the snapshot id.
 * @returns the snapshot's files, `snapshot-not-found` for an unknown or
 * malformed snapshot, `invalid-input` for a malformed id, or
 * `project-not-found`/`invalid-input` for a bad address.
 */
export async function getPaperSnapshot(
  deps: PaperSnapshotDeps,
  request: { projectId: string; id: string },
): Promise<ResearchPaperSnapshotResult> {
  const resolved = snapshotsRootOf(deps, request.projectId)
  if ('failure' in resolved) return resolved.failure
  if (!isValidSnapshotId(request.id)) {
    return rejected({ code: 'invalid-input', message: `malformed snapshot id '${request.id}'` })
  }
  const snapshot = await readPaperSnapshot(resolved.root, request.id)
  if (snapshot === undefined) return rejected({ code: 'snapshot-not-found', id: request.id })
  return success({ id: snapshot.id, files: Object.freeze(snapshot.files.map(file => Object.freeze({ ...file }))) })
}

/** Check targets without following filesystem links. */
async function snapshotFileStats(path: string) {
  const current = await lstat(path).catch((error: unknown) => {
    if (isNotFound(error)) return undefined
    throw error
  })
  if (current !== undefined && !current.isFile()) {
    throw new Error(`cannot restore snapshot over non-file '${basename(path)}'`)
  }
  return current
}

/** Hold the ordinary file writer locks in one order across concurrent restores. */
function withSnapshotLocks<T>(paths: readonly string[], restore: () => Promise<T>, index = 0): Promise<T> {
  const path = paths[index]
  if (path === undefined) return restore()
  return withFileLock(path, () => withSnapshotLocks(paths, restore, index + 1))
}

/** Write the set under its locks, retaining original bytes and metadata for failures. */
async function restoreSnapshotFiles(
  files: ReadonlyMap<string, string>,
  entryPath: string,
  baseMtimeMs: number,
): Promise<ResearchRevertPaperSnapshotResult> {
  const entry = await snapshotFileStats(entryPath)
  if (entry === undefined) return rejected({ code: 'paper-not-found' })
  if (entry.mtimeMs !== baseMtimeMs) return rejected({ code: 'conflict', currentMtimeMs: entry.mtimeMs })

  const writes = []
  for (const [path, contents] of files) {
    const before = path === entryPath ? entry : await snapshotFileStats(path)
    const original = before === undefined ? undefined : {
      contents: await readFile(path),
      mode: before.mode & 0o777,
      atime: before.atimeMs / 1000,
      mtime: before.mtimeMs / 1000,
    }
    writes.push({ path, contents, original })
  }
  const applied: typeof writes = []
  // shortcut: rollback needs a live process, add a recovery journal for crash recovery.
  try {
    for (const write of writes) {
      await writeFileAtomic(write.path, write.contents, { mode: write.original?.mode ?? 0o666 })
      applied.push(write)
    }
    return success({ mtimeMs: (await stat(entryPath)).mtimeMs })
  } catch (error) {
    const rollbackErrors: unknown[] = []
    for (const { path, original } of applied.reverse()) {
      try {
        if (original === undefined) await rm(path, { force: true })
        else {
          await writeFileAtomic(path, original.contents, { mode: original.mode })
          await utimes(path, original.atime, original.mtime)
        }
      } catch (rollbackError) {
        rollbackErrors.push(rollbackError)
      }
    }
    if (rollbackErrors.length > 0) {
      throw new AggregateError([error, ...rollbackErrors], 'snapshot restore failed and rollback was incomplete')
    }
    throw error
  }
}

/**
 * Restore a complete set under the ordinary file locks. The entry file
 * anchors the optimistic-concurrency check and is written last.
 * @param deps - workspace root and open wiki domain.
 * @param request - the selected project, the snapshot id, the mtime the
 * caller's view of the entry file is based on, and an optional explicit paper
 * directory (relative to the workspace) overriding the record's `paperDir`.
 * @returns the committed entry-file mtime, `project-not-found`,
 * `paper-not-found`, `invalid-dir`, `invalid-input`, `snapshot-not-found`, or
 * `conflict` carrying the mtime that displaced the base.
 */
export async function revertPaperSnapshot(
  deps: PaperSnapshotDeps,
  request: { projectId: string; id: string; baseMtimeMs: number; dir?: string | undefined },
): Promise<ResearchRevertPaperSnapshotResult> {
  const record = deps.domain.table('projects').get(request.projectId)
  if (record === undefined) {
    return rejected({ code: 'project-not-found', projectId: request.projectId })
  }
  const root = resolveSnapshotsRoot(deps.workspaceDir, request.projectId)
  if (root === undefined) {
    return rejected({ code: 'invalid-input', message: `project id '${request.projectId}' escapes the snapshots root` })
  }
  if (!isValidSnapshotId(request.id)) {
    return rejected({ code: 'invalid-input', message: `malformed snapshot id '${request.id}'` })
  }
  const dir = await resolvePaperDirReal(deps.workspaceDir, request.dir, record.paperDir)
  if (dir === undefined) return rejected({ code: 'invalid-dir', dir: request.dir ?? record.paperDir ?? '' })
  const snapshot = await readPaperSnapshot(root, request.id)
  if (snapshot === undefined) return rejected({ code: 'snapshot-not-found', id: request.id })
  const entryFile = entryFileOf(record)
  const main = snapshot.files.find(file => file.path === entryFile)
  if (main === undefined) {
    return rejected({ code: 'invalid-input', message: `snapshot '${request.id}' does not contain ${entryFile}` })
  }
  const paperRoot = await realpath(dir).catch((error: unknown) => {
    if (isNotFound(error)) return undefined
    throw error
  })
  if (paperRoot === undefined) return rejected({ code: 'paper-not-found' })
  const files = new Map<string, string>()
  const targets = new Set<string>()
  for (const file of [...snapshot.files.filter(file => file !== main), main]) {
    const path = resolve(dir, file.path)
    if (!path.startsWith(dir + sep) || !await realpathConfined(paperRoot, path)) {
      return rejected({ code: 'invalid-input', message: 'snapshot target escapes the paper directory' })
    }
    await mkdir(dirname(path), { recursive: true })
    const parent = await realpath(dirname(path))
    if (parent !== paperRoot && !parent.startsWith(paperRoot + sep)) {
      return rejected({ code: 'invalid-input', message: 'snapshot target escapes the paper directory' })
    }
    const target = join(parent, basename(path))
    const identity = process.platform === 'win32' ? target.toLowerCase() : target
    if (targets.has(identity)) return rejected({ code: 'invalid-input', message: 'duplicate snapshot target' })
    targets.add(identity)
    files.set(target, file.content)
  }
  const realEntry = [...files.keys()].at(-1)!
  return withSnapshotLocks([...files.keys()].sort(), () => restoreSnapshotFiles(files, realEntry, request.baseMtimeMs))
}
