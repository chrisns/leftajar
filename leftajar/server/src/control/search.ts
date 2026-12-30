import { randomUUID } from 'node:crypto';
import { searchWords } from '@leftajar/find';
import { ApiError, firstToShowSearches, isNewer, type Searched, type SearchResult } from '@leftajar/contract';
import { pageWordsBetween } from './flags.ts';
import { close, open, parent, type ControlCore } from './shared.ts';
import { iso, keptSince, messagesOn, readingOn, record } from '../core.ts';
import { dayBounds } from '../days.ts';
import { all, run, transaction } from '../db.ts';
import { laptopsOf } from '../laptops.ts';
import { dayView } from '../day-view.ts';

const about = (id: string): string => `search:${id}`;

/** Through every day still held. Only for a child with messages on, and written down for the child before anything is looked at. */
export function search(core: ControlCore, by: string, childId: string, words: string): SearchResult {
  if (!messagesOn(core, childId)) throw new ApiError('not-found', 'Messages are not turned on for this child');
  if (!/[\p{L}\p{N}]/u.test(words)) throw new ApiError('bad-request', 'Nothing to search for');
  const today = dayView(core, childId, null); // Throws if there is no such child.
  // "The child sees each search" must be true of this child, now.
  if (!laptopsOf(core, childId).some((l) => l.removed_at === null && !isNewer(firstToShowSearches, l.version))) {
    throw new ApiError('conflict', `${today.childName}'s laptop cannot show them your searches until it takes its next update, so there is no searching yet`);
  }
  const id = randomUUID();
  transaction(core.db, () => {
    run(core.db, 'INSERT INTO searches (id, child_id, by_parent, at, sealed) VALUES (?, ?, ?, ?, ?)', id, childId, by, core.now(), close(core, words, about(id)));
    record(core, parent(by), 'searched', childId, null);
  });
  const days = today.days.map((localDate) => {
    const day = localDate === today.localDate ? today : dayView(core, childId, localDate);
    const { from, to } = dayBounds(localDate, core.household.timeZone);
    const ids = day.laptops.flatMap((l) => l.minutes).flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [w.picture.id] : []));
    return { day, pages: pageWordsBetween(core, childId, from, to), pictures: (readingOn(core, childId) && core.readPictures?.(ids)) || new Map() };
  });
  return searchWords(words, days);
}
export const searchesBetween = (core: ControlCore, childId: string, from: number, to: number): Searched[] =>
  all<{ id: string; by_parent: string; at: number; sealed: Uint8Array }>(core.db,
    'SELECT id, by_parent, at, sealed FROM searches WHERE child_id = ? AND at >= ? AND at < ? AND at > ? ORDER BY at, id', childId, from, to, keptSince(core))
    .map((r) => ({ by: r.by_parent, at: iso(r.at), words: open<string>(core, r.sealed, about(r.id)) }));
