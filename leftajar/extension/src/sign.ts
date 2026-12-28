import { lookAt } from './page.ts';
import { failing } from './send.ts';
import { within, words } from './small.ts';
import type { State } from './state.ts';

/** The pinned sign. It is drawn on the laptop only: what it shows is never saved or sent. */
const icon = (name: 'on' | 'off'): Record<string, string> => ({ 16: `/icons/${name}-16.png`, 32: `/icons/${name}-32.png` });
export const signs = {
  on: 'Pictures are on. Click to see them.',
  off: 'No pictures of this page.',
  bad: 'Leftajar has a problem. Pictures may still be taken. It is not your fault. You can tell a grown-up.',
  new: 'Leftajar is not set up yet. A grown-up can click here.',
  forgotten: 'Pictures are on, but home has forgotten this laptop. A grown-up can click here.',
} as const;

const wordsFor = (state: State): string => {
  const { data } = state;
  return !data.joined ? signs.new : failing(state) ? signs.bad : data.refused ? signs.forgotten : signs.on;
};

/**
 * For the whole browser. Each tab has its own words as well, below, and those hide these: true if they have changed, and
 * then the tabs on show need drawing again. It is only a sign: without it, everything else goes on.
 */
export async function showState(state: State): Promise<boolean> {
  const title = wordsFor(state);
  try {
    const before = await within(chrome.action.getTitle({}), 2000);
    await within(Promise.all([
      chrome.action.setTitle({ title }), chrome.action.setBadgeText({ text: title === signs.on ? '' : '!' }),
      chrome.action.setBadgeBackgroundColor({ color: '#b3261e' }),
    ]), 2000);
    return before !== title;
  } catch (error) { console.warn('The sign: ' + words(error)); return false; }
}
/** Each draw is numbered when it begins, before the page is looked at. The one begun last wins, however late an older one ends. */
let begun = 0;
const drawn = new Map<number, number>();

/** If we cannot tell, it says pictures are on. */
export async function showTab(tabId: number, now: number, ours: readonly string[], state: State): Promise<void> {
  const mine = begun += 1;
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab.active) return;
    const off = (await lookAt(tab, now, ours)).verdict.may === 'no';
    await draw(tabId, off, state, mine);
  } catch { /* The tab has gone. */ }
}
/**
 * For the camera, just before a picture. False if Chrome would not draw it, and the words still say "No pictures" or cannot be
 * read: that sign is the one a child can trust, so there must be no picture then.
 */
export async function showSign(tabId: number, off: boolean, state: State): Promise<boolean> {
  try {
    if (await within(draw(tabId, off, state, begun += 1), 1000)) return true;
  } catch { /* What it says now decides. */ }
  return within(chrome.action.getTitle({ tabId }), 1000).then((words) => words !== signs.off, () => false);
}

/** False if a later draw came first. Chrome tells us the words and not the drawing, so "No pictures" goes on first and comes off last: when they say "on", the cross has gone. */
async function draw(tabId: number, off: boolean, state: State, mine: number): Promise<boolean> {
  const crossed = off && state.data.joined !== null; // before joining nothing is pictured anywhere
  const steps = [
    // Never empty: Chrome would show no words at all, and not the ones for the whole browser.
    () => chrome.action.setTitle({ tabId, title: crossed ? signs.off : wordsFor(state) }),
    // No "!" beside a page left out. With no text given, the one for the whole browser shows.
    () => chrome.action.setBadgeText(crossed ? { tabId, text: '' } : { tabId }),
    () => chrome.action.setIcon({ tabId, path: icon(crossed ? 'off' : 'on') }),
  ];
  if ((drawn.get(tabId) ?? 0) > mine) return false;
  drawn.set(tabId, mine);
  for (const step of crossed ? steps : steps.toReversed()) {
    if (drawn.get(tabId) !== mine) return false;
    await step();
  }
  return drawn.get(tabId) === mine;
}
