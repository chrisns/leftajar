import { localNow, planFor, type Category, type DayView, type Grant, type Overview, type Policy, type PolicyDraft, type Tab } from '@prototype/contract';
import { categoryOf } from './sites.ts';
import { clockTime, endOfDay, iso, onToday } from './time.ts';

export type OverviewChild = Overview['children'][number];
/** A laptop speaks at least every 25 seconds. Three missed turns is silence. */
const silentAfterMs = 75_000;

export type Hours = { open: true; until: number } | { open: false; opensAt: number | null };
/** Windows and "hours" grants for the rest of today, joined where they touch. */
export function leisureHours(policy: Policy, now: string): Hours {
  const at = Date.parse(now);
  const zone = policy.timeZone;
  const spans = [
    ...planFor(policy, localNow(now, zone)).leisureWindows.map((w) => ({ from: onToday(now, w.from, zone), to: onToday(now, w.to, zone) })),
    ...policy.grants.filter((g) => g.kind === 'hours').map((g) => ({ from: Date.parse(g.from), to: Date.parse(g.until) })),
  ].filter((s) => s.to > at && s.from < endOfDay(now, zone)).sort((a, b) => a.from - b.from);
  const first = spans[0];
  if (!first) return { open: false, opensAt: null };
  if (first.from > at) return { open: false, opensAt: first.from };
  const until = spans.reduce((end, s) => (s.from <= end ? Math.max(end, s.to) : end), first.to);
  return { open: true, until: Math.min(until, endOfDay(now, zone)) };
}

export function homeworkHours(policy: Policy, now: string): string {
  const { localDate, weekday, time } = localNow(now, policy.timeZone);
  const windows = planFor(policy, { localDate, weekday }).homeworkWindows;
  const current = windows.find((w) => w.from <= time && time < w.to);
  if (current) return current.to === '24:00' ? 'Homework any time' : 'Homework until ' + current.to;
  const next = windows.filter((w) => w.from > time).map((w) => w.from).sort()[0];
  return next ? 'Homework opens at ' + next : 'Homework closed for today';
}

export type Presence =
  | { kind: 'silent'; since: string | null } | { kind: 'paused' } | { kind: 'quiet' }
  | { kind: 'on'; tab: Tab; category: Category };
export type ChildNow = {
  id: string; name: string; presence: Presence; left: number; allowance: number; used: number;
  hours: Hours; homework: string;
  /** Laptops that have not yet picked up the latest policy. Survives a reload, unlike anything this page remembers. */
  behind: string[];
};

export function childNow(child: OverviewChild, policy: Policy, now: string): ChildNow {
  const at = Date.parse(now);
  const seen = child.devices.filter((d) => d.lastSeenAt).sort((a, b) => Date.parse(b.lastSeenAt!) - Date.parse(a.lastSeenAt!));
  const live = seen.filter((d) => at - Date.parse(d.lastSeenAt!) < silentAfterMs);
  const showing = live.find((d) => d.tab);
  const used = child.leisureToday.localDate === localNow(now, policy.timeZone).localDate ? child.leisureToday.seconds : 0;
  const presence: Presence =
    live.length === 0 ? { kind: 'silent', since: seen[0]?.lastSeenAt ?? null }
    : live.every((d) => d.locked) ? { kind: 'paused' }
    : showing?.tab ? { kind: 'on', tab: showing.tab, category: categoryOf(policy, showing.tab.url, now) }
    : { kind: 'quiet' };
  return {
    id: child.childId, name: child.name, presence, used, allowance: child.leisureAllowanceSeconds,
    left: Math.max(0, child.leisureAllowanceSeconds - used),
    hours: leisureHours(policy, now), homework: homeworkHours(policy, now),
    behind: child.devices.filter((d) => d.policyVersion < child.policyVersion).map((d) => d.name),
  };
}

const newId = (): string => crypto.randomUUID();
/** "15 more minutes" means usable now, so it also opens leisure hours if they would close too soon. */
export function timeGrants(policy: Policy, now: string, minutes: number): Grant[] {
  const issuedAt = now;
  const hours = leisureHours(policy, now);
  // A whole minute later, so the time on screen is the time it ends. Never past midnight, which is another day's allowance.
  const until = Math.min(Math.ceil(Date.parse(now) / 60_000) * 60_000 + minutes * 60_000, endOfDay(now, policy.timeZone));
  const grants: Grant[] = [{ id: newId(), issuedAt, kind: 'time', localDate: localNow(now, policy.timeZone).localDate, minutes }];
  if (!hours.open || hours.until < until) grants.unshift({ id: newId(), issuedAt, kind: 'hours', from: now, until: iso(until) });
  return grants;
}

/** What the parent is about to cause, in words. */
export function describeGrants(child: ChildNow, policy: Policy, grants: Grant[]): string {
  const minutes = grants.reduce((sum, g) => sum + (g.kind === 'time' ? g.minutes : 0), 0);
  const total = duration60(child.left + minutes * 60);
  const opening = grants.find((g) => g.kind === 'hours');
  const end = opening ? Date.parse(opening.until) : child.hours.open ? child.hours.until : null;
  const until = end === null ? '' : clockTime(end, policy.timeZone).replace('00:00', 'midnight');
  return opening
    ? `${child.name} will have ${total} left. Leisure hours stay open until ${until}, past the plan.`
    : `${child.name} will have ${total} left today, inside hours that close at ${until}.`;
}
const duration60 = (seconds: number): string => `${Math.floor(seconds / 60)} min`;

export function draftOf(policy: Policy): PolicyDraft {
  const { childId: _child, childName: _name, version: _version, issuedAt: _issued, ...draft } = policy;
  return draft;
}

export type Visit = { key: string; host: string; title: string; category: Category; from: number; to: number; seconds: number };
/** Joins neighbouring spans on one site, newest first, so ten page turns read as one visit. */
export function visits(day: DayView): Visit[] {
  const out: Visit[] = [];
  for (const span of [...day.spans].sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt))) {
    const host = new URL(span.tab.url).hostname.replace(/^www\./, '');
    const from = Date.parse(span.startedAt);
    const to = Date.parse(span.endedAt);
    const last = out.at(-1);
    if (last && last.host === host && last.category === span.category && from - last.to < 120_000) {
      last.to = Math.max(last.to, to);
      last.seconds += span.activeSeconds;
      last.title = span.tab.title;
    } else out.push({ key: span.id, host, title: span.tab.title, category: span.category, from, to, seconds: span.activeSeconds });
  }
  return out.reverse();
}
