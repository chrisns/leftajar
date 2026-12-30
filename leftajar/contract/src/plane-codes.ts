import * as z from 'zod';
import { CodeOrder } from './orders.ts';
import { Count, Id, Instant, ShortText } from './primitives.ts';

/**
 * A one-time code that a parent reads out of their password manager, for a laptop with no way home. The secret is made here once, for one
 * laptop, and given to that laptop at its next check-in. See totp.ts for the codes and orders.ts for what one does.
 */
export const CodeSecret = z.string().regex(/^[A-Z2-7]{32}$/);
/** What one code gives. */
export const codeMinutes = [30, 60, 120] as const;
const minutes = z.number().int().min(5).max(240);

/** What a laptop is told. version: any other than the one it holds is news, higher or lower. 0 is none. secret null: codes are off. */
export const CodeSetting = z.object({ version: Count, secret: CodeSecret.nullable(), minutes });
export type CodeSetting = z.infer<typeof CodeSetting>;

/** What a parent may do. 'make' also replaces: the old secret stops working once the laptop has heard. */
export const CodeChange = z.discriminatedUnion('what', [
  z.object({ what: z.literal('make'), minutes }), z.object({ what: z.literal('minutes'), minutes }), z.object({ what: z.literal('stop') }),
]);
export type CodeChange = z.infer<typeof CodeChange>;

/** A code that was used, told to home afterwards. The id is the order's, so telling it twice does no harm. */
export const UsedCode = z.object({ id: Id, at: Instant, what: CodeOrder });
export type UsedCode = z.infer<typeof UsedCode>;

/** For a parent. The secret is never shown again. */
export const CodeView = z.object({
  /** null: none, or stopped. */
  setting: z.object({ minutes, by: ShortText, at: Instant }).nullable(),
  /** Did it say, when last heard, that it knows what codes are? If not it must update first. Not there from 0.2.1's server. */
  canUse: z.boolean().optional(),
  /** Has the laptop got it as it is now? */
  onLaptop: z.boolean(),
  /** Newest first, for as long as pictures are kept. */
  used: z.array(z.object({ at: Instant, minutes })),
});
export type CodeView = z.infer<typeof CodeView>;
