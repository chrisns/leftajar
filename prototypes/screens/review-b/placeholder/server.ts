// NOT A REAL SERVER. It answers the contract's calls from invented days held in memory and forgets everything when it stops.
// There is no sign-in and no sealing. Calls it does not answer are refused by name.
import { readFileSync } from 'node:fs';
import {
  addMinutes, correctionProblem, groupIntoSessions, KEEP_MINUTES_AFTER, KEEP_MINUTES_BEFORE, minuteOf, pageKey, routes,
  type Day, type Flag, type Hold, type Input, type Label, type LockAway, type Output, type RouteName, type StoredEvent,
} from '#contract';
import { days as invented, fileOf, household as inventedHousehold, waiting } from './days.ts';
import type { Household } from '../src/household.ts';

export type Who = Household['me'];
export class Refused extends Error {}
export const notAnswered: readonly RouteName[] = ['captureRules', 'uploadMinute', 'picturesBroken', 'renewKeep', 'releaseKeep', 'closeLockAway'];

const picturePath = (name: string): URL =>
  new URL((['doc-', 'volcano', 'game'].some((p) => name.startsWith(p)) ? '../../fixtures/pictures/' : './pictures/') + name + '.jpg', import.meta.url);

export function placeholderServer(options: { maySearch?: boolean; now?: () => string } = {}) {
  const started = Date.now();
  const now = options.now ?? ((): string => new Date(Date.parse(inventedHousehold.now) + Date.now() - started).toISOString());
  const days = structuredClone(invented);
  for (const d of days) d.choices = { ...d.choices, maySearch: options.maySearch ?? false };
  const locks: LockAway[] = [];

  const dayOf = (childId: string, localDate: string): Day => {
    const found = days.find((d) => d.childId === childId && d.localDate === localDate);
    if (!found) throw new Refused('No such day');
    return found;
  };
  const dayAt = (childId: string, minute: string): Day => dayOf(childId, minute.slice(0, 10));
  const pictureEvent = (childId: string, pictureId: string): { day: Day; event: StoredEvent } => {
    for (const day of days) {
      const event = day.childId === childId ? day.events.find((e) => e.pictures.some((p) => p.id === pictureId)) : undefined;
      if (event) return { day, event };
    }
    throw new Refused('No such picture');
  };
  const pictureFile = (childId: string, pictureId: string): Output<'picture'> => {
    const event = waiting.get(childId)?.find((e) => e.pictures.some((p) => p.id === pictureId)) ?? pictureEvent(childId, pictureId).event;
    return { picture: event.pictures.find((p) => p.id === pictureId)!, base64: readFileSync(picturePath(fileOf.get(pictureId)!)).toString('base64') };
  };
  const once = <T extends { id: string }>(list: T[], made: T): T => {
    const before = list.find((x) => x.id === made.id);
    if (before) return before;
    list.push(made);
    return made;
  };
  const hold = (day: Day, deviceId: string, minute: string, id: string, because: Hold['because'], reviewOn: string): Hold => {
    const span = { deviceId, from: addMinutes(minute, -KEEP_MINUTES_BEFORE), to: addMinutes(minute, KEEP_MINUTES_AFTER + 1) };
    return once(day.holds, {
      id, childId: day.childId, span, heldAt: now(), because, reviewOn, renewedAt: null, released: null,
      fingerprints: day.events.filter((e) => e.deviceId === deviceId && span.from <= e.minute && e.minute < span.to)
        .flatMap((e) => e.pictures.map((p) => ({ pictureId: p.id, sha256: p.sha256 }))),
    });
  };

  type ParentCall = 'day' | 'picture' | 'label' | 'correctMinutes' | 'flag' | 'sawFlag' | 'keep' | 'lockAway' | 'lockedAway' | 'search';
  const parent: { [R in ParentCall]: (input: Input<R>, by: string) => Output<R> } = {
    day({ childId, localDate }, by) {
      const day = dayOf(childId, localDate);
      const recent = day.looks.some((l) => l.by === by && l.what === 'looked' && Date.parse(now()) - Date.parse(l.at) < 30 * 60_000);
      if (!recent) day.looks.push({ id: 'k-' + (day.looks.length + 1) + '-' + by, childId, by, at: now(), day: localDate, what: 'looked' });
      return day;
    },
    picture: ({ childId, pictureId }) => pictureFile(childId, pictureId),
    label: ({ id, childId, span, label }, name): Label => once<Label>(dayAt(childId, span.from).labels, { id, childId, span, label, at: now(), setBy: { who: 'parent', name } }),
    correctMinutes(input, by) {
      const day = dayAt(input.childId, input.span.from);
      const problem = correctionProblem(input, day.labels, day.choices.mayTakeMinutes);
      if (problem) throw new Refused(problem);
      return once(day.corrections, { ...input, by, at: now() });
    },
    flag: ({ id, childId, deviceId, minute, reason }, name): Flag =>
      once<Flag>(dayAt(childId, minute).flags, { id, childId, deviceId, minute, at: now(), raisedBy: { who: 'parent', name, reason }, seen: { by: name, at: now() } }),
    sawFlag({ childId, flagId }, by) {
      const flag = days.filter((d) => d.childId === childId).flatMap((d) => d.flags).find((f) => f.id === flagId);
      if (!flag) throw new Refused('No such flag');
      flag.seen ??= { by, at: now() };
      return flag;
    },
    keep: ({ id, childId, deviceId, minute, note, reviewOn }, name) => hold(dayAt(childId, minute), deviceId, minute, id, { kind: 'parent', name, note }, reviewOn),
    lockAway({ id, childId, pictureId }, lockedBy) {
      const before = locks.find((l) => l.id === id);
      if (before) return before;
      const { day, event } = pictureEvent(childId, pictureId);
      const page = event.windows.find((w) => w.shown?.pictureId === pictureId)!.shown!.page;
      const session = day.sessions.find((s) => s.deviceId === event.deviceId && s.from <= event.minute && event.minute < s.to)!;
      const gone = new Set(day.events.filter((e) => e.deviceId === session.deviceId && session.from <= e.minute && e.minute < session.to
        && e.windows.some((w) => w.shown && pageKey(w.shown.page) === pageKey(page))).map((e) => e.id));
      // Simpler than a real store must be: here a minute goes whole, even if a second window was fine.
      day.events = day.events.filter((e) => !gone.has(e.id));
      day.sessions = groupIntoSessions(day.events);
      day.highlights = day.highlights.filter((x) => !gone.has(x.eventId));
      const left = <T extends { eventIds: string[] }>(list: T[]): T[] =>
        list.map((x) => ({ ...x, eventIds: x.eventIds.filter((e) => !gone.has(e)) })).filter((x) => x.eventIds.length > 0);
      day.messages = day.messages.map((m) => ({ ...m, rows: left(m.rows) }));
      day.suggestions = day.suggestions.filter((s) => s.reasons.every((r) => r.eventIds.every((e) => !gone.has(e))));
      day.putAway += gone.size;
      const lock: LockAway = { id, childId, lockedBy, at: now(), address: page.url, pictures: gone.size, closed: null };
      locks.push(lock);
      return lock;
    },
    lockedAway: ({ childId }) => locks.filter((l) => l.childId === childId),
    search({ childId, words, from, to }, by) {
      const wanted = days.filter((d) => d.childId === childId && from <= d.localDate && d.localDate <= to);
      if (wanted.some((d) => !d.choices.maySearch)) throw new Refused('Searching the words is turned off');
      return wanted.flatMap((d) => {
        d.looks.push({ id: 'k-s' + (d.looks.length + 1), childId, by, at: now(), day: d.localDate, what: 'searched' });
        return d.messages.flatMap((m) => m.rows).flatMap((r) => {
          const line = r.from === 'page' ? r.message.text : r.line;
          return line.toLowerCase().includes(words.toLowerCase()) ? r.eventIds.map((eventId) => ({ eventId, localDate: d.localDate, foundIn: 'page' as const, line })) : [];
        });
      }).slice(0, 100);
    },
  };

  type ChildCall = 'myDay' | 'myPicture' | 'sayWhatFor' | 'tellParents';
  const child: { [R in ChildCall]: (input: Input<R>, childId: string) => Output<R> } = {
    myDay: ({ localDate }, childId) => dayOf(childId, localDate),
    myPicture: ({ pictureId }, childId) => pictureFile(childId, pictureId),
    sayWhatFor({ id, from, to, label, words }, childId) {
      const day = dayAt(childId, from);
      return once<Label>(day.labels, { id, childId, span: { deviceId: day.events[0]!.deviceId, from, to }, label, at: now(), setBy: { who: 'child', words } });
    },
    tellParents({ id, minute, what, pictureId }, childId) {
      const picked = pictureId ? pictureEvent(childId, pictureId) : null;
      const day = picked?.day ?? dayAt(childId, minute);
      const deviceId = day.events[0]!.deviceId;
      const flag = once<Flag>(day.flags, { id, childId, deviceId, minute, at: now(), raisedBy: { who: 'child', what, pictureId }, seen: null });
      // Around the picture, if one was picked: that is the moment the child means.
      hold(day, deviceId, picked?.event.minute ?? minute, 'h-' + id, { kind: 'child-flag', flagId: id }, new Date(Date.parse(now()) + 14 * 86_400_000).toISOString().slice(0, 10));
      return flag;
    },
  };

  return {
    household: (me: Who): Household => ({ me, children: inventedHousehold.children, grown: inventedHousehold.grown, days: inventedHousehold.days, now: minuteOf(now()) }),
    waiting: (me: Who) => (me.role === 'child' ? waiting.get(me.childId) ?? [] : []),
    call(me: Who, name: string, body: unknown): unknown {
      const route = Object.hasOwn(routes, name) ? routes[name as RouteName] : undefined;
      if (!route) throw new Refused('No such call: ' + name);
      if ((route.caller === 'parent') !== (me.role === 'parent')) throw new Refused('Not yours to ask: ' + name);
      if (notAnswered.includes(name as RouteName)) throw new Refused('The placeholder does not answer ' + name);
      const input = route.input.safeParse(body);
      if (!input.success) throw new Refused('Bad input for ' + name + ': ' + input.error.issues.map((i) => i.message).join('; '));
      const table = (me.role === 'parent' ? parent : child) as unknown as Record<string, (input: unknown, who: string) => unknown>;
      return route.output.parse(table[name]!(input.data, me.role === 'parent' ? me.name : me.childId));
    },
  };
}
