import { playDay, type FindInDay, type PictureWords } from '@leftajar-next/contract';
import { get, iso, run, type Core } from './v01.ts';

/** What 0.1's server hands us: its own core, and three things of ours. */
export type ControlCore = Core & {
  /** Fires when the server is told to stop, so that a held check-in is answered and not waited for. */
  stopping: AbortSignal;
  /** find/ when there is one. null: nobody has looked, and the day says so. */
  findInDay: FindInDay | null;
  /** The words read out of these pictures. Leave out an id that is not read yet. null: no program reads them. */
  readPictures: ((pictureIds: readonly string[]) => ReadonlyMap<string, PictureWords>) | null;
};

/** The day of play. Always by the household's zone: rules with another are refused, so there is only ever one. */
export const dayNow = (core: Core): string => playDay(iso(core.now()), core.household.timeZone);
/** The first moment after this day of play: 04:00 at home, also on the nights the clocks change. */
export function endOfDay(day: string, timeZone: string): number {
  let within = Date.parse(day) - 15 * 3_600_000;
  let after = Date.parse(day) + 48 * 3_600_000;
  while (after - within > 1) {
    const middle = Math.floor((within + after) / 2);
    if (playDay(iso(middle), timeZone) > day) after = middle; else within = middle;
  }
  return after;
}

/** "about" ties the bytes to their own row, as in 0.1. */
export const close = (core: Core, value: unknown, about: string): Buffer => core.seal.close(Buffer.from(JSON.stringify(value)), about);
/** Only ever for what we sealed ourselves, so its shape is known. The reply is checked again on its way out. */
export const open = <T>(core: Core, sealed: Uint8Array, about: string): T => JSON.parse(core.seal.open(sealed, about).toString()) as T;
export const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** For the Did list in 0.1's core.ts. */
export type AlsoDid = 'saved-rules' | 'pressed' | 'took-back' | 'answered-ask' | 'answered-time' | 'corrected' | 'saved-words' | 'flagged' | 'saw-flag' | 'opened-notes';
/** Who changed what. As in 0.1, never a site, a title or anybody's words: it is kept for 90 days. Call it inside the change's own transaction. */
export function note(core: Core, who: { kind: 'parent' | 'laptop'; name: string }, did: AlsoDid, childId: string | null, detail: string | null): void {
  run(core.db, 'INSERT INTO record (at, who_kind, who, did, child_id, detail) VALUES (?, ?, ?, ?, ?, ?)', core.now(), who.kind, who.name, did, childId, detail);
}
export const parent = (name: string) => ({ kind: 'parent' as const, name });

export const has = (core: Core, sql: string, ...values: (string | number)[]): boolean => get(core.db, sql, ...values) !== undefined;
