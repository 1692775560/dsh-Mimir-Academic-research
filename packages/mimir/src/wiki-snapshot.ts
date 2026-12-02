/**
 * The wiki export/import snapshot: the format envelope constants, the pure
 * validation shared by both Remote methods, and the snapshot constructor
 * shared by `exportWiki` and the scheduled backup. `snapshotEnvelopeError`
 * guards the envelope (format/version/table arrays) and `tableRowsError`
 * validates every row of one table against its durable zod schema — both
 * return the first problem as a message (null when clean) so `importWiki`
 * rejects the whole request before any write. DOM-free, so every rule is
 * unit-testable.
 * @module dsh-mimir/src/wiki-snapshot
 */

import type { ZodType } from 'zod'
import {
  claimRecord, eventRecord, experimentRecord, figureRecord, ideaRecord, paperRecord, projectRecord, serverRecord,
} from './store.ts'
import type { ResearchWikiSnapshot, ResearchWikiTableName, ServerRecord } from './types.ts'

/** Snapshot envelope marker (`format` field). */
export const WIKI_SNAPSHOT_FORMAT = 'mimir-wiki'
/** Snapshot envelope version (`version` field); matches the domain version. */
export const WIKI_SNAPSHOT_VERSION = 3
/**
 * Oldest snapshot version `importWiki` still accepts: v2 carries the seven
 * wiki tables and no ledger, so restoring one must not fail — it simply
 * restores no events.
 */
export const WIKI_SNAPSHOT_MIN_VERSION = 2

/** The seven wiki tables plus the append-only ledger, in domain order. */
export const WIKI_TABLE_NAMES = [
  'papers', 'ideas', 'claims', 'projects', 'experiments', 'servers', 'figures', 'events',
] as const satisfies readonly ResearchWikiTableName[]

/** The table list of a legacy v2 snapshot: the ledger was not carried yet. */
export const WIKI_TABLE_NAMES_V2 = [
  'papers', 'ideas', 'claims', 'projects', 'experiments', 'servers', 'figures',
] as const satisfies readonly ResearchWikiTableName[]

/**
 * Domain tables a snapshot deliberately does NOT carry, written into the
 * envelope so importers can say exactly what a restore leaves alone: `jobs`
 * is runtime state rather than research data, and `venue_watches` holds the
 * per-project meeting follow list. Snapshots predate this field only by
 * omission — their exclusion set was exactly this list.
 */
export const WIKI_EXCLUDED_TABLES: readonly string[] = Object.freeze(['jobs', 'venue_watches'])

/** Primary-key field of each table's record (papers key by the arXiv id). */
export const WIKI_TABLE_KEY: Record<ResearchWikiTableName, string> = {
  papers: 'arxivId',
  ideas: 'id',
  claims: 'id',
  projects: 'id',
  experiments: 'id',
  servers: 'id',
  figures: 'id',
  events: 'id',
}

const TABLE_SCHEMAS: Record<ResearchWikiTableName, ZodType> = {
  papers: paperRecord,
  ideas: ideaRecord,
  claims: claimRecord,
  projects: projectRecord,
  experiments: experimentRecord,
  servers: serverRecord,
  figures: figureRecord,
  events: eventRecord,
}

/** Minimal read surface the snapshot builder needs from an open wiki domain. */
export interface WikiSnapshotSource {
  table(name: ResearchWikiTableName): { entries(): IterableIterator<[string, unknown]> }
}

/**
 * Capture all restorable records for the host-only import recovery journal.
 * Credentials and original ledger events are needed to undo a partial import.
 * @param domain - the open wiki domain (anything with per-table `entries`).
 * @param now - the `exportedAt` timestamp (defaults to the current time).
 * @returns the snapshot, tables frozen.
 */
export function buildWikiRecoverySnapshot(domain: WikiSnapshotSource, now = new Date()): ResearchWikiSnapshot {
  const rows = (name: ResearchWikiTableName): readonly unknown[] =>
    Object.freeze([...domain.table(name).entries()].map(([, record]) => record))
  return {
    format: WIKI_SNAPSHOT_FORMAT,
    version: WIKI_SNAPSHOT_VERSION,
    exportedAt: now.toISOString(),
    excludedTables: WIKI_EXCLUDED_TABLES,
    tables: {
      papers: rows('papers') as ResearchWikiSnapshot['tables']['papers'],
      ideas: rows('ideas') as ResearchWikiSnapshot['tables']['ideas'],
      claims: rows('claims') as ResearchWikiSnapshot['tables']['claims'],
      projects: rows('projects') as ResearchWikiSnapshot['tables']['projects'],
      experiments: rows('experiments') as ResearchWikiSnapshot['tables']['experiments'],
      servers: rows('servers') as readonly ServerRecord[],
      figures: rows('figures') as ResearchWikiSnapshot['tables']['figures'],
      events: rows('events') as ResearchWikiSnapshot['tables']['events'],
    },
  }
}

/**
 * Build the shareable Wiki export used by the Remote and scheduled backups.
 * Keep the ledger for the cognitive model while stripping credentials and
 * legacy SSH command text.
 * @param domain - the open domain.
 * @param now - the exported snapshot's timestamp.
 * @returns the public snapshot.
 */
export function buildWikiSnapshot(domain: WikiSnapshotSource, now = new Date()): ResearchWikiSnapshot {
  const snapshot = buildWikiRecoverySnapshot(domain, now)
  return {
    ...snapshot,
    tables: {
      ...snapshot.tables,
      servers: Object.freeze(snapshot.tables.servers.map(({ password: _password, ...server }) => server)),
      events: Object.freeze(snapshot.tables.events.map(event => {
        if (event.action !== 'compute.job.submitted' || !Object.hasOwn(event.payload, 'command')) return event
        const { command: _command, ...payload } = event.payload
        return { ...event, payload }
      })),
    },
  }
}

/**
 * The tables one snapshot actually carries: a v2 snapshot predates the
 * ledger table, so callers must neither validate nor restore `events` for it.
 * @param snapshot - a snapshot whose envelope already validated.
 * @returns the table names to walk.
 */
export function snapshotTables(snapshot: ResearchWikiSnapshot): readonly ResearchWikiTableName[] {
  return snapshot.tables.events === undefined ? WIKI_TABLE_NAMES_V2 : WIKI_TABLE_NAMES
}

/**
 * Validate the snapshot envelope; returns the first problem or null. A clean
 * envelope narrows `raw` to {@link ResearchWikiSnapshot} for the caller
 * (rows still need {@link tableRowsError}).
 */
export function snapshotEnvelopeError(raw: unknown): string | null {
  if (typeof raw !== 'object' || raw === null) return 'snapshot must be an object'
  // Untyped on purpose: every field is runtime-checked below, so the cast
  // must not narrow anything away.
  const snapshot = raw as {
    format?: unknown
    version?: unknown
    exportedAt?: unknown
    excludedTables?: unknown
    tables?: unknown
  }
  if (snapshot.format !== WIKI_SNAPSHOT_FORMAT) return `format must be "${WIKI_SNAPSHOT_FORMAT}"`
  const version = snapshot.version
  if (version !== WIKI_SNAPSHOT_MIN_VERSION && version !== WIKI_SNAPSHOT_VERSION) {
    return `version must be ${WIKI_SNAPSHOT_MIN_VERSION} or ${WIKI_SNAPSHOT_VERSION}`
  }
  if (typeof snapshot.exportedAt !== 'string') return 'exportedAt must be a string'
  // Additive metadata: older files carry no exclusion list at all, but one
  // that is present must be a plain string list.
  if (snapshot.excludedTables !== undefined) {
    const excluded = snapshot.excludedTables
    if (!Array.isArray(excluded) || excluded.some(name => typeof name !== 'string')) {
      return 'excludedTables must be a string array'
    }
  }
  if (typeof snapshot.tables !== 'object' || snapshot.tables === null) return 'tables must be an object'
  const tables = snapshot.tables as Record<string, unknown>
  // A v2 snapshot is held only to its own seven tables: missing `events` is
  // what makes it a v2, not a corruption, so restoring one stays possible.
  for (const name of version === WIKI_SNAPSHOT_MIN_VERSION ? WIKI_TABLE_NAMES_V2 : WIKI_TABLE_NAMES) {
    if (!Array.isArray(tables[name])) return `tables.${name} must be an array`
  }
  return null
}

/**
 * Validate every row of one table against its schema; returns the first
 * problem (`tables.<name>[<index>]: …`) or null. A row missing/duplicating
 * its primary key is rejected here too.
 */
export function tableRowsError(table: ResearchWikiTableName, rows: readonly unknown[]): string | null {
  const keyField = WIKI_TABLE_KEY[table]
  const seen = new Set<string>()
  for (const [index, row] of rows.entries()) {
    const parsed = TABLE_SCHEMAS[table].safeParse(row)
    if (!parsed.success) {
      const issue = parsed.error.issues[0]
      const where = issue === undefined ? '' : ` (${issue.path.join('.')}: ${issue.message})`
      return `tables.${table}[${index}] is invalid${where}`
    }
    const key = (parsed.data as Record<string, unknown>)[keyField]
    if (typeof key !== 'string' || key === '') return `tables.${table}[${index}] has no ${keyField}`
    if (seen.has(key)) return `tables.${table}[${index}] duplicates ${keyField} "${key}"`
    seen.add(key)
  }
  return null
}
