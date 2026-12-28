import {
  ApiError, createClient, reportableUrl, type Call, type Output, type Input, type Policy,
} from '@prototype/contract';
import { obey } from './commands.ts';
import { messageOf, newId, type Context } from './context.ts';
import { keepTime } from './counting.ts';
import type { Asked, ByDay, Saved } from './store.ts';

const holdSeconds = 25;
/** Chrome ends the worker if a reply takes 30 seconds to start, so give up first. */
const giveUpMs = 28_000;
const batchSize = 500;
/** A question still waiting is sent again after this. A server put back from a backup may have lost it, and one that has not ignores it. */
const askAgainMs = 60 * 60_000;

export type Managed = { serverUrl: string | null; enrolmentCode: string | null; deviceName: string | null };
export async function managedSettings(): Promise<Managed> {
  const found: Record<string, unknown> = await chrome.storage.managed.get(null).catch(() => ({})); // throws where no policy exists
  const text = (key: string): string | null => (typeof found[key] === 'string' && found[key] !== '' ? found[key] : null);
  return { serverUrl: text('serverUrl'), enrolmentCode: text('enrolmentCode'), deviceName: text('deviceName') };
}

function checkedOrigin(text: string): string {
  let url: URL;
  try { url = new URL(text.includes('://') ? text : 'https://' + text); } catch { throw new Error('That is not a server address.'); }
  if (url.protocol !== 'https:') throw new Error('The server address must start with https://');
  return url.origin;
}

/** Talks to the server. Network calls happen outside the queue, so a held sync never holds up enforcement. */
export class Link {
  readonly #ctx: Context;
  readonly #queue: <T>(job: () => Promise<T>) => Promise<T>;
  readonly #changed: () => Promise<void>;
  #running: Promise<void> | null = null;
  #sending: Promise<void> | null = null;
  #sendAgain = false;
  #picturing: Promise<void> | null = null;
  #settingUp: Promise<void> | null = null;

  constructor(ctx: Context, queue: <T>(job: () => Promise<T>) => Promise<T>, changed: () => Promise<void>) {
    this.#ctx = ctx;
    this.#queue = queue;
    this.#changed = changed;
  }

  #call(): Call {
    const { enrolment } = this.#ctx.store.data;
    if (!enrolment) throw new Error('This laptop is not set up yet.');
    return createClient({ origin: enrolment.origin, token: enrolment.token, fetch: this.#ctx.fetch });
  }

  async enrol(request: { origin: string; code: string; deviceName: string }): Promise<void> {
    const { data } = this.#ctx.store;
    if (data.enrolment && !data.tokenRefused) throw new Error('This laptop is already set up.');
    const origin = checkedOrigin((await managedSettings()).serverUrl ?? request.origin);
    const answer = await createClient({ origin, token: null, fetch: this.#ctx.fetch })('enrol', {
      code: request.code.toUpperCase().replace(/[\s-]/g, ''), deviceName: request.deviceName.trim() || 'Laptop',
      extensionVersion: chrome.runtime.getManifest().version,
    }, AbortSignal.timeout(giveUpMs));
    await this.#queue(async () => {
      const sameChild = data.policy?.childId === answer.policy.childId;
      const days = Object.keys({ ...data.ledger, ...data.elsewhere });
      const usedHere: ByDay = Object.fromEntries(Object.entries(data.ledger).map(([day, ms]) => [day, Math.floor(ms / 1000)]));
      const known: ByDay = Object.fromEntries(days.map((day) => [day, Math.floor((data.ledger[day] ?? 0) / 1000) + (data.elsewhere[day] ?? 0)]));
      Object.assign(data, {
        enrolment: { origin, deviceId: answer.deviceId, token: answer.token }, policy: answer.policy, tokenRefused: false,
        // The server counts an earlier enrolment of this laptop as another laptop, so start from nothing here. What we know
        // was used stays as the least it can be: a server that lost its records would otherwise give the day back. Its first
        // answer shows whether it did, and then we tell it (tellAgain).
        ledger: {}, elsewhere: sameChild ? known : {}, usedBefore: sameChild ? usedHere : {}, handled: [], acks: [], lock: null, lockIssuedAt: null, extraGrants: [],
        ...(sameChild ? {
          // The answer goes to the enrolment that asked, so ask again as this one.
          asks: data.asks.map((a) => (a.decision || a.state === 'not-accepted' ? a : { ...a, request: { ...a.request, id: newId() }, state: 'waiting-to-send' as const })),
        } : { spans: [], blocked: [], pictures: [], asks: [], notices: [], openSpan: null }),
      } satisfies Partial<Saved>);
      await this.#changed();
    });
    void this.keepSyncing();
  }

  /** Tries a code from managed settings, once per code: it works once, so repeating it cannot help. */
  enrolFromManaged(): Promise<void> {
    // Chrome reports starting, installing and new settings all at once, and the code works only once.
    this.#settingUp ??= this.#tryManaged().finally(() => { this.#settingUp = null; });
    return this.#settingUp;
  }
  async #tryManaged(): Promise<void> {
    const { data } = this.#ctx.store;
    const { serverUrl, enrolmentCode, deviceName } = await managedSettings();
    if (data.enrolment || !serverUrl || !enrolmentCode || data.managedCodeTried === enrolmentCode) return;
    try {
      await this.enrol({ origin: serverUrl, code: enrolmentCode, deviceName: deviceName ?? 'Laptop' });
    } catch (error) {
      await this.#queue(async () => {
        if (error instanceof ApiError && error.code !== 'internal' && error.code !== 'too-many') data.managedCodeTried = enrolmentCode;
        this.#ctx.problem('Setting up from the managed code failed: ' + messageOf(error));
      });
    }
  }

  /** Syncs again and again while there is a server holding the line. One at a time. Never throws. */
  keepSyncing(): Promise<void> {
    this.#running ??= this.#sync().finally(() => { this.#running = null; });
    return this.#running;
  }

  async #sync(): Promise<void> {
    try {
      for (;;) {
        const began = this.#ctx.steady(); // the laptop's clock may be put back meanwhile
        const news = await this.#syncOnce();
        // Not waited for: over a slow line a backlog takes minutes, and a pause must not wait behind it.
        this.flush().catch((error: unknown) => this.#note(error));
        // An instant, empty reply means the server is not holding. Wait for the next alarm rather than hammer it.
        if (!news && this.#ctx.steady() - began < 5000) return;
      }
    } catch (error) { await this.#note(error); }
  }
  /** Being out of reach is ordinary. A server that answers no, or that we cannot understand, is a fault. */
  async #note(error: unknown): Promise<void> {
    const refused = error instanceof ApiError && error.code !== 'internal';
    const garbled = error instanceof Error && error.name === 'ZodError';
    await this.#queue(async () => {
      if (error instanceof ApiError && error.code === 'unauthorised') this.#ctx.store.data.tokenRefused = true;
      this.#ctx.problem((refused ? 'The server refused: ' : garbled ? 'A message to or from the server made no sense: ' : 'Could not reach the server: ') + messageOf(error));
    });
  }

  async #syncOnce(): Promise<boolean> {
    const { data } = this.#ctx.store;
    const policy = data.policy;
    const request = await this.#queue(async (): Promise<Input<'sync'>> => {
      await this.#changed(); // settle first, so the server hears the latest total
      await this.#ctx.save();
      const { localDate, here } = policy ? this.#ctx.used(policy) : { localDate: this.#ctx.stamp().slice(0, 10), here: 0 };
      return {
        sentAt: this.#ctx.stamp(), waitSeconds: holdSeconds, extensionVersion: chrome.runtime.getManifest().version,
        policyVersion: data.policy?.version ?? 0, ...(data.policy ? { policyIssuedAt: data.policy.issuedAt } : {}), locked: this.#ctx.lock() !== null,
        // Never "done" for something a restart would forget. The server sends it again until we can say so.
        acks: this.#ctx.store.saved ? data.acks.slice(0, 100) : [],
        leisureHere: { localDate, seconds: here },
        tab: data.sample?.counting?.tab ?? null,
      };
    });
    const reply = await this.#call()('sync', request, AbortSignal.timeout(giveUpMs));
    return this.#queue(() => this.#apply(request, reply));
  }

  async #apply(request: Input<'sync'>, reply: Output<'sync'>): Promise<boolean> {
    const { data } = this.#ctx.store;
    const before = data.policy;
    keepTime(this.#ctx); // before the correction, so it is measured against the clock as it was
    data.clockOffsetMs = Date.parse(reply.serverTime) - this.#ctx.now();
    data.tokenRefused = false;
    data.lastSyncAt = reply.serverTime;
    const delivered = new Set(request.acks.map((a) => a.commandId));
    data.acks = data.acks.filter((a) => !delivered.has(a.commandId));
    if (reply.policy && isNewer(reply.policy, before)) data.policy = reply.policy;
    // Within a day time is only ever spent, so a lower total is an older one.
    const { localDate, seconds } = reply.leisureElsewhere;
    const toldAgain = this.#tellAgain(localDate, seconds);
    data.elsewhere = { ...data.elsewhere, [localDate]: Math.max(data.elsewhere[localDate] ?? 0, seconds) };
    const fresh = data.policy ? await obey(this.#ctx, data.policy, reply.commands) : 0;
    await this.#changed();
    // If our clock had the wrong day, we have just told the server about the wrong day too. Say it again.
    const wrongDay = data.policy !== null && this.#ctx.today(data.policy) !== request.leisureHere.localDate;
    return fresh > 0 || before !== data.policy || wrongDay || toldAgain;
  }
  /**
   * After setting up again: what we used before and the server does not have becomes ours to report. Only our own: another
   * laptop tells its own. True if there was any.
   */
  #tellAgain(day: string, serverHas: number): boolean {
    const { data } = this.#ctx.store;
    const { [day]: ours, ...later } = data.usedBefore;
    if (ours === undefined) return false;
    data.usedBefore = later;
    const known = data.elsewhere[day] ?? 0;
    const missing = Math.min(ours, Math.max(0, known - serverHas));
    data.ledger = { ...data.ledger, [day]: (data.ledger[day] ?? 0) + missing * 1000 };
    data.elsewhere = { ...data.elsewhere, [day]: known - missing };
    return missing > 0;
  }

  /**
   * Sends whatever is waiting. Something leaves its queue only when the server has it, or has refused that one thing for good.
   * A server with too many of one kind does not stop the others. Pictures go by themselves, or a question would wait for them.
   */
  async flush(): Promise<void> {
    this.#sendAgain = true;
    this.#sending ??= this.#sendAll().finally(() => { this.#sending = null; });
    this.#picturing ??= this.#sendPictures().finally(() => { this.#picturing = null; });
    await Promise.all([this.#sending, this.#picturing]);
  }
  async #sendAll(): Promise<void> {
    while (this.#sendAgain) { this.#sendAgain = false; await this.#sendRecords(); }
  }
  async #sendRecords(): Promise<void> {
    const { data } = this.#ctx.store;
    const now = this.#ctx.time();
    const due = (a: Asked): boolean => a.state === 'waiting-to-send'
      || (a.state === 'sent' && a.decision === null && Math.abs(now - Date.parse(a.sentAt ?? a.request.createdAt)) > askAgainMs);
    for (const asked of data.asks.filter(due)) {
      // Asked while the clock was ahead. Left alone, it would be waiting until that day came.
      if (Date.parse(asked.request.createdAt) > now) asked.request = { ...asked.request, createdAt: this.#ctx.stamp() };
      const sent = (): void => { asked.state = 'sent'; asked.sentAt = this.#ctx.stamp(); };
      if (!(await this.#deliver('askParent', asked.request, sent, () => { asked.state = 'not-accepted'; }))) break;
    }
    let size = batchSize;
    while (data.spans.length > 0 || data.blocked.length > 0) {
      const spans = data.spans.slice(0, size);
      const blocked = data.blocked.slice(0, spans.length === size && size === 1 ? 0 : size);
      const remove = (): void => {
        data.spans = data.spans.filter((s) => !spans.some((sent) => sent.id === s.id));
        data.blocked = data.blocked.filter((b) => !blocked.some((sent) => sent.id === b.id));
      };
      const taken = await this.#deliver('reportActivity', { spans, blocked }, remove, (why) => {
        // Find the bad one by sending them singly, and set only that aside.
        if (spans.length + blocked.length > 1) { size = 1; return; }
        data.quarantine = [...data.quarantine, { at: this.#ctx.stamp(), why, item: spans[0] ?? blocked[0] }].slice(-50);
        remove();
      });
      if (!taken) break;
    }
  }
  async #sendPictures(): Promise<void> {
    const { data } = this.#ctx.store;
    for (let picture = data.pictures[0]; picture; picture = data.pictures[0]) {
      const { id } = picture;
      const remove = (): void => { data.pictures = data.pictures.filter((p) => p.id !== id); };
      const taken = await this.#deliver('uploadScreenshot', picture, remove, (why) => {
        remove();
        this.#ctx.problem('The server would not take a picture: ' + why);
      });
      if (!taken) break;
    }
  }

  /** False if the server has too many of these already, so it stays in the queue. */
  async #deliver<R extends 'askParent' | 'reportActivity' | 'uploadScreenshot'>(
    name: R, body: Input<R>, sent: () => void, refused: (why: string) => void): Promise<boolean> {
    let why: string | null = null;
    try {
      await this.#call()(name, body, AbortSignal.timeout(giveUpMs));
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      if (error.code === 'too-many') return false;
      if (error.code !== 'bad-request' && error.code !== 'conflict') throw error;
      why = error.message;
    }
    await this.#queue(async () => { if (why === null) sent(); else refused(why); });
    return true;
  }

  myDay(localDate: string): Promise<Output<'myDay'>> {
    return this.#call()('myDay', { localDate }, AbortSignal.timeout(giveUpMs));
  }
}

/** The highest version wins. A server put back from a backup counts again from a lower one, so a later save wins as well. */
const isNewer = (policy: Policy, held: Policy | null): boolean =>
  held === null || policy.version > held.version || Date.parse(policy.issuedAt) > Date.parse(held.issuedAt);

export const askableUrl = (url: string): string => {
  const reported = reportableUrl(url);
  if (!reported) throw new Error('That page cannot be asked for.');
  return reported;
};
