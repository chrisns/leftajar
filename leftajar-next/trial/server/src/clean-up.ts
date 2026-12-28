import { dayMs, keptSince, type Core } from './core.ts';
import { all, run, transaction } from './db.ts';
import { removePictures, removeStrays } from './picture-files.ts';

/** The record of who looked is kept longer than the pictures. It names no site. */
export const recordDays = 90;

/**
 * Deletes what is past its days: at start, before anyone is answered, and every hour. The file goes first. If we stop
 * between the two, the row brings us back here.
 */
export async function cleanUp(core: Core, strayAgeMs: number): Promise<void> {
  const { db } = core;
  const oldest = keptSince(core);
  for (const picture of all<{ id: string; full_file: string; small_file: string | null }>(db, 'SELECT id, full_file, small_file FROM pictures WHERE at <= ?', oldest)) {
    await removePictures(core, [picture.full_file, ...(picture.small_file ? [picture.small_file] : [])]);
    run(db, 'DELETE FROM pictures WHERE id = ?', picture.id);
  }
  transaction(db, () => {
    run(db, 'DELETE FROM minutes WHERE at <= ? AND NOT EXISTS (SELECT 1 FROM pictures WHERE laptop_id = minutes.laptop_id AND minute_id = minutes.id)', oldest);
    run(db, 'DELETE FROM gaps WHERE to_at <= ?', oldest);
    run(db, 'DELETE FROM codes WHERE expires_at <= ?', core.now());
    run(db, 'DELETE FROM sessions WHERE expires_at <= ?', core.now());
    run(db, 'DELETE FROM record WHERE at <= ?', core.now() - recordDays * dayMs);
  });
  await removeStrays(core, strayAgeMs);
  // Deleted rows also sit in the write-ahead log until it is emptied.
  db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
}
