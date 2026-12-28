// What is loaded, what is open, and the one way of doing things that change something.
import type { Day, Hold, Input, LockAway, RouteName } from '#contract';
import { claimsOf, coveredEvents, newsOfDay, type News } from './logic.ts';
import type { Api, Household, PlayClock } from './outside-contract.ts';

export interface ChildDay {
  day: Day; news: Map<string, News>; covered: Set<string>; clock: PlayClock | null; locks: LockAway[];
}
export interface Moment { childId: string; eventId: string | null; deviceId: string; minute: string }

export class App {
  readonly api: Api;
  readonly home: Household;
  date: string;
  children: ChildDay[] = [];
  childId: string;
  moment: Moment | null = null;
  /** Covered pictures this parent chose to look at, until the page is closed. */
  readonly uncovered = new Set<string>();
  /** Things answered during this visit stay where they were, so the page does not jump under a thumb. */
  readonly stay = new Set<string>();
  note: { text: string; bad: boolean } | null = null;
  busy = false;
  problem: string | null = null;
  draw: () => void = () => { throw new Error('Nothing to draw with yet'); };
  readonly #pictures = new Map<string, Promise<string>>();
  readonly ready = new Map<string, string>();

  constructor(api: Api, home: Household) {
    this.api = api;
    this.home = home;
    this.date = home.today;
    this.childId = home.children[0]!.id;
  }

  async load(): Promise<void> {
    try {
      this.children = await Promise.all(this.home.children.map(async ({ id }): Promise<ChildDay> => {
        const [day, locks] = await Promise.all([this.api('day', { childId: id, localDate: this.date }), this.api('lockedAway', { childId: id })]);
        return { day, locks, news: newsOfDay(day), covered: coveredEvents(day), clock: this.home.clock(id, this.date) };
      }));
      for (const { day } of this.children) {
        for (const flag of day.flags) if (!flag.seen) this.stay.add(flag.id);
        for (const claim of claimsOf(day, this.home.me)) if (claim.open) this.stay.add(claim.label.id);
      }
      this.problem = null;
    } catch (error) {
      // Never leave an old day on the screen looking like the new one.
      this.children = [];
      this.problem = 'The day could not be opened. This says nothing about what is in it.';
      console.error(error);
    }
    this.draw();
  }

  child(id: string): ChildDay {
    const found = this.children.find((c) => c.day.childId === id);
    if (!found) throw new Error('Not loaded: ' + id);
    return found;
  }

  /** Sends one change, then loads the day again so the page shows what was really saved. */
  async send<R extends RouteName>(route: R, input: Input<R>, done: string | null, failed = 'That did not save. Try again.'): Promise<boolean> {
    if (this.busy) return false;
    this.busy = true;
    let ok = true;
    try {
      await this.api(route, input);
      this.note = done === null ? this.note : { text: done, bad: false };
    } catch (error) {
      console.error(error);
      ok = false;
      this.note = { text: failed, bad: true };
    }
    this.busy = false;
    await this.load();
    return ok;
  }

  picture(childId: string, pictureId: string): Promise<string> {
    const key = childId + ' ' + pictureId;
    const before = this.#pictures.get(key);
    if (before) return before;
    const loading = this.api('picture', { childId, pictureId }).then(({ picture, base64 }) => {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: picture.mime }));
      this.ready.set(key, url);
      return url;
    });
    loading.catch(() => this.#pictures.delete(key));
    this.#pictures.set(key, loading);
    return loading;
  }
  /** After locking something away, nothing of any picture may stay in this page's memory. */
  forgetPictures(): void {
    for (const url of this.ready.values()) URL.revokeObjectURL(url);
    this.ready.clear();
    this.#pictures.clear();
  }
}

export const newId = (): string => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const holdBy = (hold: Hold, childName: string): string => hold.because.kind === 'parent' ? `${hold.because.name} kept this` : `Kept because ${childName} asked for help`;
