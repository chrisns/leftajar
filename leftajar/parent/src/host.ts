import { ApiError, rulesFor, type Call, type ChildControl, type Rules } from '@leftajar/contract';
import { heldBy, type Held } from './fun.ts';
import { createSender, type Sender } from './sender.ts';
import type { Sheets } from './sheet.ts';

export type ShownChild = { childId: string; name: string; laptops: readonly { deviceId: string; name: string }[]; control: ChildControl };
/** What a sheet may ask of the page it is on. Always the newest: another parent may have pressed something meanwhile. */
export type Host = {
  call: Call; sheets: Sheets;
  /** The server's clock. */
  now: () => string; timeZone: () => string;
  /** Who is signed in, if this page knows. */
  me: () => string | null;
  children: () => readonly ShownChild[];
  child: (childId: string) => ShownChild;
  refresh: () => Promise<void>;
  /** Home has said yes to a gift. The page counts it at once, so that a second tap asks first even if home cannot be read again. */
  gave: (childId: string, /** Of the press, or of the ask it answers. */ id: string, minutes: number) => void;
  signedOut: () => void;
};
export const senderFor = (host: Host, refusal?: (error: ApiError) => string | null): Sender => createSender(() => { host.sheets.draw(); }, host.signedOut, refusal);
export const heldOf = (host: Host, childId: string): Held => heldBy(host.child(childId).control);
/** The newest saved, though they may only start tomorrow. */
export const newestRules = (c: ChildControl): Rules | null => [...c.rules].sort((a, b) => a.version - b.version).at(-1) ?? null;
/** Saved, but not in force until tomorrow. */
export const waitingRules = (c: ChildControl): Rules | null => {
  const newest = newestRules(c);
  return newest && newest !== rulesFor(c.rules, c.day) ? newest : null;
};
/** Set apart from other refusals: nothing is wrong, somebody was just quicker. */
export const isConflict = (error: unknown): boolean => error instanceof ApiError && error.code === 'conflict';
