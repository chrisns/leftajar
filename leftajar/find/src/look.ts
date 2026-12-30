import {
  lookOrder, type FindInput, type Flag, type Found, type LookRow, type Mark,
} from '@leftajar/contract';
import { minuteAfter, sessionsOf, pageKey, type Moment, type Sight } from './day.ts';
import type { Gathered } from './messages.ts';
import { count, joinWords, namesHelp, quotedName, short, shortTitle } from './text.ts';

/** Never for messages or flags: those are all shown. */
const most: Partial<Record<LookRow['kind'], number>> = { new: 5 };
const nearMs = 5 * 60_000;
const troubles: Record<Extract<Flag['raised'], { who: 'child' }>['what'], string> = {
  'someone-was-horrible': 'someone was horrible', 'saw-something-upsetting': 'they saw something upsetting',
  'asked-for-photo-or-secret': 'someone asked for a photo or a secret', 'did-something-i-regret': 'they did something they regret', 'something-else': 'they want to talk about something',
};

/**
 * "What to look at". The order is by kind, then by time, and the kinds are always in this order: flags from a person, then every
 * page with messages. Nothing in the words moves a row up: if it did, parents would soon read only those, and most unkindness
 * uses ordinary words.
 */
export function toLookAt(input: FindInput, moments: readonly Moment[], messages: readonly Gathered[], marks: readonly Mark[]): Pick<Found, 'toLookAt' | 'notShown'> {
  const { day: { childName, localDate } } = input;
  const sights = moments.flatMap((m) => m.sights);
  const byId = new Map(sights.map((s) => [s.pictureId, s]));
  let rows: LookRow[] = [];
  const add = (kind: LookRow['kind'], why: string, about: readonly Sight[]): void => {
    const inOrder = [...new Set(about)].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    const first = inOrder[0]!;
    rows.push({ kind, why: short(why), deviceId: first.deviceId, from: first.at, to: minuteAfter(inOrder.at(-1)!.at), pictureIds: inOrder.map((s) => s.pictureId) });
  };

  // From the day itself: a help search is not among the sights, but somebody who flags one means it to be seen.
  const taken = new Map(input.day.laptops.flatMap((l) => l.minutes.flatMap((m) => m.windows.flatMap((w): [string, { at: string; deviceId: string }][] => (w.pictured ? [[w.picture.id, { at: m.at, deviceId: l.deviceId }]] : [])))));
  for (const { raised, seen, deviceId, pictureId, at } of input.flags) {
    // A child may flag an old picture hours later, or from another laptop. Then it is the picture's time and laptop that matter.
    const flagged = pictureId === null ? undefined : taken.get(pictureId);
    const from = flagged?.at ?? at;
    const laptop = flagged?.deviceId ?? deviceId;
    const own = pictureId !== null && flagged && !byId.has(pictureId) ? [pictureId] : [];
    const near = sights.filter((s) => s.deviceId === laptop && Math.abs(Date.parse(s.at) - Date.parse(from)) <= nearMs);
    const said = raised.who === 'child' ? childName + ' told you: ' + troubles[raised.what] : raised.by + ' flagged this: ' + raised.words;
    const opened = seen ? '. Opened by ' + seen.by : '. Nobody has opened it yet';
    rows.push({ kind: 'flag', why: short(said, 300 - Math.min(opened.length, 200)) + short(opened, 200), deviceId: laptop, from, to: minuteAfter(from), pictureIds: [...own, ...near.map((s) => s.pictureId)] });
  }

  for (const page of messages) for (const deviceId of new Set(sights.map((s) => s.deviceId))) {
    const about = [...page.found.messages.filter((m) => m.deviceId === deviceId).flatMap((m) => m.pictureIds).map((id) => byId.get(id)!), ...page.notRead.filter((s) => s.deviceId === deviceId)];
    if (about.length > 0) add('messages', aboutMessages(page, deviceId), about);
  }

  for (const { pictureId, because } of marks) {
    const sight = byId.get(pictureId)!;
    if (because.kind === 'new-name') add('new', 'A name not seen on earlier days: ' + quotedName(because.name), [sight]);
    if (because.kind === 'new-site') add('new', 'A site not seen on earlier days: ' + because.site, [sight]);
  }

  // Before the last rows are made, so that what is left off here is still found there.
  const notShown: Found['notShown'] = [];
  for (const kind of lookOrder) {
    const all = rows.filter((r) => r.kind === kind).sort((a, b) => Date.parse(a.from) - Date.parse(b.from));
    const room = most[kind] ?? all.length;
    if (all.length <= room) continue;
    const kept = new Set(all.slice(0, room));
    rows = rows.filter((r) => r.kind !== kind || kept.has(r));
    notShown.push({ kind, rows: all.length - room });
  }

  const listed = new Set(rows.flatMap((r) => r.pictureIds));
  // A page that names a help service is never picked out here. (A search for one is not among the sights at all.)
  const chosen = sights.filter((s) => !listed.has(s.pictureId) && !namesHelp(s.page.title))
    .sort((a, b) => shuffle(localDate + a.pictureId) - shuffle(localDate + b.pictureId) || (a.pictureId < b.pictureId ? -1 : 1)).slice(0, 3);
  for (const sight of chosen) add('at-random', 'Picked by chance, so you see ordinary minutes too', [sight]);

  for (const session of sessionsOf(moments)) for (const page of Map.groupBy(session.flatMap((m) => m.sights), (s) => pageKey(s.page)).values()) {
    if (page.every((s) => listed.has(s.pictureId))) continue;
    const title = shortTitle(page.at(-1)!.page.title);
    add('the-rest', title.charAt(0).toUpperCase() + title.slice(1) + ', ' + count(page.length, 'picture'), page);
  }

  return { toLookAt: lookOrder.flatMap((kind) => rows.filter((r) => r.kind === kind).sort((a, b) => Date.parse(a.from) - Date.parse(b.from))), notShown };
}

/** What could not be read comes early, so that a long list of names can never push it off the end. */
function aboutMessages({ found, notRead, inPart }: Gathered, deviceId: string): string {
  const title = shortTitle(found.page.title);
  const mine = found.messages.filter((m) => m.deviceId === deviceId);
  const copied = mine.filter((m) => m.from === 'page');
  const on = (all: readonly Sight[]): number => all.filter((s) => s.deviceId === deviceId).length;
  const some = (list: string[]): string => (list.length > 5 ? list.slice(0, 5).join(', ') + ' and ' + (list.length - 5) + ' more' : joinWords(list));
  const names = [...new Set(copied.map((m) => quotedName(m.message.author ?? '')))];
  const gone = copied.filter((m) => m.noLongerOnPage).length;
  const lines = mine.length - copied.length;
  return [
    copied.length > 0 ? count(copied.length, 'message') + ' on ' + title : 'Messages on ' + title + ' could not be copied',
    on(notRead) > 0 ? 'Not read in ' + count(on(notRead), 'picture') + ', so look at them' : '',
    lines > 0 ? count(lines, 'line') + ' read from a picture, so with no name' : '',
    on(inPart) > 0 ? 'Some were folded away in ' + count(on(inPart), 'picture') : '',
    gone > 0 ? count(gone, 'message') + ' no longer on the page' : '',
    copied.length > 0 ? 'Names shown: ' + some(names) : '',
  ].filter(Boolean).join('. ');
}

/** The same three for both parents and the child, and not chosen by what is in them. */
function shuffle(text: string): number {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b); // or names that differ only at the end would stay neighbours
  return (hash ^ (hash >>> 13)) >>> 0;
}
