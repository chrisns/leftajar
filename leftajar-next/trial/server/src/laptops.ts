import { randomUUID } from 'node:crypto';
import { ApiError, type Input, type Laptop, type LaptopView, type Output } from '@leftajar/contract';
import { iso, minuteMs, record, type Core } from './core.ts';
import { all, get, run, transaction } from './db.ts';
import { GuessLimit, hash, newCode, newToken } from './secrets.ts';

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

/** One limit for everybody, as nobody has said who they are yet. */
export function createPairing(core: Core): (input: Input<'pair'>) => Output<'pair'> {
  const limit = new GuessLimit(core.now, 30);
  return (input) => {
    limit.guess('code');
    const joined = transaction(core.db, () => join(core, input));
    if (!joined) throw new ApiError('not-found', 'That code is wrong, used or too old');
    limit.right('code');
    return joined;
  };
}

function join(core: Core, input: Input<'pair'>): Output<'pair'> | null {
  const { db, household } = core;
  const code = get<{ child_id: string }>(db, 'DELETE FROM codes WHERE code_hash = ? AND expires_at > ? RETURNING child_id', hash(input.code), core.now());
  const child = household.children.find((c) => c.childId === code?.child_id);
  if (!child) return null;
  // Handed to another child: it stops speaking for the first child, whose days stay as they were.
  run(db, 'UPDATE laptops SET token_hash = NULL, removed_at = ? WHERE install_id = ? AND child_id <> ? AND removed_at IS NULL',
    core.now(), input.installId, child.childId);
  const token = newToken();
  const { id } = get<{ id: string }>(db, `INSERT INTO laptops (id, install_id, child_id, name, token_hash, paired_at, version) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (install_id, child_id) DO UPDATE SET name = excluded.name, token_hash = excluded.token_hash, version = excluded.version, removed_at = NULL
    RETURNING id`, randomUUID(), input.installId, child.childId, input.laptopName, hash(token), core.now(), input.version)!;
  record(core, { kind: 'laptop', name: id }, 'joined-laptop', child.childId, null);
  return { deviceId: id, token, childName: child.name, keptDays: household.keptDays };
}

export function identifyLaptop(core: Core, request: Request): Laptop | null {
  const token = /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
  const row = token && get<{ id: string; child_id: string }>(core.db, 'SELECT id, child_id FROM laptops WHERE token_hash = ?', hash(token));
  return row && core.household.children.some((c) => c.childId === row.child_id) ? { kind: 'laptop', deviceId: row.id, childId: row.child_id } : null;
}

export function heardFrom(core: Core, laptop: Laptop, beat: Input<'heartbeat'>): void {
  run(core.db, 'UPDATE laptops SET last_heard_at = ?, version = ?, waiting = ?, pictures_failing = ? WHERE id = ?',
    core.now(), beat.version, beat.waiting, beat.picturesFailing ? 1 : 0, laptop.deviceId);
}

export type LaptopRow = {
  id: string; child_id: string; name: string; paired_at: number; removed_at: number | null; version: string;
  last_heard_at: number | null; last_picture_at: number | null; waiting: number; pictures_failing: number;
};
/** Removed ones too, while their pictures last. */
export const laptopsOf = (core: Core, childId: string): LaptopRow[] =>
  all<LaptopRow>(core.db, 'SELECT * FROM laptops WHERE child_id = ? ORDER BY paired_at, id', childId);

export const laptopViews = (core: Core, childId: string): LaptopView[] =>
  laptopsOf(core, childId).filter((row) => row.removed_at === null).map((row) => ({
    deviceId: row.id, name: row.name, version: row.version, waiting: row.waiting, picturesFailing: row.pictures_failing === 1,
    lastHeardAt: row.last_heard_at === null ? null : iso(row.last_heard_at),
    lastPictureAt: row.last_picture_at === null ? null : iso(row.last_picture_at),
  }));
