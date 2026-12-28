import type { OpenCategory, Verdict } from '@prototype/contract';
import { parseInstant, toInstant } from './clock.ts';
import type { UsedEvent } from './log.ts';

export type Scene = {
  /** From chrome.idle. "locked" is the laptop's own lock screen, and always stops the count. */
  screen: 'active' | 'idle' | 'locked';
  /** The tab in use. null when Chrome is not in front. */
  front: Verdict | null;
  /** Every tab making a sound, the tab in use included. */
  playing: readonly Verdict[];
};

/** Which category this moment belongs to. One only, so a second is never counted twice on one laptop. */
export function whatCounts({ screen, front, playing }: Scene): OpenCategory | null {
  if (screen === 'locked' || (screen === 'idle' && playing.length === 0)) return null;
  if ([front, ...playing].some((v) => v?.charged)) return 'leisure';
  if (front?.outcome !== 'allow') return null;
  return front.category === 'homework' || front.category === 'always' ? front.category : null;
}

export type Reading = {
  at: string;
  /** performance.now(), and an id for the worker run it belongs to: it restarts from 0 with each run. */
  monotonicMs: number;
  runId: string;
  counts: OpenCategory | null;
};
/** Save this with the log, in the same write, so a restart picks up where it stopped. */
export type Mark = Reading & { spanId: string; spanMs: number };

/** Read at least every 30 seconds. A longer gap than this is a sleeping laptop, not use. */
export const longestGapMs = 60_000;
const clockSlackMs = 2_000;

/**
 * Charge the time since the last reading to whatever counted then. Call on every tick and every change.
 * Within a worker run the length comes from the steady clock, so changing the time of day adds or removes nothing.
 */
export function advance(mark: Mark | null, reading: Reading, context: { deviceId: string; newId: string }): { mark: Mark; event: UsedEvent | null } {
  const fresh: Mark = { ...reading, spanId: context.newId, spanMs: 0 };
  if (!mark) return { mark: fresh, event: null };

  const wallGap = parseInstant(reading.at) - parseInstant(mark.at);
  const gap = reading.runId === mark.runId ? reading.monotonicMs - mark.monotonicMs : wallGap;
  const elapsed = Math.round(Math.min(Math.max(gap, 0), longestGapMs));
  const spanMs = mark.spanMs + elapsed;
  const event: UsedEvent | null = mark.counts && elapsed > 0
    ? { type: 'used', id: mark.spanId, deviceId: context.deviceId, category: mark.counts, endedAt: toInstant(parseInstant(mark.at) + elapsed), ms: spanMs }
    : null;

  const unbroken = Math.abs(wallGap - elapsed) <= clockSlackMs;
  const grows = unbroken && mark.counts === reading.counts;
  return { mark: grows ? { ...reading, spanId: mark.spanId, spanMs } : fresh, event };
}
