import type { ActivitySpan, LeisureUsed, Verdict } from '@prototype/contract';
import { dayOf, iso, MINUTE, ms, startOfMinute } from './time.ts';

const FULL_DAY = 86_400; // The most the contract's Seconds can hold.

/** Add up laptops, for example leisureHere and leisureElsewhere. A total for another day adds nothing. */
export function addLaptops(parts: readonly LeisureUsed[], now: string, timeZone: string): LeisureUsed {
  const localDate = dayOf(now, timeZone);
  const seconds = parts.reduce((sum, part) => (part.localDate === localDate ? sum + part.seconds : sum), 0);
  return { localDate, seconds: Math.min(FULL_DAY, seconds) };
}

/** Today's leisure from activity history, all laptops. A span sent twice counts once. End spans at local midnight. */
export function leisureFromHistory(spans: readonly ActivitySpan[], now: string, timeZone: string): LeisureUsed {
  const once = [...new Map(spans.map((s) => [s.id, s])).values()].filter((s) => s.category === 'leisure');
  return addLaptops(once.map((s) => ({ localDate: s.localDate, seconds: s.activeSeconds })), now, timeZone);
}

/**
 * Charge one tick of leisure to the day's total. Only call it when the tick was leisure.
 * A tick over midnight charges the new day only for the part after midnight.
 * A tick is at most a minute: a longer gap means the laptop slept. A clock that went back charges nothing.
 */
export function chargeTick(used: LeisureUsed, from: string, to: string, timeZone: string): LeisureUsed {
  const end = ms(to);
  const localDate = dayOf(to, timeZone);
  const tickStart = Math.max(ms(from), end - MINUTE);
  const sameDay = dayOf(iso(tickStart), timeZone) === localDate;
  const start = sameDay ? tickStart : startOfMinute(end); // midnight, as the tick is no longer than a minute
  // Whole seconds on the clock, so many short ticks add up to the same as one long one.
  const seconds = Math.max(0, Math.floor(end / 1000) - Math.floor(start / 1000));
  const before = used.localDate === localDate ? used.seconds : 0;
  return { localDate, seconds: Math.min(FULL_DAY, before + seconds) };
}

export type OpenTab = { tabId: number; verdict: Verdict; playing: boolean };

/**
 * Which tab does this second belong to? One tab at most, so a second counts once.
 * When the child is idle, a tab counts only if it is playing. That keeps an idle game with a lesson playing free.
 */
export function tabToCount(front: OpenTab | null, others: readonly OpenTab[], idle: boolean): OpenTab | null {
  const inUse = front && (!idle || front.playing) ? front : null;
  if (inUse?.verdict.charged) return inUse;
  const playing = others.filter((tab) => tab.playing);
  return playing.find((tab) => tab.verdict.charged) ?? inUse ?? playing[0] ?? null;
}
