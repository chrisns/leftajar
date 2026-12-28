// Joins ../find to ../store. The store calls these; nothing here is kept.
import type { StoredEvent } from '#contract';
import { findInDay, searchWords, type SeenBefore } from '../find/index.ts';
import type { Finder, Searcher } from '../store/core.ts';
import type { Family } from './family.ts';

export const finderFor = (family: Family, readingOn: () => boolean): Finder => async ({ childId, childName, localDate, events, labels, flags, earlier, words }) => {
  const read = await words();
  const found = findInDay({
    childName, localDate, events, labels, flags, words: read, wordList: family.wordList, before: seenBefore(await earlier()),
    settings: { schoolSites: family.schoolSites, parentTopics: family.topics[childId] ?? [] },
  });
  return {
    messages: found.messages, highlights: found.highlights, suggestions: found.suggestions,
    reading: { turnedOn: readingOn(), notReadYet: found.picturesNotReadYet, couldNotRead: found.picturesThatCouldNotBeRead },
  };
};

export const searcher: Searcher = (asked, events, words, choices) => searchWords(asked, events, words, choices).found;

/** Names and sites from the days still kept. With no earlier day everything would be "new", which says nothing. */
export function seenBefore(earlier: readonly StoredEvent[]): SeenBefore {
  if (earlier.length === 0) return null;
  const names = new Set<string>(), sites = new Set<string>();
  for (const { windows } of earlier) for (const { shown } of windows) {
    if (!shown) continue;
    sites.add(new URL(shown.page.url).hostname);
    for (const channel of shown.text ? [shown.text.comments, shown.text.chat] : []) {
      if (channel.state === 'read') for (const { author } of channel.messages) if (author) names.add(author.trim());
    }
  }
  return { names, sites };
}
