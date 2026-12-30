import { CallRules, CallSeen, Gap, Id, Tell } from '@leftajar/contract';
import * as z from 'zod';
import type { Span } from './gaps.ts';
import { newId, within, words } from './small.ts';

/** What must outlive the worker, the browser and an update. Pictures and gaps are apart, in the shelf. */
const Joined = z.object({
  deviceId: Id, token: z.string().min(32), childName: z.string(), typedOrigin: z.string().nullable(),
  /** So that joining again for the same child keeps what is waiting, whatever place it is given. Missing if an older server did not say. */
  childId: Id.optional().catch(undefined),
});
const Millis = z.number().finite();

/** Each part falls back alone, so one bad value cannot cost a laptop its place. */
const Saved = z.object({
  /** Made once. Joining again with it adds no second laptop. */
  installId: Id.catch(newId),
  joined: Joined.nullable().catch(null),
  /** The server's address when last used, for when Chrome is slow to give the managed one. */
  lastOrigin: z.string().nullable().catch(null),
  /** The server no longer knows our token. Pictures are still taken and kept. */
  refused: z.boolean().catch(false),
  /** Added to this laptop's clock to get the server's. */
  clockOffsetMs: Millis.catch(0),
  /** The same, as home last told us. The one above differs while home is away and the clock has been put back. */
  homeOffsetMs: Millis.nullable().catch(null),
  /** How far the time has jumped on since home last answered: sleep, or somebody changing the clock. */
  jumps: z.array(Millis).catch([]),
  /** The longest of those, too long to be a laptop shut for a weekend. See tooOld in shelf.ts. */
  doubts: z.array(z.object({ before: Millis, ms: Millis })).catch([]),
  keptDays: z.number().int().min(0).nullable().catch(null),
  /** The household's, for the child's own page when the server cannot be reached. */
  timeZone: z.string().nullable().catch(null),
  /** When the last minute began, by this laptop's clock. */
  lastMinute: Millis.nullable().catch(null),
  /** The gap that grows if the next minute is missed for the same reason. */
  openGap: Gap.nullable().catch(null),
  /** Gaps the shelf has not taken yet. */
  gapsToShelve: z.array(z.object({ gap: Gap, deviceId: Id })).catch([]),
  /** What a parent allows, as last heard. It holds away from home too. null for no limits. */
  callRules: CallRules.nullable().catch(null),
  /** May the comments shown in Google documents be copied? As last heard. null, from a server that does not say, is no. */
  copyMessages: z.boolean().nullable().catch(null),
  /** The home's help line: help-line.ts in contract/. null until home has been heard from, and then our pages name nobody. */
  helpLine: z.string().nullable().catch(null),
  /** Calls not told of yet, or still going. Which service and when, and nothing else. */
  calls: z.array(z.object({ call: CallSeen, deviceId: Id, sent: z.boolean() })).catch([]),
  /** "Something on a call upset me", until home has it. */
  tells: z.array(z.object({ tell: Tell, deviceId: Id })).catch([]),
  /** Minutes in a row in which the page in use, or every page, should have been pictured and was not. */
  failedInARow: z.number().int().min(0).catch(0),
  /** Minutes since the last picture in which Chrome would not let us look inside an ordinary page. Never sent. */
  blindMinutes: z.number().int().min(0).catch(0),
  /** So a version that will not install cannot make us restart for ever. */
  restartedFor: z.object({ version: z.string(), at: Millis }).nullable().catch(null),
  /** For a grown-up mending this. Never says which page. */
  problems: z.array(z.object({ at: Millis, what: z.string() })).catch([]),
});
export type Saved = z.infer<typeof Saved>;

export const schema = 1;
type Raw = Record<string, unknown>;
/**
 * migrations[0] turns what schema 1 stored into schema 2, and so on. Only ever add to the end. To change what is stored:
 * raise `schema`, add the step, and keep test/stored/, which holds what each released version left behind.
 *
 * AN UNDO PUTS AN OLDER VERSION IN FRONT OF NEWER DATA. So a step may only add keys: never rename one, and never give one
 * a new shape. A version that meets newer data leaves what it cannot read alone, and uses the rest.
 */
export const migrations: readonly ((raw: Raw) => Raw)[] = [];

export function migrate(raw: Raw, steps = migrations, target = schema): Raw {
  if (steps.length !== target - 1) throw new Error('Each schema after the first needs exactly one step');
  const from = raw['schema'];
  // Nothing stored yet, or stored by a newer version than this one: read what we can and change nothing.
  if (typeof from !== 'number' || from > target) return raw;
  return { ...steps.slice(from - 1).reduce((data, step) => step(data), raw), schema: target };
}

export class State {
  readonly data: Saved;
  /** The last save failed, so Chrome's storage is broken or full. We go on from memory. */
  stuck = false;
  #written: Raw;
  #schema: number;
  #saving: Promise<void> = Promise.resolve();
  private constructor(data: Saved, written: Raw, stored: number) { this.data = data; this.#written = written; this.#schema = stored; }

  static async load(): Promise<State> {
    // The token is in here. Without this, scripts running inside web pages could be given it.
    await chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
    const found = await chrome.storage.local.get(null);
    const data = Saved.parse(migrate(found));
    const stored = Number(found['schema'] ?? 0);
    // From a newer version: count what we made of it as already written, so nothing is saved over it until it really changes.
    const state = new State(data, stored > schema ? { ...found, ...structuredClone(data) } : found, Math.max(schema, stored));
    const unread = 'What was saved about joining could not be read. Join this laptop again.';
    if (found['joined'] && !data.joined && !data.problems.some((p) => p.what === unread)) data.problems.push({ at: Date.now(), what: unread });
    await state.#save();
    return state;
  }

  /**
   * The change is made at once, and is on the disk when this resolves, unless `stuck` is then set. It never throws: a disk
   * that cannot be written must not stop the pictures, the heartbeat or the update that may mend it.
   */
  change(edit: (data: Saved) => void): Promise<void> {
    edit(this.data);
    return this.#save();
  }
  /** For joining. All of it is written, in this version's shape, so that a newer version runs its steps on it again. */
  changeAll(edit: (data: Saved) => void): Promise<void> {
    this.#written = {};
    this.#schema = schema;
    return this.change(edit);
  }
  /** One after another, so an older value can never land on a newer one. Everything changed goes in one write. */
  #save(): Promise<void> {
    this.#saving = this.#saving.then(async () => {
      const all: Raw = { ...this.data, schema: this.#schema };
      const changed = structuredClone(Object.fromEntries(Object.entries(all).filter(([key, value]) => JSON.stringify(this.#written[key]) !== JSON.stringify(value))));
      if (Object.keys(changed).length === 0) return;
      try {
        await within(chrome.storage.local.set(changed), 10_000);
        this.#written = { ...this.#written, ...changed };
        this.stuck = false;
      } catch (error) {
        if (!this.stuck) console.warn('Saving: ' + words(error));
        this.stuck = true;
      }
    });
    return this.#saving;
  }
}

/** For our own pages, which only read. */
export const readSaved = async (): Promise<Saved> => Saved.parse(migrate(await chrome.storage.local.get(null)));

/** Forgotten when the browser closes or the extension restarts, but not when only the worker stops. */
export type Session = {
  /** When the last minute began, and whether it ended. null after joining as another child. */
  minute: { at: number; ended: boolean; id?: string } | null;
  /** When Chrome last called us for anything, and the times it did not for so long that the laptop was asleep. */
  sign: number;
  slept: Span[];
  /** Our own pages were noted while an update waits. See own-pages.ts. */
  pagesNoted: boolean;
  /** The timer was found missing or stuck, so missed time was our fault and not sleep. */
  timerLost: boolean;
  /** The last try to reach home worked. Until it does, a jump in the time may be the clock and not sleep. */
  homeAnswered: boolean;
  /** Home has told us the time since the browser started. A restart lets anybody set the clock. */
  heardHome: boolean;
  /** Window ids, last used first. */
  windowOrder: number[];
  /** Tabs at a call service. live: a camera or a voice has been seen there since it opened at this address. */
  callTabs: Record<string, { /** A fingerprint of the address, never the address. */ place: string; live: boolean }>;
  updateWaiting: { version: string; since: number };
  /** answer: what Chrome said, or null if it never did. */
  updateAsked: { version: string; at: number; answer?: string | null };
};
export async function recall<K extends keyof Session>(key: K): Promise<Session[K] | undefined> {
  return (await chrome.storage.session.get(key))[key] as Session[K] | undefined;
}
export const remember = (values: Partial<Session>): Promise<void> => chrome.storage.session.set(values);
