import type { Reopen } from './restart.ts';
import {
  Policy, type Ack, type ActivitySpan, type BlockedVisit, type ChildRequest, type Decision, type Grant,
  type OpenCategory, type ScreenshotUpload, type Tab,
} from '@prototype/contract';

export type Enrolment = { origin: string; deviceId: string; token: string };
export type Asked = {
  request: ChildRequest; state: 'waiting-to-send' | 'sent' | 'not-accepted'; decision: Decision | null;
  /** The household's time when it was last sent. */
  sentAt?: string;
};
export type Counting = { tab: Tab | null; category: OpenCategory; charged: boolean };
/** What was in use when we last looked. */
export type Sample = { counting: Counting | null };
/** Both clocks when we last looked. at is the laptop's own, which a child can change. steady cannot be, but starts again with each worker. */
export type LastLook = { at: number; steady: number; run: string };
export type OpenSpan = {
  id: string; tab: Tab; category: OpenCategory; localDate: string; startedAt: string; ms: number;
  /** The last moment it is known to have been in use. */
  until: number;
  /** How long it had been going when the page took the name it has now. */
  namedAtMs?: number;
};
/** Bits of a second, or a visit too short to list, waiting to go with the next visit of the same kind on the same day. */
export type Crumbs = { localDate: string; ms: Partial<Record<OpenCategory, number>> };

export type ByDay = Record<string, number>;

/** Everything that must outlive the worker. One storage key each, so writing one never rewrites another. */
export type Saved = {
  enrolment: Enrolment | null;
  /** The server no longer knows our token. The last policy stays in force. */
  tokenRefused: boolean;
  managedCodeTried: string | null;
  policy: Policy | null;
  /** Added to the laptop's clock to get the server's time. */
  clockOffsetMs: number;
  lastLook: LastLook | null;
  /** Time that has passed and has not yet been given to a page. */
  unsettledMs: number;
  lastSyncAt: string | null;
  /**
   * Leisure charged on this laptop, in milliseconds for each day, so a clock that jumps to another day and back loses
   * nothing. Never derived from the queues below: uploading must not reset the limit.
   */
  ledger: ByDay;
  /** Seconds on the child's other laptops, for each day. */
  elsewhere: ByDay;
  /** Seconds used here before setting up again, until we know whether the server still has them. */
  usedBefore: ByDay;
  sample: Sample | null;
  /** How much free time was left when the rules were last applied, to tell which warning points have been passed since. */
  warned: { at: number; left: number } | null;
  openSpan: OpenSpan | null;
  crumbs: Crumbs | null;
  /** told: the child has heard that it ended. Read it through Context.lock(), which knows whether it has. */
  lock: { until: string | null; note: string | null; told?: boolean } | null;
  /** issuedAt of the newest lock or unlock obeyed. */
  lockIssuedAt: string | null;
  extraGrants: Grant[];
  /** Commands already carried out, with the answer given. */
  handled: Ack[];
  acks: Ack[];
  spans: ActivitySpan[];
  blocked: BlockedVisit[];
  pictures: ScreenshotUpload[];
  lastPictureAt: string | null;
  asks: Asked[];
  notices: { at: string; text: string }[];
  covered: number[];
  /** Our own pages that starting again has closed. */
  reopen: Reopen[];
  /** We have started again to get the alarms going, and none has rung since. */
  alarmsRestarted: boolean;
  /** from: the household's time when they were worked out. */
  rules: { key: string; from: number; validUntil: number; print: string } | null;
  /** Records the server refused as malformed. Kept to be looked at, not retried. */
  quarantine: { at: string; why: string; item: unknown }[];
  problems: { at: string; what: string }[];
};

const empty: Saved = {
  enrolment: null, tokenRefused: false, managedCodeTried: null, policy: null, clockOffsetMs: 0, lastLook: null, unsettledMs: 0,
  lastSyncAt: null, ledger: {}, elsewhere: {}, usedBefore: {}, sample: null, warned: null, openSpan: null, crumbs: null, lock: null, lockIssuedAt: null, extraGrants: [], handled: [], acks: [], spans: [],
  blocked: [], pictures: [], lastPictureAt: null, asks: [], notices: [], covered: [], reopen: [], alarmsRestarted: false, rules: null, quarantine: [], problems: [],
};

export class Store {
  data: Saved = structuredClone(empty);
  /** True when the browser itself has restarted since the last worker, so the last sample says nothing about now. */
  freshBrowser = false;
  /** Nothing may be saved before this: it would write an empty laptop over the real one. */
  loaded = false;
  /** True when everything in data is on the disk. */
  saved = false;
  #written = new Map<string, string>();
  #marked = false;

  /** Throws if anything cannot be read, and may then be tried again. */
  async load(): Promise<void> {
    // The device token lives here, and content scripts can read local storage unless told otherwise.
    await chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
    const found = await chrome.storage.local.get(null);
    this.freshBrowser = (await chrome.storage.session.get('alive'))['alive'] !== true;
    const early = this.data.problems;
    this.data = { ...structuredClone(empty), ...found } as Saved;
    for (const [key, value] of Object.entries(this.data)) this.#written.set(key, JSON.stringify(value));

    if (this.data.policy !== null) {
      const parsed = Policy.safeParse(this.data.policy);
      this.data.policy = parsed.success ? parsed.data : null;
      if (!parsed.success) this.data.problems.push({ at: new Date().toISOString(), what: 'The saved rules could not be read. Network rules stay as they were until the next sync.' });
    }
    this.data.problems = [...this.data.problems, ...early];
    this.loaded = true;
  }

  /**
   * One write for everything that changed, so a charge and the moment it was charged up to cannot come apart.
   * Answers with what went wrong, or null. What was not written is still owed, and goes with the next save.
   */
  async save(): Promise<string | null> {
    if (!this.loaded) return null;
    const changed: Record<string, unknown> = {};
    const texts = new Map<string, string>();
    for (const [key, value] of Object.entries(this.data)) {
      const text = JSON.stringify(value);
      if (this.#written.get(key) !== text) { changed[key] = value; texts.set(key, text); }
    }
    this.saved = false;
    try {
      if (texts.size > 0) await chrome.storage.local.set(changed);
      for (const [key, text] of texts) this.#written.set(key, text);
      this.saved = true;
      // Only now has this browser session been dealt with. Said sooner, a failed start would not be tried again.
      if (!this.#marked) await chrome.storage.session.set({ alive: true });
      this.#marked = true;
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  }
}
