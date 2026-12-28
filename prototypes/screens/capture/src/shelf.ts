import type { CaptureEvent } from '#contract';

export type Files = { pictureId: string; jpeg: Uint8Array<ArrayBuffer> }[];
/** What the queue needs to know about a minute without loading its pictures. */
export type Head = {
  id: string; takenMs: number; pictures: number; bytes: number;
  /** Every picture in this minute shows the same as an earlier one that was kept. Never sent. */
  nothingNew: boolean;
  notBefore: number; tries: number;
};
export type QueuedMinute = { head: Head; event: CaptureEvent; files: Files };
/** The last picture in a window that showed something new, to compare the next with. At most one a window, an hour at most. */
export type LastNew = { windowId: number; page: string; text: string; eventId: string; takenMs: number; jpeg: Uint8Array<ArrayBuffer> };

/** Where waiting minutes live. shelf-db.ts is the real one. Each call is all or nothing. */
export type Shelf = {
  keep(minute: QueuedMinute, news: LastNew[]): Promise<void>;
  heads(): Promise<Head[]>;
  read(id: string): Promise<QueuedMinute | null>;
  later(id: string, notBefore: number): Promise<void>;
  /** `andNews`: also stop comparing with it. True when it is gone for good, false when the server has it. */
  forget(ids: readonly string[], andNews: boolean): Promise<void>;
  lastNew(windowId: number): Promise<LastNew | null>;
  forgetNewsBefore(ms: number): Promise<void>;
};

export const limits = { pictures: 3_000, bytes: 300_000_000, ageMs: 7 * 86_400_000 };
export type Limits = typeof limits;

export const tooOld = (heads: readonly Head[], now: number, { ageMs }: Limits = limits): string[] =>
  heads.filter((h) => h.takenMs < now - ageMs).map((h) => h.id);

/**
 * What must go to fit. First minutes that show nothing new, oldest first, because an earlier picture shows the same. Only
 * then real ones, oldest first. Minutes with no picture take no room, so dropping them would gain nothing.
 */
export function leastUseful(heads: readonly Head[], { pictures, bytes }: Limits = limits): string[] {
  let count = heads.reduce((sum, h) => sum + h.pictures, 0);
  let size = heads.reduce((sum, h) => sum + h.bytes, 0);
  const going: string[] = [];
  const order = heads.filter((h) => h.pictures > 0).sort((a, b) => Number(b.nothingNew) - Number(a.nothingNew) || a.takenMs - b.takenMs);
  for (const head of order) {
    if (count <= pictures && size <= bytes) break;
    going.push(head.id);
    count -= head.pictures;
    size -= head.bytes;
  }
  return going;
}
