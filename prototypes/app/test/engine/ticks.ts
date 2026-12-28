import type { LeisureUsed } from '@prototype/contract';
import { dayOf, iso, MINUTE, ms, startOfMinute } from '../../src/engine/time.ts';

// A plain way to spend time, for the tests that walk through a day. The laptop's own counting is extension/src/counting.ts.

/** Totals for another day add nothing. */
export function addLaptops(parts: readonly LeisureUsed[], now: string, timeZone: string): LeisureUsed {
  const localDate = dayOf(now, timeZone);
  return { localDate, seconds: Math.min(86_400, parts.reduce((sum, part) => (part.localDate === localDate ? sum + part.seconds : sum), 0)) };
}
/** Up to a minute of leisure. Over midnight, the new day is charged only for the part after it. */
export function chargeTick(used: LeisureUsed, from: string, to: string, timeZone: string): LeisureUsed {
  const end = ms(to);
  const localDate = dayOf(to, timeZone);
  const tickStart = Math.max(ms(from), end - MINUTE);
  const start = dayOf(iso(tickStart), timeZone) === localDate ? tickStart : startOfMinute(end);
  const seconds = Math.max(0, Math.floor(end / 1000) - Math.floor(start / 1000));
  return { localDate, seconds: Math.min(86_400, (used.localDate === localDate ? used.seconds : 0) + seconds) };
}
