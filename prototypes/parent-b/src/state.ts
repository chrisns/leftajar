import type { ChildRequest, DayPlan, DayView, OpenCategory, Overview, Policy, PolicyDraft } from '@prototype/contract';

export type Weekday = keyof PolicyDraft['week'];
type Common = { error: string | null; busy: boolean };
export type TimeSheet = Common & { kind: 'time'; childId: string; minutes: number; unpause: boolean };
export type PauseSheet = Common & { kind: 'pause'; childIds: string[]; minutes: number | null };
export type AnswerSheet = Common & {
  kind: 'answer'; childId: string; request: ChildRequest; saying: 'yes' | 'no'; note: string;
  minutes: number; category: OpenCategory; lasting: 'hour' | 'today' | 'always'; part: boolean;
};
export type DaySheet = Common & { kind: 'day'; childId: string };
export type WeekSheet = Common & {
  kind: 'week'; childId: string;
  /** The policy these edits started from. */
  base: Policy; planName: string; plan: DayPlan; movedDays: Weekday[];
};
export type SitesSheet = Common & {
  kind: 'sites'; childId: string; typed: string; part: boolean; both: boolean; removing: string | null; done: string | null;
};
export type Sheet = TimeSheet | PauseSheet | AnswerSheet | DaySheet | WeekSheet | SitesSheet;

export type State = {
  /** null until the first answer. */
  overview: Overview | null;
  policies: Map<string, Policy>;
  days: Map<string, DayView>;
  /** The server's idea of the time, carried forward between answers. */
  now: string;
  outOfTouch: string | null;
  /** Sent from this page and not yet seen on the laptop. Lost on reload: the overview does not carry it. */
  waiting: Map<string, 'pause' | 'unpause'>;
  answering: string | null;
  sheet: Sheet | null;
  notice: { text: string; bad: boolean } | null;
};
