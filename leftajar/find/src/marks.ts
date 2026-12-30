import { isHelpSite, readAddress, type FindInput, type Mark } from '@leftajar/contract';
import type { Moment } from './day.ts';
import { copied } from './messages.ts';
import { namesHelp } from './text.ts';

const hostOf = (url: string): string | null => {
  const address = readAddress(url);
  return address.kind === 'web' && !isHelpSite(url) ? address.host.replace(/^www\./, '') : null;
};

/**
 * A name or a site not seen on the earlier days still held, each once, where it was first seen. A fact, and never a worry. Names come
 * only from messages copied from the page.
 */
export function findMarks(moments: readonly Moment[], before: FindInput['before']): Mark[] {
  if (!before) return [];
  const out: Mark[] = [];
  const names = new Set(before.names);
  const sites = new Set(before.sites);
  for (const sight of moments.flatMap((m) => m.sights)) {
    const { pictureId, page } = sight;
    for (const message of copied(sight)) {
      const name = message.author?.trim();
      if (name && !names.has(name)) { names.add(name); out.push({ pictureId, because: { kind: 'new-name', name } }); }
    }
    const site = namesHelp(page.title) ? null : hostOf(page.url); // a search for help never makes its search site "new"
    if (site && !sites.has(site)) { sites.add(site); out.push({ pictureId, because: { kind: 'new-site', site } }); }
  }
  return out;
}
