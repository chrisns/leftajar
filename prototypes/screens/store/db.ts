import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

export type Db = DatabaseSync;

/**
 * In the clear: who, which laptop, when, sizes and fingerprints. Sealed: everything that names a page or holds words.
 * The one exception is refused_pages, which the server must read while locked. Ids are only unique within one child.
 * *_at columns are epoch milliseconds. Minutes are the contract's text, which sorts correctly.
 */
const migrations = [`
  CREATE TABLE credentials (kind TEXT NOT NULL, who TEXT NOT NULL, hash TEXT NOT NULL UNIQUE, PRIMARY KEY (kind, who)) STRICT;
  CREATE TABLE events (
    child_id TEXT NOT NULL, id TEXT NOT NULL, device_id TEXT NOT NULL, minute TEXT NOT NULL, local_date TEXT NOT NULL,
    taken_at INTEGER NOT NULL, received_at INTEGER NOT NULL, digest TEXT NOT NULL,
    sealed BLOB,
    PRIMARY KEY (child_id, id)
  ) STRICT;
  CREATE INDEX events_by_day ON events (child_id, local_date);
  CREATE TABLE pictures (
    child_id TEXT NOT NULL, id TEXT NOT NULL, event_id TEXT NOT NULL, device_id TEXT NOT NULL, minute TEXT NOT NULL,
    sha256 TEXT NOT NULL, bytes INTEGER NOT NULL, file TEXT NOT NULL UNIQUE, lock_id TEXT, in_backup INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (child_id, id)
  ) STRICT;
  CREATE INDEX pictures_by_event ON pictures (child_id, event_id);
  CREATE TABLE labels (
    child_id TEXT NOT NULL, id TEXT NOT NULL, device_id TEXT NOT NULL, from_minute TEXT NOT NULL, to_minute TEXT NOT NULL,
    local_date TEXT NOT NULL, at INTEGER NOT NULL, digest TEXT NOT NULL, sealed BLOB NOT NULL,
    PRIMARY KEY (child_id, id)
  ) STRICT;
  CREATE TABLE corrections (
    child_id TEXT NOT NULL, id TEXT NOT NULL, device_id TEXT NOT NULL, from_minute TEXT NOT NULL, to_minute TEXT NOT NULL,
    local_date TEXT NOT NULL, label_id TEXT NOT NULL, kind TEXT NOT NULL, minutes INTEGER NOT NULL, applies_on TEXT NOT NULL,
    by_name TEXT NOT NULL, at INTEGER NOT NULL, digest TEXT NOT NULL, suggestion_sealed BLOB,
    PRIMARY KEY (child_id, id)
  ) STRICT;
  CREATE TABLE flags (
    child_id TEXT NOT NULL, id TEXT NOT NULL, device_id TEXT NOT NULL, minute TEXT NOT NULL, local_date TEXT NOT NULL,
    at INTEGER NOT NULL, digest TEXT NOT NULL, sealed BLOB NOT NULL, seen_by TEXT, seen_at INTEGER,
    PRIMARY KEY (child_id, id)
  ) STRICT;
  CREATE TABLE holds (
    child_id TEXT NOT NULL, id TEXT NOT NULL, device_id TEXT NOT NULL, from_minute TEXT NOT NULL, to_minute TEXT NOT NULL,
    held_at INTEGER NOT NULL, digest TEXT NOT NULL, sealed BLOB NOT NULL,
    review_on TEXT NOT NULL, renewed_at INTEGER, released_by TEXT, released_at INTEGER,
    PRIMARY KEY (child_id, id)
  ) STRICT;
  CREATE TABLE locks (
    child_id TEXT NOT NULL, id TEXT NOT NULL, by_name TEXT NOT NULL, at INTEGER NOT NULL, digest TEXT NOT NULL,
    pictures INTEGER NOT NULL, address_sealed BLOB NOT NULL, outcome TEXT, closed_sealed BLOB,
    PRIMARY KEY (child_id, id)
  ) STRICT;
  CREATE TABLE refused_pages (child_id TEXT NOT NULL, page_key TEXT NOT NULL, PRIMARY KEY (child_id, page_key)) STRICT;
  CREATE TABLE pictures_broken (
    child_id TEXT NOT NULL, id TEXT NOT NULL, local_date TEXT NOT NULL, received_at INTEGER NOT NULL, PRIMARY KEY (child_id, id)
  ) STRICT;
  CREATE TABLE looks (
    child_id TEXT NOT NULL, id TEXT NOT NULL, by_name TEXT NOT NULL, at INTEGER NOT NULL, day TEXT NOT NULL, what TEXT NOT NULL,
    sitting TEXT NOT NULL, PRIMARY KEY (child_id, id), UNIQUE (sitting, child_id, day, what)
  ) STRICT;
  CREATE TABLE audit (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, who TEXT NOT NULL, action TEXT NOT NULL,
    child_id TEXT, subject TEXT
  ) STRICT;
`,
  // Words read from a picture, sealed, in the picture's own row, so that they can never outlive it.
  'ALTER TABLE pictures ADD COLUMN words BLOB',
  // What each lock covered. It outlives the pictures, so that an old backup can never bring one back.
  `CREATE TABLE locked_things (
    child_id TEXT NOT NULL, lock_id TEXT NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY (child_id, lock_id, kind, id)
  ) STRICT;
  INSERT INTO locked_things SELECT child_id, lock_id, 'picture', id FROM pictures WHERE lock_id IS NOT NULL;
  INSERT OR IGNORE INTO locked_things SELECT child_id, lock_id, 'event', event_id FROM pictures WHERE lock_id IS NOT NULL;`,
  // Who raised a flag is sealed, and a call for help must be findable while locked. An older flag counts as the child's.
  `ALTER TABLE flags ADD COLUMN by_child INTEGER NOT NULL DEFAULT 1;
  CREATE TABLE not_saved (child_id TEXT NOT NULL, local_date TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (child_id, local_date)) STRICT;`];

export function openDatabase(path: string): Db {
  const db = new DatabaseSync(path);
  // EXCLUSIVE: a second server on the same folder fails at once. secure_delete: a deleted row is overwritten in the file.
  db.exec('PRAGMA locking_mode = EXCLUSIVE; PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA secure_delete = ON;');
  const { user_version: version } = get<{ user_version: number }>(db, 'PRAGMA user_version')!;
  if (version > migrations.length) throw new Error(`Database is version ${version}; this server only knows ${migrations.length}`);
  migrations.slice(version).forEach((sql, i) => {
    transaction(db, () => { db.exec(sql); db.exec(`PRAGMA user_version = ${version + i + 1}`); });
  });
  return db;
}

/** Must not await inside: half of it could then be saved with somebody else's work. */
export function transaction<T>(db: Db, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    if (result instanceof Promise) throw new Error('A transaction must not be asynchronous');
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export const get = <T>(db: Db, sql: string, ...values: SQLInputValue[]): T | undefined => db.prepare(sql).get(...values) as T | undefined;
export const all = <T>(db: Db, sql: string, ...values: SQLInputValue[]): T[] => db.prepare(sql).all(...values) as T[];
/** How many rows changed. */
export const run = (db: Db, sql: string, ...values: SQLInputValue[]): number => Number(db.prepare(sql).run(...values).changes);
