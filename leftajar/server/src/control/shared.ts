import { playDay, type FindInDay, type PictureWords } from '@leftajar/contract';
import { get } from '../db.ts';
import { iso, type Core } from '../core.ts';

/** What every part of the server shares, and a few things more. */
export type ControlCore = Core & {
  /** Fires when the server is told to stop, so that a held check-in is answered and not waited for. */
  stopping: AbortSignal;
  /** find/ when there is one. null: nobody has looked, and the day says so. */
  findInDay: FindInDay | null;
  /** When each laptop's child was told that pictures are read, as the laptop last said. In memory: every laptop says so again within a minute. */
  toldOfReading: Map<string, { childId: string; at: number }>;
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

/** "about" ties the bytes to their own row. */
export const close = (core: Core, value: unknown, about: string): Buffer => core.seal.close(Buffer.from(JSON.stringify(value)), about);
/** Only ever for what we sealed ourselves, so its shape is known. The reply is checked again on its way out. */
export const open = <T>(core: Core, sealed: Uint8Array, about: string): T => JSON.parse(core.seal.open(sealed, about).toString()) as T;
export const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export const parent = (name: string) => ({ kind: 'parent' as const, name });

export const has = (core: Core, sql: string, ...values: (string | number)[]): boolean => get(core.db, sql, ...values) !== undefined;
