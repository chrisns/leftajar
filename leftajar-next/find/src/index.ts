// Safe in a browser. Copying from a page is in ./copy.ts (extension only), and reading pictures in ./ocr.ts (Node only).
import type { FindInDay } from '@leftajar-next/contract';
import { momentsOf } from './day.ts';
import { toLookAt } from './look.ts';
import { findMarks } from './marks.ts';
import { gatherMessages } from './messages.ts';
import { suggestDay } from './suggest.ts';

/** Everything worked out from one child's day. Nothing is stored, and the same input always gives the same answer. */
export const findInDay: FindInDay = (input) => {
  const moments = momentsOf(input.day, input.pages);
  const messages = gatherMessages(moments, input.pictures);
  const marks = findMarks(moments, input.words.marked, input.before);
  const suggested = suggestDay(moments, input);
  const read = moments.flatMap((m) => m.sights.map((s) => input.pictures.get(s.pictureId)?.state ?? 'not-yet'));
  return {
    messages: messages.map((m) => m.found), marks, suggestions: suggested.map((s) => s.suggestion),
    ...toLookAt(input, moments, messages, marks, suggested),
    reading: { on: input.reading, notReadYet: read.filter((s) => s === 'not-yet').length, couldNotRead: read.filter((s) => s === 'could-not-read').length },
  };
};

export { seenBefore } from './marks.ts';
export { searchWords, mostFound, type FoundLine, type SearchDay } from './search.ts';
export { suggestedWords } from './word-list.ts';
