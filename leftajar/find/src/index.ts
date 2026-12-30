// Safe in a browser. Copying from a page is in ./copy.ts (extension only), and reading pictures in ./ocr.ts (Node only).
import type { FindInDay } from '@leftajar/contract';
import { momentsOf } from './day.ts';
import { toLookAt } from './look.ts';
import { findMarks } from './marks.ts';
import { gatherMessages } from './messages.ts';

/**
 * Everything worked out from one child's day. Nothing is stored, and the same input always gives the same answer. It lists and
 * never judges: no guess at what was school work, no list of bad words, no score. The contract has room for guesses, left empty.
 * With messages off for the child, documents fall into the ordinary rows, so that no picture is hidden.
 */
export const findInDay: FindInDay = (input) => {
  const moments = momentsOf(input.day, input.pages);
  const messages = input.messagesOff ? [] : gatherMessages(moments, input.pictures);
  const marks = findMarks(moments, input.before);
  const read = moments.flatMap((m) => m.sights.map((s) => input.pictures.get(s.pictureId)?.state ?? 'not-yet'));
  return {
    messages: messages.map((m) => m.found), marks, suggestions: [],
    ...toLookAt(input, moments, messages, marks),
    reading: { on: input.reading, notReadYet: read.filter((s) => s === 'not-yet').length, couldNotRead: read.filter((s) => s === 'could-not-read').length },
  };
};

export { searchWords } from './search.ts';
export { isHelpSearch } from './day.ts';
