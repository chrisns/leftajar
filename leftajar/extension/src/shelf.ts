import type { Gap, GapReason, MinuteUpload, PageWords } from '@leftajar/contract';

/** Minutes and gaps waiting to be sent. Each belongs to the laptop's place at the time, so one child's never go to another. */
export type Shelf = {
  /** Makes room by dropping the oldest. What is dropped becomes a gap in the same step. Tells how many went. */
  addMinute(minute: MinuteUpload, deviceId: string): Promise<number>;
  /** The same id again replaces the gap. */
  addGap(gap: Gap, deviceId: string): Promise<void>;
  /** One that is listed with nothing behind it, in a damaged database, becomes a gap and the next is given. */
  nextMinute(deviceId: string): Promise<MinuteUpload | null>;
  removeMinute(id: string): Promise<void>;
  /** Behind the others, so one that will not go cannot hold up the rest. */
  putBack(id: string): Promise<void>;
  /** Undoes one putBack: home was busy or did not know us, which is not this one's fault. */
  takeBack(id: string): Promise<void>;
  /** Drops it and leaves a gap in its place. */
  loseMinute(id: string, reason: GapReason): Promise<void>;
  gaps(deviceId: string, most: number): Promise<Gap[]>;
  /** A gap that has grown since it was sent stays. */
  removeGaps(sent: readonly Gap[]): Promise<void>;
  count(deviceId: string): Promise<number>;
  /** The words of a waiting minute's pages. Nothing is kept of a minute that is not waiting. They go if it is dropped. */
  addWords(minuteId: string, words: readonly PageWords[]): Promise<void>;
  /** Only of minutes that have been sent: the server drops words for a picture it does not hold. */
  nextWords(deviceId: string, most: number): Promise<PageWords[]>;
  removeWords(words: readonly PageWords[]): Promise<void>;
  /** Behind the others, as putBack does. */
  putWordsBack(words: readonly PageWords[]): Promise<void>;
  /** Newest first, for the child to see. */
  newest(deviceId: string, most: number): Promise<MinuteUpload[]>;
  forgetOthers(deviceId: string): Promise<void>;
  /** The same child's laptop has a new place. What waited for the old one goes to the new. Our own server never does this: see join(). */
  refile(from: string, to: string): Promise<void>;
  /** Drops what is older than the household keeps, whoever's it is. A gap is left in each one's place. Tells how many went. latest and doubts: as in tooOld. */
  dropOld(now: number, days: number, latest?: number, doubts?: readonly Doubt[]): Promise<number>;
};

/** Kept beside each minute, so counting never loads a picture. */
export type Waiting = { id: string; deviceId: string; at: number; pictures: number; characters: number; tries: number };
/** The words of one picture's page. id: the picture's. at: when its minute began. */
export type KeptWords = { id: string; minuteId: string; deviceId: string; at: number; tries: number; words: PageWords };
/** The oldest go first. */
export const mostWords = 1000;
export const minuteMs = 60_000;
/** Whichever comes first. Room for a week away at four hours a day with two windows, or at two hours with the biggest pictures seen, so age normally ends it. */
export const room = { pictures: 4000, characters: 600_000_000, days: 7 };

export function describe(minute: MinuteUpload, deviceId: string): Waiting {
  const pictures = minute.windows.flatMap((w) => (w.pictured ? [w.picture] : []));
  return {
    id: minute.id, deviceId, at: Date.parse(minute.at), tries: 0, pictures: pictures.length,
    characters: pictures.reduce((sum, p) => sum + p.full.length + (p.small?.length ?? 0), 0),
  };
}
/** While home was away the time went on by this much at once, which may have been the clock and not the days. before: when, by home's time as we had it. */
export type Doubt = { before: number; ms: number };
/** Longer than a night or a weekend with the laptop shut. A shorter jump is believed, or somebody who shuts it each night would keep pictures for ever. */
export const doubtfulMs = 3 * 86_400_000;
/** ChromeOS lets nobody set the clock once it knows the time, until a restart or about four hours asleep. An hour less, to be safe. */
export const settableAfterMs = 3 * 3_600_000;
/**
 * A time far ahead comes from a wrong clock, and would otherwise wait for ever. latest: the later of home's clock and ours,
 * because if home's is the slow one, every true time is ahead of it.
 * doubts: days that may never have passed are not counted against a picture taken before them. The days since still are, so it goes in the end.
 * Only the longest is left out: a laptop shut for days again and again would otherwise keep a picture for ever.
 */
export const tooOld = (w: Pick<Waiting, 'at'>, now: number, days: number, latest = now, doubts: readonly Doubt[] = []): boolean => {
  const doubted = Math.max(0, ...doubts.filter((d) => w.at < d.before).map((d) => d.ms));
  return Math.max(now - w.at - doubted, w.at - latest) > days * 86_400_000;
};
/** What has to go to make room, oldest first. Age is dropOld's business. */
export function overflow(waiting: readonly Waiting[], limits: Pick<typeof room, 'pictures' | 'characters'> = room): Waiting[] {
  let pictures = 0;
  let characters = 0;
  return waiting.toSorted((a, b) => b.at - a.at).filter((w) => {
    pictures += w.pictures;
    characters += w.characters;
    return pictures > limits.pictures || characters > limits.characters;
  }).reverse();
}
export const sendingOrder = (a: Pick<Waiting, 'tries' | 'at'>, b: Pick<Waiting, 'tries' | 'at'>): number => a.tries - b.tries || a.at - b.at;
export const gapFor = ({ id, at }: Waiting, reason: GapReason): Gap =>
  ({ id: 'lost-' + id, from: new Date(at).toISOString(), to: new Date(at + minuteMs).toISOString(), reason });
