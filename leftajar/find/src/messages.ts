import type { FoundMessage, PageMessages, Panel, PictureWords, Posted } from '@leftajar/contract';
import { mayHoldMessages, pageKey, type Moment, type Sight } from './day.ts';
import { namesHelp, plainWords, short } from './text.ts';

type Pictures = ReadonlyMap<string, PictureWords>;
type Line = Extract<PictureWords, { state: 'read' }>['lines'][number];
type FromPage = Extract<FoundMessage, { from: 'page' }>;
type FromPicture = Extract<FoundMessage, { from: 'picture' }>;
/** What the ranked list needs to know besides what is shown. */
export type Gathered = { found: PageMessages; /** Failed, or never sent. */ notRead: Sight[]; /** Read, but with replies folded away or too many to copy. */ inPart: Sight[] };

const panels = ({ words }: Sight): Panel[] => (words ? [words.comments, words.chat] : []);
/** The time is left out because the page rewrites it: "Today" becomes "Yesterday". */
const messageKey = (m: Posted): string => JSON.stringify([m.kind, m.author, m.text]);
/** Every message copied from this page at that moment. */
export const copied = (sight: Sight): Posted[] => panels(sight).flatMap((p) => (p.state === 'read' ? p.messages : []));

/**
 * The picture is read for messages unless the page said for certain what was showing. "Shut" is not certain: if Google renames
 * its comments our reader finds none and says shut, while the picture still shows them. Any site may turn out to hold messages.
 */
function pictureOf({ words, pictureId }: Sight, pictures: Pictures): Extract<PictureWords, { state: 'read' }> | null {
  if (words?.comments.state === 'read' && words.chat.state !== 'unreadable') return null;
  const seen = pictures.get(pictureId);
  return seen?.state === 'read' ? seen : null;
}
const linesIn = (sight: Sight, pictures: Pictures): string[] =>
  linesUnderATime(pictureOf(sight, pictures)?.lines ?? [], sight.words?.comments.state === 'shut');
/** Lines found in a picture are never the whole of it, so that picture counts as not read. */
function failed(sight: Sight, pictures: Pictures): boolean {
  if (linesIn(sight, pictures).length > 0) return true;
  // A line left out for naming a help service may have been a threat. Not on a page about help, which nobody is sent to look at.
  if (pictureOf(sight, pictures)?.leftOut && !namesHelp(sight.page.title)) return true;
  return sight.words ? panels(sight).some((p) => p.state === 'unreadable') : mayHoldMessages(sight.page);
}

/** Every message seen, by page, in the order it was first seen. A person reads them: nothing is left out for looking harmless. */
export function gatherMessages(moments: readonly Moment[], pictures: Pictures): Gathered[] {
  const pages = Map.groupBy(moments.flatMap((m) => m.sights), (s) => pageKey(s.page));
  return [...pages.values()].flatMap((sights): Gathered[] => {
    const notRead = sights.filter((s) => failed(s, pictures));
    const messages = [...Map.groupBy(sights, (s) => s.deviceId).values()].flatMap((mine) => messagesOn(mine, pictures))
      .sort((a, b) => Date.parse(a.first) - Date.parse(b.first));
    if (messages.length === 0 && notRead.length === 0) return [];
    const inPart = sights.filter((s) => panels(s).some((p) => p.state === 'read' && p.cutShort));
    return [{ found: { page: sights.at(-1)!.page, messages, notRead: notRead.length }, notRead, inPart }];
  });
}

/** One page on one laptop. */
function messagesOn(sights: readonly Sight[], pictures: Pictures): FoundMessage[] {
  const page = new Map<string, FromPage>();
  const picture = new Map<string, FromPicture>();
  const start = ({ deviceId, pictureId, at }: Sight) => ({ deviceId, pictureIds: [pictureId], first: at, last: at });
  const again = (row: FoundMessage, { pictureId, at }: Sight): void => {
    row.last = at;
    if (!row.pictureIds.includes(pictureId)) row.pictureIds.push(pictureId);
  };
  for (const sight of sights) {
    const here = new Map<string, number>();
    for (const message of copied(sight)) {
      const key = messageKey(message);
      const copies = (here.get(key) ?? 0) + 1;
      here.set(key, copies);
      const row = page.get(key) ?? { ...start(sight), from: 'page', message, copies: 1, noLongerOnPage: false };
      again(row, sight);
      row.copies = Math.max(row.copies, copies);
      row.noLongerOnPage = false;
      page.set(key, row);
    }
    // Only a full, successful read can show that a message has gone. Shut, unreadable or cut short proves nothing.
    if (sight.words) for (const [key, row] of page) {
      const panel = row.message.kind === 'chat' ? sight.words.chat : sight.words.comments;
      if (panel.state === 'read' && !panel.cutShort && !here.has(key)) row.noLongerOnPage = true;
    }
    for (const line of linesIn(sight, pictures)) {
      const key = plainWords(line).join(' ');
      if (key === '') continue;
      const row = picture.get(key) ?? { ...start(sight), from: 'picture', line };
      again(row, sight);
      picture.set(key, row);
    }
  }
  const known = new Set([...page.values()].map((row) => plainWords(row.message.text).join(' ')));
  return [...page.values(), ...[...picture].filter(([key]) => !known.has(key)).map(([, row]) => row)];
}

// With a dot it needs "am" or "pm": "6.00" alone was a price in a shop, and the words under it were listed as a message.
const time = /\b\d{1,2}(?::\d\d\b(?:\s*[ap]\.?m\.?)?|\.\d\d\s*[ap]\.?m\.?)(\s*,?\s*(today|yesterday|\d{1,2} \p{L}{3,9}|\p{L}{3,9} \d{1,2}))?$/iu;
/** The whole line is a time, with at most a day or date either side. "The train left at 4:15" and "Lunch 12:30" are not. */
const onlyTime = new RegExp(String.raw`^[^\p{L}\d]*(?:(?:today|yesterday|\d{1,2} \p{L}{3,9}|\p{L}{3,9} \d{1,2})\s*,?\s*)?${time.source}`, 'iu');
/**
 * A message in a picture is the text just under a time such as "4:04 PM Today", starting at the same left edge. Without this
 * rule the whole document would be listed as messages. Tried only on invented pages, so a real Google page may defeat it.
 * Where the copier said the comments are shut, the words around are mostly the child's own, so the time must stand alone.
 */
export const linesUnderATime = (lines: readonly Line[], alone = false): string[] =>
  underATime(lines, alone).map((block) => short(block.map((l) => l.text).join(' ').trim())).filter((text) => text !== '');
export function underATime(lines: readonly Line[], alone = false): Line[][] {
  const isTime = (line: Line): boolean => (alone ? onlyTime : time).test(line.text) && line.text.split(/\s+/).length <= 7;
  const out: Line[][] = [];
  for (const heading of lines.filter(isTime)) {
    const block: Line[] = [];
    for (const line of lines.filter((l) => l.y > heading.y && Math.abs(l.x - heading.x) <= 1.5 * heading.height)) {
      const gap = line.y - (block.at(-1) ?? heading).y;
      if (isTime(line)) {
        // The line just above a time is a name, but only where the time stands alone: in "Ada 16:41" the name is already there.
        const alone = /^\s*(?:(?:today|yesterday|\d{1,2} \p{L}{3,9}|\p{L}{3,9} \d{1,2})\s*,?\s*)?\b\d{1,2}[:.]\d\d(?:\s*[ap]\.?m\.?)?(?:\s*,?\s*(?:today|yesterday|\d{1,2} \p{L}{3,9}|\p{L}{3,9} \d{1,2}))?$/iu;
        if (gap <= 3 * heading.height && alone.test(line.text)) block.pop();
        break;
      }
      if (gap > (block.length === 0 ? 4 : 3) * heading.height) break;
      block.push(line);
    }
    out.push(block);
  }
  return out;
}
