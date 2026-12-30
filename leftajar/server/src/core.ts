import type { Db } from './db.ts';
import { run } from './db.ts';
import type { Household } from './household.ts';
import type { Seal } from './seal.ts';

/** What every part of the family server shares. */
export type Core = {
  db: Db; household: Household; seal: Seal; pictureDir: string; /** Epoch milliseconds. */ now: () => number;
  /** Looks already written down, and when. Lost at a restart, which only means one line more. */
  looks: Map<string, number>;
  /** Pictures whose files are being deleted at this moment, so that nobody is told one of them is locked away. */
  going: Set<string>;
};

export const minuteMs = 60_000;
export const dayMs = 86_400_000;
export const iso = (milliseconds: number): string => new Date(milliseconds).toISOString();

/** Anything at or before this moment is past its days. Every read checks it too, so nothing shows while it waits for clean-up. */
export const keptSince = (core: Core): number => core.now() - core.household.keptDays * dayMs;

export type Did = 'signed-in' | 'made-code' | 'joined-laptop' | 'removed-laptop' | 'forgot-pictures' | 'opened-day'
  | 'kept' | 'kept-longer' | 'let-go' | 'locked' | 'pictured-again' | 'deleted-locked' | 'set-calls' | 'set-codes' | 'used-code'
  | 'saved-rules' | 'pressed' | 'took-back' | 'answered-ask' | 'answered-time' | 'corrected' | 'saved-words' | 'flagged' | 'saw-flag' | 'opened-notes' | 'searched';
/** 'server' is somebody at the server itself, whose name we cannot know. */
export type Who = { kind: 'parent' | 'laptop' | 'server'; name: string };
/** Who did what. Never put a site or a title in it: it outlives the pictures. */
export function record(core: Pick<Core, 'db' | 'now'>, who: Who, did: Did, childId: string | null, detail: string | null): void {
  run(core.db, 'INSERT INTO record (at, who_kind, who, did, child_id, detail) VALUES (?, ?, ?, ?, ?, ?)',
    core.now(), who.kind, who.name, did, childId, detail);
}

const lookLastsMs = 60 * minuteMs;
/**
 * A parent was shown this day, or any picture of it. A page left open asks every minute, and one line an hour says the same.
 * Never which picture. NEVER for a child: it would be a diary of how often they open the page that leads to Childline.
 */
export function recordLook(core: Core, parent: string, childId: string, localDate: string): void {
  const look = JSON.stringify([parent, childId, localDate]);
  const now = core.now();
  const last = core.looks.get(look);
  // A clock put back must not hide a look.
  if (last !== undefined && last <= now && now - last < lookLastsMs) return;
  record(core, { kind: 'parent', name: parent }, 'opened-day', childId, localDate);
  if (core.looks.size >= 5000) core.looks.clear();
  core.looks.set(look, now);
}

/** Have the parents turned messages on for this child? Off, nothing is copied, read, listed or searched, and nothing held of it is kept. */
export const messagesOn = (core: Core, childId: string): boolean => core.household.children.some((c) => c.childId === childId && c.copyMessages === true);
/** And reading the words in their pictures? The child must have been told as well: see control/reading.ts. */
export const readingOn = (core: Core, childId: string): boolean => messagesOn(core, childId) && core.household.children.some((c) => c.childId === childId && c.readPictures === true);
