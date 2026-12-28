import { messageOf, type Context } from './context.ts';

/** Our own pages that are open. Chrome closes them when the extension starts again, and leaves everybody else's. */
export type Reopen = { url: string; windowId: number; index: number; active: boolean };

/**
 * Starts the extension again, for a new version or to get Chrome's alarms going. False if that has to wait: not while
 * anything is unsaved, or the child's minutes would be lost with it. Block pages are noted first, and the reason a child
 * is typing goes with them, as the page keeps it in its own address.
 */
export async function restart(ctx: Context): Promise<boolean> {
  const { data } = ctx.store;
  const open = await chrome.tabs.query({});
  data.reopen = open.flatMap(({ url, windowId, index, active }) => (url?.startsWith(chrome.runtime.getURL('')) ? [{ url, windowId, index, active }] : []));
  await ctx.save();
  if (!ctx.store.saved) { data.reopen = []; return false; }
  chrome.runtime.reload();
  return true;
}

/** Puts the block pages back. Each is forgotten first: one that will not open must not be tried for ever. */
export async function reopen(ctx: Context): Promise<void> {
  const { data } = ctx.store;
  const pages = data.reopen;
  if (pages.length === 0) return;
  data.reopen = [];
  await ctx.save();
  for (const { url, windowId, index, active } of pages) {
    try {
      await chrome.tabs.create({ url, windowId, index, active }).catch(() => chrome.windows.create({ url })); // its window closed with it
    } catch (error) { ctx.problem('A page could not be opened again: ' + messageOf(error)); }
  }
}
