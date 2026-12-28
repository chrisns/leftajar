import type { Sign } from '#contract/laptop-only';
import { check } from './check.ts';
import type { Privacy } from './private.ts';
import type { Standing } from './rules.ts';

/** Wording from docs/topics/screens-child.md. "Not this page" is the same for every reason, on purpose. */
export const words: Record<Sign, string> = {
  'pictures-on': 'Pictures are on', 'not-this-page': 'No pictures here', 'not-working': 'Pictures are not working',
};
const badge: Record<Sign, string> = { 'pictures-on': 'on', 'not-this-page': 'off', 'not-working': '!' };

/** Asks the same question as the pictures do. If it cannot tell, it says "on". */
export async function whichSign(privacy: Privacy | null, state: Standing['state'], broken: boolean, windowId: number | null): Promise<Sign> {
  if (broken || state === 'none') return 'not-working';
  if (state !== 'on' || !privacy) return 'not-this-page';
  if (windowId === null) return 'pictures-on';
  const answer = await check(privacy, windowId);
  return answer.ok || ['cannot-check', 'check-failed', 'still-loading'].includes(answer.why) ? 'pictures-on' : 'not-this-page';
}

export async function showSign(sign: Sign): Promise<void> {
  await Promise.all([
    chrome.action.setBadgeText({ text: badge[sign] }),
    chrome.action.setBadgeBackgroundColor({ color: sign === 'not-working' ? '#8a4b00' : '#1f6f63' }),
    chrome.action.setTitle({ title: words[sign] }),
  ]);
}
