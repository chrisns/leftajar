import { randomUUID } from 'node:crypto';
import {
  addMinutes, type Flag, groupIntoSessions, Hold, type Input, KEEP_MINUTES_AFTER, KEEP_MINUTES_BEFORE, type LockAway, LockAway as LockAwayShape,
  pageKey, type StoredEvent,
} from '#contract';
import { type Caller, childOf, type Core, dayOf, iso, type Laptop, type Parent, requireDevice, secretOf, today } from './core.ts';
import { all, get, run, transaction } from './db.ts';
import { missing, StoreError } from './errors.ts';
import { loadEvents, removePictureFile } from './events.ts';
import { addDays } from './household.ts';
import { saveLocks } from './locks.ts';
import { nameOf, writeAudit } from './looks.ts';
import { redact } from './redact.ts';

/** A child's flag holds for this long unless a parent changes it. */
const FLAG_REVIEW_DAYS = 14;

// ---------- Flags ----------

type FlagRow = { id: string; device_id: string; minute: string; at: number; sealed: Uint8Array; seen_by: string | null; seen_at: number | null; digest: string };
const toFlag = (childId: string, row: Omit<FlagRow, 'sealed' | 'digest'>, raisedBy: Flag['raisedBy']): Flag => ({
  id: row.id, childId, deviceId: row.device_id, minute: row.minute, at: iso(row.at), raisedBy,
  seen: row.seen_by === null ? null : { by: row.seen_by, at: iso(row.seen_at!) },
});

async function saveFlag(core: Core, caller: Caller, flag: Pick<Flag, 'id' | 'childId' | 'deviceId' | 'minute' | 'raisedBy'>): Promise<Flag> {
  const { childId } = flag;
  const digest = core.vault.digest(secretOf(caller), flag);
  const find = (): FlagRow | undefined => get<FlagRow>(core.db, 'SELECT * FROM flags WHERE child_id = ? AND id = ?', childId, flag.id);
  const before = find();
  if (before && before.digest !== digest) throw new StoreError('conflict', 'That id was used for something else');
  if (!before) {
    const sealed = await core.vault.sealJson(flag.raisedBy);
    const hold = flag.raisedBy.who === 'child' ? await core.vault.sealJson({ kind: 'child-flag', flagId: flag.id }) : null;
    transaction(core.db, () => {
      run(core.db, 'INSERT INTO flags (child_id, id, device_id, minute, local_date, at, digest, sealed, by_child) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        childId, flag.id, flag.deviceId, flag.minute, dayOf(core, flag.minute), core.now(), digest, sealed, hold ? 1 : 0);
      if (hold) insertHold(core, { childId, id: randomUUID(), deviceId: flag.deviceId, minute: flag.minute, reviewOn: addDays(today(core), FLAG_REVIEW_DAYS), digest, sealed: hold });
      writeAudit(core, nameOf(caller), 'flagged', childId, flag.id);
    });
  }
  return toFlag(childId, find()!, flag.raisedBy);
}

/** Works while the pictures are locked, so a child asking for help never waits for a passphrase. */
export const tellParents = (core: Core, laptop: Laptop, input: Input<'tellParents'>): Promise<Flag> => saveFlag(core, laptop, {
  id: input.id, childId: laptop.childId, deviceId: laptop.deviceId, minute: input.minute,
  raisedBy: { who: 'child', what: input.what, pictureId: input.pictureId },
});
export async function flagByParent(core: Core, parent: Parent, input: Input<'flag'>): Promise<Flag> {
  childOf(core, input.childId);
  requireDevice(core, input.childId, input.deviceId);
  return saveFlag(core, parent, {
    id: input.id, childId: input.childId, deviceId: input.deviceId, minute: input.minute, raisedBy: { who: 'parent', name: parent.name, reason: input.reason },
  });
}

async function openFlag(core: Core, childId: string, row: FlagRow): Promise<Flag> {
  const raisedBy = await core.vault.openJson(row.sealed) as Flag['raisedBy'];
  // A picture that has gone, or been locked away, is not named.
  if (raisedBy.who === 'child' && raisedBy.pictureId !== null &&
    !get(core.db, 'SELECT 1 FROM pictures WHERE child_id = ? AND id = ? AND lock_id IS NULL', childId, raisedBy.pictureId)) raisedBy.pictureId = null;
  return toFlag(childId, row, raisedBy);
}
export async function flagsOn(core: Core, childId: string, localDate: string): Promise<Flag[]> {
  const flags: Flag[] = [];
  for (const row of all<FlagRow>(core.db, 'SELECT * FROM flags WHERE child_id = ? AND local_date = ? ORDER BY at, id', childId, localDate)) flags.push(await openFlag(core, childId, row));
  return flags;
}
/** The first parent to open it stays on the record. */
export async function sawFlag(core: Core, parent: Parent, { childId, flagId }: Input<'sawFlag'>): Promise<Flag> {
  childOf(core, childId);
  core.vault.requireUnlocked();
  run(core.db, 'UPDATE flags SET seen_by = ?, seen_at = ? WHERE child_id = ? AND id = ? AND seen_by IS NULL', parent.name, core.now(), childId, flagId);
  const row = get<FlagRow>(core.db, 'SELECT * FROM flags WHERE child_id = ? AND id = ?', childId, flagId);
  if (!row) throw missing();
  return openFlag(core, childId, row);
}

// ---------- Keep this ----------

type HoldRow = {
  id: string; device_id: string; from_minute: string; to_minute: string; held_at: number; sealed: Uint8Array; digest: string;
  review_on: string; renewed_at: number | null; released_by: string | null; released_at: number | null;
};

function insertHold(core: Core, h: { childId: string; id: string; deviceId: string; minute: string; reviewOn: string; digest: string; sealed: Uint8Array }): void {
  run(core.db, 'INSERT INTO holds (child_id, id, device_id, from_minute, to_minute, held_at, digest, sealed, review_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    h.childId, h.id, h.deviceId, addMinutes(h.minute, -KEEP_MINUTES_BEFORE), addMinutes(h.minute, KEEP_MINUTES_AFTER + 1), core.now(), h.digest, h.sealed, h.reviewOn);
}

/** Fingerprints are looked up each time, so pictures that arrive late are in, and locked-away ones are out. */
async function openHold(core: Core, childId: string, row: HoldRow): Promise<Hold> {
  const prints = all<{ id: string; sha256: string }>(core.db,
    'SELECT id, sha256 FROM pictures WHERE child_id = ? AND device_id = ? AND minute >= ? AND minute < ? AND lock_id IS NULL ORDER BY minute, id',
    childId, row.device_id, row.from_minute, row.to_minute);
  return Hold.parse({
    id: row.id, childId, span: { deviceId: row.device_id, from: row.from_minute, to: row.to_minute }, heldAt: iso(row.held_at),
    because: await core.vault.openJson(row.sealed), fingerprints: prints.map((p) => ({ pictureId: p.id, sha256: p.sha256 })),
    reviewOn: row.review_on, renewedAt: row.renewed_at === null ? null : iso(row.renewed_at),
    released: row.released_by === null ? null : { by: row.released_by, at: iso(row.released_at!) },
  });
}
async function holdById(core: Core, childId: string, id: string): Promise<Hold> {
  childOf(core, childId);
  core.vault.requireUnlocked();
  const row = get<HoldRow>(core.db, 'SELECT * FROM holds WHERE child_id = ? AND id = ?', childId, id);
  if (!row) throw missing();
  return openHold(core, childId, row);
}
export const activeHold = async (core: Core, childId: string, id: string): Promise<Hold> => {
  const hold = await holdById(core, childId, id);
  if (hold.released) throw new StoreError('conflict', 'That was already let go');
  return hold;
};
/** Every day the held stretch touches. */
export async function holdsOn(core: Core, childId: string, localDate: string): Promise<Hold[]> {
  const holds: Hold[] = [];
  for (const row of all<HoldRow>(core.db, 'SELECT * FROM holds WHERE child_id = ? ORDER BY held_at, id', childId)) {
    if (dayOf(core, row.from_minute) === localDate || dayOf(core, addMinutes(row.to_minute, -1)) === localDate) holds.push(await openHold(core, childId, row));
  }
  return holds;
}

function checkReview(core: Core, reviewOn: string): void {
  if (reviewOn < today(core) || Date.parse(reviewOn) - core.now() > 90 * 86_400_000) throw new StoreError('bad-request', 'The review day must be from today to 90 days ahead');
}

export async function keep(core: Core, parent: Parent, input: Input<'keep'>): Promise<Hold> {
  const { childId } = input;
  childOf(core, childId);
  requireDevice(core, childId, input.deviceId);
  const digest = core.vault.digest(null, { by: parent.name, input });
  const before = get<HoldRow>(core.db, 'SELECT * FROM holds WHERE child_id = ? AND id = ?', childId, input.id);
  if (before && before.digest !== digest) throw new StoreError('conflict', 'That id was used for something else');
  if (!before) {
    checkReview(core, input.reviewOn);
    const sealed = await core.vault.sealJson({ kind: 'parent', name: parent.name, note: input.note });
    transaction(core.db, () => {
      insertHold(core, { childId, id: input.id, deviceId: input.deviceId, minute: input.minute, reviewOn: input.reviewOn, digest, sealed });
      writeAudit(core, parent.name, 'kept', childId, input.id);
    });
  }
  return holdById(core, childId, input.id);
}
export async function renewKeep(core: Core, parent: Parent, { childId, holdId, reviewOn }: Input<'renewKeep'>): Promise<Hold> {
  await activeHold(core, childId, holdId);
  checkReview(core, reviewOn);
  transaction(core.db, () => {
    run(core.db, 'UPDATE holds SET review_on = ?, renewed_at = ? WHERE child_id = ? AND id = ?', reviewOn, core.now(), childId, holdId);
    writeAudit(core, parent.name, 'renewed', childId, holdId);
  });
  return holdById(core, childId, holdId);
}
/** The pictures then go at the next clean-up, if their days are up. */
export async function releaseKeep(core: Core, parent: Parent, { childId, holdId }: Input<'releaseKeep'>): Promise<Hold> {
  const hold = await holdById(core, childId, holdId);
  if (hold.released) return hold;
  transaction(core.db, () => {
    run(core.db, 'UPDATE holds SET released_by = ?, released_at = ? WHERE child_id = ? AND id = ?', parent.name, core.now(), childId, holdId);
    writeAudit(core, parent.name, 'released', childId, holdId);
  });
  return holdById(core, childId, holdId);
}

// ---------- Lock this away ----------

type LockRow = { id: string; by_name: string; at: number; digest: string; pictures: number; address_sealed: Uint8Array; closed_sealed: Uint8Array | null; outcome: string | null };
const openLock = async (core: Core, childId: string, row: LockRow): Promise<LockAway> => LockAwayShape.parse({
  id: row.id, childId, lockedBy: row.by_name, at: iso(row.at), address: Buffer.from(await core.vault.open(row.address_sealed)).toString('utf8'),
  pictures: row.pictures, closed: row.closed_sealed ? await core.vault.openJson(row.closed_sealed) : null,
});
const lockRow = (core: Core, childId: string, id: string): LockRow | undefined => get<LockRow>(core.db, 'SELECT * FROM locks WHERE child_id = ? AND id = ?', childId, id);

/**
 * Every picture of that page from that session, without showing any of them. Their minutes are rewritten as ordinary gaps,
 * so no title, address or words of the page are left where the app could show them. Nothing is deleted.
 */
export async function lockAway(core: Core, parent: Parent, input: Input<'lockAway'>): Promise<LockAway> {
  const { childId, pictureId, id } = input;
  childOf(core, childId);
  const digest = core.vault.digest(null, { by: parent.name, input });
  const before = lockRow(core, childId, id);
  if (before) {
    if (before.digest !== digest) throw new StoreError('conflict', 'That id was used for something else');
    return openLock(core, childId, before);
  }
  const { event: target, localDate } = await pictureEvent(core, childId, pictureId);
  const near = await loadEvents(core, childId, 'device_id = ? AND local_date IN (?, ?, ?)', target.deviceId, addDays(localDate, -1), localDate, addDays(localDate, 1));
  const session = groupIntoSessions(near).find((s) => s.deviceId === target.deviceId && s.from <= target.minute && target.minute < s.to);
  if (!session) throw new Error('A picture belongs to no session');
  const pages = target.windows.flatMap((w) => (w.shown?.pictureId === pictureId ? [w.shown.page] : []));
  const keys = new Set(pages.map(pageKey));

  const changed: { event: StoredEvent; sealed: Uint8Array | null; gone: string[] }[] = [];
  for (const event of near.filter((e) => session.from <= e.minute && e.minute < session.to)) {
    const { event: rest, gone } = redact(event, (page) => keys.has(pageKey(page)), new Set(event.id === target.id ? [pictureId] : []));
    if (JSON.stringify(rest) !== JSON.stringify(event)) changed.push({ event, sealed: rest && await core.vault.sealJson(rest), gone });
  }
  const pictures = changed.flatMap((c) => c.gone);
  const address = await core.vault.seal([...keys].join(' ').slice(0, 2100));
  transaction(core.db, () => {
    run(core.db, 'INSERT INTO locks (child_id, id, by_name, at, digest, pictures, address_sealed) VALUES (?, ?, ?, ?, ?, ?, ?)',
      childId, id, parent.name, core.now(), digest, pictures.length, address);
    for (const key of keys) run(core.db, 'INSERT INTO refused_pages (child_id, page_key) VALUES (?, ?) ON CONFLICT DO NOTHING', childId, key);
    const covered = (kind: 'event' | 'picture', thing: string): number => run(core.db, 'INSERT INTO locked_things (child_id, lock_id, kind, id) VALUES (?, ?, ?, ?)', childId, id, kind, thing);
    for (const { event, sealed } of changed) {
      run(core.db, 'UPDATE events SET sealed = ? WHERE child_id = ? AND id = ?', sealed, childId, event.id);
      covered('event', event.id);
    }
    for (const picture of pictures) {
      run(core.db, 'UPDATE pictures SET lock_id = ?, words = NULL WHERE child_id = ? AND id = ?', id, childId, picture);
      covered('picture', picture);
    }
    // A suggestion's facts can quote the page's title.
    run(core.db, 'UPDATE corrections SET suggestion_sealed = NULL WHERE child_id = ? AND device_id = ? AND from_minute < ? AND ? < to_minute',
      childId, target.deviceId, session.to, session.from);
    writeAudit(core, parent.name, 'locked-away', childId, id);
  });
  await saveLocks(core).catch(core.onFault);
  return openLock(core, childId, lockRow(core, childId, id)!);
}

/** Which minute it is in, without opening the picture itself. */
async function pictureEvent(core: Core, childId: string, pictureId: string): Promise<{ event: StoredEvent; localDate: string }> {
  core.vault.requireUnlocked();
  const row = get<{ event_id: string; local_date: string }>(core.db, `SELECT p.event_id, e.local_date FROM pictures p JOIN events e ON e.child_id = p.child_id AND e.id = p.event_id
    WHERE p.child_id = ? AND p.id = ? AND p.lock_id IS NULL`, childId, pictureId);
  const [event] = row ? await loadEvents(core, childId, 'id = ?', row.event_id) : [];
  if (!row || !event) throw missing();
  return { event, localDate: row.local_date };
}

export async function lockedAway(core: Core, childId: string): Promise<LockAway[]> {
  childOf(core, childId);
  core.vault.requireUnlocked();
  const locks: LockAway[] = [];
  for (const row of all<LockRow>(core.db, 'SELECT * FROM locks WHERE child_id = ? ORDER BY at, id', childId)) locks.push(await openLock(core, childId, row));
  return locks;
}

/**
 * The only way out, after advice. "deleted" deletes the files. "collected" keeps them locked, because nobody has yet said
 * to delete them; it may be closed again later as "deleted".
 */
export async function closeLockAway(core: Core, parent: Parent, input: Input<'closeLockAway'>): Promise<LockAway> {
  const { childId, lockId, ...advice } = input;
  childOf(core, childId);
  core.vault.requireUnlocked();
  const row = lockRow(core, childId, lockId);
  if (!row) throw missing();
  if (row.outcome === 'deleted' || (row.outcome === 'collected' && advice.outcome === 'collected')) return openLock(core, childId, row);
  if (advice.outcome === 'deleted') {
    // File, then row. If this stops part-way, the lock is still open and the parent presses it again.
    for (const { id, file } of all<{ id: string; file: string }>(core.db, 'SELECT id, file FROM pictures WHERE child_id = ? AND lock_id = ?', childId, lockId)) {
      await removePictureFile(core, file);
      run(core.db, 'DELETE FROM pictures WHERE child_id = ? AND id = ?', childId, id);
    }
  }
  const sealed = await core.vault.sealJson({ ...advice, by: parent.name, at: iso(core.now()) });
  transaction(core.db, () => {
    run(core.db, 'UPDATE locks SET outcome = ?, closed_sealed = ? WHERE child_id = ? AND id = ?', advice.outcome, sealed, childId, lockId);
    writeAudit(core, parent.name, 'lock-closed-' + advice.outcome, childId, lockId);
  });
  await saveLocks(core).catch(core.onFault);
  return openLock(core, childId, lockRow(core, childId, lockId)!);
}
