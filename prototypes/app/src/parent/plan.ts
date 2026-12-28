import { planFor, weekdays, type DayPlan, type Policy, type PolicyDraft, type Weekday, type Window } from '@prototype/contract';
import { addDays, dayName, shortDate, weekdayOf } from './time.ts';

// Which plan applies when, and changing it. Nothing here talks to the server or the page.

/** The server sets the four fields left out here and refuses a draft that carries them. */
export function draftOf(policy: Policy): PolicyDraft {
  const { childId: _child, childName: _name, version: _version, issuedAt: _issued, ...draft } = policy;
  return draft;
}

const oneDay = 'only-';
export const isOneDay = (planName: string): boolean => planName.startsWith(oneDay);

export type Scope =
  | { kind: 'date'; localDate: string }
  | { kind: 'weekday'; day: Weekday }
  /** Every day that uses this plan. */
  | { kind: 'plan'; name: string };

export const entryOn = (policy: PolicyDraft, localDate: string): PolicyDraft['calendar'][number] | undefined =>
  policy.calendar.find((e) => e.from <= localDate && localDate <= e.to);
/** The plan really in force that day: a holiday beats the week. */
export const planNameOn = (policy: PolicyDraft, localDate: string): string => entryOn(policy, localDate)?.plan ?? policy.week[weekdayOf(localDate)];

export function planInScope(policy: PolicyDraft, scope: Scope): DayPlan | undefined {
  if (scope.kind === 'date') return planFor(policy, { localDate: scope.localDate, weekday: weekdayOf(scope.localDate) });
  return policy.plans[scope.kind === 'weekday' ? policy.week[scope.day] : scope.name];
}

export function applyPlan(draft: PolicyDraft, scope: Scope, plan: DayPlan): PolicyDraft {
  if (scope.kind === 'plan') return { ...draft, plans: { ...draft.plans, [scope.name]: plan } };
  if (scope.kind === 'weekday') {
    const name = 'own-' + scope.day;
    const others = weekdays.filter((day) => day !== scope.day && draft.week[day] === name);
    const kept = others.length > 0 || draft.calendar.some((e) => e.plan === name) ? makeRoom(draft, name, others) : draft;
    return { ...kept, plans: { ...kept.plans, [name]: plan }, week: { ...kept.week, [scope.day]: name } };
  }
  // Calendar entries may not overlap, so a changed day inside a holiday splits the holiday in two.
  const day = scope.localDate;
  const name = oneDay + day;
  const calendar = draft.calendar
    .filter((e) => !(isOneDay(e.plan) && e.to < day) && e.plan !== name)
    .flatMap((e) => {
      if (day < e.from || day > e.to) return [e];
      return [{ ...e, to: addDays(day, -1) }, { ...e, from: addDays(day, 1) }].filter((part) => part.from <= part.to);
    });
  calendar.push({ label: 'Changed for one day', from: day, to: day, plan: name });
  const used = new Set(calendar.map((e) => e.plan));
  const plans = Object.fromEntries(Object.entries({ ...draft.plans, [name]: plan }).filter(([key]) => !isOneDay(key) || used.has(key)));
  return { ...draft, calendar, plans };
}

/** Days may have been moved to one day's own plan since. They keep its hours, under another name, when that day changes. */
function makeRoom(draft: PolicyDraft, name: string, others: readonly Weekday[]): PolicyDraft {
  const used = new Set([...Object.values(draft.week), ...draft.calendar.map((e) => e.plan)]);
  let spare = others.map((day) => 'own-' + day).find((n) => !used.has(n));
  for (let i = 2; spare === undefined; i += 1) if (!used.has(`${name}-${i}`)) spare = `${name}-${i}`;
  return {
    ...draft,
    plans: { ...draft.plans, [spare]: draft.plans[name]! },
    week: { ...draft.week, ...Object.fromEntries(others.map((day) => [day, spare])) },
    calendar: draft.calendar.map((e) => (e.plan === name ? { ...e, plan: spare } : e)),
  };
}

/** The last day of a holiday, looking past any single day changed inside it. */
export function holidayEnd(policy: PolicyDraft, entry: PolicyDraft['calendar'][number]): string {
  let end = entry.to;
  for (;;) {
    const gap = entryOn(policy, addDays(end, 1));
    const next = gap && isOneDay(gap.plan) ? entryOn(policy, addDays(end, 2)) : gap;
    if (!next || next.label !== entry.label || next.plan !== entry.plan) return end;
    end = next.to;
  }
}

/** "Mon to Fri", "Sat and Sun", or the holiday's name. */
export function sayDays(policy: PolicyDraft, planName: string): string {
  const days = weekdays.filter((day) => policy.week[day] === planName);
  if (days.length === 0) return policy.calendar.find((e) => e.plan === planName)?.label ?? 'not used';
  if (days.length === 7) return 'every day';
  const short = days.map((d) => d.charAt(0).toUpperCase() + d.slice(1));
  const together = days.length > 2 && weekdays.indexOf(days.at(-1)!) - weekdays.indexOf(days[0]!) === days.length - 1;
  if (together) return `${short[0]} to ${short.at(-1)}`;
  return short.length === 1 ? short[0]! : `${short.slice(0, -1).join(', ')} and ${short.at(-1)}`;
}

export const sortWindows = (windows: readonly Window[]): Window[] => [...windows].sort((a, b) => (a.from < b.from ? -1 : 1));
export function windowProblem(windows: readonly Window[]): string | null {
  if (windows.some((w) => !w.from || !w.to)) return 'Fill in both times for each set of hours.';
  const sorted = sortWindows(windows);
  for (const [i, w] of sorted.entries()) {
    if (w.from >= w.to) return `${w.from} to ${w.to} ends before it starts. For overnight hours, add one up to 00:00 and one from 00:00.`;
    if (i > 0 && sorted[i - 1]!.to > w.from) return `${w.from} starts before ${sorted[i - 1]!.to}, so two sets of hours overlap.`;
  }
  return null;
}

const ownDay = /^own-(mon|tue|wed|thu|fri|sat|sun)(-\d+)?$/;
export const planLabel = (name: string): string => {
  const own = ownDay.exec(name)?.[1] as Weekday | undefined;
  return own ? dayName(own) + 's' : name.charAt(0).toUpperCase() + name.slice(1).replaceAll('-', ' ');
};
/** The name and the days, unless the name already says them. A day's own plan is named by the days that really use it. */
export function planTitle(policy: PolicyDraft, name: string): string {
  const days = sayDays(policy, name);
  const label = planLabel(name);
  const own = ownDay.test(name);
  if (days === label || (own && days === label.slice(0, 3))) return label;
  return own && days !== 'not used' ? days : `${label} (${days})`;
}
/** Plans a parent can choose to edit. Single changed days are edited as days. */
export const namedPlans = (policy: PolicyDraft): string[] => Object.keys(policy.plans).filter((name) => !isOneDay(name));
export function specialDay(policy: PolicyDraft, localDate: string): { label: string; until: string } | null {
  const entry = entryOn(policy, localDate);
  return entry && !isOneDay(entry.plan) ? { label: entry.label, until: shortDate(holidayEnd(policy, entry)) } : null;
}
