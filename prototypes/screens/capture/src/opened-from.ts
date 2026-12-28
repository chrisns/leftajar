import { Page } from '#contract';
import { nameInside } from './inside.ts';
import { nameOf, type Privacy } from './private.ts';

/** Which page's link opened a tab. Written only when that page may be named, and dropped once the tab moves on. */
type Opened = { from: Page; to: string };
const key = (tabId: number): string => 'opened-' + tabId;
const place = (url: string): string => url.split('#')[0]!;

export async function noteOpened(privacy: Privacy, sourceTabId: number, tabId: number, url: string): Promise<void> {
  const source = await chrome.tabs.get(sourceTabId).catch(() => null);
  const from = source && await nameInside(privacy, source);
  if (from && nameOf(privacy, { url })) await chrome.storage.session.set({ [key(tabId)]: { from, to: place(url) } satisfies Opened });
}
export const dropOpened = (tabId: number): Promise<void> => chrome.storage.session.remove(key(tabId));

export async function openedFrom(privacy: Privacy, tab: { id: number; url: string }): Promise<Page | null> {
  const opened = (await chrome.storage.session.get(key(tab.id)))[key(tab.id)] as Opened | undefined;
  // A redirect also ends it. Better no answer than a wrong one. The rules may have changed since, so ask again.
  return opened && opened.to === place(tab.url) && nameOf(privacy, opened.from) ? opened.from : null;
}
