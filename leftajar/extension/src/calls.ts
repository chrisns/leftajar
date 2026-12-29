import { ApiError, callService, goodbyeMs, isForHelp, mayCall, mayLookForCall, type CallKind } from '@leftajar/contract';
import { caller, homeIsOut, noting, type Link } from './send.ts';
import { newId, within } from './small.ts';
import { recall, remember, type Saved } from './state.ts';

/** A page loaded again, or a line that dropped, is the same call. */
const sameCallMs = 5 * 60_000;
const mostHeld = 200;
/** Two presses close together are one. */
const samePressMs = 60_000;

type Tab = { id: number; kind: CallKind; service: string; live: boolean; /** Already at this address the last time we looked. */ before: boolean };

/**
 * Finds the calls that are open in any tab, notes which service and when, and shuts those a parent has not allowed.
 * Goes by the address, and by one yes or no from inside the page: is there a live camera or voice? Nothing else about a
 * call is ever read, and a failure here must not stop the pictures.
 */
export async function watchCalls({ state, now, stamp }: Link): Promise<void> {
  const { joined, timeZone } = state.data;
  if (!joined) return;
  const { deviceId } = joined;
  const open = await callTabs();
  const time = Date.parse(stamp(now()));
  const at = new Date(time).toISOString();
  const zone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

  let { calls } = state.data;
  for (const service of new Set(open.map((t) => t.service))) {
    const tabs = open.filter((t) => t.service === service);
    const last = calls.findLast((c) => c.deviceId === deviceId && c.call.service === service);
    const going = last !== undefined && Math.abs(time - Date.parse(last.call.to)) <= sameCallMs;
    const { kind } = tabs[0]!;
    // One already going when its time is up may finish. A service that is not allowed at all shuts at once.
    if (!mayCall(state.data.callRules, kind, time, zone) && !(going && mayCall(state.data.callRules, kind, time - goodbyeMs, zone))) {
      await Promise.all(tabs.map(({ id }) => chrome.tabs.update(id, { url: chrome.runtime.getURL('no-calls.html') }).catch(() => undefined)));
      continue;
    }
    if (going) calls = calls.map((c) => (c === last && at > c.call.to ? { ...c, call: { ...c.call, to: at }, sent: false } : c));
    // A page left open for hours after a call, or while the laptop slept, is not another one.
    else if (tabs.some((t) => t.live || !t.before)) calls = [...calls, { call: { id: newId(), service, from: at, to: at }, deviceId, sent: false }];
  }
  calls = calls.filter((c) => c.deviceId === deviceId && !(c.sent && Math.abs(time - Date.parse(c.call.to)) > sameCallMs)).slice(-mostHeld);
  if (JSON.stringify(calls) !== JSON.stringify(state.data.calls)) await state.change((d) => { d.calls = calls; });
}

async function callTabs(): Promise<Tab[]> {
  const before = await recall('callTabs') ?? {};
  const after: typeof before = {};
  const found = await Promise.all((await chrome.tabs.query({})).map(async ({ id, url = '', discarded }): Promise<Tab[]> => {
    const at = callService(url);
    if (!at || id === undefined || discarded || !mayLookForCall(url)) return [];
    const frames = await within(chrome.webNavigation.getAllFrames({ tabId: id }), 4000).catch(() => null);
    if (frames?.some((f) => isForHelp(f.url))) return [];
    const place = await printOf(url.replace(/[?#].*$/s, ''));
    const same = before[id]?.place === place;
    // Never in a sign-in or a bank inside the page, nor when the frames cannot be listed: one of them might be there to help.
    const frameIds = (frames ?? []).filter((f) => f.frameId === 0 || mayLookForCall(f.url)).map((f) => f.frameId);
    const live = frameIds.length > 0 && await within(chrome.scripting.executeScript({ target: { tabId: id, frameIds }, func: liveInside, injectImmediately: true }), 4000)
      .then((all) => all.some((s) => s.result === true), () => false);
    const was = same && before[id]!.live;
    after[id] = { place, live: live || was };
    // The address stays when a call has ended. Once a camera or a voice has been seen there, only that counts.
    return live || (at.joining && !was) ? [{ id, kind: at.kind, service: at.id, live, before: same }] : [];
  }));
  await remember({ callTabs: after });
  return found.flat();
}

/** Enough to know the same address again. The address itself is never put away, even in memory: it can hold the name of a room. */
const printOf = async (address: string): Promise<string> =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chrome.runtime.id + address))).subarray(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');

/** Runs inside a page of a call service, on its own. One yes or no comes back: is a camera or a voice live? */
function liveInside(): boolean {
  const roots: (Document | ShadowRoot)[] = [document];
  for (const root of roots) {
    for (const { srcObject } of root.querySelectorAll<HTMLMediaElement>('video, audio')) if (srcObject instanceof MediaStream && srcObject.getTracks().some((t) => t.readyState === 'live' && !(t instanceof CanvasCaptureMediaStreamTrack))) return true;
    for (const element of root.querySelectorAll('*')) {
      const inner = element instanceof HTMLElement ? chrome.dom.openOrClosedShadowRoot(element) : null;
      if (inner) roots.push(inner);
    }
  }
  return false;
}

/** One child's calls and presses never become another's. The same child keeps them under the laptop's new place. */
export function refileCalls(data: Saved, deviceId: string, sameChild: boolean): void {
  const move = <T extends { deviceId: string }>(all: T[]): T[] => all.flatMap((x) => (x.deviceId === deviceId ? [x] : sameChild ? [{ ...x, deviceId }] : []));
  Object.assign(data, { calls: move(data.calls), tells: move(data.tells), ...(!sameChild && { callRules: null }) });
}

/** On the disk before this resolves, unless the disk is broken. */
export async function noteTell({ state, now, stamp }: Link): Promise<void> {
  const { joined, tells } = state.data;
  if (!joined) throw new Error('Not joined');
  const at = stamp(now());
  if (tells.some((t) => Math.abs(Date.parse(at) - Date.parse(t.tell.at)) < samePressMs)) return;
  await state.change((d) => { d.tells = [...d.tells, { tell: { id: newId(), at }, deviceId: joined.deviceId }]; });
}

/** What the child said goes first. A server from before this knows neither call: then what they said waits, and the calls are let be. */
export async function sendCalls(link: Link): Promise<void> {
  const { state, problem } = link;
  const to = await caller(link);
  if (!to) return;
  const mine = <T extends { deviceId: string }>(all: readonly T[]): T[] => all.filter((x) => x.deviceId === to.deviceId);
  const trouble = (error: unknown): void => {
    if (homeIsOut(error)) throw error;
    if (!(error instanceof ApiError && error.code === 'not-found')) problem('Home would not take word of a call.');
  };
  for (const { tell } of mine(state.data.tells)) {
    try {
      await noting(link, to.call('tell', tell, AbortSignal.timeout(20_000)));
      await state.change((d) => { d.tells = d.tells.filter((t) => t.tell.id !== tell.id); });
    } catch (error) { trouble(error); }
  }
  const unsent = mine(state.data.calls).filter((c) => !c.sent).slice(0, 50).map((c) => c.call);
  if (unsent.length === 0) return;
  try {
    await noting(link, to.call('sendCalls', { calls: unsent }, AbortSignal.timeout(20_000)));
    // One that has grown meanwhile goes again.
    await state.change((d) => { d.calls = d.calls.map((c) => (unsent.some((u) => u.id === c.call.id && u.to === c.call.to) ? { ...c, sent: true } : c)); });
  } catch (error) { trouble(error); }
}
