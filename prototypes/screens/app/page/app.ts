import type { CaptureEvent, Day, StoredEvent } from '#contract';
import type { Pictures } from './api.ts';
import type { Child, Household } from './household.ts';
import type { Filter } from './model.ts';

/** What the page is showing. One object, changed in place, then render(). */
export interface App {
  household: Household;
  pictures: Pictures;
  date: string;
  days: Map<string, Day>;
  /** On the child's own page only: pictures still on the laptop. */
  notSentYet: CaptureEvent[];
  who: string | 'both';
  filter: Filter;
  /** Every picture, or runs of one page as one tile. */
  unfold: boolean;
  /** Where a parent split a sitting, by child. Lives in this page until an answer is given. */
  cuts: Map<string, string[]>;
  /** Pictures just marked. They stay in view under a filter they no longer match, so a tap never makes its own card vanish. */
  justMarked: Set<string>;
  /** Covered pictures this person chose to look at. */
  revealed: Set<string>;
  render(): void;
  /** Loads the day again from the server. */
  reload(): Promise<void>;
  now(): string;
}
export const me = (app: App): string | null => (app.household.me.role === 'parent' ? app.household.me.name : null);
export const isChild = (app: App): boolean => app.household.me.role === 'child';
export const childOf = (app: App, id: string): Child => app.household.children.find((c) => c.id === id)!;
export const childrenShown = (app: App): Child[] => app.household.children.filter((c) => app.days.has(c.id) && (app.who === 'both' || app.who === c.id));
export const eventOf = (day: Day, id: string): StoredEvent | undefined => day.events.find((e) => e.id === id);
