import { minuteMs, record, type Core, type Who } from './core.ts';
import { all, emptyLog, logNotEmptied, run, transaction } from './db.ts';
import { isKept } from './keeps.ts';
import { removePictures } from './picture-files.ts';
import { logProblem } from './serve.ts';

/**
 * A parent takes back pictures before their days are up, because something was pictured that should not have been. What
 * stays is what a page we leave out leaves: "not pictured". Gives how many minutes went.
 * One line is saved before anything is touched, and never says which minutes, which day or why: that would tell of the very
 * thing. Then the files go, and then the rows. If we stop between them, the same command finishes the job, with a line of its own.
 */
export async function forget(core: Pick<Core, 'db' | 'pictureDir' | 'now'>, who: Who, childId: string, from: number, to: number): Promise<number> {
  const { db } = core;
  if (isKept(db, core.now(), childId, from, to)) throw new Error('A parent keeps pictures from that time. Both must press "Let go" first');
  const minutes = all<{ laptop_id: string; id: string; at: number }>(db, 'SELECT laptop_id, id, at FROM minutes WHERE child_id = ? AND at >= ? AND at < ?', childId, from, to);
  if (minutes.length === 0) return 0;
  record(core, who, 'forgot-pictures', childId, null);
  for (const { laptop_id, id } of minutes) {
    const files = all<{ full_file: string; small_file: string | null }>(db, 'SELECT full_file, small_file FROM pictures WHERE laptop_id = ? AND minute_id = ?', laptop_id, id);
    await removePictures(core, files.flatMap((row) => [row.full_file, ...(row.small_file ? [row.small_file] : [])]));
  }
  transaction(db, () => {
    for (const { laptop_id, id, at } of minutes) {
      run(db, 'DELETE FROM pictures WHERE laptop_id = ? AND minute_id = ?', laptop_id, id);
      run(db, 'DELETE FROM minutes WHERE laptop_id = ? AND id = ?', laptop_id, id);
      run(db, `INSERT INTO gaps (laptop_id, id, child_id, from_at, to_at, reason) VALUES (?, ?, ?, ?, ?, 'not-pictured') ON CONFLICT DO NOTHING`,
        laptop_id, id, childId, at, at + minuteMs);
    }
  });
  if (!emptyLog(db)) logProblem(logNotEmptied);
  return minutes.length;
}
