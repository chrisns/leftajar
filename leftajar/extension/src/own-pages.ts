import * as z from 'zod';
import { recall, remember } from './state.ts';

/**
 * Chrome closes our own pages when it puts an update in. One of them may stand in place of a page the child was on, and that would
 * be lost. So they are noted while an update waits, and opened again by the version that comes after.
 * The addresses stay on the laptop, and are wiped as soon as they are read.
 */
const key = 'ownPages';
const Noted = z.object({ at: z.number(), pages: z.array(z.object({ url: z.string(), windowId: z.number(), index: z.number(), active: z.boolean() })).max(100) });
/** A new version starts within seconds. After longer than this it was something else, such as a browser closed for the night. */
const freshMs = 5 * 60_000;

const ours = async (): Promise<chrome.tabs.Tab[]> => (await chrome.tabs.query({})).filter((t) => t.url?.startsWith(chrome.runtime.getURL('')));

/** While an update waits, and just before a restart. */
export async function noteOwnPages(now: number): Promise<void> {
  // Forgotten with the restart, and not when only the worker stops: it tells the two apart.
  await remember({ pagesNoted: true });
  const pages = (await ours()).flatMap(({ url, windowId, index, active }) => (url ? [{ url, windowId, index, active }] : [])).slice(0, 100);
  if (pages.length > 0) await chrome.storage.local.set({ [key]: { at: now, pages } }); else await chrome.storage.local.remove(key);
}

/** Once, each time the worker starts. */
export async function openOwnPages(now: number): Promise<void> {
  if (await recall('pagesNoted')) return;
  const found = (await chrome.storage.local.get(key))[key];
  if (found === undefined) return;
  // Before anything is opened, so that a fault here can never open them again and again.
  await chrome.storage.local.remove(key);
  const noted = Noted.safeParse(found);
  if (!noted.success || Math.abs(now - noted.data.at) > freshMs) return;
  const there = (await ours()).map((t) => t.url);
  const again = new Map<number, number>();
  for (const { url, windowId, index, active } of noted.data.pages.toSorted((a, b) => a.index - b.index)) {
    const already = there.indexOf(url);
    if (already >= 0) { there.splice(already, 1); continue; }
    // A window that held nothing but our page went with it.
    await chrome.tabs.create({ url, windowId: again.get(windowId) ?? windowId, index, active })
      .catch(async () => { const made = await chrome.windows.create({ url }); if (made?.id !== undefined) again.set(windowId, made.id); });
  }
}
