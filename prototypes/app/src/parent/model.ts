import { localNow, planFor, type Category, type DayView, type Grant, type OpenCategory, type Overview, type Policy, type Tab, type Window } from '@prototype/contract';
import { categoryOf } from './sites.ts';
import { newId } from './ids.ts';
import { clockTime, duration, endOfDay, iso, onToday } from './time.ts';

export type OverviewChild = Overview['children'][number];
export type Pause = { doing: 'pausing' | 'paused' | 'unpausing'; until: number | null };
/** A laptop speaks at least every 25 seconds. Three missed turns is silence. */
const silentAfterMs = 75_000;

export type Hours = { open: true; until: number } | { open: false; opensAt: number | null };
/** Windows and "hours" grants for the rest of today, joined where they touch. */
export const leisureHours = (policy: Policy, now: string): Hours => openHours(now, policy.timeZone, planFor(policy, localNow(now, policy.timeZone)).leisureWindows,
  policy.grants.filter((g) => g.kind === 'hours').map((g) => ({ from: Date.parse(g.from), to: Date.parse(g.until) })));
function openHours(now: string, zone: string, windows: readonly Window[], extra: { from: number; to: number }[]): Hours {
  const at = Date.parse(now);
  const spans = [
    ...windows.map((w) => ({ from: onToday(now, w.from, zone), to: onToday(now, w.to, zone) })), ...extra,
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

/** Added to "it is allowed" when it would still be stopped. until: when the yes ends, if it does. Nothing to say if it opens. */
export function whyClosed(policy: Policy, now: string, leftSeconds: number, category: OpenCategory, until: string | null): string {
  if (category === 'always') return '';
  if (category === 'leisure' && leftSeconds <= 0) return ' But there is no free time left today, so give some time as well.';
  const word = category === 'leisure' ? 'free time' : 'homework';
  const hours = category === 'leisure' ? leisureHours(policy, now)
    : openHours(now, policy.timeZone, planFor(policy, localNow(now, policy.timeZone)).homeworkWindows, []);
  if (hours.open) return '';
  const opens = hours.opensAt === null ? null : clockTime(hours.opensAt, policy.timeZone);
  if (hours.opensAt !== null && (until === null || hours.opensAt < Date.parse(until))) return ` It opens at ${opens}, with ${word}.`;
  return ` But ${word} is closed ${opens ? 'until ' + opens : 'for the rest of today'}${until === null ? '.' : ', so it will not open.'}`;
}

export type Presence =
  | { kind: 'silent'; since: string | null } | { kind: 'paused' } | { kind: 'quiet' }
  | { kind: 'on'; tab: Tab; category: Category };
export type ChildNow = {
  id: string; name: string; presence: Presence; left: number;
  /** Seconds used past the allowance: offline on two laptops, or because the allowance was cut later. */
  over: number; allowance: number; used: number;
  hours: Hours; homework: string;
  /** What the server knows of a pause, sent or in force. Survives a reload. */
  pause: Pause | null;
  /** Laptops not heard from for days: the main sign that supervision has stopped. since is null if never. */
  lost: { name: string; since: string | null }[];
  /** Laptops that have not yet picked up the latest policy. Survives a reload, unlike anything this page remembers. */
  behind: string[];
  /** Quiet laptops, other than the one this card is about, that have not had the latest rules or pause. */
  waitingFor: { name: string; since: string }[];
};

const lostAfterMs = 3 * 86_400_000;
/**
 * What the laptops in question say. One that is quiet said "paused" some time ago, so its word counts only while the pause
 * it answered is still running: the server drops a pause once its end has passed.
 */
function pauseOf(here: OverviewChild['devices'], isLive: boolean, at: number): Pause | null {
  const sent = here.flatMap((d) => (d.pause ? [d.pause] : []));
  const waiting = sent.find((p) => !p.arrived);
  if (waiting) return waiting.until === 'ended' ? { doing: 'unpausing', until: null } : { doing: 'pausing', until: waiting.until ? Date.parse(waiting.until) : null };
  if (here.length === 0 || !here.every((d) => d.locked && (isLive || (d.pause !== undefined && d.pause.until !== 'ended')))) return null;
  const ends = sent.map((p) => (p.until && p.until !== 'ended' ? Date.parse(p.until) : null)).find((until) => until !== null && until > at);
  return { doing: 'paused', until: ends ?? null };
}
/** When a pause ends by itself, if it does. */
export const pauseEnd = (pause: Pause | null): number | null => (pause && pause.doing !== 'unpausing' ? pause.until : null);

export function childNow(child: OverviewChild, policy: Policy, now: string): ChildNow {
  const at = Date.parse(now);
  const seen = child.devices.filter((d) => d.lastSeenAt).sort((a, b) => Date.parse(b.lastSeenAt!) - Date.parse(a.lastSeenAt!));
  const live = seen.filter((d) => at - Date.parse(d.lastSeenAt!) < silentAfterMs);
  // With none awake, the last one heard from. Another may have been wiped or replaced, and would otherwise be waited for for ever.
  const here = live.length > 0 ? live : seen.length > 0 ? seen.slice(0, 1) : child.devices;
  const isLost = (d: OverviewChild['devices'][number]): boolean => !d.lastSeenAt || at - Date.parse(d.lastSeenAt) > lostAfterMs;
  const isBehind = (d: OverviewChild['devices'][number]): boolean => d.policyVersion < child.policyVersion;
  const showing = live.find((d) => d.tab);
  const used = child.leisureToday.localDate === localNow(now, policy.timeZone).localDate ? child.leisureToday.seconds : 0;
  const presence: Presence =
    live.length === 0 ? { kind: 'silent', since: seen[0]?.lastSeenAt ?? null }
    : live.every((d) => d.locked) ? { kind: 'paused' }
    : showing?.tab ? { kind: 'on', tab: showing.tab, category: categoryOf(policy, showing.tab.url, now) }
    : { kind: 'quiet' };
  return {
    id: child.childId, name: child.name, presence, used, allowance: child.leisureAllowanceSeconds,
    left: Math.max(0, child.leisureAllowanceSeconds - used), over: Math.max(0, used - child.leisureAllowanceSeconds),
    pause: pauseOf(here, live.length > 0, at),
    lost: child.devices.filter(isLost).map((d) => ({ name: d.name, since: d.lastSeenAt })),
    hours: leisureHours(policy, now), homework: homeworkHours(policy, now),
    behind: here.filter(isBehind).map((d) => d.name),
    waitingFor: child.devices.filter((d) => !here.includes(d) && !isLost(d) && (isBehind(d) || d.pause?.arrived === false)).map((d) => ({ name: d.name, since: d.lastSeenAt! })),
  };
}

const minute = 60_000;
/**
 * "15 more minutes" has to be minutes the child can really use, on top of what they already had. So hours are added too,
 * when they are shut now or would shut before the old minutes and the new ones are both used. Never past midnight, which
 * is another day's allowance. Time already used past the allowance is made up too, or it would swallow the new minutes:
 * leftSeconds is below nothing then. Hours come first in the list: minutes without open hours are no use to anyone.
 * During a pause that ends by itself, all of it is counted from that end.
 */
export function timeGrants(policy: Policy, now: string, leftSeconds: number, minutes: number, pausedUntil: number | null = null): Grant[] {
  const at = startsAt(policy, now, pausedUntil);
  const hours = leisureHours(policy, iso(at));
  const closes = hours.open ? hours.until : at;
  const usable = Math.min(Math.max(0, leftSeconds) * 1000, closes - at);
  const makingUp = Math.ceil(Math.max(0, -leftSeconds) / 60);
  // On a whole minute, so the time on screen is the time it ends.
  const needed = Math.min(Math.ceil((at + usable + minutes * minute) / minute) * minute, endOfDay(now, policy.timeZone));
  const grants: Grant[] = [{ id: newId(), issuedAt: now, kind: 'time', localDate: localNow(now, policy.timeZone).localDate, minutes: Math.min(1440, minutes + makingUp) }];
  // Up to a minute of rounding is not worth opening hours for.
  if (needed - closes >= (hours.open ? minute : 1)) grants.unshift({ id: newId(), issuedAt: now, kind: 'hours', from: iso(closes), until: iso(needed) });
  return grants;
}

/** Not a pause that runs past midnight: today's time cannot be used after it at all. */
const startsAt = (policy: Policy, now: string, pausedUntil: number | null): number =>
  (pausedUntil !== null && pausedUntil > Date.parse(now) && pausedUntil < endOfDay(now, policy.timeZone) ? pausedUntil : Date.parse(now));

/** What the parent is about to cause, in words. from: when the pause ends, if the grants were counted from there. */
export function describeGrants(child: ChildNow, policy: Policy, grants: Grant[], from: number | null = null): string {
  const hours = from === null ? child.hours : leisureHours(policy, iso(from));
  const minutes = grants.reduce((sum, g) => sum + (g.kind === 'time' ? g.minutes : 0), 0);
  const total = duration(Math.max(0, child.left - child.over + minutes * 60));
  const past = child.over > 0 ? ` That is on top of ${duration(child.over)} already used past today's time.` : '';
  const opening = grants.find((g) => g.kind === 'hours');
  const end = opening ? Date.parse(opening.until) : hours.open ? hours.until : null;
  const until = end === null ? '' : clockTime(end, policy.timeZone).replace('00:00', 'midnight');
  return opening
    ? `${child.name} will have ${total} left. Free time stays open until ${until}, past the plan.${past}`
    : `${child.name} will have ${total} left today, inside hours that close at ${until}.${past}`;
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
