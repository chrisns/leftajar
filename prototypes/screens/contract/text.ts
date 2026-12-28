import * as z from 'zod';

/**
 * One posted message, as the page shows it. Never the box somebody is still typing in.
 * author and timeShown are Google's own words ("Linden Example", "4:12 PM Today"). A name is a lead, not proof.
 */
export const PostedMessage = z.strictObject({
  kind: z.enum(['comment', 'reply', 'suggestion', 'chat']),
  author: z.string().min(1).max(200).nullable(),
  timeShown: z.string().min(1).max(100).nullable(),
  text: z.string().min(1).max(5000),
});
export type PostedMessage = z.infer<typeof PostedMessage>;

/**
 * The three states must never be confused. "read" with no messages is the only one that means none were showing.
 * "unreadable" means the page changed or our code broke: show "Picture only, text could not be read".
 */
export const Channel = z.discriminatedUnion('state', [
  z.strictObject({ state: z.literal('read'), messages: z.array(PostedMessage).max(300), cutShort: z.boolean() }),
  z.strictObject({ state: z.literal('panel-shut') }),
  z.strictObject({ state: z.literal('unreadable') }),
]);
export type Channel = z.infer<typeof Channel>;

/** Null where a page is used instead: a page we do not try to read, such as a game. */
export const PageText = z.strictObject({ comments: Channel, chat: Channel });
export type PageText = z.infer<typeof PageText>;

/** Joins sightings of one message. The time is left out because the page rewrites it ("Today" becomes "Yesterday"). */
export const messageKey = (m: PostedMessage): string => JSON.stringify([m.kind, m.author, m.text]);
