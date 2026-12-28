import { routes, type CaptureEvent, type Input, type Output, type RouteName } from '#contract';
import { Home } from '../../store/own-routes.ts';

/** How this page reaches home. The parents' page uses its own address and a sign-in; the child's uses the laptop's key and its waiting pictures. */
export type Connection = {
  /** Resolves with the answer's body, or throws Refused. */
  post(name: string, input: unknown): Promise<unknown>;
  /** Pictures still on this laptop. Always empty on the parents' page. */
  waiting(): Promise<CaptureEvent[]>;
  waitingPicture(pictureId: string): Promise<Blob | null>;
};
export class Refused extends Error {
  readonly code: string;
  constructor(code: string, message: string) { super(message); this.code = code; }
}
let connection: Connection | null = null;
export const connect = (to: Connection): void => { connection = to; };
const connected = (): Connection => { if (!connection) throw new Error('Not connected'); return connection; };

/** The answer is checked against the contract, so a wrong shape fails here and not half way down the page. */
export async function call<R extends RouteName>(name: R, input: Input<R>): Promise<Output<R>> {
  return routes[name].output.parse(await connected().post(name, input)) as Output<R>;
}
export const askHousehold = async (as: 'home' | 'myHome'): Promise<Home> => Home.parse(await connected().post(as, {}));
export const waiting = (): Promise<CaptureEvent[]> => connected().waiting();

/** POST and JSON to the home server, with a bearer token. Shared by both pages. */
export async function postTo(server: string, token: string | null, name: string, input: unknown): Promise<unknown> {
  const answer = await fetch(server + '/api/' + name, {
    method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(input),
    credentials: 'omit', redirect: 'error', cache: 'no-store',
  }).catch(() => { throw new Refused('away', 'The home server did not answer.'); });
  const body = await answer.json().catch(() => null) as { error?: { code: string; message: string } } | null;
  if (!answer.ok) throw new Refused(body?.error?.code ?? 'fault', body?.error?.message ?? 'The home server said no (' + answer.status + ')');
  return body;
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

  private async fetch(childId: string, pictureId: string): Promise<Blob> {
    const waiting = await connected().waitingPicture(pictureId);
    if (waiting) return waiting;
    const { picture, base64 } = await (this.asChild ? call('myPicture', { pictureId }) : call('picture', { childId, pictureId }));
    if (picture.id !== pictureId) throw new Error('The server sent a different picture');
    return new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: picture.mime });
  }

  private next(): void {
    if (this.running >= 6) return;
    const q = this.queue.pop();
    if (!q) return;
    this.running += 1;
    const round = this.round;
    this.fetch(q.childId, q.pictureId).then((blob) => {
      if (round !== this.round) throw new Error('Left that day');
      const url = URL.createObjectURL(blob);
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
