import type { CodeOrder } from '@leftajar/contract';
import { dayAt, endOfDay, iso, MINUTE, ms } from './moments.ts';

/**
 * What a code typed now gives: that many minutes, and fun open for as long. After one that is still running it begins where that ends, so
 * two codes in a row are twice the time. Minutes past 04:00 belong to the next day of play, or a child on a night flight would lose them.
 */
export function giftsFrom(now: number, minutes: number, running: readonly CodeOrder[], timeZone: string): CodeOrder {
  const begins = Math.max(now, ...running.map((c) => ms(c.to)));
  const ends = begins + minutes * MINUTE;
  const day = dayAt(begins, timeZone);
  const turn = endOfDay(day, timeZone);
  const before = Math.min(minutes, Math.round((turn - begins) / MINUTE));
  const gives = [{ day, minutes: before }, { day: dayAt(turn, timeZone), minutes: minutes - before }].filter((g) => g.minutes > 0);
  return { kind: 'code', from: iso(now), to: iso(ends), gives };
}
