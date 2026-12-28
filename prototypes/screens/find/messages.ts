import {
  mayHaveComments, messageKey, minutesBetween, pageKey, type MessageRow, type PageMessages, type PageText, type PostedMessage, type StoredEvent, type WindowOnScreen,
} from '#contract';
import { plainWords, type Line, type WordsByPicture } from './text.ts';

/** As long as the contract lets a line be. */
const LONGEST_LINE = 5000;
type Shown = NonNullable<WindowOnScreen['shown']>;
/** text is null when the laptop did not copy it: copying is off, or it is not a page we know how to read. */
type Sight = { event: StoredEvent; shown: Shown; text: PageText | null };
type FromPage = Extract<MessageRow, { from: 'page' }>;
type FromPicture = Extract<MessageRow, { from: 'picture' }>;

const channels = (text: PageText | null) => (text ? [text.comments, text.chat] : []);
/** Chat sits in its own panel. The other kinds share the comments panel. */
const channelOf = (text: PageText, message: PostedMessage) => (message.kind === 'chat' ? text.chat : text.comments);
/** Read whole, so nothing on show can be missing from it. "Shut" is not certain: if Google renames its comments our reader finds none and says shut. */
const readWhole = (text: PageText | null): boolean => text !== null && channels(text).every((c) => c.state === 'read' && !c.cutShort);
/** Lines in the picture that look like messages and were not copied from the page. */
const linesIn = (sight: Sight, words: WordsByPicture, childName: string): string[] => {
  const seen = readWhole(sight.text) ? undefined : words.get(sight.shown.pictureId);
  if (seen?.state !== 'read') return [];
  const copied = channels(sight.text).flatMap((c) => (c.state === 'read' ? c.messages.map((m) => plainWords(m.text).join(' ')) : []));
  const typed = mayHaveComments(sight.shown.page) ? talkInThePage(seen.lines, childName) : [];
  return [...linesUnderATime(seen.lines), ...typed].filter((line) => !copied.some((text) => sameWords(plainWords(line).join(' '), text)));
};
const failedToRead = (sight: Sight, words: WordsByPicture, childName: string): boolean => (sight.text === null ? mayHaveComments(sight.shown.page)
  : channels(sight.text).some((c) => c.state === 'unreadable' || (c.state === 'read' && c.cutShort)) || linesIn(sight, words, childName).length > 0);
/** Minutes where a page's words were not copied, or cannot be trusted. The parent is told to look at the picture. */
export const textFailed = (event: StoredEvent, page: Shown['page'], words: WordsByPicture, childName: string): boolean =>
  event.windows.some(({ shown }) => shown && pageKey(shown.page) === pageKey(page) && failedToRead({ event, shown, text: shown.text }, words, childName));
export const inOrder = (events: readonly StoredEvent[]): StoredEvent[] => [...events].sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));

/** Every message seen, by page, in the order it was first seen. A person reads them: nothing is left out for looking harmless. */
export function gatherMessages(events: readonly StoredEvent[], words: WordsByPicture, childName: string): PageMessages[] {
  const pages = new Map<string, Sight[]>();
  for (const event of inOrder(events)) for (const { shown } of event.windows) {
    if (!shown) continue;
    const key = pageKey(shown.page);
    pages.set(key, [...(pages.get(key) ?? []), { event, shown, text: shown.text }]);
  }
  const out: PageMessages[] = [];
  for (const sights of pages.values()) {
    const failed = new Set(sights.filter((s) => failedToRead(s, words, childName)).map(({ event }) => event.deviceId + ' ' + event.minute));
    const rows = [...new Set(sights.map((s) => s.event.deviceId))].flatMap((id) => rowsFor(sights.filter((s) => s.event.deviceId === id), words, childName));
    if (rows.length === 0 && failed.size === 0) continue;
    rows.sort((a, b) => minutesBetween(b.firstMinute, a.firstMinute));
    out.push({ page: sights.at(-1)!.shown.page, rows, unreadableMinutes: failed.size });
  }
  return out;
}

function rowsFor(sights: readonly Sight[], words: WordsByPicture, childName: string): MessageRow[] {
  const page = new Map<string, FromPage>();
  const picture = new Map<string, FromPicture>();
  const start = (event: StoredEvent) => ({ deviceId: event.deviceId, eventIds: [event.id], firstMinute: event.minute, lastMinute: event.minute });
  const again = (row: MessageRow, event: StoredEvent): void => {
    row.lastMinute = event.minute;
    if (!row.eventIds.includes(event.id)) row.eventIds.push(event.id);
  };
  for (const sight of sights) {
    const { event, text } = sight;
    const copies = new Map<string, number>();
    for (const message of channels(text).flatMap((c) => (c.state === 'read' ? c.messages : []))) {
      const key = messageKey(message);
      copies.set(key, (copies.get(key) ?? 0) + 1);
      const row = page.get(key) ?? { ...start(event), from: 'page', message, copies: 1, noLongerOnPage: false };
      again(row, event);
      row.copies = Math.max(row.copies, copies.get(key)!);
      row.noLongerOnPage = false;
      page.set(key, row);
    }
    // Only a full, successful read can show that a message has gone. Shut, unreadable or cut short proves nothing.
    if (text) for (const [key, row] of page) {
      const channel = channelOf(text, row.message);
      if (channel.state === 'read' && !channel.cutShort && !copies.has(key) && !row.eventIds.includes(event.id)) row.noLongerOnPage = true;
    }
    for (const line of linesIn(sight, words, childName)) {
      const key = plainWords(line).join(' ');
      if (key === '') continue;
      const row = picture.get(key) ?? { ...start(event), from: 'picture', line: line.length > LONGEST_LINE ? line.slice(0, LONGEST_LINE - 1) + '…' : line };
      again(row, event);
      picture.set(key, row);
    }
  }
  // A minute whose text failed may show again what another minute copied.
  const copied = [...page.values()].map((row) => plainWords(row.message.text).join(' '));
  return [...page.values(), ...[...picture].filter(([key]) => !copied.some((text) => sameWords(key, text))).map(([, row]) => row)];
}

/** A picture may show only part of a message, and one letter in ten may be misread. Short ones must match exactly: "i like u" is not "i hate u". */
function sameWords(seen: string, copied: string): boolean {
  if (seen === copied) return true;
  if (seen.length < 12) return false;
  if ((' ' + copied + ' ').includes(' ' + seen + ' ')) return true;
  const most = Math.floor(seen.length / 12);
  return Math.abs(seen.length - copied.length) <= most && lettersApart(seen, copied) <= most;
}
function lettersApart(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next.push(Math.min(next[j - 1]! + 1, row[j]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)));
    row = next;
  }
  return row.at(-1)!;
}

// With a dot it needs "am" or "pm": "6.00" alone was a price in a shop, and the words under it were listed as a message.
const time = /\b\d{1,2}(?::\d\d\b(?:\s*[ap]\.?m\.?)?|\.\d\d\s*[ap]\.?m\.?)(\s*,?\s*(today|yesterday|\d{1,2} \p{L}{3,9}|\p{L}{3,9} \d{1,2}))?$/iu;
/** "see you at 3:30" ends in a time but is not a heading. A name never ends in one of these. */
const joins = /(^|\s)(at|by|till|until|from|before|after|around|about|to|for|is|its|and|or|than|since|@)\s*$/i;
type Heading = { line: Line; /** Nothing but a time, so the line above it is a name. */ bare: boolean };
function headingOf(line: Line): Heading | null {
  const found = time.exec(line.text);
  if (!found) return null;
  const before = line.text.slice(0, found.index).trim();
  return before.split(/\s+/).length > 4 || joins.test(before) ? null : { line, bare: before === '' };
}
/**
 * A message in a picture is the text just under a time such as "4:04 PM Today", starting at the same left edge. Without this
 * rule the whole document would be listed as messages. Tried only on invented pages, so a real Google page may defeat it.
 * Where a line could be a message or a heading it is taken for a message: a stray line costs less than a lost one.
 */
export function linesUnderATime(lines: readonly Line[]): string[] {
  const out: string[] = [], used = new Set<Line>();
  for (const line of [...lines].sort((a, b) => a.y - b.y)) {
    const heading = used.has(line) ? null : headingOf(line);
    if (!heading) continue;
    const { x, height } = line, block: Line[] = [];
    for (const next of lines.filter((l) => l.y > line.y && Math.abs(l.x - x) <= 1.5 * height)) {
      const above = block.at(-1), gap = next.y - (above ?? line).y;
      if (gap > (above ? 5 : 4) * height) break; // 5 leaves room for a blank line inside a message
      if (above && gap > 2 * height && Math.abs(next.x - above.x) > height / 2) break; // and after one, the same left edge
      const other = headingOf(next);
      // The first line under a time is what was said, even if that ends in a time itself.
      if (above && other && !(other.bare && joins.test(above.text))) {
        if (other.bare && gap <= 3 * height) block.pop(); // the line just above a bare time is a name
        break;
      }
      block.push(next);
    }
    for (const l of block) used.add(l);
    const text = block.map((l) => l.text).join(' ').trim();
    if (text !== '') out.push(text);
  }
  return out;
}

/**
 * Children also talk by typing in the document itself, as "linden: go away". Listed only when it is plainly two people: one of
 * them speaks twice, or one is this child. Talk with no names cannot be told from homework, so the page says it is not listed.
 */
function talkInThePage(lines: readonly Line[], childName: string): string[] {
  const said = lines.flatMap(({ text }) => { const m = /^([\p{L}\p{N}_.]{1,20}(?: [\p{L}\p{N}_.]{1,20})?)\s?[:>]\s?(?=\S*\p{L})/u.exec(text); return m ? [{ who: m[1]!.toLowerCase(), text }] : []; });
  const people = new Set(said.map((s) => s.who)), child = childName.toLowerCase().split(' ')[0]!;
  return people.size > 1 && (people.size < said.length || [...people].some((p) => p.split(' ')[0] === child)) ? said.map((s) => s.text) : [];
}
