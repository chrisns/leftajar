import type { ChildRequest, DayPlan, DayView, OpenCategory, Overview, Policy, PolicyDraft, SiteMatch } from '@prototype/contract';
import type { Scope } from './plan.ts';

export type Weekday = keyof PolicyDraft['week'];
type Common = { error: string | null; busy: boolean };
export type TimeSheet = Common & { kind: 'time'; childId: string; minutes: number; unpause: boolean };
export type PauseSheet = Common & { kind: 'pause'; childIds: string[]; minutes: number | null; note: string };
export type AnswerSheet = Common & {
  kind: 'answer'; childId: string;
  /** null when a parent allows a site nobody asked for. */
  request: ChildRequest | null; url: string | null; saying: 'yes' | 'no'; note: string;
  minutes: number; category: OpenCategory; lasting: 'hour' | 'today' | 'always'; part: boolean;
  /** For more time during a pause: end the pause too. */
  unpause: boolean;
};
/** view is null for today, which the page holds already, and while another day is on its way. */
export type DaySheet = Common & { kind: 'day'; childId: string; localDate: string; view: DayView | null };
export type WeekSheet = Common & {
  kind: 'week'; childId: string;
  /** The policy these edits started from. */
  base: Policy; scope: Scope; plan: DayPlan; movedDays: Weekday[];
};
export type SitesSheet = Common & {
  kind: 'sites'; childIds: string[]; typed: string; part: boolean; removing: SiteMatch | null; done: string | null;
};
/** The one-use code a laptop is set up with. Never kept: closing the sheet forgets it. */
export type LaptopSheet = Common & { kind: 'laptop'; childId: string; code: { code: string; expiresAt: string } | null };
export type Sheet = LaptopSheet | TimeSheet | PauseSheet | AnswerSheet | DaySheet | WeekSheet | SitesSheet;

export type State = {
  /** null until the first answer. */
  overview: Overview | null;
  policies: Map<string, Policy>;
  /** Today, for each child. */
  days: Map<string, DayView>;
  /** The server's idea of the time, carried forward between answers. */
  now: string;
  outOfTouch: string | null;
  answering: string | null;
  sheet: Sheet | null;
  notice: { text: string; bad: boolean } | null;
  canSignOut: boolean;
};
