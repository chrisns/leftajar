import type { Db } from './db.ts';
import { run } from './db.ts';
import type { Household } from './household.ts';
import type { Seal } from './seal.ts';

/** What every part of the family server shares. */
export type Core = { db: Db; household: Household; seal: Seal; pictureDir: string; /** Epoch milliseconds. */ now: () => number };

export const minuteMs = 60_000;
export const dayMs = 86_400_000;
export const iso = (milliseconds: number): string => new Date(milliseconds).toISOString();

/** Anything at or before this moment is past its days. Every read checks it too, so nothing shows while it waits for clean-up. */
export const keptSince = (core: Core): number => core.now() - core.household.keptDays * dayMs;

export type Did = 'signed-in' | 'made-code' | 'joined-laptop' | 'opened-day' | 'opened-full' | 'opened-small'
  | 'saved-rules' | 'pressed' | 'took-back' | 'answered-ask' | 'answered-time' | 'corrected' | 'saved-words' | 'flagged' | 'saw-flag' | 'opened-notes' | 'searched';
/** Who did what. Never put a site or a title in it: it outlives the pictures. */
export function record(core: Core, who: { kind: 'parent' | 'laptop'; name: string }, did: Did, childId: string | null, detail: string | null): void {
  run(core.db, 'INSERT INTO record (at, who_kind, who, did, child_id, detail) VALUES (?, ?, ?, ?, ?, ?)',
    core.now(), who.kind, who.name, did, childId, detail);
}
