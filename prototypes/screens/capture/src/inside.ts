import type { Page } from '#contract';
import type { SkipReason } from '#contract/laptop-only';
import { inspectFrame, type Seen } from './in-page.ts';
import { addressProblem, isHelp, isNever, nameOf, type Privacy } from './private.ts';
import { soon } from './time.ts';

type Frame = chrome.webNavigation.GetAllFrameResultDetails;
export type Inside = {
  /** Null: nothing private was found in it. */
  why: SkipReason | null;
  main: Seen | null;
  /** The address to judge and name it by. Not the tab's own when that is about:blank. */
  address: string;
  /** Changes whenever a new page loads, even at the same address. */
  document: string | null;
};
/** Chrome lets no extension into its own shop, so silence there is not a fault. */
const closedToUs = /^https:\/\/(chromewebstore\.google\.com|chrome\.google\.com\/webstore)(\/|$)/;
export const isBlank = (url: string): boolean => /^about:blank([?#]|$)/.test(url);

/** What is in a tab whose address is allowed: every frame, and every box in them. Anything unknown is a no. */
export async function lookInside(privacy: Privacy, tab: { id: number; url: string }, patience = 3000): Promise<Inside> {
  const found: Inside = { why: null, main: null, address: tab.url, document: null };
  const all = await soon(chrome.webNavigation.getAllFrames({ tabId: tab.id }), 1000);
  const frames = (all ?? []).filter((f) => (f.documentLifecycle ?? 'active') === 'active');
  const top = frames.find((f) => f.frameId === 0);
  // Chrome leaves the main frame of a blob: page out of its list.
  if (!all || (!top && !tab.url.startsWith('blob:'))) return { ...found, why: 'cannot-check' };
  if (frames.some((f) => isHelp(privacy, f.url))) return { ...found, why: 'help-site' };

  // Without injectImmediately this waits for the whole page, adverts included.
  const answers = await soon(chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, injectImmediately: true, func: inspectFrame }), patience);
  const seen = new Map((answers ?? []).flatMap((a) => (a.result ? [[a.frameId, a.result as Seen] as const] : [])));
  const main = found.main = seen.get(0) ?? null;
  found.document = top?.documentId ?? answers?.find((a) => a.frameId === 0)?.documentId ?? null;
  // An allowed page that loaded, and Chrome will not let us look. If that goes on, pictures are broken and somebody must be told.
  if (!main) return { ...found, why: top?.errorOccurred || closedToUs.test(tab.url) ? 'cannot-check' : 'check-failed' };
  if (!found.document) return { ...found, why: 'cannot-check' };

  if (isBlank(tab.url)) {
    if (main.empty) return { ...found, why: 'browser-page' };
    // A page can fill a blank tab with another site's page, which is then what is on show.
    const inner = frames.find((f) => f.parentFrameId === 0 && addressProblem(privacy, f.url) === null && !seen.get(f.frameId)?.outOfSight);
    found.address = main.origin + '/';
    const why = addressProblem(privacy, found.address);
    if (why) return { ...found, why };
    if (inner) found.address = inner.url;
  }

  const outOfSight = (frame: Frame): boolean => {
    if (frame.frameId === 0) return false;
    if (seen.get(frame.frameId)?.outOfSight || seen.get(frame.parentFrameId)?.framesShowing === 0) return true;
    const parent = frames.find((f) => f.frameId === frame.parentFrameId);
    return parent !== undefined && outOfSight(parent);
  };
  if (main.secretBox) return { ...found, why: 'password-box' };
  for (const frame of frames.filter((f) => f.frameId !== 0 && !outOfSight(f))) {
    if (isNever(privacy, frame.url)) return { ...found, why: 'never-pictured' };
    const answer = seen.get(frame.frameId);
    if (answer?.secretBox) return { ...found, why: 'password-box' };
    // A frame that failed to load has nothing in it to look at.
    if (!answer && !frame.errorOccurred) return { ...found, why: 'cannot-check' };
  }
  return found;
}

/** The name of a page that is not being pictured. It is held to the same test, so a sign-in page in another tab is not named. */
export async function nameInside(privacy: Privacy, tab: { id?: number | undefined; url?: string | undefined; title?: string | undefined }): Promise<Page | null> {
  if (tab.id === undefined || !tab.url || (!isBlank(tab.url) && addressProblem(privacy, tab.url))) return null;
  const { why, address } = await lookInside(privacy, { id: tab.id, url: tab.url }, 1500);
  return why ? null : nameOf(privacy, { url: address, title: tab.title });
}
