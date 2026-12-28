// What this page needs that ../contract does not have. Each one is a placeholder, listed in README.md.
import type { Input, Output, RouteName } from '#contract';

/** Minutes the laptop's clock really counted as play. They live in the main prototype, not in the screens contract. */
export interface PlayClock {
  childId: string;
  /** Minutes that used play time. */
  counted: readonly string[];
  /** Play minutes allowed that day. */
  allowance: number;
  /** The day a give-back lands on: today while it can still be used, otherwise the next day with play. */
  appliesOn: string;
}

export interface Household {
  /** Who is signed in. The real page must get this from the sign-in. */
  me: string;
  otherParent: string;
  children: readonly { id: string; name: string }[];
  /** The page's clock. Fixed in practice, so pictures of the page do not change. */
  now(): string;
  today: string;
  clock(childId: string, localDate: string): PlayClock | null;
}

/** The parent half of the contract's routes. Only the practice server answers it today. */
export type Api = <R extends RouteName>(route: R, input: Input<R>) => Promise<Output<R>>;
