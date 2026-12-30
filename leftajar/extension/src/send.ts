import { ApiError, createClient, routes, usualHelpLine, type Call, type Gap } from '@leftajar/contract';
import { connection } from './address.ts';
import { inMessages } from '@leftajar/find/copy';
import type { Shelf } from './shelf.ts';
import { within } from './small.ts';
import { remember, type State } from './state.ts';

export type Link = {
  state: State; shelf: Shelf; now: () => number; stamp: (ms: number) => string;
  fetch: (request: Request) => Promise<Response>;
  problem: (what: string) => void;
};
/** Further ahead than the server takes, so that nothing it would have taken is dropped here. */
const aheadMs = 10 * 60_000;
/** After this many minutes in a row the parent is told that pictures are failing. */
export const failingAfter = 10;
/** Longer, because a parent then learns that some ordinary page would not open to us. A few slow ones must not say it. */
export const blindAfter = 30;
export const failing = ({ data, stuck }: State): boolean => stuck || data.failedInARow >= failingAfter || data.blindMinutes >= blindAfter;

/** null when not joined. */
export async function caller({ state, fetch }: Link): Promise<{ call: Call; deviceId: string } | null> {
  const to = await connection(state.data);
  if (to) await state.change((d) => { d.lastOrigin = to.origin; });
  return to && state.data.joined ? { call: createClient({ ...to, fetch }), deviceId: state.data.joined.deviceId } : null;
}
/** Notes whether the server still knows us, whichever call finds out. */
export async function noting<T>({ state }: Link, job: Promise<T>): Promise<T> {
  try {
    const answer = await job;
    await state.change((d) => { d.refused = false; });
    return answer;
  } catch (error) {
    if (error instanceof ApiError && error.code === 'unauthorised') await state.change((d) => { d.refused = true; });
    throw error;
  }
}

/** Longer than any call is allowed, so the laptop slept before its answer was read, or the clock was changed meanwhile. */
const staleMs = 30_000;
/** What to add to this laptop's clock to get the server's, or null if the answer is too old to tell. */
export function clockOffset(serverTime: string, asked: number, read: number): number | null {
  return read < asked || read - asked > staleMs ? null : Date.parse(serverTime) - (asked + read) / 2;
}

/** Gives the newest version the server has, or null. Throws if the server cannot be reached, or its answer was read too late to go by. */
export async function heartbeat(link: Link): Promise<string | null> {
  const { state, shelf, now, stamp } = link;
  const to = await caller(link);
  if (!to) return null;
  // Broken storage must not stop this. The failing pictures are reported below.
  const waiting = await within(shelf.count(to.deviceId), 5000).catch(() => 0);
  const answered = (homeAnswered: boolean): Promise<void> => remember({ homeAnswered }).catch(() => undefined);
  await answered(false);
  const began = now();
  const reply = await noting(link, to.call('heartbeat', {
    sentAt: stamp(began), version: chrome.runtime.getManifest().version, waiting, picturesFailing: failing(state),
    watchesCalls: true, chrome: /Chrome\/(\d+)/.exec(navigator.userAgent)?.[1],
  }, AbortSignal.timeout(20_000)));
  const offset = clockOffset(reply.serverTime, began, now());
  if (offset === null) throw new DOMException('Home answered, but too long ago', 'TimeoutError'); // as if it had not. The next minute asks again
  await state.change((d) => {
    // Small differences are the network. Following them would make minutes overlap.
    if (Math.abs(offset - d.clockOffsetMs) > 2000) d.clockOffsetMs = Math.round(offset);
    Object.assign(d, { homeOffsetMs: d.clockOffsetMs, jumps: [], doubts: [] });
    d.keptDays = reply.keptDays;
    if (reply.timeZone) d.timeZone = reply.timeZone;
    if (reply.callRules !== undefined) d.callRules = reply.callRules;
    d.copyMessages = reply.copyMessages ?? null;
    d.helpLine = reply.helpLine ?? usualHelpLine;
  });
  await answered(true);
  await remember({ heardHome: true }).catch(() => undefined);
  return reply.newestVersion;
}

/**
 * Sends what is waiting, for up to 50 seconds. A minute leaves the shelf only when the server has it or this version cannot
 * read it. One that is refused, whatever the reason, goes behind the rest: the server may be the one at fault, and mended
 * tomorrow. Age and room end it (shelf.ts).
 */
export async function sendWaiting(link: Link): Promise<void> {
  const { shelf, now } = link;
  const to = await caller(link);
  if (!to) return;
  const stopAt = now() + 50_000;
  // A slow line can take longer over one minute than Chrome lets a worker sit still.
  const awake = setInterval(() => { if (now() < stopAt + 4 * 60_000) void chrome.runtime.getPlatformInfo(); }, 20_000);
  try {
    // Ahead of home and of our own clock too, so ours was wrong then. Kept until its time comes, it would be filed at a false time.
    const neverWas = (time: string): boolean => Date.parse(time) > Math.max(now(), Date.parse(link.stamp(now()))) + aheadMs;
    const gaps = await shelf.gaps(to.deviceId, 500);
    await shelf.removeGaps(gaps.filter((g) => neverWas(g.to)));
    // Ahead of home alone, and home's clock may be the slow one. It goes when its time has come.
    const time = Date.parse(link.stamp(now()));
    // Gaps go first, and a fault with them must not hold up the pictures. It is told of when those have gone.
    let trouble: { error: unknown } | null = null;
    try { await sendGaps(link, to.call, gaps.filter((g) => Date.parse(g.from) <= time && !neverWas(g.to))); } catch (error) {
      if (homeIsOut(error)) throw error;
      trouble = { error };
    }
    await sendMinutes(link, to, stopAt, neverWas);
    await sendWords(link, to, stopAt);
    if (trouble) throw trouble.error;
  } finally { clearInterval(awake); }
}
/** Nothing else would get through now either: no connection, too much for home today, or home does not know us. */
export const homeIsOut = (error: unknown): boolean => error instanceof TypeError || (error instanceof ApiError && (error.code === 'unauthorised' || error.code === 'too-many'));

async function sendMinutes(link: Link, to: { call: Call; deviceId: string }, stopAt: number, neverWas: (time: string) => boolean): Promise<void> {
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
    if (neverWas(minute.at)) {
      await shelf.removeMinute(minute.id);
      problem('A picture was dropped, because the clock was wrong when it was taken.');
      continue;
    }
    // Counted before it goes, so a cut line or a stopped worker cannot leave this one in front for ever.
    // If it cannot be counted, on a full disk say, send anyway: sending is what makes room.
    await within(shelf.putBack(minute.id), 5000).catch(() => undefined);
    try {
      await noting(link, to.call('sendMinute', minute, AbortSignal.timeout(120_000)));
      await shelf.removeMinute(minute.id);
    } catch (error) {
      // Home answered, and it was not about this one. Counted, it would put the oldest behind the rest, and that one has least time left.
      if (error instanceof ApiError && homeIsOut(error)) await within(shelf.takeBack(minute.id), 5000).catch(() => undefined);
      if (homeIsOut(error)) throw error;
      misses += 1;
      // From a time that has not come yet, because this laptop's clock was wrong. The server will take it when it has.
      const early = error instanceof ApiError && error.code === 'conflict';
      if (misses === 2) { if (early) return; throw error; }
    }
  }
}

/** Last of all, so that nothing here can hold up a picture. A page that never arrives is shown to the parent as not read. */
async function sendWords(link: Link, to: { call: Call; deviceId: string }, stopAt: number): Promise<void> {
  const { state, shelf, now, problem } = link;
  let misses = 0;
  let most = 8;
  while (now() < stopAt) {
    const [next] = inMessages(await shelf.nextWords(to.deviceId, most));
    if (!next) return;
    // Turned off since they were copied. They do not leave this laptop.
    if (state.data.copyMessages !== true) { await shelf.removeWords(next); continue; }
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
