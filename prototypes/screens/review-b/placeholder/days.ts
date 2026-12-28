// More invented days in the contract's shape: a second child, and a busier day so scrubbing is tried on more than 20 pictures.
// Nell's own Tuesday is #fixtures, unchanged. Messages, highlights, labels and suggestions here are written by hand.
import {
  addMinutes, describePage, groupIntoSessions, suggestedChoices,
  type CaptureEvent, type Channel, type Day, type Label, type Page, type PostedMessage, type StoredEvent,
} from '#contract';
import { day as nellTuesday, pages as fixturePages, pictureNameOf } from '#fixtures';
import { pictureFacts } from '../../fixtures/pictures.generated.ts';
import { moreFacts } from './pictures.generated.ts';

const facts = { ...pictureFacts, ...moreFacts };
export type AnyPicture = keyof typeof facts;
/** Picture id to file name, for the server that hands them out. */
export const fileOf = new Map<string, AnyPicture>(pictureNameOf);

const page = (url: string, title: string): Page => {
  const made = describePage(url, title);
  if (!made) throw new Error('Not a web page: ' + url);
  return made;
};
const pages = {
  report: page('https://docs.google.com/document/d/invented-vikings/edit', 'Vikings report - Google Docs'),
  longships: page('https://historycorner.example/viking-longships', 'Viking longships'),
  tudor: page('https://docs.google.com/document/d/invented-tudor/edit', 'Tudor town - Google Docs'),
  otters: page('https://www.youtube.com/watch?v=inventOtters', 'Otters being silly for ten minutes - YouTube'),
  tables: page('https://timestables.example/practice', 'Times tables practice'),
  hamsters: page('https://smallpets.example/hamsters', 'Looking after a hamster'),
  penguins: page('https://penguindressup.example/play', 'Penguin dress up'),
};
const say = (author: string, timeShown: string, text: string): PostedMessage => ({ kind: 'comment', author, timeShown, text });
const joke = say('Wren Example', '5:22 PM Today', 'haha you idiot, see you at swimming');
const voted = say('Linden Example', '5:26 PM Today', 'we voted');
const better = say('Linden Example', '5:27 PM Today', 'its better when you are not here');
const read = (...messages: PostedMessage[]): Channel => ({ state: 'read', messages, cutShort: false });

/** from, how many minutes, which picture, which page, and the comments panel if it is a document. */
type Run = [from: string, minutes: number, picture: AnyPicture, page: Page, comments?: Channel];

function build(child: string, deviceId: string, date: string) {
  const at = (time: string): string => `${date}T${time}:00Z`;
  const key = (minute: string): string => child + minute.slice(5, 16).replace(/[-T:]/g, '');
  const event = ([from, , picture, shownPage, comments]: Run, i: number): CaptureEvent => {
    const minute = addMinutes(at(from), i);
    const takenAt = minute.replace(':00Z', ':30.200Z');
    const pictureId = 'p-' + key(minute);
    fileOf.set(pictureId, picture);
    return {
      id: 'e-' + key(minute), why: 'timer', minute, takenAt, localDate: date, note: null, alsoOpen: [],
      pictures: [{ id: pictureId, source: { kind: 'window' }, takenAt, mime: 'image/jpeg', ...facts[picture] }],
      windows: [{
        windowId: 1, displayId: 'd1', box: { x: 0, y: 0, width: 1366, height: 768 }, front: true,
        shown: { page: shownPage, pictureId, text: comments ? { comments, chat: { state: 'panel-shut' } } : null, openedFrom: null },
      }],
    };
  };
  const captured = (runs: Run[]): CaptureEvent[] => runs.flatMap((run) => Array.from({ length: run[1] }, (_, i) => event(run, i)));
  const outside = (time: string): CaptureEvent => ({
    id: 'e-' + key(at(time)), why: 'timer', minute: at(time), takenAt: at(time).replace(':00Z', ':30.200Z'), localDate: date,
    note: 'outside-chrome', pictures: [], windows: [], alsoOpen: [],
  });
  const stored = (events: CaptureEvent[]): StoredEvent[] => events
    .map((e) => ({ ...e, deviceId, receivedAt: new Date(Date.parse(e.takenAt) + 900).toISOString() }))
    .sort((a, b) => a.minute.localeCompare(b.minute));
  const ids = (from: string, n: number): string[] => Array.from({ length: n }, (_, i) => 'e-' + key(addMinutes(at(from), i)));
  const span = (from: string, to: string) => ({ deviceId, from: at(from), to: at(to) });
  const said = (from: string, to: string, label: Label['label'], words: string | null): Label =>
    ({ id: 'l-' + key(at(from)), childId: child, span: span(from, to), label, at: at(from), setBy: { who: 'child', words } });
  const day = (childName: string, events: StoredEvent[], rest: Partial<Day>): Day => ({
    childId: child, childName, localDate: date, choices: suggestedChoices, sessions: groupIntoSessions(events), events,
    messages: [], highlights: [], labels: [], suggestions: [], corrections: [], flags: [], holds: [], looks: [], putAway: 0, picturesBroken: false, ...rest,
  });
  return { at, captured, outside, stored, ids, span, said, day };
}

const nm = build('nell', 'laptop-1', '2026-12-14');
const nellMonday = nm.day('Nell', nm.stored([
  ...nm.captured([
    ['16:32', 7, 'vikings-report', pages.report, read()], ['16:39', 6, 'longships', pages.longships],
    ['16:45', 3, 'vikings-report', pages.report, read()], ['16:48', 8, 'longships', pages.longships],
    ['16:56', 7, 'vikings-report-more', pages.report, read()], ['17:05', 9, 'otters', pages.otters],
    ['17:20', 2, 'tudor-quiet', pages.tudor, read()], ['17:22', 5, 'tudor-joke', pages.tudor, read(joke)],
    ['17:27', 8, 'tudor-unkind', pages.tudor, read(joke, voted, better)],
    ['17:37', 15, 'game', fixturePages.game], ['17:55', 4, 'game', fixturePages.game],
  ]),
  ...['17:52', '17:53', '17:54'].map(nm.outside),
]), {
  labels: [nm.said('16:32', '17:14', 'homework', 'viking longships')],
  suggestions: [{
    span: nm.span('16:32', '17:14'), says: 'changed-part-way', changedAt: nm.at('17:05'), pictures: 40,
    reasons: [
      { kind: 'returned-to-schoolwork', text: 'Went back to the Vikings report twice', eventIds: [...nm.ids('16:45', 3), ...nm.ids('16:56', 7)] },
      { kind: 'no-page-matches-topic', text: 'The last 9 pictures do not mention longships', eventIds: nm.ids('17:05', 9) },
      { kind: 'no-school-page', text: 'No school page was used in that part', eventIds: nm.ids('17:05', 9) },
    ],
  }],
  messages: [{
    page: pages.tudor, unreadableMinutes: 0,
    rows: [
      { from: 'page', deviceId: 'laptop-1', eventIds: [...nm.ids('17:22', 5), ...nm.ids('17:27', 8)], firstMinute: nm.at('17:22'), lastMinute: nm.at('17:34'), message: joke, copies: 1, noLongerOnPage: false },
      ...[voted, better].map((message) => ({
        from: 'page' as const, deviceId: 'laptop-1', eventIds: nm.ids('17:27', 8), firstMinute: nm.at('17:27'), lastMinute: nm.at('17:34'), message, copies: 1, noLongerOnPage: false,
      })),
    ],
  }],
  // The joke is marked and the unkind line is not. That is how word lists really behave.
  highlights: [{ eventId: nm.ids('17:22', 1)[0]!, windowId: 1, because: { kind: 'listed-word', word: 'idiot', message: joke } }],
});

const km = build('kit', 'laptop-2', '2026-12-14');
const kitMonday = km.day('Kit', km.stored(km.captured([
  ['17:00', 13, 'tables', pages.tables], ['17:13', 19, 'penguins', pages.penguins],
])), {
  labels: [km.said('17:13', '17:32', 'homework', null)],
  suggestions: [{
    span: km.span('17:13', '17:32'), says: 'cannot-tell', changedAt: null, pictures: 19,
    reasons: [{ kind: 'no-school-page', text: 'No school page was used in that part', eventIds: km.ids('17:13', 19) }],
  }],
  highlights: [{ eventId: km.ids('17:13', 1)[0]!, windowId: 1, because: { kind: 'new-site', site: 'penguindressup.example' } }],
});

const kt = build('kit', 'laptop-2', '2026-12-15');
const kitTuesday = kt.day('Kit', kt.stored(kt.captured([
  ['16:10', 14, 'tables', pages.tables], ['16:31', 16, 'hamsters', pages.hamsters],
  ['16:47', 5, 'penguins', pages.penguins], ['16:54', 15, 'penguins', pages.penguins],
])), {
  labels: [kt.said('16:31', '16:47', 'personal', null)],
  flags: [{
    id: 'f-kit', childId: 'kit', deviceId: 'laptop-2', minute: kt.at('17:05'), at: '2026-12-15T17:05:40Z',
    raisedBy: { who: 'child', what: 'saw-something-upsetting', pictureId: null }, seen: null,
  }],
  holds: [{
    id: 'h-kit', childId: 'kit', span: kt.span('16:55', '17:11'), heldAt: '2026-12-15T17:05:41Z', because: { kind: 'child-flag', flagId: 'f-kit' },
    fingerprints: [], reviewOn: '2026-12-29', renewedAt: null, released: null,
  }],
});

export const days: Day[] = [nellTuesday, kitTuesday, nellMonday, kitMonday];
/** Still on Nell's laptop. Only her own page can know about these. */
export const waiting = new Map<string, CaptureEvent[]>([
  ['nell', build('nell', 'laptop-1', '2026-12-15').captured([['17:41', 3, 'longships', pages.longships]])],
  ['kit', []],
]);
export const household = {
  children: [{ id: 'nell', name: 'Nell', reader: 'older' as const }, { id: 'kit', name: 'Kit', reader: 'younger' as const }],
  parents: ['Jo', 'Mal'], grown: 'Mum or Dad', days: ['2026-12-14', '2026-12-15'], now: '2026-12-15T18:30:00Z',
};
