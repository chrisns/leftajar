import type { Minute } from '@leftajar/contract';
import { dropOldCalls } from './calls.ts';
import { dayMs, keptSince, type Core } from './core.ts';
import { all, emptyLog, get, logNotEmptied, run, transaction } from './db.ts';
import { dropEndedKeeps, heldNow, isHeld, noticeReviews } from './keeps.ts';
import { dropEndedLocks, open } from './locks.ts';
import { aboutMinute } from './minutes.ts';
import { moveLocked, removePictures, removeStrays } from './picture-files.ts';

/** The record of who looked is kept longer than the pictures. It names no site. */
export const recordDays = 90;
/** Who kept, let go, locked, or had something deleted early may be asked about long after. */
export const longRecordDays = 365;
const longRecords = "('kept', 'kept-longer', 'let-go', 'locked', 'pictured-again', 'deleted-locked', 'forgot-pictures')";

/**
 * Deletes what is past its days: at start, before anyone is answered, and every hour. The file goes first. If we stop
 * between the two, the row brings us back here. One that will not go does not keep the rest: it loses its words and its time,
 * so that nothing can show it again, and is tried every hour. Gives the first fault with a file, or null. A fault in the
 * database is thrown.
 * What a parent keeps is passed over until its own date. What is locked away has no row in `pictures`, so it is never found here.
 */
export async function cleanUp(core: Core, strayAgeMs: number, onProblem: (message: string) => void): Promise<unknown> {
  const { db } = core;
  noticeReviews(core); // First, so that home having been off does not end anything unseen.
  let stuck: unknown = null;
  try { moveLocked(core); } catch (error) { stuck = error; }
  const oldest = keptSince(core);
  const old = all<{ id: string; full_file: string; small_file: string | null }>(db, `SELECT id, full_file, small_file FROM pictures WHERE NOT ${isHeld('pictures')}`, ...heldNow(core));
  const gone: string[] = [];
  const left: string[] = [];
  try {
    for (const { id, full_file: full, small_file: small } of old) {
      // Locked away since we asked.
      if (!get(db, 'SELECT 1 FROM pictures WHERE id = ?', id)) continue;
      core.going.add(id);
      try { await removePictures(core, small === null ? [full] : [full, small]); gone.push(id); } catch (error) { stuck ??= error; left.push(id); }
    }
    transaction(db, () => {
      // Together, as each commit waits for the disk. By id: a late picture may have been saved meanwhile.
      for (const id of gone) run(db, 'DELETE FROM pictures WHERE id = ?', id);
      for (const id of left) blank(core, id);
      dropEndedKeeps(core);
      dropEndedLocks(core, oldest);
      run(db, 'DELETE FROM minutes WHERE at <= ? AND NOT EXISTS (SELECT 1 FROM pictures WHERE laptop_id = minutes.laptop_id AND minute_id = minutes.id)', oldest);
      run(db, 'DELETE FROM gaps WHERE to_at <= ?', oldest);
      dropOldCalls(core, oldest);
      run(db, 'DELETE FROM codes WHERE expires_at <= ?', core.now());
      run(db, 'DELETE FROM sessions WHERE expires_at <= ?', core.now());
      run(db, `DELETE FROM record WHERE at <= ? AND (at <= ? OR did NOT IN ${longRecords})`, core.now() - recordDays * dayMs, core.now() - longRecordDays * dayMs);
    });
  } finally { for (const { id } of old) core.going.delete(id); }
  try { await removeStrays(core, strayAgeMs); } catch (error) { stuck ??= error; }
  if (!emptyLog(db)) onProblem(logNotEmptied);
  return stuck;
}

/** Its row stays, to try again by. A time of 0 is past any number of days and in no stretch that anybody keeps. */
function blank(core: Core, id: string): void {
  const row = get<{ laptop_id: string; id: string; at: number; sealed: Uint8Array }>(core.db,
    'SELECT minutes.laptop_id, minutes.id, minutes.at, sealed FROM pictures JOIN minutes ON minutes.laptop_id = pictures.laptop_id AND minutes.id = minute_id WHERE pictures.id = ?', id);
  if (!row) return;
  const { plain } = open(core, row.laptop_id, row);
  const windows: Minute['windows'] = plain.windows.map(({ source }) => ({ pictured: false, source }));
  run(core.db, 'UPDATE minutes SET at = 0, sealed = ? WHERE laptop_id = ? AND id = ?', core.seal.close(Buffer.from(JSON.stringify({ ...plain, windows })), aboutMinute(row.laptop_id, row.id)), row.laptop_id, row.id);
  run(core.db, 'UPDATE pictures SET at = 0 WHERE id = ?', id);
}
