import { type Day, groupIntoSessions, type Look } from '#contract';
import { type Caller, childOf, type Core } from './core.ts';
import { flagsOn, holdsOn } from './care.ts';
import { get } from './db.ts';
import { StoreError } from './errors.ts';
import { loadEvents } from './events.ts';
import { correctionsOn, labelsWhere } from './judging.ts';
import { looksAt, recordView } from './looks.ts';
import { wordsBetween } from './words.ts';

/** One function for parents and child, so there cannot be a private parents' version. */
export async function openDay(core: Core, caller: Caller, childId: string, localDate: string): Promise<Day> {
  const child = childOf(core, childId);
  core.vault.requireUnlocked();
  // An empty list would read as "no messages", so without the find part there is no day to show.
  if (!core.finder) throw new StoreError('not-built', 'The messages and suggestions part is not connected');

  const events = await loadEvents(core, childId, 'local_date = ?', localDate);
  const labels = await labelsWhere(core, childId, 'local_date = ?', localDate);
  const flags = await flagsOn(core, childId, localDate);
  const found = await core.finder({
    childId, childName: child.name, localDate, events, labels, flags, earlier: () => loadEvents(core, childId, 'local_date < ?', localDate),
    words: () => wordsBetween(core, childId, localDate, localDate),
  });
  const corrections = await correctionsOn(core, childId, localDate);
  const holds = await holdsOn(core, childId, localDate);
  recordView(core, caller, { action: 'opened-day', childId, subject: localDate, day: localDate, what: 'looked' });
  const looks: Look[] = looksAt(core, childId, localDate);
  return {
    childId, childName: child.name, localDate, choices: core.home.choices,
    sessions: groupIntoSessions(events), events, ...found, labels, corrections, flags, holds, looks,
    // Counted over all days, and the same on every day: a count for one day would say when.
    putAway: get<{ n: number }>(core.db, 'SELECT COUNT(*) AS n FROM pictures WHERE child_id = ? AND lock_id IS NOT NULL', childId)!.n,
    // By the laptop's account, or because this computer could not save them.
    picturesBroken: ['pictures_broken', 'not_saved'].some((table) => get(core.db, `SELECT 1 FROM ${table} WHERE child_id = ? AND local_date = ?`, childId, localDate) !== undefined),
  };
}
