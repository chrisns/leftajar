// A stand-in server inside the page. It keeps the contract's rules, stores nothing and contacts nobody. A reload forgets everything.
import {
  correctionProblem, Day, groupIntoSessions, inSpan, KEEP_MINUTES_AFTER, KEEP_MINUTES_BEFORE, addMinutes, messageKey, pageKey, routes, suggestedChoices,
  type Highlight, type Hold, type Input, type LockAway, type Output, type PageMessages, type RouteName, type StoredEvent,
} from '#contract';
import type { Api, Household } from '../src/outside-contract.ts';
import { practiceDate, practiceDays, practiceNow, type DrawingName, type Practice } from './days.ts';

export class NotBuilt extends Error {}
const OTHER: Record<string, string> = { Jo: 'Mal', Mal: 'Jo' };
const LISTED_WORDS = ['rubbish', 'idiot', 'stupid'];

export interface PracticeServer { api: Api; household: Household; signInAs(name: string): void; failWrites: (route: string) => boolean; playHasClosed: boolean }

export function practiceServer(drawing: (name: DrawingName) => string, days: Practice[] = practiceDays(), startAs = 'Jo'): PracticeServer {
  let me = startAs;
  let ticks = 0;
  const locks: LockAway[] = [];
  const server = { failWrites: (_route: string): boolean => false, playHasClosed: false };
  /** Later on each write, so "newest answer" has an order. */
  const stamp = (): string => new Date(Date.parse(practiceNow) + 1000 * ++ticks).toISOString();
  const find = (childId: string): Practice => {
    const found = days.find((d) => d.day.childId === childId);
    if (!found) throw new Error('No such child');
    return found;
  };
  const one = <T extends { id: string }>(list: readonly T[], id: string): T => {
    const found = list.find((x) => x.id === id);
    if (!found) throw new Error('Not found: ' + id);
    return found;
  };
  const swap = <T extends { id: string }>(list: T[], next: T): T => { list[list.findIndex((x) => x.id === next.id)] = next; return next; };
  /** The caller makes the id, so a repeat returns the first record and changes nothing. */
  const once = <T extends { id: string }>(list: T[], id: string, make: () => T): T => {
    const before = list.find((x) => x.id === id);
    if (before) return before;
    const made = make();
    list.push(made);
    return made;
  };
  const wholeDay = ({ day }: Practice): Day => Day.parse(structuredClone({
    ...day, sessions: groupIntoSessions(day.events), messages: messagesOf(day.events), highlights: highlightsOf(day.events),
  }));
  const active = (hold: Hold): Hold => { if (hold.released) throw new Error('Already let go'); return hold; };

  const answers: { [R in RouteName]?: (input: Input<R>) => Output<R> } = {
    day: ({ childId, localDate }) => {
      const child = find(childId);
      if (localDate !== practiceDate) {
        return { ...wholeDay(child), localDate, sessions: [], events: [], messages: [], highlights: [], labels: [], suggestions: [], corrections: [], flags: [], holds: [], looks: [], putAway: 0 };
      }
      const looked = child.day.looks.some((l) => l.by === me && l.what === 'looked');
      if (!looked) child.day.looks.push({ id: 'k-' + me + '-' + childId, childId, by: me, at: stamp(), day: localDate, what: 'looked' });
      return wholeDay(child);
    },
    picture: ({ childId, pictureId }) => {
      const child = find(childId);
      const picture = child.day.events.flatMap((e) => e.pictures).find((p) => p.id === pictureId);
      const name = child.drawings.get(pictureId);
      if (!picture || !name) throw new Error('No such picture');
      return { picture, base64: drawing(name) };
    },
    label: ({ id, childId, span, label }) => once(find(childId).day.labels, id, () => ({ id, childId, span, label, at: stamp(), setBy: { who: 'parent', name: me } })),
    correctMinutes: (input) => {
      const { day, counted } = find(input.childId);
      return once(day.corrections, input.id, () => {
        const problem = correctionProblem(input, day.labels, day.choices.mayTakeMinutes);
        if (problem) throw new Error(problem);
        const used = counted.filter((m) => inSpan(input.span, input.span.deviceId, m) && !day.corrections.some((c) => inSpan(c.span, input.span.deviceId, m)));
        if (input.minutes > used.length) throw new Error('More minutes than were counted');
        return { ...input, by: me, at: stamp() };
      });
    },
    flag: ({ id, childId, deviceId, minute, reason }) => once(find(childId).day.flags, id, () =>
      ({ id, childId, deviceId, minute, at: stamp(), raisedBy: { who: 'parent', name: me, reason }, seen: null })),
    sawFlag: ({ childId, flagId }) => {
      const { flags } = find(childId).day;
      const flag = one(flags, flagId);
      if (flag.raisedBy.who === 'parent' && flag.raisedBy.name === me) throw new Error('The parent who asked cannot also be the one who saw it');
      return flag.seen ? flag : swap(flags, { ...flag, seen: { by: me, at: stamp() } });
    },
    keep: ({ id, childId, deviceId, minute, note, reviewOn }) => {
      const { day } = find(childId);
      const span = { deviceId, from: addMinutes(minute, -KEEP_MINUTES_BEFORE), to: addMinutes(minute, KEEP_MINUTES_AFTER + 1) };
      return once(day.holds, id, () => ({
        id, childId, span, heldAt: stamp(), because: { kind: 'parent', name: me, note }, reviewOn, renewedAt: null, released: null,
        fingerprints: day.events.filter((e) => inSpan(span, e.deviceId, e.minute)).flatMap((e) => e.pictures).map((p) => ({ pictureId: p.id, sha256: p.sha256 })),
      }));
    },
    renewKeep: ({ childId, holdId, reviewOn }) => {
      const { holds } = find(childId).day;
      return swap(holds, { ...active(one(holds, holdId)), reviewOn, renewedAt: stamp() });
    },
    releaseKeep: ({ childId, holdId }) => {
      const { holds } = find(childId).day;
      return swap(holds, { ...active(one(holds, holdId)), released: { by: me, at: stamp() } });
    },
    lockAway: ({ id, childId, pictureId }) => once(locks, id, () => {
      const child = find(childId);
      const { day } = child;
      const source = day.events.find((e) => e.pictures.some((p) => p.id === pictureId));
      const page = source?.windows.find((w) => w.shown?.pictureId === pictureId)?.shown?.page;
      const session = groupIntoSessions(day.events).find((s) => source && inSpan(s, source.deviceId, source.minute));
      if (!source || !page || !session) throw new Error('No such picture');
      const gone = new Set<string>();
      day.events = day.events.flatMap((event): StoredEvent[] => {
        if (!inSpan(session, event.deviceId, event.minute)) return [event];
        const windows = event.windows.map((w) => {
          if (!w.shown || pageKey(w.shown.page) !== pageKey(page)) return w;
          gone.add(w.shown.pictureId);
          return { ...w, shown: null };
        });
        const pictures = event.pictures.filter((p) => !gone.has(p.id));
        if (event.pictures.length > 0 && pictures.length === 0) return [];
        return [{ ...event, windows, pictures, alsoOpen: event.alsoOpen.filter((o) => pageKey(o.page) !== pageKey(page)) }];
      });
      gone.forEach((p) => child.drawings.delete(p));
      const left = new Set(day.events.map((e) => e.id));
      day.suggestions = day.suggestions.filter((s) => s.reasons.every((r) => r.eventIds.every((e) => left.has(e))));
      day.holds = day.holds.map((h) => ({ ...h, fingerprints: h.fingerprints.filter((f) => !gone.has(f.pictureId)) }));
      day.flags = day.flags.map((f) => (f.raisedBy.who === 'child' && f.raisedBy.pictureId && gone.has(f.raisedBy.pictureId)
        ? { ...f, raisedBy: { ...f.raisedBy, pictureId: null } } : f));
      day.putAway += gone.size;
      return { id, childId, lockedBy: me, at: stamp(), address: page.url, pictures: gone.size, closed: null };
    }),
    lockedAway: ({ childId }) => locks.filter((l) => l.childId === childId),
  };

  const api: Api = async (route, input) => {
    const answer = answers[route] as ((input: unknown) => unknown) | undefined;
    if (!answer) throw new NotBuilt('The practice server does not do this: ' + route);
    if (server.failWrites(route)) throw new Error('Practice failure');
    // Both ways through the contract, so the page cannot lean on something a real server would refuse.
    return routes[route].output.parse(structuredClone(answer(routes[route].input.parse(input)))) as Output<typeof route>;
  };
  return Object.assign(server, {
    api, signInAs: (name: string) => { if (!OTHER[name]) throw new Error('No such parent'); me = name; },
    household: {
      get me() { return me; }, get otherParent() { return OTHER[me]!; },
      children: days.map(({ day }) => ({ id: day.childId, name: day.childName })), today: practiceDate, now: () => practiceNow,
      clock: (childId: string, localDate: string) => {
        const child = find(childId);
        return localDate === practiceDate ? { childId, counted: child.counted, allowance: child.allowance, appliesOn: server.playHasClosed ? '2026-12-16' : practiceDate } : null;
      },
    },
  });
}

/** Stand-in for ../find. Joins sightings of a message on one page. */
function messagesOf(events: readonly StoredEvent[]): PageMessages[] {
  const pages = new Map<string, PageMessages>();
  for (const event of events) {
    for (const { shown } of event.windows) {
      if (!shown?.text) continue;
      const entry = pages.get(pageKey(shown.page)) ?? { page: shown.page, rows: [], unreadableMinutes: 0 };
      pages.set(pageKey(shown.page), entry);
      const read = [shown.text.comments, shown.text.chat];
      if (read.some((c) => c.state === 'unreadable')) entry.unreadableMinutes++;
      for (const channel of read) {
        if (channel.state !== 'read') continue;
        const now = channel.messages.map(messageKey);
        for (const row of entry.rows) if (row.from === 'page' && row.message.kind !== 'chat') row.noLongerOnPage = !now.includes(messageKey(row.message));
        for (const message of channel.messages) {
          const row = entry.rows.find((r) => r.from === 'page' && messageKey(r.message) === messageKey(message));
          if (row) { row.lastMinute = event.minute; row.eventIds.push(event.id); }
          else entry.rows.push({ from: 'page', message, copies: 1, noLongerOnPage: false, deviceId: event.deviceId, eventIds: [event.id], firstMinute: event.minute, lastMinute: event.minute });
        }
      }
    }
  }
  return [...pages.values()].filter((p) => p.rows.length > 0 || p.unreadableMinutes > 0);
}

function highlightsOf(events: readonly StoredEvent[]): Highlight[] {
  const marked = new Set<string>();
  return events.flatMap((event) => event.windows.flatMap(({ windowId, shown }) => {
    const channel = shown?.text?.comments;
    if (channel?.state !== 'read') return [];
    return channel.messages.flatMap((message): Highlight[] => {
      const word = LISTED_WORDS.find((w) => new RegExp('\\b' + w + '\\b', 'i').test(message.text));
      if (!word || marked.has(messageKey(message))) return [];
      marked.add(messageKey(message));
      return [{ eventId: event.id, windowId, because: { kind: 'listed-word', word, message } }];
    });
  }));
}

/** The finished day from ../fixtures, already answered by Jo, for ?scene=answered. */
export const fixturePractice = (day: Day, pictures: ReadonlyMap<string, DrawingName>): Practice => {
  const { sessions: _s, messages: _m, highlights: _h, ...rest } = structuredClone(day);
  return {
    day: { ...rest, choices: suggestedChoices }, drawings: new Map(pictures), allowance: 60,
    counted: day.events.filter((e) => e.windows.some((w) => w.shown && !w.shown.page.url.startsWith('https://docs.google.com/'))).map((e) => e.minute),
  };
};
