import { Id, ShortText, Site } from '#contract';
import * as z from 'zod';
import { suggestedWordList } from '../find/word-list.ts';
import { Household } from '../store/household.ts';

/** The one file the parents edit. Read at start-up. */
export const Family = z.strictObject({
  household: Household,
  /** Sites the school uses. Being on one is a hint, never an answer. */
  schoolSites: z.array(Site),
  /** A few words for each child from the school's termly note, such as "volcanoes". */
  topics: z.record(Id, z.array(ShortText)),
  /** Marked where they stand in a message. Left out means the list that comes with it. */
  wordList: z.array(ShortText).default([...suggestedWordList]),
  /** Read the words in pictures, on this server. Needs the tesseract program. */
  readPictures: z.boolean(),
});
export type Family = z.infer<typeof Family>;
