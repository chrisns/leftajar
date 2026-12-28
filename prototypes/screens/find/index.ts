// Safe in a browser. Reading pictures (./ocr.ts) is Node only, and the second opinion (./second-opinion.ts) is kept apart on purpose.
import type { Flag, Highlight, Label, PageMessages, StoredEvent, Suggestion } from '#contract';
import { findHighlights, type SeenBefore } from './highlights.ts';
import { toLookAt, type LookList } from './look.ts';
import { gatherMessages, inOrder } from './messages.ts';
import { suggestDay, type SuggestSettings, type Suggested } from './suggest.ts';
import type { WordsByPicture } from './text.ts';

export type FindInput = {
  childName: string; localDate: string; events: readonly StoredEvent[]; labels: readonly Label[]; flags: readonly Flag[];
  words: WordsByPicture; wordList: readonly string[]; before: SeenBefore; settings: SuggestSettings;
};
export type Findings = {
  /** These three go straight into the contract's Day. */
  messages: PageMessages[]; highlights: Highlight[]; suggestions: Suggestion[];
  /** Not in the contract yet: each suggestion with its one plain sentence, and the ranked list. */
  suggested: Suggested[]; look: LookList;
  /** Say these on the page. A picture nobody has read must not pass for one with nothing in it. */
  picturesNotReadYet: number; picturesThatCouldNotBeRead: number;
};

/** Everything worked out from one child's day. Nothing is stored, and the same input always gives the same answer. */
export function findInDay(input: FindInput): Findings {
  const { words } = input;
  const events = inOrder(input.events);
  const messages = gatherMessages(events, words, input.childName);
  const highlights = findHighlights(events, input.wordList, input.before);
  const suggested = suggestDay(events, input.labels, input.settings, words);
  const pictures = events.flatMap((e) => e.pictures.map((p) => words.get(p.id)));
  return {
    messages, highlights, suggested, suggestions: suggested.map((s) => s.suggestion),
    look: toLookAt({ ...input, events, messages, highlights, suggested }),
    picturesNotReadYet: pictures.filter((w) => w === undefined).length,
    picturesThatCouldNotBeRead: pictures.filter((w) => w?.state === 'could-not-read').length,
  };
}

export { searchWords, MOST_FOUND, type Found } from './search.ts';
export { suggestedWordList } from './word-list.ts';
export { listedWords, type Line, type PictureWords, type WordsByPicture } from './text.ts';
export { lookOrder, type LookItem, type LookKind, type LookList } from './look.ts';
export type { SeenBefore } from './highlights.ts';
export type { Suggested, SuggestSettings } from './suggest.ts';
