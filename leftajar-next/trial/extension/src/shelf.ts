import type { Gap, GapReason, MinuteUpload, PageWords } from '@leftajar/contract';

/** Minutes and gaps waiting to be sent. Each belongs to the laptop's place at the time, so one child's never go to another. */
export type Shelf = {
  /** Makes room by dropping the oldest. What is dropped becomes a gap in the same step. Tells how many went. */
  addMinute(minute: MinuteUpload, deviceId: string): Promise<number>;
  /**
   * Once home has said what the time is. A clock that ran ahead by so much dated things in the future: those are moved back with it.
   * Then what is over a week old goes, as above. Never by the laptop's own clock: one wrong minute would empty the shelf.
   */
  settle(deviceId: string, now: number, ahead: number): Promise<number>;
  has(id: string): Promise<boolean>;
  /** The same id again replaces the gap. */
  addGap(gap: Gap, deviceId: string): Promise<void>;
  nextMinute(deviceId: string): Promise<MinuteUpload | null>;
  removeMinute(id: string): Promise<void>;
  /** Behind the others, so one that will not go cannot hold up the rest. */
  putBack(id: string): Promise<void>;
  /** Drops it and leaves a gap in its place. */
  loseMinute(id: string, reason: GapReason): Promise<void>;
  gaps(deviceId: string, most: number): Promise<Gap[]>;
  /** A gap that has grown since it was sent stays. */
  removeGaps(sent: readonly Gap[]): Promise<void>;
  /** The words of a minute's pages. They go when their minute is dropped. */
  addWords(minuteId: string, words: readonly PageWords[], deviceId: string): Promise<void>;
  /** Only of minutes that have been sent: the server drops words for a picture it does not hold. */
  nextWords(deviceId: string, most: number): Promise<PageWords[]>;
  removeWords(words: readonly PageWords[]): Promise<void>;
  /** Behind the others. */
  putWordsBack(words: readonly PageWords[]): Promise<void>;
  count(deviceId: string): Promise<number>;
  /** Newest first, for the child to see. */
  newest(deviceId: string, most: number): Promise<MinuteUpload[]>;
  forgetOthers(deviceId: string): Promise<void>;
};

/** Kept beside each minute, so counting never loads a picture. */
export type Waiting = { id: string; deviceId: string; at: number; pictures: number; characters: number; tries: number };
/** The words of one picture's page. */
export type KeptWords = { id: string; minuteId: string; deviceId: string; order: number; tries: number; words: PageWords };
/** Far more than ever wait while things work. Past it the oldest go, and the parent page says those pictures were not read. */
export const mostWords = 1000;
export const minuteMs = 60_000;
/** Whichever comes first. About three weeks of use, so age normally ends it, when home is next reached. */
export const room = { pictures: 3000, characters: 300_000_000, days: 7 };

export function describe(minute: MinuteUpload, deviceId: string): Waiting {
  const pictures = minute.windows.flatMap((w) => (w.pictured ? [w.picture] : []));
  return {
    id: minute.id, deviceId, at: Date.parse(minute.at), tries: 0, pictures: pictures.length,
    characters: pictures.reduce((sum, p) => sum + p.full.length + (p.small?.length ?? 0), 0),
  };
}
export const isOld = (waiting: Waiting, now: number): boolean => waiting.at < now - room.days * 86_400_000;
/** null for one that happened. */
export function movedBack(minute: MinuteUpload, now: number, ahead: number): MinuteUpload | null {
  if (Date.parse(minute.at) <= now) return null;
  const back = (at: string): string => new Date(Math.min(now, Date.parse(at) - Math.max(0, ahead))).toISOString();
  return { ...minute, at: back(minute.at), windows: minute.windows.map((w) => (w.pictured ? { ...w, picture: { ...w.picture, takenAt: back(w.picture.takenAt) } } : w)) };
}
export function gapBack(gap: Gap, now: number, ahead: number): Gap | null {
  if (Date.parse(gap.from) <= now || ahead <= 0) return null;
  const back = (at: string): string => new Date(Date.parse(at) - ahead).toISOString();
  return { ...gap, from: back(gap.from), to: back(gap.to) };
}
/** What there is no room for, oldest first. */
export function overflow(waiting: readonly Waiting[], limits = room): Waiting[] {
  let pictures = 0;
  let characters = 0;
  return waiting.toSorted((a, b) => b.at - a.at).filter((w) => {
    pictures += w.pictures;
    characters += w.characters;
    return pictures > limits.pictures || characters > limits.characters;
  }).reverse();
}
export const wordsOrder = (a: KeptWords, b: KeptWords): number => a.tries - b.tries || a.order - b.order;
export const sendingOrder = (a: Waiting, b: Waiting): number => a.tries - b.tries || a.at - b.at;
export const gapFor = ({ id, at }: Waiting, reason: GapReason): Gap =>
  ({ id: 'lost-' + id, from: new Date(at).toISOString(), to: new Date(at + minuteMs).toISOString(), reason });
