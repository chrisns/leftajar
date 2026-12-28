import { readdir } from 'node:fs/promises';
import { type Core, heldMinute, heldStretch, today } from './core.ts';
import { all, run } from './db.ts';
import { removePictureFile } from './events.ts';
import { addDays, dayMs } from './household.ts';
import { writeAudit } from './looks.ts';

const LOOK_DAYS = 90;
const RECORD_DAYS = 365;
/** Both parents were asked on the review day. With no answer for this long, it goes. */
export const REVIEW_GRACE_DAYS = 7;
export const NOBODY = 'Nobody (the review day passed)';

/**
 * Deletes what is out of time. Runs before every answer, so nothing overdue can be shown, even after an old backup is put
 * back. Held minutes and locked pictures are skipped, whatever the keeping time is changed to.
 */
export async function cleanUp(core: Core, also: { strayFiles: boolean }): Promise<void> {
  const { db } = core;
  const now = core.now();
  const cutoff = now - core.home.choices.keepDays * dayMs;
  const cutoffMinute = new Date(cutoff).toISOString().slice(0, 16) + ':00Z';
  let gone = 0;

  for (const { child_id, id } of all<{ child_id: string; id: string }>(db, 'SELECT child_id, id FROM holds WHERE released_at IS NULL AND review_on < ?', addDays(today(core), -REVIEW_GRACE_DAYS))) {
    gone += run(db, 'UPDATE holds SET released_by = ?, released_at = ? WHERE child_id = ? AND id = ?', NOBODY, now, child_id, id);
    writeAudit(core, 'clean-up', 'released', child_id, id);
  }

  // Both clocks: a laptop's clock can be wrong, or a picture can arrive late.
  for (const { child_id, id } of all<{ child_id: string; id: string }>(db,
    `SELECT child_id, id FROM events WHERE (taken_at < ? OR received_at < ?) AND NOT ${heldMinute('events')}`, cutoff, cutoff)) {
    // The file goes first. If we stop between the two, the row brings us back here.
    for (const picture of all<{ id: string; file: string }>(db, 'SELECT id, file FROM pictures WHERE child_id = ? AND event_id = ? AND lock_id IS NULL', child_id, id)) {
      await removePictureFile(core, picture.file);
      run(db, 'DELETE FROM pictures WHERE child_id = ? AND id = ?', child_id, picture.id);
    }
    gone += run(db, 'DELETE FROM events WHERE child_id = ? AND id = ?', child_id, id);
  }

  gone += run(db, `DELETE FROM labels WHERE to_minute < ? AND NOT ${heldStretch('labels')}`, cutoffMinute);
  gone += run(db, `UPDATE corrections SET suggestion_sealed = NULL WHERE suggestion_sealed IS NOT NULL AND to_minute < ? AND NOT ${heldStretch('corrections')}`, cutoffMinute);
  gone += run(db, 'DELETE FROM corrections WHERE at < ?', now - RECORD_DAYS * dayMs);
  // A call for help nobody has opened stays until somebody does.
  gone += run(db, `DELETE FROM flags WHERE (seen_at < ? OR (by_child = 0 AND at < ?)) AND NOT ${heldMinute('flags')}`, cutoff, cutoff);
  gone += run(db, 'DELETE FROM holds WHERE released_at < ?', cutoff);
  gone += run(db, 'DELETE FROM pictures_broken WHERE received_at < ?', cutoff);
  gone += run(db, 'DELETE FROM not_saved WHERE at < ?', cutoff);
  gone += run(db, 'DELETE FROM looks WHERE at < ?', now - LOOK_DAYS * dayMs);
  gone += run(db, "DELETE FROM audit WHERE at < ? OR (at < ? AND action LIKE 'opened-%')", now - RECORD_DAYS * dayMs, now - LOOK_DAYS * dayMs);

  if (also.strayFiles) {
    // Left by a crash between writing a file and recording it. Nothing else runs at the same time, so none is in use.
    const known = new Set(all<{ file: string }>(db, 'SELECT file FROM pictures').map((r) => r.file));
    for (const name of await readdir(core.pictureDir)) if (!known.has(name)) await removePictureFile(core, name);
  }
  // Deleted rows also sit in the write-ahead log until it is emptied.
  if (gone > 0) db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
}
