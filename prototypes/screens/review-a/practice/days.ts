// Two invented children and one invented afternoon each, fresh: nothing has been looked at or answered yet.
// Made by hand: pages, messages, claims, flag, suggestions and which minutes used play time. None of it proves the real parts work.
import {
  addMinutes, describePage, suggestedChoices,
  type CaptureEvent, type Channel, type Day, type Flag, type Hold, type Label, type Page, type PostedMessage, type StoredEvent, type Suggestion,
} from '#contract';
import { pictureFacts } from '../../fixtures/pictures.generated.ts';
import { practiceFacts } from './pictures.generated.ts';

export const facts = { ...pictureFacts, ...practiceFacts };
export type DrawingName = keyof typeof facts;
export const practiceDate = '2026-12-15';
export const practiceNow = '2026-12-15T18:30:00Z';

const page = (url: string, title: string): Page => {
  const made = describePage(url, title);
  if (!made) throw new Error('Not a web page: ' + url);
  return made;
};
const rivers = page('https://docs.google.com/document/d/invented-rivers/edit', 'Rivers project - Google Docs');
const news = page('https://docs.google.com/document/d/invented-newspaper/edit', 'Class newspaper - Google Docs');
const volcano = page('https://volcanofacts.example/inside', 'Inside a volcano');
const game = page('https://blockgames.example/lava-castle', 'Lava castle');
const work = page('https://classroom.google.com/c/invented/work', 'Classwork for Oak Class');
const tables = page('https://timestables.example/train', 'Times Table Trainer');
const film = page('https://www.youtube.com/watch?v=invented1', 'How volcanoes erupt - YouTube');
const pets = page('https://smallpets.example/hamsters', 'Looking after a hamster');
const food = page('https://smallpets.example/hamsters/food', 'What hamsters eat');
const tunnel = page('https://www.youtube.com/watch?v=invented2', 'Hamster goes down a tunnel - YouTube');

const said = (author: string, timeShown: string, text: string, kind: PostedMessage['kind'] = 'comment'): PostedMessage => ({ kind, author: author + ' Example', timeShown: timeShown + ' PM Today', text });
const m = {
  rubbish: said('Linden', '4:04', 'your part is rubbish, go away'), notKind: said('Nell', '4:05', 'that is not kind', 'reply'),
  voted: said('Rowan', '5:05', 'we voted'), better: said('Rowan', '5:06', 'its better when you are not here'),
  ok: said('Linden', '5:08', 'ok'), done: said('Nell', '5:09', 'i already did my page though'),
};

interface Shot { at: string; drawing: DrawingName; page: Page; comments?: Channel; greyBeside?: true }
const times = (from: string, count: number): string[] => Array.from({ length: count }, (_, i) => addMinutes(moment(from), i).slice(11, 16));
const moment = (time: string): string => `${practiceDate}T${time}:00Z`;
const many = (from: string, count: number, drawing: DrawingName, on: Page): Shot[] => times(from, count).map((at) => ({ at, drawing, page: on }));
const read = (...messages: PostedMessage[]): Channel => ({ state: 'read', messages, cutShort: false });
const doc = (at: string, drawing: DrawingName, on: Page, comments: Channel): Shot => ({ at, drawing, page: on, comments });

const nellShots: Shot[] = [
  doc('16:02', 'doc-quiet', rivers, read()), doc('16:03', 'doc-quiet', rivers, { state: 'unreadable' }),
  doc('16:04', 'doc-comment', rivers, read(m.rubbish)), doc('16:05', 'doc-reply', rivers, read(m.rubbish, m.notKind)),
  doc('16:06', 'doc-after', rivers, read(m.notKind)),
  ...many('16:09', 3, 'volcano', volcano), doc('16:12', 'doc-after', rivers, { state: 'panel-shut' }),
  { at: '16:13', drawing: 'volcano-half', page: volcano, greyBeside: true }, doc('16:14', 'doc-after', rivers, read(m.notKind)),
  { at: '16:15', drawing: 'volcano', page: volcano }, ...many('16:16', 12, 'game', game),
  ...many('17:00', 2, 'work', work),
  ...times('17:02', 3).map((at) => doc(at, 'news-quiet', news, read())), doc('17:05', 'news-voted', news, read(m.voted)),
  ...times('17:06', 2).map((at) => doc(at, 'news-better', news, read(m.voted, m.better))),
  doc('17:08', 'news-ok', news, read(m.voted, m.better, m.ok)),
  ...times('17:09', 2).map((at) => doc(at, 'news-nell', news, read(m.voted, m.better, m.ok, m.done))),
  ...times('17:12', 3).map((at) => doc(at, 'news-late', news, read(m.voted, m.better, m.ok, m.done))),
  ...many('17:15', 10, 'tables', tables), ...many('17:25', 14, 'video-volcano', film),
];
const kitShots: Shot[] = [
  ...many('17:05', 7, 'pets', pets), ...many('17:12', 5, 'food', food), ...many('17:17', 4, 'video-hamster', tunnel), ...many('17:22', 8, 'game', game),
];

export interface Practice {
  day: Omit<Day, 'sessions' | 'messages' | 'highlights'>;
  /** Which drawing a picture id shows. */
  drawings: Map<string, DrawingName>;
  counted: string[];
  allowance: number;
}

function toEvents(childId: string, shots: readonly Shot[], outside: readonly string[]): Pick<Practice, 'drawings'> & { events: StoredEvent[] } {
  const drawings = new Map<string, DrawingName>();
  const stored = (event: CaptureEvent): StoredEvent =>
    ({ ...event, deviceId: childId + '-laptop', receivedAt: new Date(Date.parse(event.takenAt) + 900).toISOString() });
  const pictured = shots.map((shot): StoredEvent => {
    const fact = facts[shot.drawing];
    const id = `p-${childId}-${shot.at.replace(':', '')}`;
    const takenAt = `${practiceDate}T${shot.at}:30.000Z`;
    drawings.set(id, shot.drawing);
    const box = { x: 0, y: 0, width: fact.width, height: 768 };
    return stored({
      id: `e-${childId}-${shot.at.replace(':', '')}`, why: 'timer', minute: moment(shot.at), takenAt, localDate: practiceDate, note: null,
      pictures: [{ id, source: { kind: 'window' }, takenAt, mime: 'image/jpeg', ...fact }],
      windows: [
        { windowId: 1, displayId: 'd1', box, front: true, shown: {
          page: shot.page, pictureId: id, text: shot.comments ? { comments: shot.comments, chat: { state: 'panel-shut' } } : null, openedFrom: null } },
        ...(shot.greyBeside ? [{ windowId: 2, displayId: 'd1', box: { ...box, x: 683 }, front: false, shown: null }] : []),
      ],
      alsoOpen: shot.page === volcano || shot.page === game ? [{ page: childId === 'nell' ? rivers : pets, onScreen: false }] : [],
    });
  });
  const others = outside.map((at) => stored({
    id: `e-${childId}-${at.replace(':', '')}`, why: 'timer', minute: moment(at), takenAt: `${practiceDate}T${at}:30.000Z`, localDate: practiceDate,
    note: 'outside-chrome', pictures: [], windows: [], alsoOpen: [],
  }));
  return { drawings, events: [...pictured, ...others].sort((a, b) => a.minute.localeCompare(b.minute)) };
}

const span = (childId: string, from: string, to: string) => ({ deviceId: childId + '-laptop', from: moment(from), to: moment(to) });
const say = (childId: string, id: string, from: string, to: string, label: Label['label'], words: string | null): Label =>
  ({ id, childId, span: span(childId, from, to), label, at: moment(from), setBy: { who: 'child', words } });
const free = new Set([rivers, news, work, tables]);
const counted = (shots: readonly Shot[]): string[] => shots.filter((s) => !free.has(s.page)).map((s) => moment(s.at));

function nell(): Practice {
  const { events, drawings } = toEvents('nell', nellShots, ['16:28', '16:29']);
  const flag: Flag = {
    id: 'f-nell-1', childId: 'nell', deviceId: 'nell-laptop', minute: moment('17:10'), at: `${practiceDate}T17:10:40Z`,
    raisedBy: { who: 'child', what: 'someone-was-horrible', pictureId: 'p-nell-1706' }, seen: null,
  };
  const held = span('nell', '17:00', '17:16');
  const hold: Hold = {
    id: 'h-nell-1', childId: 'nell', span: held, heldAt: flag.at, because: { kind: 'child-flag', flagId: flag.id },
    fingerprints: events.filter((e) => e.minute >= held.from && e.minute < held.to).flatMap((e) => e.pictures).map((p) => ({ pictureId: p.id, sha256: p.sha256 })),
    reviewOn: '2026-12-29', renewedAt: null, released: null,
  };
  const gameIds = times('16:16', 12).map((at) => 'e-nell-' + at.replace(':', ''));
  const suggestion: Suggestion = {
    span: span('nell', '16:09', '16:28'), says: 'changed-part-way', changedAt: moment('16:16'), pictures: 19,
    reasons: [
      { kind: 'returned-to-schoolwork', text: 'Went back to the Rivers project twice before 16:16', eventIds: ['e-nell-1612', 'e-nell-1614'] },
      { kind: 'no-page-matches-topic', text: 'The last 12 pictures do not mention volcanoes', eventIds: gameIds },
      { kind: 'no-school-page', text: 'No school page was used in that part', eventIds: gameIds },
    ],
  };
  return {
    drawings, counted: counted(nellShots), allowance: 60,
    day: {
      childId: 'nell', childName: 'Nell', localDate: practiceDate, choices: suggestedChoices, events,
      labels: [say('nell', 'l-nell-1', '16:09', '16:28', 'homework', 'volcano poster')], suggestions: [suggestion],
      corrections: [], flags: [flag], holds: [hold], looks: [], putAway: 0, picturesBroken: false,
    },
  };
}

function kit(): Practice {
  const { events, drawings } = toEvents('kit', kitShots, []);
  return {
    drawings, counted: counted(kitShots), allowance: 30,
    day: {
      childId: 'kit', childName: 'Kit', localDate: practiceDate, choices: suggestedChoices, events,
      labels: [say('kit', 'l-kit-1', '17:05', '17:17', 'homework', null)],
      suggestions: [{
        span: span('kit', '17:05', '17:17'), says: 'cannot-tell', changedAt: null, pictures: 12,
        reasons: [{ kind: 'no-school-page', text: 'No school page was used', eventIds: ['e-kit-1705', 'e-kit-1716'] }],
      }],
      corrections: [], flags: [], holds: [], looks: [], putAway: 0, picturesBroken: false,
    },
  };
}
export const practiceDays = (): Practice[] => [nell(), kit()];

/** Whole-screen pictures, which the contract allows and nothing takes yet: one with its window named, one with no Chrome window. */
export function wholeScreenDays(): Practice[] {
  const [first, second] = practiceDays();
  const change = (event: StoredEvent, keepWindows: boolean): StoredEvent => ({
    ...event, windows: keepWindows ? event.windows : [], pictures: event.pictures.map((p) => ({ ...p, source: { kind: 'whole-screen', displayId: 'd1' } })),
  });
  second!.day.events = second!.day.events.map((e, i) => (i === 0 ? change(e, true) : i === 1 ? change(e, false) : e));
  return [second!, first!];
}
