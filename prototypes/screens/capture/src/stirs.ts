/**
 * Counts changes that a check before and a check after could both miss, such as a hop to another tab and back.
 * The counts and addresses are in memory only, and are never kept or sent.
 */
const counts = new Map<string, number>();
const at = new Map<number, string>();
const add = (key: string): void => { counts.set(key, (counts.get(key) ?? 0) + 1); };

export function watchForStirs(): void {
  chrome.tabs.onActivated.addListener(({ windowId }) => { add('w' + windowId); });
  chrome.webNavigation.onCommitted.addListener(({ tabId, frameId, url }) => { if (frameId === 0) { add('t' + tabId); at.set(tabId, url); } });
  // Some pages set the address they already have, over and over. Nothing moved, so it must not cost a picture.
  chrome.webNavigation.onHistoryStateUpdated.addListener(({ tabId, frameId, url }) => { if (frameId === 0 && at.get(tabId) !== url) { add('t' + tabId); at.set(tabId, url); } });
  chrome.tabs.onRemoved.addListener((tabId) => { at.delete(tabId); });
}
export const stirs = (windowId: number): number => counts.get('w' + windowId) ?? 0;
/** `url` is where the tab is now, in case it got there before we were awake to see. */
export function tabStirs(tabId: number, url: string): number {
  if (!at.has(tabId)) at.set(tabId, url);
  return counts.get('t' + tabId) ?? 0;
}
