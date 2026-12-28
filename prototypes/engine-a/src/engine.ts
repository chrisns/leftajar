import type { EngineInput, LeisureUsed, Verdict } from '@prototype/contract';
import { parseInstant, toInstant, wallAt } from './clock.ts';
import { allowanceSeconds, decide, nextChange, type Change } from './decide.ts';
import { apply, compact, emptyState, fold, leisureEverywhere, leisureHere, pendingGrants, requirePolicy, type LogEvent } from './log.ts';
import { duration, explain } from './words.ts';

export type Warning = { ending: string; minutes: number; secondsLeft: number; text: string };

export type Status = {
  verdict: Verdict;
  leisure: { usedSeconds: number; allowanceSeconds: number; secondsLeft: number };
  /** When this page next opens or closes if the child stays on it. */
  nextChange: Change | null;
  /** Show it, then record it as a "warned" event. Until then it stays due. */
  warning: Warning | null;
  /** Ask again by now, for the verdict or the next warning. */
  wakeAt: string | null;
  /** For the child to read. */
  text: string;
};

export type Engine = {
  record: (...events: LogEvent[]) => void;
  /** What to save. */
  log: () => readonly LogEvent[];
  /** The quick answer, for every navigation. */
  decide: (url: string, now: string) => Verdict;
  /** The full answer, for a tick, the popup or a stopped page. */
  status: (url: string, now: string) => Status;
  /** For the sync message. */
  leisureHere: (now: string) => LeisureUsed;
  /** Drops what can no longer matter. */
  tidy: (now: string) => void;
};

/** One laptop's engine. Its only memory is the log, so an engine rebuilt from log() gives the same answers. */
export function createEngine({ deviceId, log }: { deviceId: string; log: readonly LogEvent[] }): Engine {
  let events = [...log];
  let state = emptyState();
  for (const event of events) apply(state, event);
  requirePolicy(state);

  const inputFor = (url: string, now: string): EngineInput => ({
    policy: requirePolicy(state), now, url,
    leisureUsed: leisureEverywhere(state, deviceId, now),
    extraGrants: pendingGrants(state),
    lock: state.lock?.type === 'lock' ? { until: state.lock.until } : null,
  });

  return {
    record: (...added) => {
      for (const event of added) apply(state, event);
      events.push(...added);
    },
    log: () => [...events],
    decide: (url, now) => decide(inputFor(url, now)),
    status: (url, now) => {
      const input = inputFor(url, now);
      const verdict = decide(input);
      const change = nextChange(input);
      const allowance = allowanceSeconds(input.policy, input.extraGrants, parseInstant(now));
      const { due, nextAt } = warnings(input, change, allowance, state.warned);
      const wakes = [verdict.recheckAt, nextAt].filter((at) => at !== null).map(parseInstant);
      return {
        verdict, nextChange: change, warning: due,
        leisure: { usedSeconds: input.leisureUsed.seconds, allowanceSeconds: allowance, secondsLeft: verdict.leisureSecondsLeft },
        wakeAt: wakes.length === 0 ? null : toInstant(Math.min(...wakes)),
        text: explain(input, verdict, change),
      };
    },
    leisureHere: (now) => leisureHere(state, deviceId, now),
    tidy: (now) => {
      events = compact(events, now);
      state = fold(events);
    },
  };
}

/** Each warning shows once for each ending. More time makes a new ending, so its warnings show again. */
function warnings(input: EngineInput, change: Change | null, allowance: number, warned: ReadonlyMap<string, number>): { due: Warning | null; nextAt: string | null } {
  if (change?.verdict.outcome !== 'block') return { due: null, nextAt: null };
  const { policy, now } = input;
  const endsAt = parseInstant(change.at);
  const secondsLeft = (endsAt - parseInstant(now)) / 1000;
  const { reason, category } = change.verdict;
  const ending = reason === 'no-time-left'
    ? `time:${wallAt(parseInstant(now), policy.timeZone).date}:${allowance}`
    : `${reason}:${change.at}`;

  const unseen = policy.warnAtMinutes.filter((m) => m < (warned.get(ending) ?? Infinity));
  const reached = unseen.filter((m) => secondsLeft <= m * 60);
  const ahead = unseen.filter((m) => secondsLeft > m * 60);
  const what = reason === 'no-time-left' ? 'of leisure time left today'
    : reason === 'outside-hours' ? `until ${category} sites close` : 'until this site closes';
  return {
    due: reached.length === 0 ? null
      : { ending, minutes: Math.min(...reached), secondsLeft, text: `${duration(secondsLeft)} ${what}.` },
    nextAt: ahead.length === 0 ? null : toInstant(endsAt - Math.max(...ahead) * 60_000),
  };
}
