import type { DayView, PageWords, PictureWords } from '@leftajar/contract';
import { momentsOf, pageKey } from './day.ts';
import { copied } from './messages.ts';
import { namesHelp, plainWords, short } from './text.ts';

export type SearchDay = { day: DayView; pages: readonly PageWords[]; pictures: ReadonlyMap<string, PictureWords> };
export type FoundLine = { pictureId: string; localDate: string; foundIn: 'page-name' | 'message' | 'picture'; line: string };
export const mostFound = 100;

/** A long line is cut round the first word found, not at its start, or the part shown may not hold it. Who wrote a message stays. */
function excerpt(text: string, wanted: readonly string[], who: string): string {
  if (who.length + text.length <= 300) return who + text;
  const lead = who && short(who.trimEnd(), 60) + ' ';
  const at = [...text.matchAll(/[\p{L}\p{M}\p{N}\p{S}\p{Cf}@!'‘’]+/gu)].find((m) => plainWords(m[0]).some((h) => wanted.some((w) => h.startsWith(w))))?.index ?? 0;
  const room = 300 - lead.length;
  const from = Math.max(0, Math.min(at - 100, text.length - room + 3));
  return lead + short((from > 0 ? '...' : '') + text.slice(from), room);
}

/**
 * Lines with every word asked for, in page names, messages and words read from pictures. A word matches from its start, so
 * "volcan" finds "volcanoes". Each line is given once for each page and day. It reads through everything: a week is a few megabytes.
 *
 * Whether parents may search is each household's choice, and this does not check. Whoever calls it must, and must also record each
 * search where the child can see it. The server does both in control/search.ts.
 * notRead must be shown beside the result: nothing found in pictures nobody has read is not "it was never there".
 */
export function searchWords(asked: string, days: readonly SearchDay[]): { found: FoundLine[]; more: boolean; notRead: number } {
  const wanted = plainWords(asked);
  if (wanted.length === 0) throw new Error('Nothing to search for');
  const found: FoundLine[] = [];
  const done = new Set<string>();
  let notRead = 0;
  for (const { day, pages, pictures } of days) for (const sight of momentsOf(day, pages).flatMap((m) => m.sights)) {
    const seen = pictures.get(sight.pictureId);
    if (seen?.state !== 'read') notRead += 1;
    const lines: [FoundLine['foundIn'], string, string?][] = [
      ['page-name', sight.page.title],
      ...copied(sight).map((m): ['message', string, string] => ['message', m.text, m.author ? m.author + ': ' : '']),
      ...(seen?.state === 'read' ? seen.lines : []).map((l): ['picture', string] => ['picture', l.text]),
    ];
    for (const [foundIn, text, who = ''] of lines) {
      const line = who + text;
      const has = plainWords(line);
      if (!wanted.every((w) => has.some((h) => h.startsWith(w))) || namesHelp(line)) continue;
      const key = JSON.stringify([day.localDate, pageKey(sight.page), has.join(' ')]);
      if (done.has(key)) continue;
      done.add(key);
      found.push({ pictureId: sight.pictureId, localDate: day.localDate, foundIn, line: excerpt(text.trim(), wanted, who) });
    }
  }
  return { found: found.slice(0, mostFound), more: found.length > mostFound, notRead };
}
