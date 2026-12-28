import { PicturesBroken } from '#contract';
import { faulty, type Outcome } from './minute.ts';
import type { Call } from './server.ts';
import { localDateOf } from './time.ts';

const enough = 10;

/** Counts pictures that failed on allowed pages, in a row. A skipped page neither adds nor clears, so gaps never set it off. */
export async function countFault(outcome: Outcome | 'crashed'): Promise<void> {
  const failed = outcome === 'crashed' || (!outcome.kept && faulty.includes(outcome.why));
  const worked = outcome !== 'crashed' && outcome.kept && outcome.pictures > 0;
  if (!failed && !worked) return;
  const failures = failed ? (await failuresSoFar()) + 1 : 0;
  await chrome.storage.session.set({ failures });
  if (failures < enough) return;
  const localDate = localDateOf(Date.now()), days = await brokenDays();
  if (days.some((d) => d.note.localDate === localDate)) return;
  await chrome.storage.local.set({ brokenDays: [...days, { note: PicturesBroken.parse({ id: crypto.randomUUID(), localDate }), sent: false }].slice(-mostDays) });
}
/** Every day it broke, not only the last: a laptop can be away from home for a week. */
type BrokenDay = { note: PicturesBroken; sent: boolean };
const mostDays = 14;
const brokenDays = async (): Promise<BrokenDay[]> => (await chrome.storage.local.get<{ brokenDays?: BrokenDay[] }>('brokenDays')).brokenDays ?? [];
const failuresSoFar = async (): Promise<number> => (await chrome.storage.session.get<{ failures?: number }>('failures')).failures ?? 0;
export const isBroken = async (): Promise<boolean> => (await failuresSoFar()) >= enough;

/** Once a day, with the day and no time. */
export async function tellFault(call: Call): Promise<void> {
  for (const { note } of (await brokenDays()).filter((d) => !d.sent)) {
    if (!(await call('picturesBroken', note)).ok) return;
    await chrome.storage.local.set({ brokenDays: (await brokenDays()).map((d) => (d.note.id === note.id ? { ...d, sent: true } : d)) });
  }
}
