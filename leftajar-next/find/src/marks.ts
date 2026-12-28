import { isHelpSite, readAddress, type DayView, type FindInput, type Mark, type PageWords } from '@leftajar-next/contract';
import { momentsOf, pageKey, type Moment } from './day.ts';
import { copied } from './messages.ts';
import { listedWords } from './text.ts';

const hostOf = (url: string): string | null => {
  const address = readAddress(url);
  return address.kind === 'web' && !isHelpSite(url) ? address.host.replace(/^www\./, '') : null;
};

/**
 * Marks to draw beside a message or picture, each once, where it was first seen. Words are looked for only in messages copied
 * from the page. Words read from pictures are never marked: essays and games are full of listed words.
 */
export function findMarks(moments: readonly Moment[], list: readonly string[], before: FindInput['before']): Mark[] {
  const out: Mark[] = [];
  const done = new Set<string>();
  const once = (...parts: (string | null)[]): boolean => {
    const key = JSON.stringify(parts);
    return !done.has(key) && Boolean(done.add(key));
  };
  for (const sight of moments.flatMap((m) => m.sights)) {
    const { pictureId, page } = sight;
    for (const message of copied(sight)) {
      if (once('message', pageKey(page), message.kind, message.author, message.text)) {
        for (const word of listedWords(message.text, list)) out.push({ pictureId, because: { kind: 'listed-word', word, message } });
      }
      const name = message.author?.trim();
      if (before && name && !before.names.has(name) && once('name', name)) out.push({ pictureId, because: { kind: 'new-name', name } });
    }
    const site = hostOf(page.url);
    if (before && site && !before.sites.has(site) && once('site', site)) out.push({ pictureId, because: { kind: 'new-site', site } });
  }
  return out;
}

/** Names and sites from the earlier days still kept. null with none, because then everything would be "new", which says nothing. */
export function seenBefore(earlier: readonly { day: DayView; pages: readonly PageWords[] }[]): FindInput['before'] {
  const sights = earlier.flatMap(({ day, pages }) => momentsOf(day, pages)).flatMap((m) => m.sights);
  if (sights.length === 0) return null;
  return {
    names: new Set(sights.flatMap(copied).flatMap((m) => (m.author?.trim() ? [m.author.trim()] : []))),
    sites: new Set(sights.flatMap((s) => hostOf(s.page.url) ?? [])),
  };
}
