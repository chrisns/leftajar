import { CaptureRules } from '#contract';
import type { Call } from './server.ts';

const refreshAfter = 5 * 60_000;
export type Standing = { state: 'none' | 'off' | 'not-told' | 'on'; rules: CaptureRules | null };

/** The rules last heard, kept for when the laptop is away from home. Missing or unreadable rules mean no pictures. */
export async function standing(): Promise<Standing> {
  const read = CaptureRules.safeParse((await chrome.storage.local.get('rules'))['rules']);
  if (!read.success) return { state: 'none', rules: null };
  return { state: !read.data.on ? 'off' : read.data.toldAt === null ? 'not-told' : 'on', rules: read.data };
}

export async function refreshRules(call: Call): Promise<void> {
  const { rulesAt } = await chrome.storage.session.get<{ rulesAt?: number }>('rulesAt');
  if (rulesAt !== undefined && Math.abs(Date.now() - rulesAt) < refreshAfter && (await standing()).state !== 'none') return;
  const answer = await call('captureRules', {});
  if (!answer.ok) return;
  await chrome.storage.local.set({ rules: answer.value });
  // To the minute: the seconds would show how long the page before took to check.
  await chrome.storage.session.set({ rulesAt: Math.floor(Date.now() / 60_000) * 60_000 });
}
