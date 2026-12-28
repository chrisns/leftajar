import { siteMatches, type BlockReason, type EngineInput, type Verdict } from '@prototype/contract';
import { decide } from './decide.ts';
import { reasonText } from './text.ts';
import { iso, MINUTE, ms } from './time.ts';
import { chargeTick } from './usage.ts';

/** How far ahead to look. Two days always covers the whole of tomorrow. */
const LOOK_AHEAD = 48 * 60 * MINUTE;

/** When an open page will stop, or a stopped page will open. reason is why it will stop, null if it opens. */
export type NextChange = { at: string; outcome: Verdict['outcome']; reason: BlockReason | null };

export type Outlook = {
  verdict: Verdict;
  /** If the child stays on this page and nobody changes anything. null for not in the next two days. */
  nextChange: NextChange | null;
  /** Time left on this page, from whichever comes first: minutes, hours, or the end of a grant. null as above, or already stopped. */
  stopsInSeconds: number | null;
  /** For the child to read. */
  text: string;
  /** verdict.recheckAt, or sooner if a warning falls due first. */
  lookAgainAt: string | null;
};

/** For showing, not for blocking: it costs far more than decide(). */
export function outlook(input: EngineInput): Outlook {
  const verdict = decide(input);
  const nextChange = findNextChange(input);
  const now = ms(input.now);
  const stopsAt = nextChange?.outcome === 'block' ? ms(nextChange.at) : null;
  const warningMoments = stopsAt === null ? [] : input.policy.warnAtMinutes.map((m) => stopsAt - m * MINUTE).filter((m) => m > now);
  return {
    verdict, nextChange,
    stopsInSeconds: stopsAt === null ? null : Math.ceil((stopsAt - now) / 1000),
    text: reasonText(input, verdict, nextChange),
    lookAgainAt: verdict.recheckAt && iso(Math.min(ms(verdict.recheckAt), ...warningMoments)),
  };
}

/** Walk forward a minute at a time, asking the same question each time, until the answer flips. */
function findNextChange(input: EngineInput): NextChange | null {
  const page = onlyThisSite(input);
  const first = decide(page);
  let verdict = first;
  let { now, leisureUsed } = input;
  while (verdict.recheckAt && ms(verdict.recheckAt) <= ms(input.now) + LOOK_AHEAD) {
    const next = verdict.recheckAt;
    if (verdict.charged) leisureUsed = chargeTick(leisureUsed, now, next, input.policy.timeZone);
    now = next;
    verdict = decide({ ...page, now, leisureUsed });
    if (verdict.outcome !== first.outcome) return { at: now, outcome: verdict.outcome, reason: verdict.reason };
  }
  return null;
}

/** Rules for other sites cannot matter to this page. Dropping them once saves checking them every minute. */
const onlyThisSite = (input: EngineInput): EngineInput =>
  ({ ...input, policy: { ...input.policy, rules: input.policy.rules.filter((r) => siteMatches(r.match, input.url)) } });

/**
 * The warning to show now, in minutes, or null. Pass stopsInSeconds from the last look and from this one.
 * After a gap it gives only the nearest warning. Extra time makes the later ones due again.
 */
export function warningDue(warnAtMinutes: readonly number[], before: number | null, now: number | null): number | null {
  if (now === null) return null;
  const passed = warnAtMinutes.filter((m) => now <= m * 60 && (before === null || before > m * 60));
  return passed.length > 0 ? Math.min(...passed) : null;
}
