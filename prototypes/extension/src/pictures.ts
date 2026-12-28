import { isConfidential, mayCapture, ScreenshotUpload, type Policy } from '@prototype/contract';
import { late, newId, type Context } from './context.ts';
import { describe, look, type OpenTab } from './tabs.ts';

export type PictureResult = { status: 'done' | 'refused' | 'failed'; detail: string };
/** The same words for every page that is not pictured, so the answer never hints at which kind it was. */
const refused: PictureResult = { status: 'refused', detail: 'This page is not pictured.' };
const mostHeld = 20;

export async function takePicture(ctx: Context, policy: Policy, commandId: string | null): Promise<PictureResult> {
  if (policy.screenshots.mode === 'off') return { status: 'refused', detail: 'Pictures are turned off.' };
  const seen = await look(ctx, policy);
  if (seen.state === 'locked' || !seen.inFront) return refused;
  const tab = seen.inFront;
  if (!(await allowed(policy, tab))) return refused;
  // Straight after a page changes, the old one can still be on the screen under the new one's address.
  if (tab.status !== 'complete') return { status: 'failed', detail: 'The page was still loading.' };

  const taken = await ctx.within(capture(tab.windowId), 5);
  const shot = taken === late ? null : taken;
  const after = await chrome.tabs.get(tab.id).catch(() => null);
  if (after?.url !== tab.shown || !after.active || after.status !== 'complete' || !(await allowed(policy, tab))) return refused;
  if (!shot) return { status: 'failed', detail: 'Chrome could not take the picture.' };

  const described = describe(policy, tab);
  if (!described) return refused;
  const { data } = ctx.store;
  data.pictures = [...data.pictures, ScreenshotUpload.parse({
    id: newId(), takenAt: ctx.stamp(), localDate: ctx.today(policy), tab: described, commandId, mime: 'image/jpeg', base64: shot,
  })];
  if (data.pictures.length > mostHeld) {
    data.pictures = data.pictures.slice(-mostHeld);
    ctx.problem('Too many pictures were waiting to be sent, so the oldest was dropped.');
  }
  data.lastPictureAt = ctx.stamp();
  return { status: 'done', detail: 'Taken. It is sent separately.' };
}

/** Frames too: a help site's chat box inside another page is still a help site. */
async function allowed(policy: Policy, tab: OpenTab): Promise<boolean> {
  if (!mayCapture(policy, tab.url) || !describe(policy, tab)) return false;
  const frames = await chrome.webNavigation.getAllFrames({ tabId: tab.id });
  return (frames ?? []).every((f) => !isConfidential(policy, f.url) && mayCapture(policy, f.url));
}

async function capture(windowId: number): Promise<string | null> {
  for (const quality of [60, 25]) {
    const url = await chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality }).catch(() => null);
    const base64 = url?.split(',')[1];
    if (!base64) return null;
    if (base64.length <= 4_000_000) return base64;
  }
  return null;
}
