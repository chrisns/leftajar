import {
  bestMatch, isConfidential, planFor, readAddress, siteMatches,
  type BlockReason, type Category, type EngineInput, type Grant, type Policy, type Verdict,
} from '@prototype/contract';
import { nextDate, type Calendar, type LocalDay } from './calendar.ts';
import { intersect, measure, spend, subtract, union, type Span, type Spans } from './spans.ts';

/** One stretch in which the answer for a page stays the same. */
export type Piece = Span & { category: Verdict['category']; reason: BlockReason | null };

type Given = Pick<EngineInput, 'policy' | 'extraGrants'>;

/** Bad times must stop the engine: a NaN would make every comparison quietly false. */
export function moment(instant: string): number {
  const at = Date.parse(instant);
  if (Number.isNaN(at)) throw new Error('Not a moment in time: ' + instant);
  return at;
}

const spanOf = (grant: { from: string; until: string }): Span => ({ from: moment(grant.from), to: moment(grant.until) });

/** The policy's copy wins when a grant also came by command. */
export function allGrants({ policy, extraGrants }: Given): Grant[] {
  const seen = new Set<string>();
  return [...policy.grants, ...extraGrants].filter(({ id }) => !seen.has(id) && seen.add(id));
}

/** When a page belongs to each category, over all time. Only site grants make this change. */
export function categoryTimes(given: Given, url: string): Map<Category, Spans> {
  const siteGrants = allGrants(given).filter((g) => g.kind === 'site').filter((g) => siteMatches(g.match, url));
  const usual = bestMatch(given.policy.rules, url)?.category ?? given.policy.defaultCategory;
  const edges = [...new Set([-Infinity, ...siteGrants.flatMap((g) => [spanOf(g).from, spanOf(g).to]), Infinity])].sort((a, b) => a - b);
  const times = new Map<Category, Spans>();
  edges.slice(0, -1).forEach((from, i) => {
    const live = siteGrants.filter((g) => spanOf(g).from <= from && from < spanOf(g).to);
    const category = bestMatch(live, url)?.category ?? usual;
    times.set(category, union(times.get(category) ?? [], [{ from, to: edges[i + 1]! }]));
  });
  return times;
}

export const homeworkHours = (policy: Policy, day: LocalDay): Spans => day.during(planFor(policy, day).homeworkWindows);

export function leisureHours(given: Given, day: LocalDay): Spans {
  const grants = allGrants(given).filter((g) => g.kind === 'hours').map(spanOf);
  return intersect(day.spans, union(day.during(planFor(given.policy, day).leisureWindows), grants));
}

export function leisureSecondsLeft(input: EngineInput, day: LocalDay): number {
  const granted = allGrants(input).reduce((sum, g) => sum + (g.kind === 'time' && g.localDate === day.localDate ? g.minutes : 0), 0);
  const used = input.leisureUsed.localDate === day.localDate ? input.leisureUsed.seconds : 0;
  if (!(used >= 0)) throw new Error('Leisure used must be zero or more');
  return Math.max(0, (planFor(input.policy, day).leisureMinutes + granted) * 60 - used);
}

export const lockedTimes = (lock: EngineInput['lock']): Spans =>
  lock ? [{ from: -Infinity, to: lock.until === null ? Infinity : moment(lock.until) }] : [];

export function daysFrom(calendar: Calendar, policy: Policy, now: number, count: number): LocalDay[] {
  const days: LocalDay[] = [];
  let date = calendar.dateAt(now, policy.timeZone);
  while (days.length < count) {
    days.push(calendar.day(date, policy.timeZone));
    date = nextDate(date);
  }
  return days;
}

/**
 * What happens to this page from now on if the child stays on it without a break.
 * Each answer is a set of time cut out of the days; together the sets cover the days exactly once.
 */
export function timeline(input: EngineInput, days: readonly LocalDay[]): Piece[] {
  const { policy, url } = input;
  const fromNow: Spans = [{ from: moment(input.now), to: Infinity }];
  const range = intersect(union(...days.map((d) => d.spans)), fromNow);

  if (readAddress(url).kind === 'system') return range.map((s) => ({ ...s, category: 'system', reason: null }));
  if (isConfidential(policy, url)) return range.map((s) => ({ ...s, category: 'confidential', reason: null }));

  const locked = lockedTimes(input.lock);
  const pieces: Piece[] = [];
  const add = (category: Category, reason: BlockReason | null, spans: Spans): void => {
    pieces.push(...spans.map((s) => ({ ...s, category, reason })));
  };
  for (const [category, times] of categoryTimes(input, url)) {
    const here = intersect(range, times);
    add(category, 'locked', intersect(here, locked));
    const free = subtract(here, locked);
    if (category === 'ask' || category === 'blocked') add(category, category, free);
    if (category === 'always') add(category, null, free);
    if (category === 'homework') {
      const hours = union(...days.map((d) => homeworkHours(policy, d)));
      add(category, null, intersect(free, hours));
      add(category, 'outside-hours', subtract(free, hours));
    }
    if (category === 'leisure') {
      for (const day of days) {
        const today = intersect(free, day.spans);
        const hours = leisureHours(input, day);
        const budget = spend(intersect(today, hours), leisureSecondsLeft(input, day) * 1000);
        add(category, null, budget.spent);
        add(category, 'no-time-left', budget.rest);
        add(category, 'outside-hours', subtract(today, hours));
      }
    }
  }
  return joinUp(pieces);
}

/** Neighbouring pieces with the same answer become one, so every remaining edge is a real change. */
function joinUp(pieces: Piece[]): Piece[] {
  const joined: Piece[] = [];
  for (const piece of pieces.sort((a, b) => a.from - b.from)) {
    const last = joined.at(-1);
    if (last && last.to === piece.from && last.category === piece.category && last.reason === piece.reason) {
      joined[joined.length - 1] = { ...last, to: piece.to };
    } else joined.push(piece);
  }
  return joined;
}

/** Leisure that could really be used today: the allowance, or the open hours if they are shorter. */
export function playableSeconds(input: EngineInput, today: LocalDay): number {
  const open = subtract(leisureHours(input, today), lockedTimes(input.lock));
  const ahead = intersect(open, [{ from: moment(input.now), to: Infinity }]);
  return Math.min(leisureSecondsLeft(input, today), Math.floor(measure(ahead) / 1000));
}
