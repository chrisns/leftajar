import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ApiError, isCallSite, localDate, type Input, type Kept, type Minute, type Output, type Parent } from '@leftajar/contract';
import { iso, keptSince, minuteMs, record, type Core } from './core.ts';
import { addDays, dayBounds } from './days.ts';
import { all, get, run, transaction, type Db } from './db.ts';
import { aboutMinute } from './minutes.ts';

/** "Keep this". A comment without what came before it is easy to dispute. */
const before = 10 * minuteMs;
const after = 5 * minuteMs;
const usualDays = 14;
const mostDays = 90;
/** After the day to look again. There is no other reminder than the page, and no second copy, so a busy week must not lose it. */
const graceDays = 7;

type Row = {
  id: string; child_id: string; from_at: number; to_at: number; kept_at: number; kept_by: string; extended_by: string | null;
  let_go_by: string | null; review_on: string; goes_at: number; note: Uint8Array;
};
const about = (keepId: string): string => 'keep:' + keepId;
/** Not over. The last week is counted from when we noticed that the day had come, or home being off for a month would lose the lot. */
const running = '(keeps.noticed = 0 OR keeps.goes_at > ?)';

/**
 * SQL that is true of a row which may still be shown and must not be deleted: inside its days, or in a stretch somebody keeps.
 * The one rule for showing and for cleaning up. It goes by child and time, so it holds both of a child's laptops, and a picture
 * that arrives late into the stretch.
 */
export const isHeld = (table: 'pictures' | 'minutes'): string =>
  `(${table}.at > ? OR EXISTS (SELECT 1 FROM keeps WHERE keeps.child_id = ${table}.child_id AND ${table}.at BETWEEN keeps.from_at AND keeps.to_at AND ${running}))`;
/** The two values it needs, in order. */
export const heldNow = (core: Core): [number, number] => [keptSince(core), core.now()];

/** keepId is the press's own number. Sent again because the answer was lost, it gets the first answer. */
export function keepPicture(core: Core, { name }: Parent, { keepId, pictureId, note, reviewOn }: Input<'keepPicture'>): Kept {
  return transaction(core.db, () => {
    const picture = get<{ child_id: string; at: number; full_file: string }>(core.db,
      `SELECT child_id, at, full_file FROM pictures WHERE id = ? AND ${isHeld('pictures')}`, pictureId, ...heldNow(core));
    // The file is what matters: never promise to keep what is not there.
    if (!picture || !existsSync(join(core.pictureDir, picture.full_file))) throw new ApiError('not-found', 'That picture has already been deleted. Nothing was kept');
    if (get(core.db, 'SELECT 1 FROM keeps WHERE id = ?', keepId)) {
      const first = keptOf(core, picture.child_id).find((k) => k.keepId === keepId && Date.parse(k.from) <= picture.at && picture.at <= Date.parse(k.to));
      if (!first) throw new ApiError('bad-request', 'That number was used for something else');
      return first;
    }
    if (isCallSite(pageOf(core, pictureId))) throw new ApiError('forbidden', 'Pictures of a call are not kept');
    const oldest = keptSince(core);
    // Held already. A new stretch could take in neighbours that have had their days.
    if (picture.at <= oldest) throw new ApiError('conflict', 'That picture is kept already. Keep it for longer instead');
    const wanted = reviewOn ?? addDays(today(core), usualDays);
    run(core.db, 'INSERT INTO keeps (id, child_id, from_at, to_at, kept_at, kept_by, review_on, goes_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      // Nothing past its days comes back, not even in the hour before it is cleaned up.
      keepId, picture.child_id, Math.max(picture.at - before, oldest + 1), picture.at + after, core.now(), name, wanted, goesAt(core, wanted),
      core.seal.close(Buffer.from(note ?? ''), about(keepId)));
    record(core, { kind: 'parent', name }, 'kept', picture.child_id, keepId);
    return keptOf(core, picture.child_id).find((k) => k.keepId === keepId)!;
  });
}

/** Version 0.1.0 pictured Zoom. Those go when their days are up, and nobody can hold one for longer. */
function pageOf(core: Core, pictureId: string): string {
  const row = get<{ laptop_id: string; id: string; sealed: Uint8Array }>(core.db,
    'SELECT minutes.laptop_id, minutes.id, sealed FROM pictures JOIN minutes ON minutes.laptop_id = pictures.laptop_id AND minutes.id = minute_id WHERE pictures.id = ?', pictureId);
  const { windows } = row ? JSON.parse(core.seal.open(row.sealed, aboutMinute(row.laptop_id, row.id)).toString()) as Pick<Minute, 'windows'> : { windows: [] };
  return windows.flatMap((w) => (w.pictured && w.picture.id === pictureId ? [w.page.url] : []))[0] ?? '';
}

export function keepLonger(core: Core, { name }: Parent, { keepId, reviewOn }: Input<'keepLonger'>): Kept {
  return transaction(core.db, () => {
    const row = live(core, keepId);
    if (reviewOn === row.review_on && row.let_go_by === null) return keptOf(core, row.child_id).find((k) => k.keepId === keepId)!; // The same press, sent again.
    if (reviewOn <= row.review_on) throw new ApiError('bad-request', 'That is not later than it is now');
    // Wanting it longer takes back any word to let it go.
    run(core.db, 'UPDATE keeps SET review_on = ?, goes_at = ?, noticed = 0, let_go_by = NULL WHERE id = ?', reviewOn, goesAt(core, reviewOn), keepId);
    // Whoever kept them asking again must not wipe out that the other parent asked.
    if (name !== row.kept_by) run(core.db, 'UPDATE keeps SET extended_by = ? WHERE id = ?', name, keepId);
    record(core, { kind: 'parent', name }, 'kept-longer', row.child_id, keepId);
    return keptOf(core, row.child_id).find((k) => k.keepId === keepId)!;
  });
}

/** Keep wins: it ends early only when both parents have said so. One parent saying it twice is still one. */
export function letGo(core: Core, { name }: Parent, keepId: string): Output<'letGo'> {
  return transaction(core.db, () => {
    const row = live(core, keepId);
    const over = core.household.parents.length < 2 || (row.let_go_by !== null && row.let_go_by !== name);
    if (over) run(core.db, 'DELETE FROM keeps WHERE id = ?', keepId);
    else run(core.db, 'UPDATE keeps SET let_go_by = ? WHERE id = ?', name, keepId);
    record(core, { kind: 'parent', name }, 'let-go', row.child_id, keepId);
    return { over };
  });
}

export const keptOf = (core: Core, childId: string): Kept[] =>
  all<Row>(core.db, `SELECT * FROM keeps WHERE child_id = ? AND ${running} ORDER BY from_at, kept_at, id`, childId, core.now()).map((row) => ({
    keepId: row.id, by: row.kept_by, extendedBy: row.extended_by, letGoBy: row.let_go_by, keptAt: iso(row.kept_at), note: core.seal.open(row.note, about(row.id)).toString() || null,
    from: iso(row.from_at), to: iso(row.to_at), reviewOn: row.review_on, goesOn: localDate(iso(row.goes_at), core.household.timeZone),
    pictures: get<{ n: number }>(core.db, 'SELECT COUNT(*) AS n FROM pictures WHERE child_id = ? AND at BETWEEN ? AND ?', childId, row.from_at, row.to_at)!.n,
  }));

/** Is anything between these times kept? For a command that would delete it. */
export const isKept = (db: Db, now: number, childId: string, from: number, to: number): boolean =>
  get(db, `SELECT 1 FROM keeps WHERE child_id = ? AND from_at < ? AND to_at >= ? AND ${running}`, childId, to, from, now) !== undefined;

/** Starts the last week of each whose day to look again has come. */
export function noticeReviews(core: Core): void {
  const goes = dayBounds(addDays(today(core), graceDays), core.household.timeZone).from;
  run(core.db, 'UPDATE keeps SET noticed = 1, goes_at = ? WHERE noticed = 0 AND review_on <= ?', goes, today(core));
}
export const dropEndedKeeps = (core: Core): number => run(core.db, `DELETE FROM keeps WHERE NOT ${running}`, core.now());
/** Everything in it has been locked away. Its note may tell of the very thing that was, so it goes as well. */
export const dropEmptyKeeps = (core: Core): number =>
  run(core.db, 'DELETE FROM keeps WHERE NOT EXISTS (SELECT 1 FROM pictures WHERE pictures.child_id = keeps.child_id AND pictures.at BETWEEN keeps.from_at AND keeps.to_at)');

function live(core: Core, keepId: string): Row {
  const row = get<Row>(core.db, `SELECT * FROM keeps WHERE id = ? AND ${running}`, keepId, core.now());
  if (!row) throw new ApiError('not-found', 'That is not kept any more');
  return row;
}
const today = (core: Core): string => localDate(iso(core.now()), core.household.timeZone);
/** The first moment of the day they go. Refuses a day to look again that is today, past, or too far off. */
function goesAt(core: Core, reviewOn: string): number {
  if (reviewOn <= today(core) || reviewOn > addDays(today(core), mostDays)) throw new ApiError('bad-request', `Choose a day from tomorrow to ${mostDays} days from today`);
  return dayBounds(addDays(reviewOn, graceDays), core.household.timeZone).from;
}
