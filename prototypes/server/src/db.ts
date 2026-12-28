import { randomBytes } from 'node:crypto';
import { chmodSync, closeSync, existsSync, openSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

export type Db = DatabaseSync;

/** Contract objects are kept whole as JSON. Columns exist only for what is looked up. Times are epoch milliseconds. */
const migrations = [`
  CREATE TABLE policies (
    child_id TEXT NOT NULL, version INTEGER NOT NULL, saved_at INTEGER NOT NULL, saved_by TEXT NOT NULL, json TEXT NOT NULL,
    PRIMARY KEY (child_id, version)
  ) STRICT;
  CREATE TABLE enrolment_codes (
    child_id TEXT PRIMARY KEY, code_hash TEXT NOT NULL UNIQUE, expires_at INTEGER NOT NULL
  ) STRICT;
  CREATE TABLE devices (
    id TEXT PRIMARY KEY, child_id TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    enrolled_at INTEGER NOT NULL, last_seen_at INTEGER, extension_version TEXT NOT NULL,
    policy_version INTEGER NOT NULL DEFAULT 0, locked INTEGER NOT NULL DEFAULT 0, tab_json TEXT
  ) STRICT;
  CREATE TABLE leisure (
    device_id TEXT NOT NULL REFERENCES devices(id), local_date TEXT NOT NULL, seconds INTEGER NOT NULL,
    PRIMARY KEY (device_id, local_date)
  ) STRICT;
  CREATE TABLE activity (
    device_id TEXT NOT NULL REFERENCES devices(id), kind TEXT NOT NULL CHECK (kind IN ('span', 'blocked')), id TEXT NOT NULL,
    child_id TEXT NOT NULL, local_date TEXT NOT NULL, received_at INTEGER NOT NULL, json TEXT NOT NULL,
    PRIMARY KEY (device_id, kind, id)
  ) STRICT;
  CREATE INDEX activity_by_day ON activity (child_id, local_date);
  CREATE TABLE commands (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, device_id TEXT NOT NULL REFERENCES devices(id),
    issued_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, json TEXT NOT NULL, ack_json TEXT
  ) STRICT;
  CREATE INDEX commands_waiting ON commands (device_id) WHERE ack_json IS NULL;
  CREATE TABLE requests (
    id TEXT PRIMARY KEY, device_id TEXT NOT NULL REFERENCES devices(id), child_id TEXT NOT NULL,
    received_at INTEGER NOT NULL, json TEXT NOT NULL, decision_input_json TEXT, decision_json TEXT
  ) STRICT;
  CREATE TABLE screenshots (
    id TEXT PRIMARY KEY, device_id TEXT NOT NULL REFERENCES devices(id), child_id TEXT NOT NULL, local_date TEXT NOT NULL,
    received_at INTEGER NOT NULL, file TEXT NOT NULL, mime TEXT NOT NULL, json TEXT NOT NULL
  ) STRICT;
  CREATE INDEX screenshots_by_day ON screenshots (child_id, local_date);
  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY, parent TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
  ) STRICT;
  CREATE TABLE passkeys (
    credential_id TEXT PRIMARY KEY, parent TEXT NOT NULL, public_key BLOB NOT NULL, counter INTEGER NOT NULL, added_at INTEGER NOT NULL
  ) STRICT;
  CREATE TABLE audit (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, parent TEXT NOT NULL, action TEXT NOT NULL,
    child_id TEXT, detail TEXT
  ) STRICT;
`];

/**
 * SQLite cannot even open a database without room for its write-ahead log, and a clean stop deletes the old one. On a full disk
 * the server would then never start, and so never delete the old pictures that would make room. So this much is set aside.
 */
const spareBytes = 1_000_000;
export const spareFile = (path: string): string => path + '-spare';
export function setSpareAside(path: string): void {
  const spare = spareFile(path);
  if (existsSync(spare)) return;
  // Random, as some disks store a run of noughts in no room at all.
  try { writeFileSync(spare, randomBytes(spareBytes), { mode: 0o600 }); } catch { rmSync(spare, { force: true }); } // no room for it today
}
/** SQLite's codes for a read or write that failed, a full disk, and a file it could not open. */
const mayBeFull = (error: unknown): boolean => [10, 13, 14].includes(((error as { errcode?: number }).errcode ?? 0) & 0xff);

function connectTo(path: string): Db {
  const db = new DatabaseSync(path, { timeout: 5000 });
  try {
    // secure_delete overwrites deleted rows, so "deleted after 7 days" is true of the file as well.
    db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA secure_delete = ON;');
    return db;
  } catch (error) { db.close(); throw error; }
}
function connectSomehow(path: string, connect: (path: string) => Db): Db {
  try { return connect(path); } catch (error) {
    if (!mayBeFull(error) || !existsSync(spareFile(path))) throw error;
    rmSync(spareFile(path)); // the next tidy-up sets it aside again
    return connect(path);
  }
}

export function openDatabase(path: string, connect: (path: string) => Db = connectTo): Db {
  // Before SQLite opens it, because SQLite gives the write-ahead log the same permissions as the file has then.
  closeSync(openSync(path, 'a', 0o600));
  for (const file of [path, path + '-wal', path + '-shm']) if (existsSync(file)) chmodSync(file, 0o600);
  const isSpare = existsSync(spareFile(path));
  const db = connectSomehow(path, connect);
  if (!isSpare) setSpareAside(path);
  const { user_version: version } = get<{ user_version: number }>(db, 'PRAGMA user_version')!;
  if (version > migrations.length) throw new Error(`Database is version ${version}; this server only knows ${migrations.length}`);
  migrations.slice(version).forEach((sql, i) => {
    transaction(db, () => { db.exec(sql); db.exec(`PRAGMA user_version = ${version + i + 1}`); });
  });
  return db;
}

/** The work must not await: another request would otherwise write inside this transaction. */
export function transaction<T>(db: Db, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    if (result instanceof Promise) throw new Error('A transaction must not be asynchronous');
    db.exec('COMMIT');
    return result;
  } catch (error) {
    if (db.isTransaction) db.exec('ROLLBACK'); // with a full disk SQLite has already done it, and trying again would hide why
    throw error;
  }
}

export const get = <T>(db: Db, sql: string, ...values: SQLInputValue[]): T | undefined =>
  db.prepare(sql).get(...values) as T | undefined;
export const all = <T>(db: Db, sql: string, ...values: SQLInputValue[]): T[] => db.prepare(sql).all(...values) as T[];
/** How many rows changed. */
export const run = (db: Db, sql: string, ...values: SQLInputValue[]): number => Number(db.prepare(sql).run(...values).changes);
