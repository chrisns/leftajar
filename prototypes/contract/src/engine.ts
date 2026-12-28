import type { BlockReason } from './messages.ts';
import type { Category, Grant, LeisureUsed, Policy } from './policy.ts';

export type EngineInput = {
  policy: Policy;
  /** Server-corrected time, as an Instant. */
  now: string;
  url: string;
  /** All laptops together. It counts only on its own day: any other localDate, earlier or later, means nothing used today. */
  leisureUsed: LeisureUsed;
  /** Grants that arrived by command and may not be in the policy yet. Same id counts once, and the policy's copy wins. */
  extraGrants: readonly Grant[];
  lock: { until: string | null } | null;
};

export type Verdict = {
  outcome: 'allow' | 'block';
  category: Category | 'confidential' | 'system';
  /** null when allowed. */
  reason: BlockReason | null;
  /** Does an active second here use up leisure time? */
  charged: boolean;
  /** Today's allowance and time grants, less what is used. Never below 0. Ignores hours. */
  leisureSecondsLeft: number;
  /**
   * Ask again by this moment even if nothing else happens. May be early, must not be late. null for never.
   * May be null on a browser or help page though leisureSecondsLeft will change at midnight: nothing about the page will.
   */
  recheckAt: string | null;
};

/** The one seam between an engine and whatever drives it. Pure: no clock, storage or browser. */
export type Decide = (input: EngineInput) => Verdict;
