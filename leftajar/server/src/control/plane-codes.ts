import { randomBytes } from 'node:crypto';
import { ApiError, givenBy, playDay, toBase32, type CodeSetting, type CodeView, type Input, type Laptop, type Order, type UsedCode } from '@leftajar/contract';
import { heardBack } from './orders.ts';
import { close, endOfDay, open, parent, type ControlCore } from './shared.ts';
import { all, get, run, transaction } from '../db.ts';
import { iso, keptSince, record } from '../core.ts';

/**
 * One-time codes for a laptop that is away from home. The laptop checks them by itself: all that is done here is to make the secret, hand it
 * over, and hear afterwards which were used. The words of the parent who made it and the secret are the only things kept.
 */
type Row = { laptop_id: string; version: number; sealed: Uint8Array | null; minutes: number; by_parent: string; at: number; held: number };
const about = (laptopId: string, version: number): string => `code-secret:${laptopId}:${version}`;
const rowOf = (core: ControlCore, laptopId: string): Row | undefined => get<Row>(core.db, 'SELECT * FROM code_secrets WHERE laptop_id = ?', laptopId);

/** Gives back whose laptop it is, to wake it, and the secret if one was made. */
export function setCodes(core: ControlCore, by: string, { deviceId, change }: Input<'setCodes'>): { childId: string; secret: string | null } {
  return transaction(core.db, () => {
    const laptop = get<{ child_id: string }>(core.db, 'SELECT child_id FROM laptops WHERE id = ? AND removed_at IS NULL', deviceId);
    if (!laptop) throw new ApiError('not-found', 'No such laptop');
    const before = rowOf(core, deviceId);
    if (change.what !== 'make' && !before?.sealed) throw new ApiError('conflict', 'There are no codes for this laptop');
    // By the clock and not one, two, three: a server built again from nothing must not give a number that the laptop holds for another secret.
    const version = Math.max(core.now(), (before?.version ?? 0) + 1);
    const secret = change.what === 'make' ? toBase32(randomBytes(20)) : null;
    const kept = change.what === 'stop' ? null : secret ?? open<string>(core, before!.sealed!, about(deviceId, before!.version));
    run(core.db, `INSERT INTO code_secrets (laptop_id, version, sealed, minutes, by_parent, at, held) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT DO UPDATE SET version = excluded.version, sealed = excluded.sealed, minutes = excluded.minutes, by_parent = excluded.by_parent, at = excluded.at`,
    deviceId, version, kept === null ? null : close(core, kept, about(deviceId, version)), change.what === 'stop' ? before!.minutes : change.minutes, by, core.now(), before?.held ?? 0);
    record(core, parent(by), 'set-codes', laptop.child_id, `${change.what}${change.what === 'stop' ? '' : ` ${change.minutes} minutes`} on ${deviceId}`);
    return { childId: laptop.child_id, secret };
  });
}

/** What a laptop that holds `held` must be told, or undefined. One that says nothing is from before there were codes. */
export function codesToTell(core: ControlCore, laptop: Laptop, held: number | undefined): CodeSetting | undefined {
  if (held === undefined) return undefined;
  const row = rowOf(core, laptop.deviceId);
  if ((row?.version ?? 0) === held) return undefined;
  if (!row) return { version: 0, secret: null, minutes: 60 };
  return { version: row.version, secret: row.sealed && open<string>(core, row.sealed, about(row.laptop_id, row.version)), minutes: row.minutes };
}
/** Call inside a transaction. */
export const heardCodes = (core: ControlCore, laptop: Laptop, held: number | undefined): void => {
  if (held !== undefined) run(core.db, 'UPDATE code_secrets SET held = ? WHERE laptop_id = ?', held, laptop.deviceId);
};

/** Each becomes an order, so that the sums at home and on the child's other laptops have it too. Told twice, it counts once. */
export function saveUsedCodes(core: ControlCore, laptop: Laptop, codes: readonly UsedCode[]): void {
  transaction(core.db, () => {
    for (const { id, at, what } of codes) {
      if (get(core.db, 'SELECT 1 FROM codes_used WHERE id = ? UNION SELECT 1 FROM orders WHERE id = ?', id, id)) continue;
      const usedAt = Math.min(Date.parse(at), core.now());
      const { timeZone } = core.household;
      const endsAt = Math.max(Date.parse(what.to), ...what.gives.map((g) => endOfDay(g.day, timeZone)));
      run(core.db, 'INSERT INTO codes_used (id, laptop_id, child_id, at, minutes) VALUES (?, ?, ?, ?, ?)', id, laptop.deviceId, laptop.childId, usedAt, givenBy(what));
      // Sealed as orders.ts reads it.
      run(core.db, 'INSERT INTO orders (id, child_id, by_parent, at, ends_at, sealed) VALUES (?, ?, ?, ?, ?, ?)',
        id, laptop.childId, 'A code', usedAt, endsAt, close(core, { what: what satisfies Order['what'], press: null }, `order:${laptop.childId}:${id}`));
      // It was obeyed before home had heard of it, however late that is.
      heardBack(core, laptop, [{ id, at: iso(usedAt), result: 'done' }]);
      record(core, { kind: 'laptop', name: laptop.deviceId }, 'used-code', laptop.childId, `${givenBy(what)} minutes on ${playDay(iso(usedAt), timeZone)}`);
    }
  });
}

export function codesView(core: ControlCore, laptopId: string): CodeView {
  const row = rowOf(core, laptopId);
  return {
    setting: row?.sealed ? { minutes: row.minutes, by: row.by_parent, at: iso(row.at) } : null,
    canUse: get<{ knows_codes: number }>(core.db, 'SELECT knows_codes FROM check_ins WHERE laptop_id = ?', laptopId)?.knows_codes === 1,
    onLaptop: !row || row.held === row.version,
    used: all<{ at: number; minutes: number }>(core.db, 'SELECT at, minutes FROM codes_used WHERE laptop_id = ? AND at > ? ORDER BY at DESC LIMIT 100', laptopId, keptSince(core))
      .map(({ at, minutes }) => ({ at: iso(at), minutes })),
  };
}
