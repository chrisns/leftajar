import { ApiError, type Input, type Laptop, type LaptopView, type Output } from '@leftajar/contract';
import { iso, minuteMs, record, type Core, type Who } from './core.ts';
import { all, get, run, transaction } from './db.ts';
import { hash, newCode, newToken } from './secrets.ts';

const codeLifeMs = 10 * minuteMs;

export function childNamed(core: Core, childId: string): string {
  const child = core.household.children.find((c) => c.childId === childId);
  if (!child) throw new ApiError('not-found', 'No such child');
  return child.name;
}

/** A new code replaces the child's last one. */
export function makeCode(core: Core, parent: string, childId: string): Output<'makePairingCode'> {
  childNamed(core, childId);
  const code = newCode();
  const expiresAt = core.now() + codeLifeMs;
  transaction(core.db, () => {
    run(core.db, 'INSERT OR REPLACE INTO codes (child_id, code_hash, expires_at) VALUES (?, ?, ?)', childId, hash(code), expiresAt);
    record(core, { kind: 'parent', name: parent }, 'made-code', childId, null);
  });
  return { code, expiresAt: iso(expiresAt) };
}

/** Lost, stolen or given away. What is already on the laptop stays there: this protects what the server holds. */
export function removeLaptop(core: Pick<Core, 'db' | 'now'>, who: Who, deviceId: string): void {
  transaction(core.db, () => {
    const row = get<{ child_id: string }>(core.db,
      'UPDATE laptops SET token_hash = NULL, removed_at = ? WHERE id = ? AND removed_at IS NULL RETURNING child_id', core.now(), deviceId);
    if (!row) throw new ApiError('not-found', 'No such laptop, or it is already removed');
    record(core, who, 'removed-laptop', row.child_id, deviceId);
  });
}

/**
 * Wrong codes are not counted. A limit for everybody would let a stranger stop a laptop joining, and guessing is hopeless:
 * a thousand a second for all of a code's ten minutes finds it about once in two million tries at this.
 */
export function pair(core: Core, input: Input<'pair'>): Output<'pair'> {
  const joined = transaction(core.db, () => join(core, input));
  if (!joined) throw new ApiError('not-found', 'That code is wrong, used or too old');
  return joined;
}

/**
 * The same laptop and child get the same place on any server, even one rebuilt empty, so the laptop goes on as if nothing
 * had happened. It is not a secret: the token is. Neither part can hold a ':'.
 */
const placeOf = (installId: string, childId: string): string => hash(`place:${installId}:${childId}`);

function join(core: Core, input: Input<'pair'>): Output<'pair'> | null {
  const { db, household } = core;
  const code = get<{ child_id: string }>(db, 'DELETE FROM codes WHERE code_hash = ? AND expires_at > ? RETURNING child_id', hash(input.code), core.now());
  const child = household.children.find((c) => c.childId === code?.child_id);
  if (!child) return null;
  // Handed to a brother or sister: it stops speaking for the first child, whose days stay as they were.
  run(db, 'UPDATE laptops SET token_hash = NULL, removed_at = ? WHERE install_id = ? AND child_id <> ? AND removed_at IS NULL',
    core.now(), input.installId, child.childId);
  const token = newToken();
  const { id } = get<{ id: string }>(db, `INSERT INTO laptops (id, install_id, child_id, name, token_hash, paired_at, version) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (install_id, child_id) DO UPDATE SET name = excluded.name, token_hash = excluded.token_hash, version = excluded.version, removed_at = NULL
    RETURNING id`, placeOf(input.installId, child.childId), input.installId, child.childId, input.laptopName, hash(token), core.now(), input.version)!;
  record(core, { kind: 'laptop', name: id }, 'joined-laptop', child.childId, null);
  return { deviceId: id, token, childName: child.name, childId: child.childId, keptDays: household.keptDays, serverTime: iso(core.now()), timeZone: household.timeZone };
}

export function identifyLaptop(core: Core, request: Request): Laptop | null {
  const token = /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
  const row = token && get<{ id: string; child_id: string }>(core.db, 'SELECT id, child_id FROM laptops WHERE token_hash = ?', hash(token));
  return row && core.household.children.some((c) => c.childId === row.child_id) ? { kind: 'laptop', deviceId: row.id, childId: row.child_id } : null;
}

/** The laptop waits the same ten minutes before it says that pictures are failing. */
const troubleMs = 10 * minuteMs;
const manyWaiting = 10;

/**
 * Many waiting, more than at the last call, and none has got in for ten minutes: we hear the laptop but its pictures do not arrive.
 * Never at the first call with many: a laptop just home from a day out has them too, and sends them straight after it.
 */
function stuck(core: Core, laptop: Laptop, waiting: number): boolean {
  const before = get<LaptopRow>(core.db, 'SELECT * FROM laptops WHERE id = ?', laptop.deviceId)!;
  if (waiting < manyWaiting || before.waiting < manyWaiting) return false;
  const { at } = get<{ at: number | null }>(core.db, 'SELECT MAX(received_at) AS at FROM minutes WHERE laptop_id = ?', laptop.deviceId)!;
  if (core.now() - (at ?? before.paired_at) < troubleMs) return false;
  // Otherwise what we last said stands, unless this call can tell. It cannot
  // - after a break, or straight after another: a laptop just woken calls, takes a picture and calls again before it sends any;
  // - if no more are waiting than before: nothing new was taken, and saying so would tell on a visit to a help page.
  const since = core.now() - (before.last_heard_at ?? 0);
  return (since >= 45_000 && since <= 2.5 * minuteMs && waiting > before.waiting) || before.pictures_failing === 1;
}

/**
 * Ten minutes lost since the last good picture, whatever the laptop believes. With many waiting, better news may be on its way.
 * NEVER count 'not-pictured' or 'not-in-use': that would tell on a child who had asked for help.
 */
function losing(core: Core, { id, child_id, last_picture_at, waiting }: LaptopRow): boolean {
  if (waiting >= manyWaiting) return false;
  const since = last_picture_at ?? 0;
  return get<{ ms: number }>(core.db, `SELECT COALESCE(SUM(to_at - from_at), 0) AS ms FROM gaps
    WHERE child_id = ? AND to_at > ? AND from_at > ? AND laptop_id = ? AND reason IN ('failed', 'no-room')`, child_id, since, since, id)!.ms >= troubleMs;
}

export function heardFrom(core: Core, laptop: Laptop, beat: Input<'heartbeat'>): void {
  const failing = beat.picturesFailing || stuck(core, laptop, beat.waiting);
  run(core.db, 'UPDATE laptops SET last_heard_at = ?, version = ?, waiting = ?, pictures_failing = ? WHERE id = ?',
    core.now(), beat.version, beat.waiting, failing ? 1 : 0, laptop.deviceId);
  run(core.db, 'UPDATE laptops SET watches_calls = ? WHERE id = ?', beat.watchesCalls ? 1 : 0, laptop.deviceId);
  if (beat.chrome) run(core.db, 'UPDATE laptops SET chrome = ?, chrome_since = ? WHERE id = ? AND chrome IS NOT ?', beat.chrome, core.now(), laptop.deviceId, beat.chrome);
}

export type LaptopRow = {
  id: string; child_id: string; name: string; paired_at: number; removed_at: number | null; version: string;
  last_heard_at: number | null; last_picture_at: number | null; waiting: number; pictures_failing: number;
  chrome: string | null; chrome_since: number | null; watches_calls: number;
};
/** Removed ones too, while their pictures last. */
export const laptopsOf = (core: Core, childId: string): LaptopRow[] =>
  all<LaptopRow>(core.db, 'SELECT * FROM laptops WHERE child_id = ? ORDER BY paired_at, id', childId);

export const laptopViews = (core: Core, childId: string): LaptopView[] =>
  laptopsOf(core, childId).filter((row) => row.removed_at === null).map((row) => ({
    deviceId: row.id, name: row.name, joinedAt: iso(row.paired_at), version: row.version, waiting: row.waiting,
    picturesFailing: row.pictures_failing === 1 || losing(core, row),
    ...(row.last_heard_at !== null && { watchesCalls: row.watches_calls === 1 }),
    lastHeardAt: row.last_heard_at === null ? null : iso(row.last_heard_at),
    lastPictureAt: row.last_picture_at === null ? null : iso(row.last_picture_at),
    ...(row.chrome !== null && row.chrome_since !== null && { chrome: { version: row.chrome, firstSeen: iso(row.chrome_since) } }),
  }));
