import { lookAt } from './page.ts';
import { failingAfter } from './send.ts';
import type { State } from './state.ts';

/** The pinned sign. It is drawn on the laptop only: what it shows is never saved or sent. */
const icon = (name: 'on' | 'off'): Record<string, string> => ({ 16: `/icons/${name}-16.png`, 32: `/icons/${name}-32.png` });
export const signs = {
  on: 'Pictures are on. Click to see them.',
  off: 'No pictures of this page.',
  bad: 'Pictures are not working. It is not your fault.',
  new: 'Leftajar is not set up yet. A grown-up can click here.',
} as const;

/** For the whole browser. A tab that is never pictured has its own, below. */
export async function showState({ data }: State): Promise<void> {
  const title = !data.joined ? signs.new : data.refused || data.failedInARow >= failingAfter ? signs.bad : signs.on;
  await Promise.all([
    chrome.action.setTitle({ title }), chrome.action.setBadgeText({ text: title === signs.on ? '' : '!' }),
    chrome.action.setBadgeBackgroundColor({ color: '#b3261e' }),
  ]);
}
/** If we cannot tell, it says pictures are on. */
export async function showTab(tabId: number, now: number): Promise<void> {
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab.active) return;
    const off = (await lookAt(tab, now)).verdict.may === 'no';
    await chrome.action.setIcon({ tabId, path: icon(off ? 'off' : 'on') });
    // An empty title goes back to the one for the whole browser.
    await chrome.action.setTitle({ tabId, title: off ? signs.off : '' });
  } catch { /* The tab has gone. */ }
}
