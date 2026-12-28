import { isConfidential, readAddress, reportableUrl, type Policy, type Tab } from '@prototype/contract';
import { late, type Context } from './context.ts';

export type OpenTab = chrome.tabs.Tab & {
  id: number;
  /** What it is judged, counted and reported as. The page's own address, except for a blank tab. */
  url: string;
  /** What Chrome says its address is. */
  shown: string;
};
export type Seen = { state: `${chrome.idle.IdleState}`; inFront: OpenTab | null; tabs: OpenTab[] };

/** Without input for this long, and with nothing playing, nobody is using the laptop. Long enough to read a page. */
export const idleAfterSeconds = 120;

export async function look(ctx: Context, policy: Policy): Promise<Seen> {
  const [state, all, front] = await Promise.all([
    chrome.idle.queryState(idleAfterSeconds), chrome.tabs.query({}), frontWindow(),
  ]);
  const tabs = (await Promise.all(all.map((tab) => asJudged(ctx, policy, tab)))).filter((tab) => tab !== null);
  // When nothing of Chrome's has focus, the child is in another app and no tab is in use.
  return { state, tabs, inFront: tabs.find((t) => t.active && t.windowId === front) ?? null };
}
/** null for a tab with no page yet, such as a link still waiting for its site. It is judged when it arrives. */
export async function asJudged(ctx: Context, policy: Policy, tab: chrome.tabs.Tab): Promise<OpenTab | null> {
  const { id, url } = tab;
  if (id === undefined || !url) return null;
  return { ...tab, id, shown: url, url: (isBlank(url) && !tab.discarded ? await inside(ctx, policy, id) : null) ?? url };
}
export const isBlank = (url: string | undefined): boolean => /^about:blank([?#]|$)/.test(url ?? '');

/**
 * A page can open a blank tab and write a whole game into it, and its address stays about:blank. So a blank tab counts as
 * whatever is strictest of the page that opened it and the sites framed in it. null for one that is really empty.
 */
async function inside(ctx: Context, policy: Policy, tabId: number): Promise<string | null> {
  const found = await ctx.patiently(tabId, async () => {
    const [frames, owner] = await Promise.all([
      chrome.webNavigation.getAllFrames({ tabId }).catch(() => null),
      chrome.scripting.executeScript({ target: { tabId }, func: whoOpenedThis, injectImmediately: true }).then((r) => r[0]?.result ?? null, () => null),
    ]);
    return { frames: outermostSites(frames ?? []), owner };
  });
  if (found === late) return ctx.inside.get(tabId) ?? null;
  const owner = found.owner !== null && isWeb(found.owner) ? [found.owner] : [];
  const strictness = (url: string): number => {
    const verdict = ctx.judge(policy, url);
    return verdict.reason ? 3 : verdict.charged ? 2 : verdict.category === 'confidential' ? 0 : 1;
  };
  // What a help site opens is as private as the site.
  const url = owner[0] && isConfidential(policy, owner[0]) ? owner[0]
    : [...owner, ...found.frames].toSorted((a, b) => strictness(b) - strictness(a))[0] ?? null;
  if (url === null) ctx.inside.delete(tabId); else ctx.inside.set(tabId, url);
  return url;
}
/** Runs in the blank page. Chrome's openerTabId cannot be used: it is often missing and sometimes the wrong tab. */
function whoOpenedThis(): string {
  try { if (opener) return (opener as Window).location.href; } catch { /* it has moved on to another site */ }
  return self.origin + '/'; // a blank page keeps the origin of whoever opened it
}
const isWeb = (url: string): boolean => readAddress(url).kind === 'web';
/** Not the advertisements inside them. */
function outermostSites(frames: chrome.webNavigation.GetAllFrameResultDetails[]): string[] {
  const byId = new Map(frames.map((f) => [f.frameId, f]));
  const within = (id: number): boolean => { const parent = byId.get(id); return parent !== undefined && (isWeb(parent.url) || within(parent.parentFrameId)); };
  return frames.filter((f) => isWeb(f.url) && !within(f.parentFrameId)).map((f) => f.url);
}

/** Chrome leaves out windows of type app unless asked. If installed web apps are that type, a game in one would be free. Untested. */
async function frontWindow(): Promise<number | null> {
  const window = await chrome.windows.getLastFocused({ windowTypes: ['normal', 'popup', 'app'] }).catch(() => null); // throws when there are no windows
  return window?.focused ? window.id ?? null : null;
}

/** The only way a page is ever described outside the laptop, or in a queue. null for private, browser and odd pages. */
export function describe(policy: Policy, tab: { id: number; url: string; title?: string | undefined }): Tab | null {
  const url = reportableUrl(tab.url);
  if (url === null || isConfidential(policy, tab.url)) return null;
  return { tabId: tab.id, url, title: cleanTitle(tab.url, tab.title ?? '') };
}

/** Until a page names itself Chrome shows its address as the title, query and all. */
function cleanTitle(url: string, title: string): string {
  const host = readAddress(url).kind === 'web' ? new URL(url.replace(/^blob:/, '')).host : '';
  const bare = title.replace(/^https?:\/\//, '').replace(/^www\./, '');
  const isAddress = host !== '' && new RegExp('^[/?#:]|^$').test(bare.slice(host.replace(/^www\./, '').length))
    && bare.toLowerCase().startsWith(host.replace(/^www\./, ''));
  return isAddress ? '' : title.slice(0, 300);
}

/** Every tab a parent could be told about. The contract has no message for a list yet, so this goes no further than the popup. */
export const listTabs = (policy: Policy, tabs: OpenTab[]): Tab[] =>
  tabs.map((tab) => describe(policy, tab)).filter((tab) => tab !== null);
