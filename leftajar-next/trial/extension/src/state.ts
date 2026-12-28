import { Gap, Id } from '@leftajar/contract';
import * as z from 'zod';
import { newId } from './small.ts';

/** What must outlive the worker, the browser and an update. Pictures and gaps are apart, in the shelf. */
const Joined = z.object({ deviceId: Id, token: z.string().min(32), childName: z.string(), typedOrigin: z.string().nullable() });
export type Joined = z.infer<typeof Joined>;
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
  keptDays: z.number().int().min(0).nullable().catch(null),
  /** When the last minute began, by this laptop's clock. */
  lastMinute: Millis.nullable().catch(null),
  /** Set while a minute is being pictured. Still set later means we were stopped halfway. */
  unfinished: z.object({ id: Id, at: Millis }).nullable().catch(null),
  /** The gap that grows if the next minute is missed for the same reason. */
  openGap: Gap.nullable().catch(null),
  /** Time with no minute, which was sleep if the clock is to be believed. Only home can say. `offsetMs` is what it had said when the time began. */
  unsure: z.array(z.object({ from: Millis, to: Millis, offsetMs: Millis })).catch([]),
  /** Minutes in a row in which an ordinary page failed and none worked. */
  failedInARow: z.number().int().min(0).catch(0),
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
  #written: Raw;
  private constructor(data: Saved, written: Raw) { this.data = data; this.#written = written; }

  static async load(): Promise<State> {
    // The token is in here. Without this, scripts running inside web pages could be given it.
    await chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
    const found = await chrome.storage.local.get(null);
    const state = new State(Saved.parse(migrate(found)), found);
    if (found['joined'] && !state.data.joined) state.data.problems.push({ at: Date.now(), what: 'What was saved about joining could not be read. Join this laptop again.' });
    await state.#save({ schema: Math.max(schema, Number(found['schema'] ?? 0)) });
    return state;
  }

  /** The change is made at once, and is on the disk when this resolves. Everything changed goes in one write. */
  change(edit: (data: Saved) => void): Promise<void> {
    edit(this.data);
    return this.#save({});
  }
  async #save(more: Raw): Promise<void> {
    const all: Raw = { ...this.data, ...more };
    const changed = Object.fromEntries(Object.entries(all).filter(([key, value]) => JSON.stringify(this.#written[key]) !== JSON.stringify(value)));
    if (Object.keys(changed).length === 0) return;
    this.#written = { ...this.#written, ...structuredClone(changed) };
    await chrome.storage.local.set(changed);
  }
}

/** For our own pages, which only read. */
export const readSaved = async (): Promise<Saved> => Saved.parse(migrate(await chrome.storage.local.get(null)));

/** Forgotten when the browser closes or the extension restarts, but not when only the worker stops. */
export type Session = {
  alive: boolean;
  /** The timer was found missing or stuck, so missed time was our fault and not sleep. */
  timerLost: boolean;
  /** Window ids, last used first. */
  windowOrder: number[];
  updateWaiting: { version: string; since: number };
  updateAsked: { version: string; at: number };
};
export async function recall<K extends keyof Session>(key: K): Promise<Session[K] | undefined> {
  return (await chrome.storage.session.get(key))[key] as Session[K] | undefined;
}
export const remember = (values: Partial<Session>): Promise<void> => chrome.storage.session.set(values);
