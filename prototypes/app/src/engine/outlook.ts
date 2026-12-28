import { localNow, planFor, siteMatches, type BlockReason, type EngineInput, type Verdict } from '@prototype/contract';
import { allGrants, decide } from './decide.ts';
import { reasonText } from './text.ts';
import { dayAfter, iso, momentsOn, ms } from './time.ts';

/** Far enough to see past a weekend away or a week with no screens. */
const DAYS_AHEAD = 14;

/** When an open page will stop, or a stopped page will open. reason is why it will stop, null if it opens. */
export type NextChange = { at: string; outcome: Verdict['outcome']; category: Verdict['category']; reason: BlockReason | null };

export type Outlook = {
  verdict: Verdict;
  /** If the child stays on this page and nobody changes anything. null for not in the next two weeks. */
  nextChange: NextChange | null;
  /** When a stopped page will open. null if it is open now, or will not open in the next two weeks. */
  opensAt: string | null;
  /** Time left on this page, from whichever comes first: minutes, hours, or the end of a grant. null as above, or already stopped. */
  stopsInSeconds: number | null;
  /** Leisure that can really be used today: the minutes left, or less if hours or a pause leave no room for them. */
  playableSecondsToday: number;
  /** For the child to read. */
  text: string;
};

/** For showing, not for blocking: it costs far more than decide(). */
export function outlook(input: EngineInput): Outlook {
  const verdict = decide(input);
  const nextChange = findNextChange(input);
  const now = ms(input.now);
  const stopsAt = nextChange?.outcome === 'block' ? ms(nextChange.at) : null;
  return {
    verdict, nextChange,
    opensAt: nextChange?.outcome === 'allow' ? nextChange.at : null,
    stopsInSeconds: stopsAt === null ? null : Math.ceil((stopsAt - now) / 1000),
    playableSecondsToday: playableToday(input),
    text: reasonText(input, verdict, nextChange),  };
}

/**
 * Moments, in order, between which nothing about hours, days, grants or the lock can change. Asking decide() at each
 * and nowhere else therefore misses nothing except the minutes running out, which the caller works out.
 */
function* moments(input: EngineInput, days: number): Generator<number> {
  const { policy, lock } = input;
  const now = ms(input.now);
  const known = [...(lock?.until ? [ms(lock.until)] : []), ...allGrants(input).flatMap((g) => (g.kind === 'time' ? [] : [ms(g.from), ms(g.until)]))];
  let day = localNow(input.now, policy.timeZone).localDate;
  let from = now;
  for (let i = 0; i <= days; i += 1) {
    const plan = planFor(policy, { localDate: day, weekday: localNow(day + 'T12:00:00Z', 'UTC').weekday });
    const edges = [...plan.leisureWindows, ...plan.homeworkWindows].flatMap((w) => [w.from, w.to]);
    const next = dayAfter(day);
    const end = Math.min(...momentsOn(next, ['00:00'], policy.timeZone).filter((m) => localNow(iso(m), policy.timeZone).localDate >= next));
    const today = [...new Set([...momentsOn(day, edges, policy.timeZone), ...known, end])].filter((m) => m > from && m <= end).sort((a, b) => a - b);
    yield* today;
    from = end;
    day = next;
  }
}

/** Steps from one such moment to the next, spending the minutes on the way, until the answer flips. */
function findNextChange(input: EngineInput): NextChange | null {
  const page = onlyThisSite(input);
  const { timeZone } = input.policy;
  const first = decide(page);
  if (first.recheckAt === null) return null;
  const used = new Map([[input.leisureUsed.localDate, Math.round(input.leisureUsed.seconds * 1000)]]);
  const look = (at: number): Verdict => {
    const { localDate } = localNow(iso(at), timeZone);
    return decide({ ...page, now: iso(at), leisureUsed: { localDate, seconds: (used.get(localDate) ?? 0) / 1000 } });
  };
  let at = ms(input.now);
  let verdict = first;
  for (const next of moments(page, DAYS_AHEAD)) {
    if (verdict.charged) {
      const runsOut = at + Math.round(verdict.leisureSecondsLeft * 1000);
      if (runsOut < next) return { at: iso(runsOut), outcome: 'block', category: verdict.category, reason: 'no-time-left' };
      const { localDate } = localNow(iso(at), timeZone);
      used.set(localDate, (used.get(localDate) ?? 0) + next - at);
    }
    at = next;
    verdict = look(at);
    if (verdict.outcome !== first.outcome) return { at: iso(at), outcome: verdict.outcome, category: verdict.category, reason: verdict.reason };
  }
  return null;
}

/** The open leisure hours still ahead today, unpaused, but never more than the minutes left. */
function playableToday(input: EngineInput): number {
  const url = 'https://leisure.invalid/'; // stands for any leisure page (.invalid never resolves)
  const page: EngineInput = {
    ...input, url,
    policy: { ...input.policy, confidential: [], rules: [{ id: 'any', match: { domain: 'leisure.invalid', path: null }, category: 'leisure' }] },
  };
  const { localDate } = localNow(input.now, input.policy.timeZone);
  let at = ms(input.now);
  let open = 0;
  const { leisureSecondsLeft } = decide(page);
  for (const next of moments(page, 0)) {
    const { reason } = decide({ ...page, now: iso(at), leisureUsed: { localDate, seconds: 0 } });
    if (reason === null || reason === 'no-time-left') open += next - at;
    at = next;
  }
  return Math.min(leisureSecondsLeft, Math.floor(open / 1000));
}

/** Rules for other sites cannot matter to this page. Dropping them once saves checking them at every step. */
const onlyThisSite = (input: EngineInput): EngineInput =>
  ({ ...input, policy: { ...input.policy, rules: input.policy.rules.filter((r) => siteMatches(r.match, input.url)) } });
