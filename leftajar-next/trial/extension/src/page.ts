import { describePage, mayPicture, type Page } from '@leftajar/contract';
import { within } from './small.ts';

/**
 * May this tab be pictured? The sign and the camera both ask here, so they cannot disagree.
 * 'no' never says why, and nothing here is logged or kept: a reason would be a record of the visit.
 */
export type Verdict = { may: 'yes'; page: Page } | { may: 'no' } | { may: 'not-yet' };
export type Look = { verdict: Verdict; hidden: boolean; playing: boolean };

/** After a page changes, the last one can stay on the screen for a moment under the new one's address. */
const settleMs = 1000;
const changed = new Map<number, number>();
/** Called when a tab shows a new page. In memory only: Chrome keeps us awake far longer than it matters. */
export const pageChanged = (tabId: number, now: number): void => { changed.set(tabId, now); };
export const tabGone = (tabId: number): void => { changed.delete(tabId); };

export async function lookAt(tab: chrome.tabs.Tab, now: number): Promise<Look> {
  const id = tab.id;
  const url = tab.url ?? '';
  if (id === undefined) return { verdict: { may: 'no' }, hidden: false, playing: false };
  // Four seconds, because a page busy on a cheap laptop can be slow to answer.
  const [frames, seen] = await Promise.all([
    within(chrome.webNavigation.getAllFrames({ tabId: id }), 4000).catch(() => null),
    within(chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, func: lookInside, injectImmediately: true }), 4000).catch(() => null),
  ]);
  const main = seen?.find((s) => s.frameId === 0)?.result;
  const look = { hidden: main?.hidden ?? false, playing: seen?.some((s) => s.result?.playing) ?? false };
  return { ...look, verdict: judge() };

  function judge(): Verdict {
    // If we could not look inside, we cannot rule out a password box.
    if (!frames || !seen || !main) return { may: 'no' };
    if (seen.some((s) => !s.result || s.result.password)) return { may: 'no' };
    if (tab.pendingUrl && !mayPicture(tab.pendingUrl, [])) return { may: 'no' };
    const page = describePage(url, tab.title ?? '', frames.map((f) => f.url));
    if (!page) return { may: 'no' };
    const moved = now - (changed.get(id!) ?? -Infinity);
    const settled = main.ready && main.url === url && !(tab.pendingUrl && tab.pendingUrl !== url) && (moved < 0 || moved >= settleMs);
    return settled ? { may: 'yes', page } : { may: 'not-yet' };
  }
}

/** Runs inside the page, in each frame, on its own: it cannot use anything outside itself. */
function lookInside(): { url: string; hidden: boolean; ready: boolean; playing: boolean; password: boolean } {
  let password = false;
  let playing = document.pictureInPictureElement !== null;
  const roots: (Document | ShadowRoot)[] = [document];
  for (const root of roots) { // grows as shadow roots are found
    for (const input of root.querySelectorAll('input')) {
      // A "show password" button turns the box into an ordinary one, so its name counts too.
      const secret = input.type === 'password' || /password|one-time-code/.test(input.autocomplete)
        || (input.type === 'text' && /passw(or)?d|passcode/i.test(input.name + ' ' + input.id));
      // Only boxes on show: many ordinary pages carry a sign-in form they have not opened.
      if (secret && input.checkVisibility({ visibilityProperty: true }) && input.getClientRects().length > 0) password = true;
    }
    // A silent loop is decoration, not something being watched.
    for (const video of root.querySelectorAll('video')) playing ||= !video.paused && !video.ended && video.readyState > 2 && !(video.muted && video.loop);
    for (const element of root.querySelectorAll('*')) {
      const inner = element instanceof HTMLElement ? chrome.dom.openOrClosedShadowRoot(element) : null;
      if (inner) roots.push(inner);
    }
  }
  return { url: location.href, hidden: document.visibilityState === 'hidden', ready: document.readyState !== 'loading', playing, password };
}
