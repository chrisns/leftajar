// One invented afternoon for an invented child. Nothing here is a real person, page or picture.
// Safe in a browser. The picture files themselves are in ./pictures, and #fixtures/uploads (Node only) has their bytes.
import {
  addMinutes, describePage, groupIntoSessions, suggestedChoices,
  type CaptureEvent, type Channel, type Day, type Page, type PageText, type Picture, type PostedMessage, type StoredEvent,
} from '#contract';
import { pictureFacts } from './pictures.generated.ts';

export const childId = 'nell';
export const deviceId = 'laptop-1';
export const localDate = '2026-12-15';

export type PictureName = keyof typeof pictureFacts;

const page = (url: string, title: string): Page => {
  const made = describePage(url, title);
  if (!made) throw new Error('Not a web page: ' + url);
  return made;
};
export const pages = {
  rivers: page('https://docs.google.com/document/d/invented-rivers/edit?tab=t.0', 'Rivers project - Google Docs'),
  volcano: page('https://volcanofacts.example/inside', 'Inside a volcano'),
  game: page('https://blockgames.example/lava-castle', 'Lava castle'),
};

const linden: PostedMessage = { kind: 'comment', author: 'Linden Example', timeShown: '4:04 PM Today', text: 'your part is rubbish, go away' };
const nell: PostedMessage = { kind: 'reply', author: 'Nell Example', timeShown: '4:05 PM Today', text: 'that is not kind' };
const read = (...messages: PostedMessage[]): Channel => ({ state: 'read', messages, cutShort: false });
const docText = (comments: Channel): PageText => ({ comments, chat: { state: 'panel-shut' } });

type Shot = { at: string; picture: PictureName; page: Page; text?: PageText; beside?: 'grey-box' };
/**
 * Missing minutes are what the server sees, so the reason is given only here:
 * 16:07 a help site, 16:08 a failed capture, 16:23 to 16:38 the lid was shut.
 */
const shots: Shot[] = [
  { at: '16:02', picture: 'doc-quiet', page: pages.rivers, text: docText(read()) },
  { at: '16:03', picture: 'doc-quiet', page: pages.rivers, text: docText({ state: 'unreadable' }) },
  { at: '16:04', picture: 'doc-comment', page: pages.rivers, text: docText(read(linden)) },
  { at: '16:05', picture: 'doc-reply', page: pages.rivers, text: docText(read(linden, nell)) },
  { at: '16:06', picture: 'doc-after', page: pages.rivers, text: docText(read(nell)) },
  ...['16:09', '16:10', '16:11'].map((at): Shot => ({ at, picture: 'volcano', page: pages.volcano })),
  { at: '16:12', picture: 'doc-after', page: pages.rivers, text: docText(read(nell)) },
  { at: '16:13', picture: 'volcano-half', page: pages.volcano, beside: 'grey-box' },
  { at: '16:14', picture: 'doc-after', page: pages.rivers, text: docText(read(nell)) },
  { at: '16:15', picture: 'volcano', page: pages.volcano },
  ...['16:16', '16:17', '16:18', '16:19', '16:20', '16:21'].map((at): Shot => ({ at, picture: 'game', page: pages.game })),
  ...['16:39', '16:40', '16:41'].map((at): Shot => ({ at, picture: 'volcano', page: pages.volcano })),
];

const moment = (time: string): string => `${localDate}T${time}:00Z`;
const eventId = (time: string): string => 'e-' + time.replace(':', '');
const pictureId = (time: string): string => 'p-' + time.replace(':', '');

function toEvent(shot: Shot): CaptureEvent {
  const facts = pictureFacts[shot.picture];
  const takenAt = `${localDate}T${shot.at}:30.200Z`;
  const picture: Picture = {
    id: pictureId(shot.at), source: { kind: 'window' }, takenAt, mime: 'image/jpeg', ...facts,
  };
  const box = { x: 0, y: 0, width: facts.width, height: 768 };
  return {
    id: eventId(shot.at), why: 'timer', minute: moment(shot.at), takenAt, localDate, note: null, pictures: [picture],
    windows: [
      { windowId: 1, displayId: 'd1', box, front: true, shown: { page: shot.page, pictureId: picture.id, text: shot.text ?? null, openedFrom: null } },
      ...(shot.beside ? [{ windowId: 2, displayId: 'd1', box: { ...box, x: 683 }, front: false, shown: null }] : []),
    ],
    alsoOpen: shot.page === pages.rivers ? [] : [{ page: pages.rivers, onScreen: false }],
  };
}

/** An Android app was in front. No picture, and the one kind of minute that says why. */
const outsideChrome: CaptureEvent = {
  id: eventId('16:22'), why: 'timer', minute: moment('16:22'), takenAt: `${localDate}T16:22:30.200Z`, localDate,
  note: 'outside-chrome', pictures: [], windows: [], alsoOpen: [],
};

/** What the laptop makes, in order. */
export const captured: CaptureEvent[] = [...shots.map(toEvent), outsideChrome].sort((a, b) => a.minute.localeCompare(b.minute));
/** Which file in ./pictures belongs to a picture id: "p-1604" is "doc-comment". */
export const pictureNameOf = new Map<string, PictureName>(shots.map((shot) => [pictureId(shot.at), shot.picture]));

export const events: StoredEvent[] = captured.map((event) => ({ ...event, deviceId, receivedAt: new Date(Date.parse(event.takenAt) + 900).toISOString() }));

const span = (from: string, to: string) => ({ deviceId, from: moment(from), to: moment(to) });
const sighting = (from: string, times: string[]) => ({
  deviceId, eventIds: times.map(eventId), firstMinute: moment(from), lastMinute: moment(times.at(-1)!),
});

/**
 * The finished day, as the review pages receive it. Sessions come from the contract's own rule. Messages, suggestion,
 * highlight and hold are written by hand: they show the shape, and prove nothing about the code that will make them.
 */
export const day: Day = {
  childId, childName: 'Nell', localDate, choices: suggestedChoices,
  sessions: groupIntoSessions(events), events,
  messages: [{
    page: pages.rivers, unreadableMinutes: 1,
    rows: [
      { ...sighting('16:04', ['16:04', '16:05']), from: 'page', message: linden, copies: 1, noLongerOnPage: true },
      { ...sighting('16:05', ['16:05', '16:06', '16:12', '16:14']), from: 'page', message: nell, copies: 1, noLongerOnPage: false },
    ],
  }],
  highlights: [{ eventId: eventId('16:04'), windowId: 1, because: { kind: 'listed-word', word: 'rubbish', message: linden } }],
  labels: [
    { id: 'l-1', childId, span: span('16:09', '16:22'), label: 'homework', at: '2026-12-15T16:10:00Z', setBy: { who: 'child', words: 'volcano poster' } },
    { id: 'l-2', childId, span: span('16:09', '16:16'), label: 'homework', at: '2026-12-15T18:10:00Z', setBy: { who: 'parent', name: 'Jo' } },
    { id: 'l-3', childId, span: span('16:16', '16:22'), label: 'personal', at: '2026-12-15T18:10:20Z', setBy: { who: 'parent', name: 'Jo' } },
    { id: 'l-4', childId, span: span('16:39', '16:42'), label: 'personal', at: '2026-12-15T16:39:40Z', setBy: { who: 'child', words: null } },
  ],
  suggestions: [{
    span: span('16:09', '16:22'), says: 'changed-part-way', changedAt: moment('16:16'), pictures: 13,
    reasons: [
      { kind: 'no-page-matches-topic', text: 'The last 6 pictures do not mention volcanoes', eventIds: ['16:16', '16:17', '16:18', '16:19', '16:20', '16:21'].map(eventId) },
      { kind: 'no-school-page', text: 'No school page was used in that part', eventIds: ['16:16', '16:17', '16:18', '16:19', '16:20', '16:21'].map(eventId) },
    ],
  }],
  corrections: [{
    id: 'c-1', childId, span: span('16:09', '16:16'), labelId: 'l-2', kind: 'give-back', minutes: 5, appliesOn: localDate,
    suggestionShown: null, by: 'Jo', at: '2026-12-15T18:11:00Z',
  }],
  flags: [{
    id: 'f-1', childId, deviceId, minute: moment('16:06'), at: '2026-12-15T16:06:50Z',
    raisedBy: { who: 'child', what: 'someone-was-horrible', pictureId: pictureId('16:04') }, seen: { by: 'Jo', at: '2026-12-15T16:09:00Z' },
  }],
  holds: [{
    id: 'h-1', childId, span: { deviceId, from: addMinutes(moment('16:06'), -10), to: addMinutes(moment('16:06'), 6) },
    heldAt: '2026-12-15T16:06:51Z', because: { kind: 'child-flag', flagId: 'f-1' },
    fingerprints: captured.flatMap((event) => event.pictures).filter((p) => p.takenAt < moment('16:12')).map((p) => ({ pictureId: p.id, sha256: p.sha256 })),
    reviewOn: '2026-12-29', renewedAt: null, released: null,
  }],
  looks: [{ id: 'k-1', childId, by: 'Jo', at: '2026-12-15T16:09:00Z', day: localDate, what: 'looked' }],
  putAway: 0, picturesBroken: false,
};
