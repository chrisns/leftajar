import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ApiError, localDate, type Input, type Minute, type Output, type Parent } from '@leftajar/contract';
import { iso, minuteMs, record, type Core } from './core.ts';
import { all, emptyLog, get, logNotEmptied, run, transaction } from './db.ts';
import { dropEmptyKeeps } from './keeps.ts';
import { aboutMinute } from './minutes.ts';
import { lockedDir, moveLocked, removePictures } from './picture-files.ts';
import { logProblem } from './serve.ts';

/**
 * "Lock this away", for a sexual or naked picture of anyone under 18.
 * Take legal advice before changing it. An address is the site and path only: for a video site
 * that is every video, so one press takes one sitting, and the rest is asked about.
 */

/** A page left for longer than this and opened again is another sitting. */
const sittingMs = 10 * minuteMs;
const about = (lockId: string): string => 'lock:' + lockId;
type MinuteRow = { id: string; at: number; sealed: Uint8Array };
export type Opened = { id: string; at: number; plain: Omit<Minute, 'id'> };
type Place = { laptopId: string; childId: string };
type Press = { id: string; by: string; /** One press is one moment, however many pages it takes. */ now: number };

/**
 * A page open for ten minutes is ten pictures, and nobody should have to look at each to lock it. So this takes every copy of
 * the page from that sitting. The rows leave `pictures`, which is all that any call or clean-up reads, and the page leaves the
 * minute. Nothing is destroyed. One transaction, so it is all done or not at all.
 */
export function lockPictures(core: Core, { name }: Parent, pictureIds: readonly string[]): Output<'lockPictures'> {
  const press: Press = { id: randomUUID(), by: name, now: core.now() };
  const pictures = transaction(core.db, () => {
    let locked = 0;
    for (const id of pictureIds) {
      const picture = get<{ laptop_id: string; minute_id: string; child_id: string; full_file: string }>(core.db, 'SELECT laptop_id, minute_id, child_id, full_file FROM pictures WHERE id = ?', id);
      // Not there if it went with the one before it. One past its days is locked too while its file is here: that can be undone by deleting it later, and never the other way.
      if (!picture || core.going.has(id) || !existsSync(join(core.pictureDir, picture.full_file))) continue;
      const place = { laptopId: picture.laptop_id, childId: picture.child_id };
      const start = open(core, place.laptopId, get<MinuteRow>(core.db, 'SELECT id, at, sealed FROM minutes WHERE laptop_id = ? AND id = ?', place.laptopId, picture.minute_id)!);
      const url = start.plain.windows.flatMap((w) => (w.pictured && w.picture.id === id ? [w.page.url] : []))[0];
      if (url === undefined) continue; // Past its days, its words gone, and only its file will not go.
      locked += lockMinutes(core, press, place, url, [start, ...walk(core, place.laptopId, start, url, 'before'), ...walk(core, place.laptopId, start, url, 'after')]);
    }
    if (locked === 0) throw new ApiError('not-found', 'That picture has already been deleted or locked away');
    dropEmptyKeeps(core);
    return locked;
  });
  tryToMove(core);
  return { pressId: press.id, pictures, others: othersOf(core, press.id) };
}

/** The same pages at any other time, on any of the children's laptops, for a parent who said yes to that. Sent twice, it finds nothing more. */
export function lockOthers(core: Core, { name }: Parent, { pressId }: Input<'lockOthers'>): Output<'lockOthers'> {
  const pictures = transaction(core.db, () => {
    let locked = 0;
    for (const { place, url, minutes } of copies(core, pressId)) locked += lockMinutes(core, { id: pressId, by: name, now: core.now() }, place, url, minutes);
    dropEmptyKeeps(core);
    return locked;
  });
  tryToMove(core);
  return { pictures };
}

/** They are locked already. A move that failed must not say otherwise: every clean-up tries again, and says so if it cannot. */
function tryToMove(core: Core): void { try { moveLocked(core); } catch { /* See above. */ } }

function lockMinutes(core: Core, press: Press, { laptopId, childId }: Place, url: string, minutes: readonly Opened[]): number {
  const { db } = core;
  const lockId = randomUUID();
  const ats = minutes.map((m) => m.at);
  run(db, 'INSERT INTO locks (id, press, child_id, laptop_id, from_at, to_at, locked_at, locked_by, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    lockId, press.id, childId, laptopId, Math.min(...ats), Math.max(...ats), press.now, press.by, core.seal.close(Buffer.from(url), about(lockId)));
  let locked = 0;
  for (const { id, at, plain } of minutes) {
    const windows: Minute['windows'] = plain.windows.map((w) => {
      if (!w.pictured || w.page.url !== url || core.going.has(w.picture.id)) return w;
      run(db, 'INSERT INTO locked_pictures (id, lock_id, at, full_file, small_file, was) SELECT id, ?, at, full_file, small_file, ? FROM pictures WHERE id = ?',
        lockId, core.seal.close(Buffer.from(JSON.stringify(w)), 'locked:' + w.picture.id), w.picture.id);
      locked += run(db, 'DELETE FROM pictures WHERE id = ?', w.picture.id);
      return { pictured: false, source: w.source };
    });
    if (windows.some((w) => w.pictured)) {
      run(db, 'UPDATE minutes SET sealed = ? WHERE laptop_id = ? AND id = ?', core.seal.close(Buffer.from(JSON.stringify({ ...plain, windows })), aboutMinute(laptopId, id)), laptopId, id);
    } else { // The same gap that a help site or a new tab leaves.
      run(db, 'DELETE FROM minutes WHERE laptop_id = ? AND id = ?', laptopId, id);
      run(db, "INSERT INTO gaps (laptop_id, id, child_id, from_at, to_at, reason) VALUES (?, ?, ?, ?, ?, 'not-pictured') ON CONFLICT DO NOTHING", laptopId, id, childId, at, at + minuteMs);
    }
  }
  record(core, { kind: 'parent', name: press.by }, 'locked', childId, lockId);
  return locked;
}

export const open = (core: Core, laptopId: string, { id, at, sealed }: MinuteRow): Opened =>
  ({ id, at, plain: JSON.parse(core.seal.open(sealed, aboutMinute(laptopId, id)).toString()) as Omit<Minute, 'id'> });
const shows = ({ plain }: Opened, url: string): boolean => plain.windows.some((w) => w.pictured && w.page.url === url);

/** The other minutes of that page, one way through time, until it has been away for a while. */
function walk(core: Core, laptopId: string, start: Opened, url: string, way: 'before' | 'after'): Opened[] {
  const found: Opened[] = [];
  let last = start.at;
  // Minutes at the very same moment come on one side only.
  const rows = core.db.prepare(`SELECT id, at, sealed FROM minutes WHERE laptop_id = ? AND id <> ? AND at ${way === 'before' ? '<' : '>='} ? ORDER BY at ${way === 'before' ? 'DESC' : 'ASC'}`)
    .iterate(laptopId, start.id, start.at) as Iterable<MinuteRow>;
  for (const row of rows) {
    if (Math.abs(row.at - last) > sittingMs) break;
    const minute = open(core, laptopId, row);
    if (!shows(minute, url)) continue;
    found.push(minute);
    last = row.at;
  }
  return found;
}

/** Every picture still here of the pages in this press. Read by us and shown to nobody. */
function copies(core: Core, pressId: string): { place: Place; url: string; minutes: Opened[] }[] {
  const urls = new Set(all<{ id: string; address: Uint8Array }>(core.db, 'SELECT id, address FROM locks WHERE press = ?', pressId).map((row) => addressOf(core, row)));
  if (urls.size === 0) return [];
  return all<{ id: string; child_id: string }>(core.db, 'SELECT id, child_id FROM laptops ORDER BY child_id, paired_at, id').flatMap((laptop) => {
    const minutes = all<MinuteRow>(core.db, 'SELECT id, at, sealed FROM minutes WHERE laptop_id = ? ORDER BY at, id', laptop.id).map((row) => open(core, laptop.id, row));
    return [...urls].map((url) => ({ place: { laptopId: laptop.id, childId: laptop.child_id }, url, minutes: minutes.filter((m) => shows(m, url)) }));
  }).filter(({ minutes }) => minutes.length > 0);
}
function othersOf(core: Core, pressId: string): Output<'lockPictures'>['others'] {
  const others = new Map<string, Output<'lockPictures'>['others'][number]>();
  for (const { place, url, minutes } of copies(core, pressId)) for (const { at, plain } of minutes) {
    const date = localDate(iso(at), core.household.timeZone);
    const key = place.laptopId + ' ' + date;
    const line = others.get(key) ?? {
      child: core.household.children.find((c) => c.childId === place.childId)?.name ?? 'A child', date, pictures: 0,
      laptop: get<{ name: string }>(core.db, 'SELECT name FROM laptops WHERE id = ?', place.laptopId)!.name,
    };
    line.pictures += plain.windows.filter((w) => w.pictured && w.page.url === url).length;
    others.set(key, line);
  }
  return [...others.values()];
}

/**
 * Which of these pages home keeps no new picture of, for this child, from any laptop and any day. It goes on after the police
 * have had the pictures deleted, until a parent clears it, and even then for what was taken before that: a laptop that was
 * switched off, as the page says to, may send its copies days later. The laptop is told all is well, as for any page we leave out.
 */
export const refusedOf = (core: Core, childId: string, at: number, urls: readonly string[]): Set<string> =>
  new Set(all<{ id: string; address: Uint8Array }>(core.db, 'SELECT id, address FROM locks WHERE child_id = ? AND (cleared_at IS NULL OR cleared_at >= ?)', childId, at)
    .map((row) => addressOf(core, row)).filter((url) => urls.includes(url)));

export function pictureAgain(core: Core, { name }: Parent, { childId, address }: Input<'pictureAgain'>): void {
  transaction(core.db, () => {
    const found = all<{ id: string; address: Uint8Array }>(core.db, 'SELECT id, address FROM locks WHERE child_id = ? AND cleared_at IS NULL', childId).filter((row) => addressOf(core, row) === address);
    if (found.length === 0) throw new ApiError('not-found', 'That page is pictured already');
    for (const { id } of found) run(core.db, 'UPDATE locks SET cleared_at = ? WHERE id = ?', core.now(), id);
    record(core, { kind: 'parent', name }, 'pictured-again', childId, null);
  });
}
/** Cleared, its pictures deleted by admin.mjs, and too long ago for a laptop to send more of them. */
export const dropEndedLocks = (core: Core, oldest: number): number =>
  run(core.db, 'DELETE FROM locks WHERE cleared_at <= ? AND NOT EXISTS (SELECT 1 FROM locked_pictures WHERE lock_id = locks.id)', oldest);

const addressOf = (core: Core, { id, address }: { id: string; address: Uint8Array }): string => core.seal.open(address, about(id)).toString();
export type LockRow = { id: string; press: string; child_id: string; laptop_id: string; from_at: number; to_at: number; locked_at: number; locked_by: string; address: Uint8Array; pictures: number };
/** Not one whose pictures have been deleted: that is there only to refuse more of them. */
export const allLocks = (core: Pick<Core, 'db'>): LockRow[] =>
  all<LockRow>(core.db, 'SELECT locks.*, COUNT(*) AS pictures FROM locks JOIN locked_pictures ON lock_id = locks.id GROUP BY locks.id ORDER BY locks.rowid');
export const putAway = (core: Core, childId: string): boolean => allLocks(core).some((row) => row.child_id === childId);

/** For both parents, every day. A forgotten lock must not become a page nobody knows is not pictured. */
export function locksForParents(core: Core): Required<Pick<Output<'overview'>, 'lockedAway' | 'notPictured'>> {
  const lines = new Map<string, NonNullable<Output<'overview'>['lockedAway']>[number]>();
  for (const row of allLocks(core)) {
    const key = row.press + ' ' + row.child_id;
    const line = lines.get(key) ?? { childId: row.child_id, at: iso(row.locked_at), by: row.locked_by, pictures: 0, addresses: [] };
    line.pictures += row.pictures;
    line.addresses = [...new Set([...line.addresses, addressOf(core, row)])];
    lines.set(key, line);
  }
  const refused = all<{ id: string; child_id: string; address: Uint8Array }>(core.db, 'SELECT id, child_id, address FROM locks WHERE cleared_at IS NULL ORDER BY rowid')
    .map((row) => [row.child_id + ' ' + addressOf(core, row), { childId: row.child_id, address: addressOf(core, row) }] as const);
  return { lockedAway: [...lines.values()], notPictured: [...new Map(refused).values()] };
}

/** What the police said, for the record. Without all of it nothing is deleted. */
export type Said = { who: string; reference: string; date: string };
/**
 * For admin.mjs only, once the police have said so. The files go first: if we stop between, the rows bring us back here. The
 * page goes on being refused.
 */
export async function deleteLocked(core: Pick<Core, 'db' | 'now' | 'pictureDir'>, lockId: string, { who, reference, date }: Said): Promise<number> {
  const real = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && iso(Date.parse(date)).startsWith(date) && Date.parse(date) <= core.now();
  if (who.trim() === '' || reference.trim() === '' || !real) throw new Error('Nothing was deleted. Say who in the police said to delete it, their reference, and the date they said so, such as 2026-12-08');
  const lock = allLocks(core).find((row) => row.id === lockId);
  if (!lock) throw new Error('There is no such lock');
  const files = all<{ full_file: string; small_file: string | null }>(core.db, 'SELECT full_file, small_file FROM locked_pictures WHERE lock_id = ?', lockId)
    .flatMap((f) => [f.full_file, ...(f.small_file ? [f.small_file] : [])]);
  await removePictures(core, files, lockedDir(core));
  await removePictures(core, files); // One that was never moved.
  transaction(core.db, () => {
    run(core.db, 'DELETE FROM locked_pictures WHERE lock_id = ?', lockId);
    record(core, { kind: 'server', name: 'admin.mjs' }, 'deleted-locked', lock.child_id, `${lockId}, told by ${who.trim()}, reference ${reference.trim()}, on ${date}`);
  });
  if (!emptyLog(core.db)) logProblem(logNotEmptied);
  return lock.pictures;
}
