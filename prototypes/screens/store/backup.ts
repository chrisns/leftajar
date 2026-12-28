import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { dirname, join, resolve } from 'node:path';
import { Decrypter } from 'age-encryption';
import { type Core, heldMinute, heldStretch } from './core.ts';
import { all, openDatabase, run } from './db.ts';
import { applyLocks, saveLocks } from './locks.ts';
import { openKey } from './vault.ts';

export const DATABASE = 'store.sqlite';
export const PICTURES = 'pictures';
const NIGHTS = 14;

/**
 * Settings, records and kept pictures only. No ordinary picture and no locked one, not even as a row. Works while locked.
 * The database copy is sealed too, because names and times are readable in it.
 */
export async function backUp(core: Core, intoDir: string): Promise<void> {
  if (existsSync(intoDir)) throw new Error('That backup already exists');
  const part = intoDir + '.part';
  const scratch = join(core.dataDir, 'backup.tmp');
  for (const left of [part, scratch, scratch + '-journal']) rmSync(left, { recursive: true, force: true });
  mkdirSync(join(part, PICTURES), { recursive: true, mode: 0o700 });
  try {
    core.db.prepare('VACUUM INTO ?').run(scratch);
    const copy = new DatabaseSync(scratch);
    let files: { child_id: string; id: string; file: string }[];
    try {
      copy.exec(`PRAGMA secure_delete = ON;
        DELETE FROM pictures WHERE lock_id IS NOT NULL OR NOT ${heldMinute('pictures')};
        DELETE FROM events WHERE NOT ${heldMinute('events')};
        DELETE FROM labels WHERE NOT ${heldStretch('labels')};
        UPDATE corrections SET suggestion_sealed = NULL WHERE NOT ${heldStretch('corrections')};
        VACUUM;`);
      files = all(copy, 'SELECT child_id, id, file FROM pictures');
    } finally {
      copy.close();
    }
    writeFileSync(join(part, 'store.age'), await core.vault.seal(readFileSync(scratch)), { mode: 0o600 });
    for (const name of ['key.age', 'recipient.txt']) copyFileSync(join(core.dataDir, name), join(part, name));
    for (const { file } of files) copyFileSync(join(core.pictureDir, file), join(part, PICTURES, file));
    // Before the backup counts as made, so a later lock can always warn that a copy may exist.
    for (const { child_id, id } of files) run(core.db, 'UPDATE pictures SET in_backup = 1 WHERE child_id = ? AND id = ?', child_id, id);
    renameSync(part, intoDir);
    core.backups = dirname(resolve(intoDir));
    await saveLocks(core);
  } finally {
    for (const left of [part, scratch, scratch + '-journal']) rmSync(left, { recursive: true, force: true });
  }
}

/** One a day, named by the day, and the oldest go after 14. Touches nothing else in the folder. */
export async function nightlyBackup(core: Core, folder: string, today: string): Promise<void> {
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  // Left by a power cut on another night. Kept pictures are in it, so it must not outlive them.
  for (const name of readdirSync(folder)) if (/^\d{4}-\d\d-\d\d\.part$/.test(name)) rmSync(join(folder, name), { recursive: true });
  core.backups = resolve(folder);
  await saveLocks(core);
  if (!existsSync(join(folder, today))) await backUp(core, join(folder, today));
  const old = readdirSync(folder).filter((name) => /^\d{4}-\d\d-\d\d$/.test(name)).sort().slice(0, -NIGHTS);
  for (const name of old) rmSync(join(folder, name), { recursive: true });
}

/**
 * Into an empty folder. The clean-up at start-up then removes whatever has gone out of time since. Locks made after the
 * backup are put on again from the list beside it. locks is null when there is no such list, and the caller must say so.
 */
export async function restore(fromDir: string, dataDir: string, passphrase: string): Promise<{ locks: number | null }> {
  if (existsSync(dataDir) && readdirSync(dataDir).length > 0) throw new Error('Restore only into an empty folder');
  const decrypter = new Decrypter();
  decrypter.addIdentity(await openKey(fromDir, passphrase));
  const database = await decrypter.decrypt(readFileSync(join(fromDir, 'store.age')));
  mkdirSync(join(dataDir, PICTURES), { recursive: true, mode: 0o700 });
  for (const name of ['key.age', 'recipient.txt']) copyFileSync(join(fromDir, name), join(dataDir, name));
  for (const name of readdirSync(join(fromDir, PICTURES))) copyFileSync(join(fromDir, PICTURES, name), join(dataDir, PICTURES, name));
  writeFileSync(join(dataDir, DATABASE), database, { mode: 0o600 });
  const db = openDatabase(join(dataDir, DATABASE));
  try {
    return { locks: await applyLocks(db, join(dataDir, PICTURES), dirname(resolve(fromDir)), dataDir, (sealed) => decrypter.decrypt(sealed)) };
  } finally {
    db.close();
  }
}
