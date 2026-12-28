import { type Input, type Output, type RouteName, type Routes } from '#contract';
import * as care from './care.ts';
import { REVIEW_GRACE_DAYS } from './cleanup.ts';
import { type Caller, childOf, type Core, dayOf, heldMinute, iso, type Laptop, type Parent, today } from './core.ts';
import { openDay } from './day.ts';
import { all, get, run } from './db.ts';
import { StoreError } from './errors.ts';
import { loadEvents, openPicture } from './events.ts';
import { exportHold } from './export.ts';
import { addDays, type Child, dayMs } from './household.ts';
import * as judging from './judging.ts';
import { auditLines, recordView, writeAudit } from './looks.ts';
import type { Home, OwnInput, OwnOutput, OwnRouteName, OwnRoutes } from './own-routes.ts';
import type { People } from './people.ts';
import { captureRules, uploadMinute } from './upload.ts';
import { wordsBetween } from './words.ts';

type CallerOf<K> = K extends 'laptop' ? Laptop : K extends 'parent' ? Parent : null;
export type Handlers =
  & { [R in RouteName]: (caller: CallerOf<Routes[R]['caller']>, input: Input<R>) => Output<R> | Promise<Output<R>> }
  & { [R in OwnRouteName]: (caller: CallerOf<OwnRoutes[R]['caller']>, input: OwnInput<R>) => OwnOutput<R> | Promise<OwnOutput<R>> };

export function createHandlers(core: Core, people: People): Handlers {
  const picture = async (caller: Caller, childId: string, pictureId: string): Promise<Output<'picture'>> => {
    childOf(core, childId);
    const { file, localDate } = await openPicture(core, childId, pictureId);
    recordView(core, caller, { action: 'opened-picture', childId, subject: pictureId, day: localDate, what: 'looked' });
    return file;
  };
  return {
    // The laptop: always its own child, because nothing it sends says whose it is.
    captureRules: (laptop) => captureRules(core, laptop.childId),
    uploadMinute: (laptop, input) => uploadMinute(core, laptop, input),
    picturesBroken: (laptop, { id, localDate }) => {
      run(core.db, 'INSERT INTO pictures_broken (child_id, id, local_date, received_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING', laptop.childId, id, localDate, core.now());
      return {};
    },
    myDay: (laptop, { localDate }) => openDay(core, laptop, laptop.childId, localDate),
    myPicture: (laptop, { pictureId }) => picture(laptop, laptop.childId, pictureId),
    sayWhatFor: (laptop, input) => judging.sayWhatFor(core, laptop, input),
    tellParents: (laptop, input) => care.tellParents(core, laptop, input),

    day: (parent, { childId, localDate }) => openDay(core, parent, childId, localDate),
    picture: (parent, { childId, pictureId }) => picture(parent, childId, pictureId),
    label: (parent, input) => judging.labelByParent(core, parent, input),
    correctMinutes: (parent, input) => judging.correctMinutes(core, parent, input),
    flag: (parent, input) => care.flagByParent(core, parent, input),
    sawFlag: (parent, input) => care.sawFlag(core, parent, input),
    keep: (parent, input) => care.keep(core, parent, input),
    renewKeep: (parent, input) => care.renewKeep(core, parent, input),
    releaseKeep: (parent, input) => care.releaseKeep(core, parent, input),
    lockAway: (parent, input) => care.lockAway(core, parent, input),
    lockedAway: async (parent, { childId }) => {
      const locks = await care.lockedAway(core, childId);
      writeAudit(core, parent.name, 'opened-lock-list', childId, null);
      return locks;
    },
    closeLockAway: (parent, input) => care.closeLockAway(core, parent, input),
    search: async (parent, { childId, words, from, to }) => {
      childOf(core, childId);
      if (!core.home.choices.maySearch) throw new StoreError('not-allowed', 'Searching is turned off');
      if (!core.searcher) throw new StoreError('not-built', 'The search part is not connected');
      const events = await loadEvents(core, childId, 'local_date >= ? AND local_date <= ?', from, to);
      const found = core.searcher(words, events, await wordsBetween(core, childId, from, to), core.home.choices);
      // Every day it read through, not only those with an answer. The child sees each. What was asked for is not kept.
      for (const day of new Set(events.map((e) => dayOf(core, e.minute)))) recordView(core, parent, { action: 'searched', childId, subject: day, day, what: 'searched' });
      return found;
    },

    home: (parent) => home(core, { role: 'parent', name: parent.name }, core.home.children),
    myHome: (laptop) => home(core, { role: 'child', childId: laptop.childId }, [childOf(core, laptop.childId)]),

    signIn: (_nobody, { secret }) => people.signIn(secret),
    signOut: (parent) => { people.signOut(parent); return {}; },
    unlock: async (parent, { passphrase }) => {
      await core.vault.unlock(passphrase);
      writeAudit(core, parent.name, 'unlocked', null, null);
      return {};
    },
    lockUp: (parent) => {
      core.vault.lock();
      writeAudit(core, parent.name, 'locked-up', null, null);
      return {};
    },
    status: () => status(core),
    exportKeep: async (parent, input) => ({ name: `kept-pictures-${today(core)}.html`, html: await exportHold(core, parent, input) }),
    audit: (parent, { limit }) => {
      const lines = auditLines(core, limit);
      writeAudit(core, parent.name, 'read-audit', null, null);
      return lines;
    },
  };
}

function home(core: Core, me: Home['me'], children: readonly Child[]): Home {
  const mine = new Set(children.map((c) => c.id));
  const days = children.flatMap((c) => all<{ local_date: string }>(core.db, `SELECT local_date FROM events WHERE child_id = ?1 AND sealed IS NOT NULL
    UNION SELECT local_date FROM flags WHERE child_id = ?1 AND by_child = 1 UNION SELECT local_date FROM pictures_broken WHERE child_id = ?1
    UNION SELECT local_date FROM not_saved WHERE child_id = ?1`, c.id).map((r) => r.local_date));
  return {
    me, children: children.map((c) => ({ id: c.id, name: c.name, reader: c.reader ?? 'older' })), grown: core.home.grown ?? 'a grown-up at home',
    days: [...new Set([...days, today(core)])].sort(), notSaving: notSaving(core, mine),
    unopened: unopened(core).filter((f) => mine.has(f.child_id)).map((f) => ({ childId: f.child_id, flagId: f.id, localDate: f.local_date, minute: f.minute })), now: iso(core.now()), clock: core.ledger !== null,
  };
}

const unopened = (core: Core): { child_id: string; id: string; at: number; local_date: string; minute: string }[] =>
  all(core.db, 'SELECT child_id, id, at, local_date, minute FROM flags WHERE seen_at IS NULL AND by_child = 1 ORDER BY at');
const notSaving = (core: Core, children: ReadonlySet<string> | null): boolean =>
  all<{ child_id: string }>(core.db, 'SELECT child_id FROM not_saved').some((r) => !children || children.has(r.child_id));

function status(core: Core): OwnOutput<'status'> {
  const { oldest } = get<{ oldest: number | null }>(core.db, `SELECT MIN(MIN(taken_at, received_at)) AS oldest FROM events WHERE NOT ${heldMinute('events')}`)!;
  return {
    unlocked: core.vault.unlocked,
    oldestOrdinaryPictureDays: oldest === null ? null : Math.max(0, Math.round((core.now() - oldest) / dayMs * 10) / 10),
    notSaving: notSaving(core, null),
    flagsNobodyOpened: unopened(core).map((f) => ({ childId: f.child_id, flagId: f.id, at: iso(f.at) })),
    keepsToReview: all<{ child_id: string; id: string; review_on: string }>(core.db,
      'SELECT child_id, id, review_on FROM holds WHERE released_at IS NULL AND review_on <= ? ORDER BY review_on', addDays(today(core), 3))
      .map((h) => ({ childId: h.child_id, holdId: h.id, reviewOn: h.review_on, goesAfter: addDays(h.review_on, REVIEW_GRACE_DAYS) })),
    lockedAway: all<{ child_id: string; id: string; copied: number }>(core.db, `SELECT child_id, id,
      EXISTS (SELECT 1 FROM pictures p WHERE p.child_id = locks.child_id AND p.lock_id = locks.id AND p.in_backup = 1) AS copied
      FROM locks WHERE outcome IS NULL ORDER BY at`).map((l) => ({ childId: l.child_id, lockId: l.id, mayBeInBackup: l.copied === 1 })),
  };
}
