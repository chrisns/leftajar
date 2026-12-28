import { ChildView, routes, type Day, type Input, type Output, type RouteName } from '#contract';
import { Household } from './household.ts';

/** One call to the home server. The answer is checked against the contract, so a wrong shape fails here and not half way down the page. */
export async function call<R extends RouteName>(name: R, input: Input<R>): Promise<Output<R>> {
  return routes[name].output.parse(await post('api/' + name, input)) as Output<R>;
}
export const askHousehold = async (): Promise<Household> => Household.parse(await post('household', {}));

/** Pictures the laptop has not sent yet. In the real extension these come from its own store, not from a server. */
export async function childView(day: Day): Promise<ChildView> {
  return ChildView.parse({ day, notSentYet: await post('waiting', {}) });
}

async function post(path: string, body: unknown): Promise<unknown> {
  const answer = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const json: unknown = await answer.json();
  if (!answer.ok) throw new Error((json as { problem?: string }).problem ?? 'The home server said no (' + answer.status + ')');
  return json;
}

/** randomUUID needs https; a home server on plain http does not have it. */
export const newId = (): string => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');

/**
 * Fetches pictures, newest request first, so a fast scrub gets the picture under the finger before the ones it passed.
 * Held in this page's memory only. forget() drops them all when the day changes.
 */
export class Pictures {
  private readonly ready = new Map<string, string>();
  private queue: { key: string; childId: string; pictureId: string; done: (url: string) => void; fail: (e: unknown) => void }[] = [];
  private readonly asked = new Map<string, Promise<string>>();
  private running = 0;
  private round = 0;
  private readonly asChild: boolean;
  constructor(asChild: boolean) { this.asChild = asChild; }

  now(childId: string, pictureId: string): string | null { return this.ready.get(childId + '/' + pictureId) ?? null; }

  get(childId: string, pictureId: string): Promise<string> {
    const key = childId + '/' + pictureId;
    const have = this.ready.get(key);
    if (have) return Promise.resolve(have);
    const already = this.asked.get(key);
    if (already) {
      const at = this.queue.findIndex((q) => q.key === key);
      if (at >= 0) this.queue.push(...this.queue.splice(at, 1));
      return already;
    }
    const promise = new Promise<string>((done, fail) => { this.queue.push({ key, childId, pictureId, done, fail }); });
    this.asked.set(key, promise);
    this.next();
    return promise;
  }

  forget(): void {
    this.round += 1;
    for (const url of this.ready.values()) URL.revokeObjectURL(url);
    this.ready.clear();
    for (const q of this.queue) q.fail(new Error('Left that day'));
    this.queue = [];
    this.asked.clear();
  }

  private next(): void {
    if (this.running >= 6) return;
    const q = this.queue.pop();
    if (!q) return;
    this.running += 1;
    const round = this.round;
    const file = this.asChild ? call('myPicture', { pictureId: q.pictureId }) : call('picture', { childId: q.childId, pictureId: q.pictureId });
    file.then(({ picture, base64 }) => {
      if (round !== this.round) throw new Error('Left that day');
      if (picture.id !== q.pictureId) throw new Error('The server sent a different picture');
      const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: picture.mime }));
      this.ready.set(q.key, url);
      q.done(url);
    }).catch(q.fail).finally(() => {
      this.running -= 1;
      if (round === this.round) this.asked.delete(q.key);
      this.next();
    });
    this.next();
  }
}
