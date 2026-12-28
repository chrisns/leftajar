import { pageKey, type PageMessages } from '#contract';
import type { Finder } from './core.ts';

/**
 * Pictures alone, for use until the find part is connected. It never says "no messages": every page that has text is
 * reported as not read, for every minute, so a parent is told to look at the pictures.
 */
export const picturesOnly: Finder = async ({ events }) => {
  const pages = new Map<string, PageMessages>();
  for (const event of events) {
    const seen = new Set<string>();
    for (const { shown } of event.windows) {
      if (!shown?.text || seen.has(pageKey(shown.page))) continue;
      seen.add(pageKey(shown.page));
      const entry = pages.get(pageKey(shown.page)) ?? { page: shown.page, rows: [], unreadableMinutes: 0 };
      entry.unreadableMinutes += 1;
      pages.set(pageKey(shown.page), entry);
    }
  }
  return { messages: [...pages.values()], highlights: [], suggestions: [] };
};
