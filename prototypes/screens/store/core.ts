import type { Day, FamilyChoices, Flag, Highlight, Label, Output, PageMessages, Span, StoredEvent, Suggestion } from '#contract';
import type { WordsByPicture } from '../find/text.ts';
import type { Db } from './db.ts';
import { get } from './db.ts';
import { missing } from './errors.ts';
import { type Child, type Household, localDateOf } from './household.ts';
import type { Vault } from './vault.ts';

/** The find part: messages, highlights and suggestions. Worked out when a day is opened, never stored. */
export type Finder = (input: {
  childId: string; childName: string; localDate: string; events: readonly StoredEvent[]; labels: readonly Label[]; flags: readonly Flag[];
  /** The child's other kept minutes before these, for "new name" and "new site". Slow, so ask only if needed. */
  earlier: () => Promise<StoredEvent[]>;
  /** Words read from the day's pictures. A picture with no entry has not been read. */
  words: () => Promise<WordsByPicture>;
}) => Promise<{ messages: PageMessages[]; highlights: Highlight[]; suggestions: Suggestion[]; reading?: NonNullable<Day['reading']> }>;

/** The search. Called only when the family has turned it on. */
export type Searcher = (asked: string, events: readonly StoredEvent[], words: WordsByPicture, choices: FamilyChoices) => Output<'search'>;

/** The clock part, which lives elsewhere: in this stretch, minutes counted as play, and minutes used but not counted. */
export type MinutesLedger = (childId: string, span: Span) => Promise<{ charged: number; notCharged: number }>;

export type Core = {
  db: Db; vault: Vault; home: Household; dataDir: string; pictureDir: string;
  /** Where backups go, once one has been asked for. The list of locks is kept there. */
  backups: string | null;
  finder: Finder | null; searcher: Searcher | null; ledger: MinutesLedger | null;
  now: () => number;
  /** Loud, but it must never print a page, a title or a name. */
  onFault: (error: unknown) => void;
};

/** Always from the key or the sign-in, never from what was sent. */
export type Laptop = { kind: 'laptop'; deviceId: string; childId: string; secret: string };
export type Parent = { kind: 'parent'; name: string; sitting: string };
export type Caller = Laptop | Parent;
export const secretOf = (caller: Caller): string | null => (caller.kind === 'laptop' ? caller.secret : null);

export const iso = (ms: number): string => new Date(ms).toISOString();
export const today = (core: Core): string => localDateOf(core.home.timeZone, core.now());
export const dayOf = (core: Core, moment: string | number): string => localDateOf(core.home.timeZone, moment);

export function childOf(core: Core, childId: string): Child {
  const child = core.home.children.find((c) => c.id === childId);
  if (!child) throw missing();
  return child;
}
/** A laptop taken out of the file still counts while its pictures are here. */
export function requireDevice(core: Core, childId: string, deviceId: string): void {
  if (core.home.laptops.some((l) => l.id === deviceId && l.childId === childId)) return;
  if (!get(core.db, 'SELECT 1 FROM events WHERE child_id = ? AND device_id = ? LIMIT 1', childId, deviceId)) throw missing();
}

/** SQL for "a hold that has not been released covers this minute", the same rule as the contract's isHeld. */
export const heldMinute = (table: string): string => `EXISTS (SELECT 1 FROM holds h WHERE h.released_at IS NULL
  AND h.child_id = ${table}.child_id AND h.device_id = ${table}.device_id AND h.from_minute <= ${table}.minute AND ${table}.minute < h.to_minute)`;
export const heldStretch = (table: string): string => `EXISTS (SELECT 1 FROM holds h WHERE h.released_at IS NULL
  AND h.child_id = ${table}.child_id AND h.device_id = ${table}.device_id AND h.from_minute < ${table}.to_minute AND ${table}.from_minute < h.to_minute)`;
