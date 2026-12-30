import { randomUUID } from 'node:crypto';
import {
  ApiError, arrival, canObey, clockAt, endsCode, givenBy, playDay, type ChildControl, type Input, type Laptop, type Order, type OrderAnswer, type PressInput,
} from '@leftajar/contract';
import { mustBeOpenable, noRules, rulesOn } from './rules.ts';
import { close, dayNow, endOfDay, isSame, open, parent, type ControlCore } from './shared.ts';
import { all, get, run, transaction } from '../db.ts';
import { childNamed, type LaptopRow } from '../laptops.ts';
import { dayMs, iso, minuteMs, record } from '../core.ts';

type Row = { id: string; child_id: string; by_parent: string; at: number; ends_at: number; sealed: Uint8Array; taken_back_at: number | null };
type Kept = { what: Order['what']; /** As the parent pressed it. null if it came from an ask or a correction. */ press: PressInput | null };
const about = (childId: string, id: string): string => `order:${childId}:${id}`;

export function press(core: ControlCore, by: string, { childId, id, press: pressed }: Input<'press'>): void {
  childNamed(core, childId);
  transaction(core.db, () => {
    const before = get<Row>(core.db, 'SELECT * FROM orders WHERE id = ?', id);
    if (before) {
      // A second tap, or a try again. Never a second order, and never brings back one that was taken back since.
      if (before.child_id === childId && before.by_parent === by && isSame(open<Kept>(core, before.sealed, about(childId, id)).press, pressed)) return;
      throw new ApiError('conflict', 'That id was used for something else');
    }
    const what = asOrder(core, childId, pressed);
    add(core, by, childId, id, what, pressed);
    record(core, parent(by), 'pressed', childId, describe(core, what));
  });
}

/** The phone said it in minutes. This makes moments of it, by our clock. */
function asOrder(core: ControlCore, childId: string, pressed: PressInput): Order['what'] {
  const { now, household: { timeZone } } = core;
  const day = dayNow(core);
  const rules = rulesOn(core, childId, day);
  if (!rules) throw noRules();
  const from = iso(now());
  const forwards = (to: string): string => { if (Date.parse(to) <= now()) throw new ApiError('bad-request', 'That time has passed'); return to; };
  switch (pressed.kind) {
    case 'give': return { kind: 'give', day, minutes: pressed.minutes };
    case 'stop-fun': {
      const start = now() + pressed.inMinutes * minuteMs;
      const turn = endOfDay(playDay(iso(start), timeZone), timeZone);
      const end = pressed.forMinutes === null ? turn : Math.min(turn, start + pressed.forMinutes * minuteMs);
      return { kind: 'stop-fun', from: iso(start), to: iso(end) };
    }
    case 'fun-until':
      if (Date.parse(pressed.to) > endOfDay(day, timeZone)) throw new ApiError('bad-request', 'Later tonight, and not after 04:00');
      return { kind: 'fun-until', from, to: forwards(pressed.to) };
    case 'open-site':
      mustBeOpenable(core, rules, { ...pressed.site, kind: pressed.as });
      return { kind: 'open-site', site: pressed.site, as: pressed.as, from, to: forwards(pressed.to) };
  }
}

/** Call inside a transaction. */
export function add(core: ControlCore, by: string, childId: string, id: string, what: Order['what'], pressed: PressInput | null): void {
  const endsAt = what.kind === 'give' || what.kind === 'correct' ? endOfDay(what.day, core.household.timeZone) : Date.parse(what.to);
  run(core.db, 'INSERT INTO orders (id, child_id, by_parent, at, ends_at, sealed) VALUES (?, ?, ?, ?, ?, ?)',
    id, childId, by, core.now(), endsAt, close(core, { what, press: pressed } satisfies Kept, about(childId, id)));
}
/** From a yes or a correction, which has its own guard against happening twice. */
export const addNew = (core: ControlCore, by: string, childId: string, what: Order['what']): void => add(core, by, childId, randomUUID(), what, null);

export function takeBack(core: ControlCore, by: string, { childId, orderId }: Input<'takeBack'>): void {
  transaction(core.db, () => {
    const row = get<Row>(core.db, 'SELECT * FROM orders WHERE id = ? AND child_id = ?', orderId, childId);
    if (!row) throw new ApiError('not-found', 'No such order');
    if (row.taken_back_at !== null) return;
    const { what } = open<Kept>(core, row.sealed, about(childId, orderId));
    // It would leave a correction on show that no longer moved anything.
    if (what.kind === 'correct') throw new ApiError('conflict', 'A correction stays. Give minutes instead');
    run(core.db, 'UPDATE orders SET taken_back_by = ?, taken_back_at = ? WHERE id = ?', by, core.now(), orderId);
    record(core, parent(by), 'took-back', childId, describe(core, what));
  });
}

/**
 * Everything that still matters, oldest first. A "fun until" that is over still matters while one it replaced would be running:
 * a laptop goes by the newest it is given, so without it the older, longer one would come back. That older one ends by 04:00, so a day back is enough.
 * A stop that is over still matters while we send a code that it ended, or the code would come back. That can be for the whole of the next day, and one day has 25 hours.
 */
export function ordersNow(core: ControlCore, childId: string): Order[] {
  const now = core.now();
  let olderRuns = false;
  const kept = read(core, childId, now - 2 * dayMs);
  const codes = kept.flatMap(({ order: { what }, row }) => (what.kind === 'code' && row.ends_at > now ? [what] : []));
  return kept.filter(({ order, row }) => {
    const { what } = order;
    const runs = row.ends_at > now || codes.some((c) => endsCode(order, c));
    if (what.kind !== 'fun-until') return runs;
    olderRuns ||= runs;
    return olderRuns;
  }).map(({ order }) => order);
}
function read(core: ControlCore, childId: string, endingAfter: number): { order: Order; row: Row }[] {
  return all<Row>(core.db, 'SELECT * FROM orders WHERE child_id = ? AND ends_at > ? AND taken_back_at IS NULL ORDER BY at, rowid', childId, endingAfter)
    .map((row) => ({ row, order: { id: row.id, by: row.by_parent, at: iso(row.at), what: open<Kept>(core, row.sealed, about(childId, row.id)).what } }));
}

/** Saved before anything else is looked at. One for an order we no longer have is dropped without complaint. */
export function heardBack(core: ControlCore, laptop: Laptop, answers: readonly OrderAnswer[]): void {
  for (const { id, at, result } of answers) {
    // "Cannot" can become "done" after an update. An older answer that arrives late does not undo a newer one.
    run(core.db, `INSERT INTO order_answers (order_id, laptop_id, at, result) SELECT id, ?, ?, ? FROM orders WHERE id = ? AND child_id = ?
      ON CONFLICT DO UPDATE SET at = excluded.at, result = excluded.result WHERE excluded.at >= order_answers.at`,
    laptop.deviceId, Math.min(Date.parse(at), core.now()), result, id, laptop.childId);
  }
}
export const allConfirmed = (core: ControlCore, laptop: Laptop): boolean => get(core.db, `SELECT 1 FROM orders WHERE child_id = ? AND ends_at > ? AND taken_back_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM order_answers WHERE order_id = orders.id AND laptop_id = ?)`, laptop.childId, core.now(), laptop.deviceId) === undefined;

const inTime = (answer: OrderAnswer | undefined, endsAt: number): OrderAnswer | null => (answer && Date.parse(answer.at) < endsAt ? answer : null);
/** For a parent: also those that ended in the last day, as one may have come too late. */
export function ordersWithArrivals(core: ControlCore, childId: string, laptops: readonly LaptopRow[]): ChildControl['orders'] {
  return read(core, childId, core.now() - dayMs).map(({ order, row }) => {
    const answers = new Map(all<{ laptop_id: string; at: number; result: OrderAnswer['result'] }>(core.db,
      'SELECT laptop_id, at, result FROM order_answers WHERE order_id = ?', order.id).map((a) => [a.laptop_id, { id: order.id, at: iso(a.at), result: a.result }]));
    return {
      order,
      // One that joined after the order had ended was never meant to hear of it. One that heard only then was too late, whatever it answered.
      laptops: laptops.filter((l) => l.paired_at < row.ends_at)
        .map((l) => ({ deviceId: l.id, arrival: arrival(l.version, inTime(answers.get(l.id), row.ends_at), row.ends_at <= core.now()) })),
    };
  });
}

/**
 * A laptop never answers for one that is taken back: it is only left out of the next reply. One that has checked in since has been given
 * that reply. Until then it goes by what it had, so a parent must not be told that it is done.
 */
export function takenBackUnheard(core: ControlCore, childId: string, laptops: readonly LaptopRow[]): NonNullable<ChildControl['takenBack']> {
  const rows = all<Row & { taken_back_by: string }>(core.db, 'SELECT * FROM orders WHERE child_id = ? AND ends_at > ? AND taken_back_at IS NOT NULL ORDER BY at, rowid', childId, core.now());
  return rows.flatMap((row) => {
    const waiting = laptops.filter((l) => canObey(l.version) && l.paired_at <= row.taken_back_at! && row.at <= row.taken_back_at!
      && get(core.db, 'SELECT 1 FROM check_ins WHERE laptop_id = ? AND at > ?', l.id, row.taken_back_at) === undefined).map((l) => l.id);
    const order = { id: row.id, by: row.by_parent, at: iso(row.at), what: open<Kept>(core, row.sealed, about(childId, row.id)).what };
    return waiting.length > 0 ? [{ order, by: row.taken_back_by, waiting }] : [];
  });
}

/** For the record: never which site. */
function describe({ household: { timeZone } }: ControlCore, what: Order['what']): string {
  switch (what.kind) {
    case 'give': case 'correct': return `${what.kind} ${what.minutes} minutes for ${what.day}`;
    case 'code': return `a code's ${givenBy(what)} minutes`;
    case 'open-site': return `open-site as ${what.as} until ${what.to}`;
    default: return `${what.kind} from ${clockAt(what.from, timeZone)} to ${clockAt(what.to, timeZone)}`;
  }
}
