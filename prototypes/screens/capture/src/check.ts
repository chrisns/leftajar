import type { SkipReason } from '#contract/laptop-only';
import { isBlank, lookInside } from './inside.ts';
import { addressProblem, type Privacy } from './private.ts';
import { soon } from './time.ts';

export type OpenTab = chrome.tabs.Tab & { id: number; url: string };
/** `document` changes whenever a new page loads, even at the same address. `address` is what to call it by. */
export type Fine = { ok: true; tab: OpenTab; document: string; address: string };
/** `hidden` means the page itself says nobody can see it: another desk, or wholly covered. */
export type Check = Fine | { ok: false; why: SkipReason; hidden: boolean };

const no = (why: SkipReason, hidden = false): Check => ({ ok: false, why, hidden });

/** May this window's front tab be pictured right now? Anything unknown is a no. The toolbar sign asks this same question. */
export async function check(privacy: Privacy, windowId: number): Promise<Check> {
  const [tab] = (await soon(chrome.tabs.query({ windowId, active: true }), 1000)) ?? [];
  if (tab?.id === undefined || !tab.url) return no('cannot-check');
  const problem = isBlank(tab.url) ? null : addressProblem(privacy, tab.url);
  if (problem) return no(problem);
  // On the way to a private page: stop now. To any other page: what is on show is still this one, for as long as the next takes
  // to answer, which may be for ever. If it arrives during the picture, the picture is thrown away.
  const next = tab.pendingUrl && tab.pendingUrl !== tab.url ? addressProblem(privacy, tab.pendingUrl) : null;
  if (next && next !== 'browser-page') return no(next);

  const { main, why, document, address } = await lookInside(privacy, tab as OpenTab);
  if (main?.hidden) return no('cannot-check', true);
  if (why) return no(why);
  if (!main || !document) return no('cannot-check');
  // Some pages never finish loading. Ready, drawn and three seconds old is enough.
  if (!main.ready || !main.painted || (tab.status !== 'complete' && main.ageMs < 3000)) return no('still-loading');
  return { ok: true, tab: tab as OpenTab, document, address };
}
