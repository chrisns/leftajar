// "Worth a look", from review-a: every message by page, then homework claims nobody has answered. Calls for help are above it.
// Order is by kind, then time. A marked word never moves a line.
import { standingLabel, type Day, type Label, type PageMessages } from '#contract';
import { childrenShown, me, type App } from './app.ts';
import { messageButton } from './cards.ts';
import { button, h, icon } from './dom.ts';
import { answerOf, cleanTitle, howWordsWereRead, timeOf, unreadOn, type SeenRow } from './model.ts';
import { openViewer } from './viewer.ts';
import { saidBy } from './words.ts';

const MOST_LINES = 12;

export function worthALook(app: App): HTMLElement {
  const days = childrenShown(app).map((c) => app.days.get(c.id)!);
  const pages = days.flatMap((day) => day.messages.map((m) => pageCard(app, day, m)));
  const claims = days.flatMap((day) => openClaims(day).map((label) => claimLine(app, day, label)));
  const notRead = days.flatMap((day) => { const words = howWordsWereRead(day); return words ? [h('p', { class: 'warn' }, day.childName + ': ' + words + ' A message in one would not be listed here.')] : []; });
  return h('section', { class: 'worth', 'aria-label': 'Worth a look' },
    h('h2', {}, pages.length + claims.length > 0 ? 'Worth a look' : 'Nothing to list'),
    pages.length + claims.length === 0 && h('p', { class: 'soft' }, 'That is not an all clear. Pictures miss a lot, so still ask how the day was.'),
    pages, notRead,
    h('p', { class: 'soft' }, 'Chat in games and on other sites is often missed here, even when a picture shows it. So are words typed into a document itself, unless a computer read the picture and they look like “name: words”.'), claims);
}

function pageCard(app: App, day: Day, { page, rows, unreadableMinutes }: PageMessages): HTMLElement {
  const minute = new Map(day.events.map((e) => [e.id, e.minute]));
  const seen = rows.map((row): SeenRow => ({ row, eventIds: row.eventIds, from: minute.get(row.eventIds[0]!)!, gone: row.from === 'page' && row.noLongerOnPage })).sort((a, b) => a.from.localeCompare(b.from));
  const lines = seen.map((s) => messageButton(app, day.childId, day, s));
  const unread = unreadOn(day, page);
  return h('div', { class: 'messages' },
    h('h3', {}, icon('words'), day.childName + ', ' + cleanTitle(page)),
    lines.length === 0 && h('p', {}, 'No messages could be read here. There may be some.'),
    lines.slice(0, MOST_LINES),
    lines.length > MOST_LINES && h('details', {}, h('summary', {}, (lines.length - MOST_LINES) + ' more'), lines.slice(MOST_LINES)),
    unreadableMinutes > 0 && button('Some or all comments or chat could not be copied in ' + unreadableMinutes + (unreadableMinutes === 1 ? ' minute' : ' minutes') + ', so some may be missing. Look yourself.',
      () => { const first = unread[0] ?? day.events.find((e) => e.windows.some((w) => w.shown?.page.url === page.url)); if (first) openViewer(app, day.childId, first.id, new Set(unread.map((e) => e.id))); }, { class: 'link' }));
}

/** The child said "for school" and no parent has said anything. If nobody answers, nothing is taken. */
const openClaims = (day: Day): Label[] => day.labels.filter((l) => l.setBy.who === 'child' && l.label === 'homework'
  && standingLabel(day.labels, l.span.deviceId, l.span.from)?.id === l.id && answerOf(day.labels, null, l.span.deviceId, l.span.from)?.id === l.id
  && !day.labels.some((p) => p.setBy.who === 'parent' && p.span.deviceId === l.span.deviceId && p.span.from < l.span.to && l.span.from < p.span.to));

function claimLine(app: App, day: Day, label: Label): HTMLElement {
  return h('div', { class: 'claim' },
    h('p', {}, saidBy(app, day.childId, label) + ', ' + timeOf(label.span.from) + ' to ' + timeOf(label.span.to) + '. ' + (me(app) ? 'Nobody has answered.' : '')),
    button('See the pictures', () => {
      const at = [...document.querySelectorAll<HTMLElement>('[data-stretch]')].filter((x) => { const [child, from] = x.dataset['stretch']!.split(' '); return child === day.childId && from! <= label.span.from; }).at(-1);
      at?.scrollIntoView({ block: 'start' });
    }, { class: 'quiet' }));
}
