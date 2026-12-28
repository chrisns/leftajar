import { ApiError, createClient, routes, type Call, type Gap } from '@leftajar/contract';
import { inMessages } from '@leftajar/find/copy';
import { connection } from './address.ts';
import type { Shelf } from './shelf.ts';
import type { State } from './state.ts';

export type Link = {
  state: State; shelf: Shelf; now: () => number; stamp: (ms: number) => string;
  fetch: (request: Request) => Promise<Response>;
  problem: (what: string) => void;
};
const stampMs = ({ state }: Link, ms: number): number => ms + state.data.clockOffsetMs;
/** After this many minutes in a row the parent is told that pictures are failing. */
export const failingAfter = 10;

/** null when not joined. */
type Caller = { call: Call; deviceId: string };
async function caller({ state, fetch }: Link): Promise<Caller | null> {
  const to = await connection(state.data);
  if (to) await state.change((d) => { d.lastOrigin = to.origin; });
  return to && state.data.joined ? { call: createClient({ ...to, fetch }), deviceId: state.data.joined.deviceId } : null;
}
/** Notes whether the server still knows us, whichever call finds out. */
async function noting<T>({ state }: Link, job: Promise<T>): Promise<T> {
  try {
    const answer = await job;
    await state.change((d) => { d.refused = false; });
    return answer;
  } catch (error) {
    if (error instanceof ApiError && error.code === 'unauthorised') await state.change((d) => { d.refused = true; });
    throw error;
  }
}

/** Gives the newest version the server has, or null. Throws if the server cannot be reached. What waits is put right by the server's time. */
export async function heartbeat(link: Link): Promise<string | null> {
  const { state, shelf, now, stamp, problem } = link;
  const to = await caller(link);
  if (!to) return null;
  // Broken storage must not stop this. The failing pictures are reported below.
  const waiting = await shelf.count(to.deviceId).catch(() => 0);
  const began = now();
  const reply = await noting(link, to.call('heartbeat', {
    sentAt: stamp(began), version: chrome.runtime.getManifest().version, waiting, picturesFailing: state.data.failedInARow >= failingAfter,
  }, AbortSignal.timeout(20_000)));
  const offset = Date.parse(reply.serverTime) - (began + now()) / 2;
  const before = state.data.clockOffsetMs;
  await state.change((d) => {
    // Small differences are the network. Following them would make minutes overlap.
    if (Math.abs(offset - d.clockOffsetMs) > 2000) d.clockOffsetMs = Math.round(offset);
    d.keptDays = reply.keptDays;
  });
  const old = await shelf.settle(to.deviceId, stampMs(link, now()), before - state.data.clockOffsetMs).catch(() => 0); // broken storage must not stop this either
  if (old > 0) problem('Pictures over a week old were waiting, so they were dropped.');
  return reply.newestVersion;
}

/** Sends what is waiting, for up to 50 seconds. A thing leaves the shelf only when the server has it or can never take it. */
export async function sendWaiting(link: Link): Promise<void> {
  const { shelf, now } = link;
  const to = await caller(link);
  if (!to) return;
  const stopAt = now() + 50_000;
  // A slow line can take longer over one minute than Chrome lets a worker sit still.
  const awake = setInterval(() => { void chrome.runtime.getPlatformInfo(); }, 20_000);
  try {
    await sendGaps(link, to.call, await shelf.gaps(to.deviceId, 500));
    await sendMinutes(link, to, stopAt);
    await sendWords(link, to, stopAt);
  } finally { clearInterval(awake); }
}

async function sendMinutes(link: Link, to: Caller, stopAt: number): Promise<void> {
  const { shelf, now, problem } = link;
  let misses = 0;
  while (now() < stopAt) {
    const minute = await shelf.nextMinute(to.deviceId);
    if (!minute) return;
    // Something an older version saved and this one cannot use. Left alone it would block the shelf for ever.
    if (!routes.sendMinute.input.safeParse(minute).success) {
      await shelf.loseMinute(minute.id, 'failed');
      problem('A saved minute could not be read, so it was dropped.');
      continue;
    }
    try {
      await noting(link, to.call('sendMinute', minute, AbortSignal.timeout(120_000)));
      await shelf.removeMinute(minute.id);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'bad-request') {
        await shelf.loseMinute(minute.id, 'failed');
        problem('The server would not take a minute, so it was dropped.');
        continue;
      }
      const offline = error instanceof TypeError;
      if (offline || (error instanceof ApiError && (error.code === 'unauthorised' || error.code === 'too-many'))) throw error;
      await shelf.putBack(minute.id);
      misses += 1;
      if (misses === 2) throw error;
    }
  }
}

/** Last of all, so that nothing here can hold up a picture. A page that never arrives is shown to the parent as not read. */
async function sendWords(link: Link, to: Caller, stopAt: number): Promise<void> {
  const { shelf, now, problem } = link;
  let misses = 0;
  let most = 8;
  while (now() < stopAt) {
    const [next] = inMessages(await shelf.nextWords(to.deviceId, most));
    if (!next) return;
    try {
      // One from an older version may be of no use to this one. The server would say the same.
      if (!routes.sendPageWords.input.safeParse({ pages: next }).success) throw new ApiError('bad-request', 'Not of use');
      await noting(link, to.call('sendPageWords', { pages: next }, AbortSignal.timeout(60_000)));
      await shelf.removeWords(next);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : null;
      if (code === 'bad-request' && next.length > 1) { most = 1; continue; } // singly, to drop only the bad one
      if (code === 'bad-request') problem('The words of a page could not be sent, so they were dropped.');
      // 'not-found' is a server older than this. It has nowhere to put them, and never will for these pictures.
      if (code === 'bad-request' || code === 'not-found') { await shelf.removeWords(next); continue; }
      if (code !== 'internal') throw error;
      await shelf.putWordsBack(next);
      misses += 1;
      if (misses === 2) throw error;
    }
  }
}

async function sendGaps(link: Link, call: Call, gaps: Gap[]): Promise<void> {
  if (gaps.length === 0) return;
  try {
    await noting(link, call('sendGaps', { gaps }, AbortSignal.timeout(20_000)));
  } catch (error) {
    if (!(error instanceof ApiError && error.code === 'bad-request')) throw error;
    // One bad gap must not hold back the rest. Send them singly and drop only that one.
    if (gaps.length > 1) { for (const gap of gaps) await sendGaps(link, call, [gap]); return; }
    link.problem('The server would not take a gap, so it was dropped.');
  }
  await link.shelf.removeGaps(gaps);
}
