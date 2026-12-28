// The list of locks, sealed, kept beside the backups. A backup made before a lock still holds the picture as it was, so
// putting that backup back would undo the lock. This list is written at every lock and every backup, and applied by restore.
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SQLInputValue } from 'node:sqlite';
import type { Core } from './core.ts';
import { all, type Db, get, run, transaction } from './db.ts';
import { sha256 } from './vault.ts';

type Row = Record<string, SQLInputValue>;
/** Bytes as base64. Null where the minute has gone, or has nothing left to show. */
type Locks = { locks: Row[]; refused: Row[]; pictures: Row[]; events: (Row & { sealed: string | null })[] };

const bytes = (value: unknown): string | null => (value === null ? null : Buffer.from(value as Uint8Array).toString('base64'));
/** Named by the key, so two homes that share a folder cannot write over each other's. */
export const locksFile = (folder: string, keyDir: string): string => join(folder, `locks-${sha256(readFileSync(join(keyDir, 'recipient.txt'), 'utf8').trim()).slice(0, 12)}.age`);

/** Works while the pictures are locked. Does nothing before the first backup, when there is nothing to undo. */
export async function saveLocks(core: Core): Promise<void> {
  const { db, backups } = core;
  if (backups === null || !get(db, 'SELECT 1 FROM locks LIMIT 1')) return;
  const list: Locks = {
    locks: all<Row>(db, 'SELECT * FROM locks').map((l) => ({ ...l, address_sealed: bytes(l['address_sealed']), closed_sealed: bytes(l['closed_sealed']) })),
    refused: all<Row>(db, 'SELECT * FROM refused_pages ORDER BY rowid'),
    pictures: all<Row>(db, "SELECT child_id, lock_id, id FROM locked_things WHERE kind = 'picture'"),
    events: all<Row>(db, `SELECT t.child_id, t.lock_id, t.id, e.sealed FROM locked_things t LEFT JOIN events e ON e.child_id = t.child_id AND e.id = t.id WHERE t.kind = 'event'`)
      .map((e) => ({ ...e, sealed: bytes(e['sealed']) })),
  };
  const file = locksFile(backups, core.dataDir);
  writeFileSync(file + '.part', await core.vault.sealJson(list), { mode: 0o600 });
  renameSync(file + '.part', file);
}

/** Into a database just put back. How many locks there are, or null when no list was found. */
export async function applyLocks(db: Db, pictureDir: string, folder: string, keyDir: string, open: (sealed: Uint8Array) => Promise<Uint8Array>): Promise<number | null> {
  const file = locksFile(folder, keyDir);
  if (!existsSync(file)) return null;
  const list = JSON.parse(Buffer.from(await open(readFileSync(file))).toString('utf8')) as Locks;
  const blob = (text: SQLInputValue | undefined): Buffer | null => (typeof text === 'string' ? Buffer.from(text, 'base64') : null);
  const deleted = new Set(list.locks.filter((l) => l['outcome'] === 'deleted').map((l) => l['child_id'] + ' ' + l['id']));
  const files: string[] = [];
  transaction(db, () => {
    for (const l of list.locks) {
      run(db, 'INSERT OR REPLACE INTO locks (child_id, id, by_name, at, digest, pictures, address_sealed, outcome, closed_sealed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        l['child_id']!, l['id']!, l['by_name']!, l['at']!, l['digest']!, l['pictures']!, blob(l['address_sealed']), l['outcome']!, blob(l['closed_sealed']));
      // A suggestion's facts can quote the page's title.
      run(db, 'UPDATE corrections SET suggestion_sealed = NULL WHERE child_id = ?', l['child_id']!);
    }
    for (const r of list.refused) run(db, 'INSERT INTO refused_pages (child_id, page_key) VALUES (?, ?) ON CONFLICT DO NOTHING', r['child_id']!, r['page_key']!);
    for (const [kind, things] of [['picture', list.pictures], ['event', list.events]] as const) {
      for (const x of things) run(db, 'INSERT INTO locked_things (child_id, lock_id, kind, id) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING', x['child_id']!, x['lock_id']!, kind, x['id']!);
    }
    for (const e of list.events) run(db, 'UPDATE events SET sealed = ? WHERE child_id = ? AND id = ?', blob(e.sealed), e['child_id']!, e['id']!);
    for (const p of list.pictures) {
      if (deleted.has(p['child_id'] + ' ' + p['lock_id'])) {
        const row = get<{ file: string }>(db, 'SELECT file FROM pictures WHERE child_id = ? AND id = ?', p['child_id']!, p['id']!);
        if (row) files.push(row.file);
        run(db, 'DELETE FROM pictures WHERE child_id = ? AND id = ?', p['child_id']!, p['id']!);
      } else run(db, 'UPDATE pictures SET lock_id = ?, words = NULL, in_backup = 1 WHERE child_id = ? AND id = ?', p['lock_id']!, p['child_id']!, p['id']!);
    }
  });
  for (const name of files) rmSync(join(pictureDir, name), { force: true });
  return list.locks.length;
}
