import type { BlockReason, Decide, EngineInput, Verdict } from '@prototype/contract';
import { createCalendar } from './calendar.ts';
import { contains, subtract } from './spans.ts';
import {
  daysFrom, homeworkHours, leisureSecondsLeft, lockedTimes, moment, playableSeconds, timeline, type Piece,
} from './timeline.ts';
import { measureUsage, type Usage, type UsageInput } from './usage.ts';
import { explain, warningText, type Situation } from './words.ts';

export { leisureFromActivity } from './usage.ts';
export type { Slice, Usage, UsageInput } from './usage.ts';

/** How far ahead an outlook searches. Anything later is reported as null. */
export const outlookDays = 14;

export type Outlook = {
  verdict: Verdict;
  /** Plain words for the child. */
  text: string;
  /** How long this page stays open if used without a break. 0 when stopped, null when no end is in sight. */
  secondsLeftHere: number | null;
  /** Leisure that could really be used today: the allowance, or the open hours if they are shorter. */
  playableSecondsToday: number;
  /** When a stopped page opens by itself. null when it is open, needs a parent, or is too far ahead. */
  opensAt: string | null;
  /** The next different answer for this page, assuming it stays in use. */
  nextChange: { at: string; outcome: Verdict['outcome']; category: Verdict['category']; reason: BlockReason | null } | null;
  /** Show this now. */
  warning: { minutes: number; text: string } | null;
  /** Ask for another outlook then, so the next warning is on time. */
  nextWarningAt: string | null;
};

export type Engine = {
  decide: Decide;
  /**
   * secondsLeftBefore is secondsLeftHere from the last outlook for this kind of page (keep one per category),
   * or null for the first. A warning falls due when the time left passes a mark, so a grant re-arms it.
   */
  outlook: (input: EngineInput, secondsLeftBefore: number | null) => Outlook;
  usage: (input: UsageInput) => Usage;
};

const outcomeOf = (piece: Piece): Verdict['outcome'] => (piece.reason ? 'block' : 'allow');
const instant = (at: number): string => new Date(at).toISOString();

/** Engines share nothing. Each remembers the time zone sums it has done, and nothing else. */
export function createEngine(): Engine {
  const calendar = createCalendar();

  const decide: Decide = (input) => {
    const [today] = daysFrom(calendar, input.policy, moment(input.now), 1);
    // One day is enough: the total resets at midnight, so the driver must ask again by then anyway.
    const [here] = timeline(input, [today!]);
    if (!here) throw new Error('No answer for now: a bug in the engine');
    return {
      outcome: outcomeOf(here), category: here.category, reason: here.reason,
      charged: here.category === 'leisure' && here.reason === null,
      leisureSecondsLeft: leisureSecondsLeft(input, today!),
      recheckAt: instant(here.to),
    };
  };

  const outlook: Engine['outlook'] = (given, secondsLeftBefore) => {
    const now = moment(given.now);
    const days = daysFrom(calendar, given.policy, now, outlookDays);
    const today = days[0]!;
    // Only today's use counts, even if a clock that ran fast has left a total for tomorrow.
    const usedSeconds = given.leisureUsed.localDate === today.localDate ? given.leisureUsed.seconds : 0;
    const input = { ...given, leisureUsed: { localDate: today.localDate, seconds: usedSeconds } };
    const [here, ...later] = timeline(input, days);
    if (!here) throw new Error('No answer for now: a bug in the engine');
    const turn = later.find((piece) => outcomeOf(piece) !== outcomeOf(here)) ?? null;
    const open = here.reason === null;
    const secondsLeftHere = !open ? 0 : turn && Math.ceil((turn.from - now) / 1000);
    const situation: Situation = {
      input, today, here, turn,
      leftSeconds: leisureSecondsLeft(input, today),
      usedSeconds,
      homeworkOpen: contains(subtract(homeworkHours(input.policy, today), lockedTimes(input.lock)), now),
    };

    const marks = [...input.policy.warnAtMinutes].sort((a, b) => a - b);
    const passed = open && secondsLeftHere !== null
      ? marks.find((m) => secondsLeftHere <= m * 60 && (secondsLeftBefore === null || m * 60 < secondsLeftBefore))
      : undefined;
    const nextMark = open && secondsLeftHere !== null ? marks.findLast((m) => m * 60 < secondsLeftHere) : undefined;
    const next = later[0];
    return {
      verdict: decide(input),
      text: explain(situation),
      secondsLeftHere,
      playableSecondsToday: playableSeconds(input, today),
      opensAt: !open && turn ? instant(turn.from) : null,
      nextChange: next ? { at: instant(next.from), outcome: outcomeOf(next), category: next.category, reason: next.reason } : null,
      warning: passed === undefined || secondsLeftHere === null ? null
        : { minutes: passed, text: warningText(situation, secondsLeftHere) },
      nextWarningAt: nextMark === undefined || !turn ? null : instant(turn.from - nextMark * 60_000),
    };
  };

  return { decide, outlook, usage: (input) => measureUsage(calendar, input) };
}

export const decide: Decide = createEngine().decide;
