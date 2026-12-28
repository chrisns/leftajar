import type { DayView, PageWords, PictureWords } from '@leftajar-next/contract';
import { momentsOf, pageKey } from './day.ts';
import { copied } from './messages.ts';
import { namesHelp, plainWords, short } from './text.ts';

export type SearchDay = { day: DayView; pages: readonly PageWords[]; pictures: ReadonlyMap<string, PictureWords> };
export type FoundLine = { pictureId: string; localDate: string; foundIn: 'page-name' | 'message' | 'picture'; line: string };
export const mostFound = 100;

/**
 * Lines with every word asked for, in page names, messages and words read from pictures. A word matches from its start, so
 * "volcan" finds "volcanoes". Each line is given once for each page and day. It reads through everything: a week is a few megabytes.
 *
 * NOT REACHABLE YET. The contract has no call for it, and it is not yet settled whether parents may search. So it throws
 * unless the caller says they have, and whoever adds the call must also record each search where the child can see it.
 * notRead must be shown beside the result: nothing found in pictures nobody has read is not "it was never there".
 */
export function searchWords(asked: string, days: readonly SearchDay[], parentsAllowIt: boolean): { found: FoundLine[]; more: boolean; notRead: number } {
  if (!parentsAllowIt) throw new Error('Searching the words is turned off');
  const wanted = plainWords(asked);
  if (wanted.length === 0) throw new Error('Nothing to search for');
  const found: FoundLine[] = [];
  const done = new Set<string>();
  let notRead = 0;
  for (const { day, pages, pictures } of days) for (const sight of momentsOf(day, pages).flatMap((m) => m.sights)) {
    const seen = pictures.get(sight.pictureId);
    if (seen?.state !== 'read') notRead += 1;
    const lines: [FoundLine['foundIn'], string][] = [
      ['page-name', sight.page.title],
      ...copied(sight).map((m): ['message', string] => ['message', (m.author ? m.author + ': ' : '') + m.text]),
      ...(seen?.state === 'read' ? seen.lines : []).map((l): ['picture', string] => ['picture', l.text]),
    ];
    for (const [foundIn, line] of lines) {
      const has = plainWords(line);
      if (!wanted.every((w) => has.some((h) => h.startsWith(w))) || namesHelp(line)) continue;
      const key = JSON.stringify([day.localDate, pageKey(sight.page), has.join(' ')]);
      if (done.has(key)) continue;
      done.add(key);
      found.push({ pictureId: sight.pictureId, localDate: day.localDate, foundIn, line: short(line.trim()) });
    }
  }
  return { found: found.slice(0, mostFound), more: found.length > mostFound, notRead };
}
