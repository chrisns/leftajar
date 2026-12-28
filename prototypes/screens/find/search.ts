import { pageKey, type FamilyChoices, type Output, type StoredEvent } from '#contract';
import { inOrder } from './messages.ts';
import { namesHelp, plainWords, type WordsByPicture } from './text.ts';

export type Found = Output<'search'>;
export const MOST_FOUND = 100;

/**
 * Lines with every word asked for, in messages, page names and words read from pictures. A word matches from its start, so
 * "volcan" finds "volcanoes". Each line is given once for each page and day. Reads through everything: a week is a few megabytes.
 * Throws unless the parents have turned search on. The store writes the Look that tells the child.
 */
export function searchWords(asked: string, events: readonly StoredEvent[], words: WordsByPicture, choices: FamilyChoices): { found: Found; more: boolean } {
  if (!choices.maySearch) throw new Error('Searching the words is turned off');
  const wanted = plainWords(asked);
  if (wanted.length === 0) throw new Error('Nothing to search for');
  const found: Found = [];
  const done = new Set<string>();
  for (const event of inOrder(events)) for (const { shown } of event.windows) {
    if (!shown) continue;
    const seen = words.get(shown.pictureId);
    const lines: [Found[number]['foundIn'], string][] = [
      ['title', shown.page.title],
      ...(shown.text ? [shown.text.comments, shown.text.chat] : []).flatMap((c) => (c.state === 'read' ? c.messages : []))
        .map((m): ['page', string] => ['page', (m.author ? m.author + ': ' : '') + m.text]),
      ...(seen?.state === 'read' ? seen.lines : []).map((l): ['picture', string] => ['picture', l.text]),
    ];
    for (const [foundIn, line] of lines) {
      const has = plainWords(line);
      if (!wanted.every((w) => has.some((h) => h.startsWith(w))) || namesHelp(line)) continue;
      const key = JSON.stringify([event.localDate, pageKey(shown.page), has.join(' ')]);
      if (done.has(key)) continue; // a message already found as text is not given again from its picture
      done.add(key);
      found.push({ eventId: event.id, localDate: event.localDate, foundIn, line: line.trim().slice(0, 300) });
    }
  }
  return { found: found.slice(0, MOST_FOUND), more: found.length > MOST_FOUND };
}
