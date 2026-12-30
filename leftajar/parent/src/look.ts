import { clockAt, type DayNotes, type DayView, type LookRow } from '@leftajar/contract';
import { html, type Html } from './html.ts';
import { picture } from './pictures.ts';
import { siteOf } from './strips.ts';
import { count } from './words.ts';

/** What to look at first, and every message. The parent and the child are shown the same, in the same words. */

const kindTitles: Record<LookRow['kind'], string> = {
  flag: 'Flagged', messages: 'Messages', 'said-school': 'Marked for school', 'nobody-said': 'Not marked', new: 'New', 'at-random': 'Picked by chance', 'the-rest': 'Also that day',
};
type Options = { owner: string; /** The rows at the end, that are there only so that nothing is left out. */ showRest: boolean; /** On the child's own page: under the pictures, and shut until it is opened. */ child?: boolean };
type Found = DayNotes['messages'][number]['messages'][number];

export function drawLook(day: DayView, notes: DayNotes, { owner, showRest, child = false }: Options): Html | false {
  if (notes.toLookAt.length === 0 && notes.messages.length === 0 && !notes.searches?.length) return false;
  const [first, rest] = [notes.toLookAt.filter((r) => r.kind !== 'the-rest'), notes.toLookAt.filter((r) => r.kind === 'the-rest')];
  const zone = day.timeZone;
  const list = html`<p class="soft">${readingWords(notes)}</p>
    ${first.length > 0 && html`<ul>${first.map((row, i) => drawRow(row, day, owner, i))}</ul>`}
    ${notes.notShown.map(({ kind, rows }) => html`<p class="soft">${kindTitles[kind]}: ${rows} more, not shown here. They are in the pictures ${child ? 'above' : 'below'}.</p>`)}
    ${rest.length > 0 && (showRest ? html`<ul>${rest.map((row, i) => drawRow(row, day, owner, i))}</ul>` : html`<button class="quiet wide" data-do="look-rest" data-owner="${owner}">Show ${count(rest.length, 'more page')}</button>`)}
    ${notes.messages.length > 0 && html`<h3>Every message</h3>${notes.messages.map((page) => drawPage(page, notes, day, owner))}`}`;
  const searches = (notes.searches ?? []).map((s) => html`<p class="searched">${s.by} searched for “${s.words}” at ${clockAt(s.at, zone)}.</p>`);
  if (!child) return html`<section class="look" data-key="look" aria-label="To look at"><h3>To look at</h3>${list}${searches}</section>`;
  const listed = notes.toLookAt.length + notes.messages.length > 0;
  return html`<section class="look" data-key="look" aria-label="What your grown-ups look at first">${listed && html`<details data-key="look-list"><summary>${notes.messagesOff ? 'What your grown-ups look at first' : 'Messages, and what your grown-ups look at first'}</summary>
    ${!notes.messagesOff && html`<p>This list can have unkind words in it. You can open it with a grown-up.</p>`}${list}</details>`}${searches}</section>`;
}

/** Never lets a picture nobody has read pass for an empty one. */
function readingWords({ messagesOff, reading: { on, notReadYet, couldNotRead } }: DayNotes): string {
  if (messagesOff) return 'Messages are not copied or read, as agreed. Look at the pictures.';
  if (!on) return 'No computer reads the words in the pictures here. Look at the pictures.';
  const lines = [notReadYet > 0 && `${count(notReadYet, 'picture')} not read yet.`, couldNotRead > 0 && `${count(couldNotRead, 'picture')} could not be read.`].filter((l) => l !== false);
  return 'A computer at home reads the words in the pictures, and it misses some. Chat in games is not listed. ' + (lines.length > 0 ? lines.join(' ') : 'All of these have been read.');
}

/** The minute a picture belongs to, which is where the viewer stops. */
export function stopOf(day: DayView, pictureIds: readonly string[]): { deviceId: string; key: string; small: { id: string; size: 'small' | 'full' } } | null {
  for (const id of pictureIds) for (const { deviceId, minutes } of day.laptops) for (const m of minutes) for (const w of m.windows) {
    if (w.pictured && w.picture.id === id) return { deviceId, key: m.id, small: { id, size: w.picture.hasSmall ? 'small' : 'full' } };
  }
  return null;
}
const seePicture = (day: DayView, pictureIds: readonly string[], owner: string, at: string, inside: (small: { id: string; size: 'small' | 'full' }) => Html, name = ''): Html | false => {
  const stop = stopOf(day, pictureIds);
  return stop !== null && html`<button class="${name}" data-do="open" data-where="${owner}/${stop.deviceId}" data-stop="${stop.key}" aria-label="See the picture from ${at}">${inside(stop.small)}</button>`;
};

function drawRow(row: LookRow, day: DayView, owner: string, at: number): Html {
  const [from, to] = [clockAt(row.from, day.timeZone), clockAt(row.to, day.timeZone)];
  return html`<li data-key="${row.kind + row.from + row.deviceId + at}" data-kind="${row.kind}">${seePicture(day, row.pictureIds, owner, from, (small) => picture(small.id, small.size), 'frame')}
    <div><p><b>${kindTitles[row.kind]}</b> <small>${from} to ${to}</small></p><p>${row.why}</p></div></li>`;
}

function drawPage({ page, messages, notRead }: DayNotes['messages'][number], notes: DayNotes, day: DayView, owner: string): Html {
  return html`<div class="messages" data-key="${page.url + page.title}"><h4>${page.title || siteOf(page.url)}</h4>
    ${notRead > 0 && html`<p class="not-read">Not read in ${count(notRead, 'picture')}, so there may be more. Look at them.</p>`}
    ${messages.length > 0 && html`<ol>${messages.map((m) => drawMessage(m, notes, day, owner))}</ol>`}</div>`;
}

const messageKinds = { comment: 'Comment', reply: 'Reply', suggestion: 'Suggested change', chat: 'Chat' };
function drawMessage(m: Found, notes: DayNotes, day: DayView, owner: string): Html {
  const at = clockAt(m.first, day.timeZone);
  const see = seePicture(day, m.pictureIds, owner, at, () => html`See it`, 'quiet');
  if (m.from === 'picture') return html`<li><div><p>${m.line}</p><small>Read from a picture at ${at}, so nobody knows who wrote it.</small></div>${see}</li>`;
  const { author, text, timeShown, kind } = m.message;
  const listed = [...new Set(notes.marks.flatMap(({ because }) => (because.kind === 'listed-word' && because.message.text === text && because.message.author === author ? [because.word] : [])))];
  return html`<li><div><p><b>${author ?? 'No name shown'}</b></p><p>${text}</p>
    <small>${messageKinds[kind]}${timeShown && ', ' + timeShown}. In a picture from ${at}.${m.copies > 1 && ` There ${m.copies} times.`}${m.noLongerOnPage && ' Later it was not showing.'}</small>
    ${listed.length > 0 && html`<small class="listed">On the family's list: ${listed.join(', ')}</small>`}</div>${see}</li>`;
}
