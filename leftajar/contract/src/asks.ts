import * as z from 'zod';
import { Site, SiteKind } from './sites.ts';
import { Id, Instant, ShortText } from './primitives.ts';
import { isHelpSite } from './private.ts';
import { reportableUrl } from './address.ts';

const base = { id: Id, at: Instant, /** The child's own. */ words: ShortText.nullable() };
/**
 * What a child asks for. The page is not 0.1's Page: that refuses banks and sign-in pages, and a child may ask for one by
 * name. A help site cannot be asked for, because it is never shut.
 */
export const Ask = z.discriminatedUnion('kind', [
  z.object({ ...base, kind: z.literal('time'), minutes: z.number().int().min(1).max(120) }),
  z.object({
    ...base, kind: z.literal('site'), title: z.string().max(300),
    url: z.string().refine((url) => reportableUrl(url) === url && !isHelpSite(url), 'Send the output of reportableUrl(), and never a help site'),
  }),
]);
export type Ask = z.infer<typeof Ask>;

/** First answer wins; the second gets 'conflict'. Silence is never a no: an ask waits. */
export const AskAnswerInput = z.object({
  askId: Id, says: z.enum(['yes', 'no']), note: ShortText.nullable(),
  /** A yes needs one of these. The server makes the order or changes the rules. */
  minutes: z.number().int().min(1).max(240).nullable(),
  open: z.object({ site: Site, as: SiteKind.extract(['school', 'neutral', 'either', 'play', 'just-play']), /** null is always. */ until: Instant.nullable() }).nullable(),
}).refine((a) => (a.says === 'yes') === (a.minutes !== null || a.open !== null), 'A yes gives something, and a no gives nothing');
export type AskAnswerInput = z.infer<typeof AskAnswerInput>;
/** What the child reads. */
export const AskAnswer = z.object({ askId: Id, says: z.enum(['yes', 'no']), note: ShortText.nullable(), by: ShortText, at: Instant });
export type AskAnswer = z.infer<typeof AskAnswer>;
