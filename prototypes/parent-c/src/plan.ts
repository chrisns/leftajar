import {
  Domain, localNow, planFor, siteMatches, SiteMatch, weekdays,
  type Category, type DayPlan, type Grant, type Policy, type PolicyDraft, type Weekday, type Window,
} from '@prototype/contract';
import { addDays, DAY, instantAt, minutesInto, sayDate, STEP, toInstant, toMinutes, weekdayOf } from './time.ts';

// Pure policy edits. Nothing here talks to the server or the page.

export type WindowKind = 'leisureWindows' | 'homeworkWindows';

/** The server sets the four fields left out here and refuses a draft that carries them. */
export function draftOf(policy: Policy): PolicyDraft {
  const { childId: _child, childName: _name, version: _version, issuedAt: _issued, ...draft } = policy;
  return draft;
}

// ---------- Which plan, and changing it ----------

const ONE_DAY = 'only-';
export type DaySource = { plan: DayPlan; name: string; calendarLabel: string | null; oneDay: boolean };

export function sourceFor(policy: PolicyDraft, localDate: string): DaySource {
  const weekday = weekdayOf(localDate);
  const entry = policy.calendar.find((e) => e.from <= localDate && localDate <= e.to);
  const name = entry?.plan ?? policy.week[weekday];
  return { plan: planFor(policy, { localDate, weekday }), name, calendarLabel: entry?.label ?? null, oneDay: name.startsWith(ONE_DAY) };
}

export type Scope =
  | { kind: 'date'; localDate: string }
  | { kind: 'weekday'; day: Weekday }
  /** Every day that uses this plan. */
  | { kind: 'plan'; name: string };

export function applyPlan(policy: Policy, scope: Scope, plan: DayPlan): PolicyDraft {
  const draft = draftOf(policy);
  if (scope.kind === 'plan') return { ...draft, plans: { ...draft.plans, [scope.name]: plan } };
  if (scope.kind === 'weekday') {
    const name = 'own-' + scope.day;
    return { ...draft, plans: { ...draft.plans, [name]: plan }, week: { ...draft.week, [scope.day]: name } };
  }
  // Calendar entries may not overlap, so a changed day inside a holiday splits the holiday in two.
  const day = scope.localDate;
  const name = ONE_DAY + day;
  const calendar = draft.calendar
    .filter((e) => !(e.plan.startsWith(ONE_DAY) && e.to < day) && e.plan !== name)
    .flatMap((e) => {
      if (day < e.from || day > e.to) return [e];
      return [{ ...e, to: addDays(day, -1) }, { ...e, from: addDays(day, 1) }].filter((part) => part.from <= part.to);
    });
  calendar.push({ label: 'Changed for one day', from: day, to: day, plan: name });
  const used = new Set(calendar.map((e) => e.plan));
  const plans = Object.fromEntries(Object.entries({ ...draft.plans, [name]: plan })
    .filter(([key]) => !key.startsWith(ONE_DAY) || used.has(key)));
  return { ...draft, calendar, plans };
}

/** "Mon to Fri", "Sat and Sun", or the holiday's name. */
export function sayDays(policy: PolicyDraft, name: string): string {
  const days = weekdays.filter((day) => policy.week[day] === name);
  if (days.length === 0) return policy.calendar.find((e) => e.plan === name)?.label ?? name;
  if (days.length === 7) return 'every day';
  const short = days.map((d) => d[0]!.toUpperCase() + d.slice(1));
  const run = days.length > 2 && weekdays.indexOf(days.at(-1)!) - weekdays.indexOf(days[0]!) === days.length - 1;
  if (run) return `${short[0]} to ${short.at(-1)}`;
  return short.length === 1 ? short[0]! : `${short.slice(0, -1).join(', ')} and ${short.at(-1)}`;
}

export type Special = { label: string; plan: string; from: string; to: string };
/** Holidays still to come or under way. A holiday split by a changed day is shown once. */
export function specials(policy: PolicyDraft, today: string): Special[] {
  const found: Special[] = [];
  for (const e of [...policy.calendar].sort((a, b) => (a.from < b.from ? -1 : 1))) {
    if (e.plan.startsWith(ONE_DAY)) continue;
    const same = found.find((f) => f.label === e.label && f.plan === e.plan && addDays(f.to, 2) >= e.from);
    if (same) same.to = e.to; else found.push({ ...e });
  }
  return found.filter((f) => f.to >= today);
}
export const sayDates = ({ from, to }: { from: string; to: string }): string => {
  const say = (d: string): string => sayDate(d, { day: 'numeric', month: 'short' });
  return from === to ? say(from) : `${say(from)} to ${say(to)}`;
};

export const sortWindows = (windows: readonly Window[]): Window[] => [...windows].sort((a, b) => (a.from < b.from ? -1 : 1));
/** The contract allows overlaps. We do not, because two blocks on top of each other cannot be read or dragged. */
export function windowProblem(windows: readonly Window[]): string | null {
  const sorted = sortWindows(windows);
  for (const [i, w] of sorted.entries()) {
    if (w.from >= w.to) return `${w.from} to ${w.to} ends before it starts.`;
    if (i > 0 && sorted[i - 1]!.to > w.from) return `${w.from} starts before ${sorted[i - 1]!.to}, so two sets of hours overlap.`;
  }
  return null;
}

/** How far an edge may move: not past its other edge or the neighbouring window. */
export function edgeLimits(windows: readonly Window[], index: number, edge: 'from' | 'to'): { min: number; max: number } {
  const w = windows[index]!;
  if (edge === 'from') return { min: index > 0 ? toMinutes(windows[index - 1]!.to) : 0, max: toMinutes(w.to) - STEP };
  const next = windows[index + 1];
  return { min: toMinutes(w.from) + STEP, max: next ? toMinutes(next.from) : DAY };
}

export const samePlan = (a: DayPlan, b: DayPlan): boolean =>
  a.leisureMinutes === b.leisureMinutes && sayWindows(a.leisureWindows) === sayWindows(b.leisureWindows) &&
  sayWindows(a.homeworkWindows) === sayWindows(b.homeworkWindows);
export function sayWindows(windows: readonly Window[]): string {
  if (windows.length === 0) return 'closed';
  return sortWindows(windows)
    .map((w) => (w.from === '00:00' && w.to === '24:00' ? 'all day' : `${w.from} to ${w.to === '24:00' ? 'midnight' : w.to}`)).join(', ');
}
/** What changed, in words, for the save bar. */
export function sayChange(before: DayPlan, after: DayPlan): string {
  const parts: string[] = [];
  const hours = (kind: WindowKind, word: string): void => {
    const [was, is] = [sayWindows(before[kind]), sayWindows(after[kind])];
    if (was !== is) parts.push(`${word} ${is} (was ${was})`);
  };
  hours('leisureWindows', 'play');
  if (before.leisureMinutes !== after.leisureMinutes) parts.push(`${after.leisureMinutes} min of play (was ${before.leisureMinutes})`);
  hours('homeworkWindows', 'homework');
  return parts.join(', ');
}

// ---------- Today ----------

type Range = { from: number; to: number };
/** Extra play hours that touch this day, in minutes after midnight. */
export function extraHours(policy: PolicyDraft, localDate: string): Range[] {
  const start = Date.parse(instantAt(localDate, 0, policy.timeZone));
  const end = Date.parse(instantAt(localDate, DAY, policy.timeZone));
  return policy.grants.flatMap((g) => {
    if (g.kind !== 'hours' || Date.parse(g.until) <= start || Date.parse(g.from) >= end) return [];
    return [{
      from: Date.parse(g.from) <= start ? 0 : minutesInto(g.from, policy.timeZone),
      to: Date.parse(g.until) >= end ? DAY : minutesInto(g.until, policy.timeZone),
    }];
  });
}
export const extraMinutes = (policy: PolicyDraft, localDate: string): number =>
  policy.grants.reduce((sum, g) => (g.kind === 'time' && g.localDate === localDate ? sum + g.minutes : sum), 0);

/** When play next shuts, if it is open at this minute. Adjoining windows and extra hours count as one stretch. */
export function openUntil(policy: PolicyDraft, localDate: string, minute: number): number | null {
  const ranges: Range[] = [
    ...sourceFor(policy, localDate).plan.leisureWindows.map((w) => ({ from: toMinutes(w.from), to: toMinutes(w.to) })),
    ...extraHours(policy, localDate),
  ].sort((a, b) => a.from - b.from);
  let until = minute;
  for (const r of ranges) if (r.from <= until && r.to > until) until = r.to;
  return until > minute ? until : null;
}
export const nextOpening = (plan: DayPlan, minute: number): number | null =>
  sortWindows(plan.leisureWindows).map((w) => toMinutes(w.from)).find((from) => from > minute) ?? null;

export type Gift = { grants: Grant[]; leftAfter: number; opensUntil: number | null; closesAt: number };
/**
 * "15 more minutes" has to be minutes the child can really use. So hours are added too, when play is shut now
 * or would shut before the old time left and the new minutes are both used. Never past midnight.
 */
export function giveTime(policy: PolicyDraft, now: string, leftSeconds: number, minutes: number, newId: () => string): Gift {
  const { localDate } = localNow(now, policy.timeZone);
  const minute = minutesInto(now, policy.timeZone);
  const left = Math.floor(leftSeconds / 60);
  const grants: Grant[] = [{ id: newId(), issuedAt: now, kind: 'time', localDate, minutes }];
  const shutsAt = openUntil(policy, localDate, minute);
  const usable = shutsAt === null ? 0 : Math.min(left, shutsAt - minute);
  // When shut, one extra minute covers the seconds already gone from this one.
  const needed = Math.min(DAY, minute + usable + minutes + (shutsAt === null ? 1 : 0));
  const opensUntil = shutsAt === null || needed > shutsAt ? needed : null;
  if (opensUntil !== null) {
    const from = shutsAt === null ? now : instantAt(localDate, shutsAt, policy.timeZone);
    grants.push({ id: newId(), issuedAt: now, kind: 'hours', from, until: instantAt(localDate, opensUntil, policy.timeZone) });
  }
  return { grants, leftAfter: left + minutes, opensUntil, closesAt: opensUntil ?? shutsAt! };
}

export function siteGrant(
  policy: PolicyDraft, now: string, match: SiteMatch, category: 'homework' | 'leisure', forMinutes: number | 'today', newId: () => string,
): Grant {
  const until = forMinutes === 'today'
    ? instantAt(localNow(now, policy.timeZone).localDate, DAY, policy.timeZone)
    : toInstant(Date.parse(now) + forMinutes * 60_000);
  return { id: newId(), issuedAt: now, kind: 'site', match, category, from: now, until };
}

// ---------- Sites ----------

export type ReadSite = { ok: true; match: SiteMatch } | { ok: false; problem: string };
/** Whatever a parent pastes, down to a domain and path. */
export function readSite(text: string, part: 'whole' | 'part'): ReadSite {
  const typed = text.trim();
  if (!typed) return { ok: false, problem: 'Paste or type a web address.' };
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : 'https://' + typed);
  } catch {
    return { ok: false, problem: 'That does not look like a web address.' };
  }
  if (!/^https?:$/.test(url.protocol)) return { ok: false, problem: 'Only http and https addresses can be added.' };
  const domain = Domain.safeParse(url.hostname.replace(/\.$/, '').replace(/^www\./, ''));
  if (!domain.success) return { ok: false, problem: 'Use a site name such as example.org.' };
  const path = part === 'whole' ? null : url.pathname.replace(/\/+/g, '/').replace(/\/$/, '') || null;
  const match = SiteMatch.safeParse({ domain: domain.data, path });
  return match.success ? { ok: true, match: match.data } : { ok: false, problem: 'That part of the site cannot be used in a rule.' };
}
export const saySite = (m: SiteMatch): string => m.domain + (m.path ?? '');
const sameSite = (a: SiteMatch, b: SiteMatch): boolean => a.domain === b.domain && a.path === b.path;
const urlOf = (m: SiteMatch): string => `https://${m.domain}${m.path ?? '/'}`;

export function withRule<T extends PolicyDraft>(draft: T, match: SiteMatch, category: Category, id: string): T {
  return { ...draft, rules: [...draft.rules.filter((r) => !sameSite(r.match, match)), { id, match, category }] };
}
export const withoutRule = <T extends PolicyDraft>(draft: T, match: SiteMatch): T =>
  ({ ...draft, rules: draft.rules.filter((r) => !sameSite(r.match, match)) });

/** Things a parent should know before making a site homework. */
export function siteNotes(policy: PolicyDraft, match: SiteMatch): string[] {
  const notes: string[] = [];
  if (policy.confidential.some((c) => siteMatches(c, urlOf(match)))) {
    notes.push('This is a private help site. It is always open and never recorded, whatever you choose here.');
  }
  const now = policy.rules.find((r) => sameSite(r.match, match));
  if (now?.category === 'homework') notes.push('Already a homework site.');
  else if (now) notes.push(`At the moment it is ${sayCategory[now.category]}. This replaces that.`);
  const inside = policy.rules.filter((r) => r.category !== 'homework' && !sameSite(r.match, match) && siteMatches(match, urlOf(r.match)));
  for (const r of inside) notes.push(`${saySite(r.match)} stays ${sayCategory[r.category]}.`);
  if (match.domain === 'youtube.com' && match.path === null) notes.push('Every video would count as homework, not only school ones.');
  if (match.domain === 'youtube.com' && match.path !== null) notes.push('This opens that page only. The videos on it have addresses of their own.');
  return notes;
}
export const sayCategory: Record<Category, string> = {
  homework: 'homework', always: 'always open', leisure: 'play', ask: 'ask first', blocked: 'blocked',
};
