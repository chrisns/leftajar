import type { DayView, Tab } from '@prototype/contract';
import type { Asked } from './store.ts';
import type { Cover } from './words.ts';

/** From the script inside a web page. It is told nothing but what to show. */
export type FromPage = { kind: 'hello' } | { kind: 'ask-from-cover' };
export type ToPage = { kind: 'cover'; cover: Cover } | { kind: 'uncover' };

/** From our own popup and block page. */
export type FromOurPages =
  | { kind: 'view' }
  | { kind: 'enrol'; origin: string; code: string; deviceName: string }
  | { kind: 'ask-time'; minutes: number; reason: string | null }
  | { kind: 'ask-site'; url: string; reason: string | null }
  /** url is null when the page has only just been put there and does not know what it replaced. */
  | { kind: 'why'; url: string | null }
  | { kind: 'my-day'; daysAgo: number };

/** Sent to our own pages when something may have changed. */
export type Changed = { kind: 'changed' };

export type View =
  | { enrolled: false; managedServer: string | null; problems: string[] }
  | {
      enrolled: true; childName: string;
      /** playableSeconds is what still fits into today's hours. null if the engine cannot say. */
      leisure: { leftSeconds: number; usedSeconds: number; playableSeconds: number | null; open: boolean | null };
      /** null when no rule names a homework site. */
      homeworkOpen: boolean | null;
      page: { label: string; counts: 'free-time' | 'homework' | 'free' | 'private' | 'stopped' } | null;
      lock: { until: string | null; note: string | null } | null;
      asks: Asked[]; notices: { at: string; text: string }[];
      /** What a parent could be told about right now. */
      tabs: Tab[];
      pictures: 'off' | 'on-request' | 'interval'; everyMinutes: number | null; lastPictureAt: string | null; retentionDays: number;
      waiting: number; lastSyncAt: string | null; tokenRefused: boolean; problems: string[];
    };

export type Why = { url: string | null; cover: Cover | null };

export type Reply = { ok: true; value: unknown } | { ok: false; message: string };
export type Answers = { view: View; enrol: null; 'ask-time': null; 'ask-site': null; why: Why; 'my-day': DayView };

export async function send<M extends FromOurPages>(message: M): Promise<Answers[M['kind']]> {
  const reply = await chrome.runtime.sendMessage<FromOurPages, Reply>(message);
  if (!reply.ok) throw new Error(reply.message);
  return reply.value as Answers[M['kind']];
}
