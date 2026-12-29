import { closest, isHelpSite, type WhyShut } from '@leftajar/contract';
import { stopsAt } from '@leftajar/rules';
import { elsewhere } from './address.ts';
import type { Judge, Judged } from './judge.ts';
import { inFrames, isBlank, type OpenTab, type Seen } from './look.ts';
import type { ForPage, Say, Strip } from './messages.ts';
import { notOpen } from './network-name.ts';
import { within } from './small.ts';
import type { State } from './state.ts';
import { coverFor } from './cover-words.ts';
import { minutes, untilShut, warning } from './words.ts';

export const notOpenPage = (url: string): string => chrome.runtime.getURL(notOpen) + '#' + url;

/** stop: what ends this page first, be it the minutes, the hours or an order. A child must never read 40 minutes with ten to go. */
export function strip({ site, uses, buttons, claim, funLeft, trustLeft, question }: Judged, stop: { seconds: number; why: WhyShut } | null): Strip | null {
  if (!question) return null;
  if (site !== 'either' && site !== 'play' && site !== 'just-play') return null;
  const left = uses === 'fun' ? funLeft : uses === 'trust' ? trustLeft : 0;
  const time = stop !== null && stop.seconds < left - 1 ? untilShut(stop.seconds, stop.why)
    : uses === 'fun' ? minutes(funLeft) + ' of fun left' : uses === 'trust' ? minutes(trustLeft) + ' free left' : 'Free';
  const said = claim && buttonsMatter(site, claim.page !== null) ? { button: claim.claim.button, words: claim.claim.words } : null;
  return { time, buttons: said ? [] : [...buttons], claim: said };
}
const buttonsMatter = (site: Judged['site'], alone: boolean): boolean => site === 'either' || (site === 'play' && alone);

/** What one page is told. graceUntil: it was open and in use, and something far away shut it with no warning. */
export function forPage(judge: Judge, tab: { shown: string; url: string; showing: boolean }, judged: Judged, now: number, offsetMs: number, say: Say[], graceUntil: number | null): ForPage {
  const until = graceUntil ?? (judged.deadline === null ? null : Date.parse(judged.deadline));
  const why = (judged.shut === 'fault' || judged.shut === 'not-joined' ? null : judged.shut) ?? (judged.question && until !== null && graceUntil === null ? stopsAt(judged.question)?.why : null) ?? 'fun-closed';
  const inMs = until === null ? 0 : Math.max(0, until - now);
  return {
    kind: 'leftajar-page', say,
    cover: judged.shut && graceUntil === null ? coverFor(judged.shut, judged.buttons, judged.site) : null,
    // Only a site the parents themselves put down as a game. One that is merely on no list may hold a drawing.
    game: closest(judge.sites, tab.url)?.kind === 'just-play' && !judge.heldWork(tab.url),
    inside: isBlank(tab.shown) && tab.url !== tab.shown ? tab.url : null,
    stop: until === null ? null : {
      inMs, at: until - offsetMs, cover: coverFor(why, [], judged.site),
      warnings: (judge.rules?.warnAt ?? []).filter((m) => m * 60_000 < inMs)
        .map((m) => ({ id: `warn-${m}-${why}`, inMs: inMs - m * 60_000, text: warning(m * 60, why) })),
    },
    strip: tab.showing && !judged.shut ? strip(judged, until === null ? null : { seconds: inMs / 1000, why }) : null,
  };
}

/** The last thing each tab was told, so that a page with nothing new is left alone. In memory: after a restart all are told again. */
export type Told = Map<number, string>;

/** Gives every tab its orders at once. Safe to repeat. Returns the pages that heard and did as they were told. */
export async function deliver(state: State, seen: Seen, orders: ReadonlyMap<number, ForPage>, lastTold: Told): Promise<ReadonlySet<number>> {
  const heard = new Set<number>();
  await Promise.all(seen.tabs.map(async (tab) => {
    const order = orders.get(tab.id);
    if (tab.discarded) return; // not running: judged again when it loads
    // A help site is never spoken to, but it must not stay silent because of what the tab held before.
    if (!order) return giveSoundBack(state, tab);
    const key = tab.shown + JSON.stringify({ ...order, stop: order.stop?.cover.title });
    // At every look: a child can unmute a covered tab. Not for our own fault, when the page may still be inside its time.
    if (order.cover && !order.cover.fault) await silence(state, tab);
    if (order.stop === null && order.say.length === 0 && lastTold.get(tab.id) === key) return;
    const took = await tell(tab, order);
    if (took) { heard.add(tab.id); lastTold.set(tab.id, key); }
    // Our own fault silences only a page that says it is covered. One still inside its time plays on, and is told again at the next look.
    if (order.cover?.fault && took) await silence(state, tab);
    if (!order.cover || took === false) await giveSoundBack(state, tab);
  }));
  const open = new Set(seen.tabs.map((t) => t.id));
  state.data.muted = state.data.muted.filter((id) => open.has(id));
  for (const id of lastTold.keys()) if (!open.has(id)) lastTold.delete(id);
  return heard;
}

/**
 * Is the page we judged still there? A look can take seconds, and a child may have gone to a help site since. Only another site counts as
 * gone, or a game could dodge its cover by changing the end of its own address. A page that has gone is judged by the look its move began.
 */
async function stillThere(tab: OpenTab): Promise<boolean> {
  const now = (await chrome.tabs.get(tab.id).catch(() => null))?.url;
  return !!now && !isHelpSite(now) && new URL(now).origin === new URL(tab.shown).origin;
}

/** false: it heard, and carries on inside the time it had. null: no answer. */
async function tell(tab: OpenTab, order: ForPage): Promise<boolean | null> {
  const send = async (): Promise<boolean> => await chrome.tabs.sendMessage<ForPage, boolean>(tab.id, order, { frameId: 0 }) !== false;
  const first = await within(send(), 2000);
  if (first !== null) return first;
  if (!await stillThere(tab)) return null;
  // Open since before we were installed or updated, so it has no script of ours, or an old one that hears nothing.
  const put = await within(chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['page.js'], injectImmediately: true }), 2000);
  const second = put && await within(send(), 2000);
  if (second !== null) return second;
  if (!order.cover) return null;
  // A page that cannot hold our script, such as data:, cannot be typed in through us either. Moved off, unless it has gone by itself.
  // Cut short: Chrome refuses an address over 2 MB, and a data: page may be nearly that long by itself.
  const current = await chrome.tabs.get(tab.id).catch(() => null);
  if (put === null && current?.url === tab.shown && !/^https?:/.test(tab.shown)) await chrome.tabs.update(tab.id, { url: notOpenPage((tab.url === elsewhere ? tab.shown : tab.url).slice(0, 100_000)) }).catch(() => undefined);
  return null;
}

/** A cover hides a page and does not quieten it. Frames keep their own videos, and a floating one would stay above everything. */
async function silence(state: State, tab: OpenTab): Promise<void> {
  if (!await stillThere(tab)) return;
  if (!tab.muted) {
    // Written down first: stopped between the two, we would never know that the silence was ours.
    const ours = state.data.muted.includes(tab.id);
    if (!ours) { state.data.muted.push(tab.id); await state.save(); }
    // Writing takes a moment, and the child may have gone to a help site in it.
    if (!await stillThere(tab)) { if (!ours) state.data.muted = state.data.muted.filter((id) => id !== tab.id); return; }
    await chrome.tabs.update(tab.id, { muted: true, autoDiscardable: false }).catch(() => undefined);
  } else await chrome.tabs.update(tab.id, { autoDiscardable: false }).catch(() => undefined); // muted by the child: it may still hold a drawing
  if (tab.busy || tab.boxed) await inFrames(tab.id, hold);
}
async function giveSoundBack(state: State, tab: OpenTab): Promise<void> {
  if (!state.data.muted.includes(tab.id)) return;
  await chrome.tabs.update(tab.id, { muted: false, autoDiscardable: true }).catch(() => undefined);
  state.data.muted = state.data.muted.filter((id) => id !== tab.id);
}
function hold(): void {
  document.querySelectorAll<HTMLMediaElement>('video, audio').forEach((m) => { m.pause(); });
  if (document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => undefined);
  (globalThis as { documentPictureInPicture?: { window: Window | null } }).documentPictureInPicture?.window?.close();
}
