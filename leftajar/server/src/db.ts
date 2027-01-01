import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { appsStep, fifthStep, fourthStep, secondStep, sixthStep, thirdStep } from './control/tables.ts';

export type Db = DatabaseSync;
export const databaseFile = 'leftajar.sqlite';

/**
 * Times are epoch milliseconds. A minute's addresses and titles are sealed; only what is searched for is plain.
 * Add a new step for each change. Never edit one that has run on a real server.
 * A server older than its database refuses to start. That is wanted: one from before step 3 would delete kept and locked pictures.
 */
const migrations = [`
  CREATE TABLE key_check (one INTEGER PRIMARY KEY CHECK (one = 1), sealed BLOB NOT NULL) STRICT;
  CREATE TABLE laptops (
    id TEXT PRIMARY KEY, install_id TEXT NOT NULL, child_id TEXT NOT NULL, name TEXT NOT NULL, token_hash TEXT UNIQUE,
    paired_at INTEGER NOT NULL, removed_at INTEGER, version TEXT NOT NULL, last_heard_at INTEGER, last_picture_at INTEGER,
    waiting INTEGER NOT NULL DEFAULT 0, pictures_failing INTEGER NOT NULL DEFAULT 0,
    UNIQUE (install_id, child_id)
  ) STRICT;
  CREATE TABLE codes (child_id TEXT PRIMARY KEY, code_hash TEXT NOT NULL UNIQUE, expires_at INTEGER NOT NULL) STRICT;
  CREATE TABLE minutes (
    laptop_id TEXT NOT NULL REFERENCES laptops(id), id TEXT NOT NULL, child_id TEXT NOT NULL, at INTEGER NOT NULL,
    received_at INTEGER NOT NULL, sealed BLOB NOT NULL, PRIMARY KEY (laptop_id, id)
  ) STRICT;
  CREATE INDEX minutes_by_time ON minutes (child_id, at);
  CREATE TABLE pictures (
    id TEXT PRIMARY KEY, laptop_id TEXT NOT NULL, minute_id TEXT NOT NULL, child_id TEXT NOT NULL, at INTEGER NOT NULL,
    full_file TEXT NOT NULL, small_file TEXT, FOREIGN KEY (laptop_id, minute_id) REFERENCES minutes(laptop_id, id)
  ) STRICT;
  CREATE INDEX pictures_by_minute ON pictures (laptop_id, minute_id);
  CREATE TABLE gaps (
    laptop_id TEXT NOT NULL REFERENCES laptops(id), id TEXT NOT NULL, child_id TEXT NOT NULL, from_at INTEGER NOT NULL,
    to_at INTEGER NOT NULL, reason TEXT NOT NULL, PRIMARY KEY (laptop_id, id)
  ) STRICT;
  CREATE INDEX gaps_by_time ON gaps (child_id, to_at);
  CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, parent TEXT NOT NULL, proof TEXT NOT NULL, expires_at INTEGER NOT NULL) STRICT;
  CREATE TABLE record (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, who_kind TEXT NOT NULL, who TEXT NOT NULL, did TEXT NOT NULL,
    child_id TEXT, detail TEXT
  ) STRICT;
`, `
  ALTER TABLE laptops ADD COLUMN chrome TEXT;
  ALTER TABLE laptops ADD COLUMN chrome_since INTEGER;
`, `
  CREATE TABLE keeps (
    id TEXT PRIMARY KEY, child_id TEXT NOT NULL, from_at INTEGER NOT NULL, to_at INTEGER NOT NULL,
    kept_at INTEGER NOT NULL, kept_by TEXT NOT NULL, extended_by TEXT, let_go_by TEXT, review_on TEXT NOT NULL, goes_at INTEGER NOT NULL,
    noticed INTEGER NOT NULL DEFAULT 0, note BLOB NOT NULL
  ) STRICT;
  CREATE INDEX keeps_by_child ON keeps (child_id, from_at);
  CREATE TABLE locks (
    id TEXT PRIMARY KEY, press TEXT NOT NULL, child_id TEXT NOT NULL, laptop_id TEXT NOT NULL REFERENCES laptops(id), from_at INTEGER NOT NULL, to_at INTEGER NOT NULL,
    locked_at INTEGER NOT NULL, locked_by TEXT NOT NULL, address BLOB NOT NULL, cleared_at INTEGER
  ) STRICT;
  CREATE TABLE locked_pictures (
    id TEXT PRIMARY KEY, lock_id TEXT NOT NULL REFERENCES locks(id), at INTEGER NOT NULL, full_file TEXT NOT NULL, small_file TEXT, was BLOB NOT NULL
  ) STRICT;
`, `
  CREATE TABLE kept_days (one INTEGER PRIMARY KEY CHECK (one = 1), days INTEGER NOT NULL) STRICT;
`, `
  ALTER TABLE laptops ADD COLUMN watches_calls INTEGER NOT NULL DEFAULT 0;
  CREATE TABLE calls (
    laptop_id TEXT NOT NULL REFERENCES laptops(id), id TEXT NOT NULL, child_id TEXT NOT NULL, from_at INTEGER NOT NULL, to_at INTEGER NOT NULL,
    service BLOB NOT NULL, seen_by TEXT, seen_at INTEGER, PRIMARY KEY (laptop_id, id)
  ) STRICT;
  CREATE INDEX calls_by_time ON calls (child_id, to_at);
  CREATE TABLE tells (
    laptop_id TEXT NOT NULL REFERENCES laptops(id), id TEXT NOT NULL, child_id TEXT NOT NULL, at INTEGER NOT NULL,
    seen_by TEXT, seen_at INTEGER, PRIMARY KEY (laptop_id, id)
  ) STRICT;
  CREATE INDEX tells_by_child ON tells (child_id, at);
  CREATE TABLE call_rules (child_id TEXT PRIMARY KEY, rules TEXT NOT NULL, saved_by TEXT NOT NULL, saved_at INTEGER NOT NULL) STRICT;
`, secondStep, thirdStep, fourthStep, fifthStep, sixthStep, `
  DROP TABLE sessions;
`, appsStep];

export function openDatabase(path: string): Db {
  const db = new DatabaseSync(path, { timeout: 5000 });
  try {
    // secure_delete overwrites deleted rows, so "deleted after 7 days" is true of the file as well.
    db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA secure_delete = ON; PRAGMA foreign_keys = ON;');
    const { user_version: version } = get<{ user_version: number }>(db, 'PRAGMA user_version')!;
    if (version > migrations.length) throw new Error(`The database is version ${version}; this server only knows ${migrations.length}`);
    migrations.slice(version).forEach((sql, i) => {
      transaction(db, () => { db.exec(sql); db.exec(`PRAGMA user_version = ${version + i + 1}`); });
    });
  } catch (error) {
    db.close(); // Or the file stays open, as when the disk is full.
    throw error;
  }
  return db;
}

/**
 * Deleted rows also sit in the write-ahead log until it is emptied. false if somebody was reading for the whole five seconds
 * that we wait: SQLite calls that a success, and only this row says otherwise.
 */
export const emptyLog = (db: Db): boolean => get<{ busy: number }>(db, 'PRAGMA wal_checkpoint(TRUNCATE)')?.busy === 0;
export const logNotEmptied = 'The database was busy, so words just deleted may still be on the disk. The next clean-up tries again';

/** The work must not await: another request would otherwise write inside this transaction. */
export function transaction<T>(db: Db, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    if (result instanceof Promise) throw new Error('A transaction must not be asynchronous');
    db.exec('COMMIT');
    return result;
  } catch (error) {
    // When the disk is full SQLite has already rolled back, and this fails. The first error is the one to report.
    try { db.exec('ROLLBACK'); } catch { /* Nothing left to undo. */ }
    throw error;
  }
}

export const get = <T>(db: Db, sql: string, ...values: SQLInputValue[]): T | undefined => db.prepare(sql).get(...values) as T | undefined;
export const all = <T>(db: Db, sql: string, ...values: SQLInputValue[]): T[] => db.prepare(sql).all(...values) as T[];
/** How many rows changed. */
export const run = (db: Db, sql: string, ...values: SQLInputValue[]): number => Number(db.prepare(sql).run(...values).changes);
