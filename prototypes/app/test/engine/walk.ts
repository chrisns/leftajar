import { localNow, type EngineInput } from '@prototype/contract';
import { decide } from '../../src/engine/index.ts';

/** The slow, obvious way: follow recheckAt minute by minute, charging real milliseconds, until the answer flips. */
export function walk(input: EngineInput, hours: number): { at: string; outcome: string; reason: string | null } | null {
  const { timeZone } = input.policy;
  const used = new Map([[input.leisureUsed.localDate, input.leisureUsed.seconds * 1000]]);
  const look = (at: number) => {
    const now = new Date(at).toISOString();
    const { localDate } = localNow(now, timeZone);
    return { localDate, verdict: decide({ ...input, now, leisureUsed: { localDate, seconds: (used.get(localDate) ?? 0) / 1000 } }) };
  };
  let at = Date.parse(input.now);
  const end = at + hours * 3_600_000;
  const first = decide(input);
  let seen = look(at);
  while (seen.verdict.recheckAt && at < end) {
    const next = Date.parse(seen.verdict.recheckAt);
    if (seen.verdict.charged) used.set(seen.localDate, (used.get(seen.localDate) ?? 0) + next - at);
    at = next;
    seen = look(at);
    if (seen.verdict.outcome !== first.outcome) return { at: new Date(at).toISOString(), outcome: seen.verdict.outcome, reason: seen.verdict.reason };
  }
  return null;
}
