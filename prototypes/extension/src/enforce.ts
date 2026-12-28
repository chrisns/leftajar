import { BlockedVisit, type Policy } from '@prototype/contract';
import { late, messageOf, newId, unlisted, type Context } from './context.ts';
import type { ToPage } from './messages.ts';
import { holdFrames } from './frames.ts';
import { compile } from './rules.ts';
import { describe, type OpenTab, type Seen } from './tabs.ts';
import type { Cover } from './words.ts';

export const blockedPage = (url: string): string =>
  chrome.runtime.getURL('blocked.html') + '#' + encodeURIComponent(url);

export async function refreshNetworkRules(ctx: Context, policy: Policy): Promise<void> {
  const { data } = ctx.store;
  const spent = ctx.judge(policy, unlisted).leisureSecondsLeft === 0;
  const liveGrants = [...policy.grants, ...data.extraGrants].map((g) => g.id);
  const key = JSON.stringify([policy.childId, policy.version, policy.issuedAt, liveGrants, ctx.lock(), ctx.today(policy), spent]);
  const from = ctx.time();
  // Not before they were made either: the clock was ahead then, and has been put right since.
  if (data.rules?.key === key && data.rules.from <= from && from < data.rules.validUntil) return;

  const { rules, validUntil } = compile(policy, data.extraGrants, from, (url) => ctx.judge(policy, url));
  // A grant that starts later is not in any verdict yet, so look again when it does.
  const starts = [...policy.grants, ...data.extraGrants]
    .flatMap((g) => (g.kind === 'site' ? [Date.parse(g.from), Date.parse(g.until)] : [])).filter((at) => at > ctx.time());
  const until = Math.min(validUntil, ...starts, ctx.time() + 3_600_000);
  const print = await fingerprint(rules);
  // An engine may ask us to look again every minute. That is no reason to make Chrome read the same rules again.
  if (data.rules?.print === print) { data.rules = { key, from, validUntil: until, print }; return; }
  try {
    const old = await chrome.declarativeNetRequest.getDynamicRules();
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: old.map((r) => r.id), addRules: rules });
    data.rules = { key, from, validUntil: until, print };
  } catch (error) {
    data.rules = null; // try again next time; open pages are still covered
    ctx.problem('Chrome refused the network rules: ' + messageOf(error));
  }
}

async function fingerprint(value: unknown): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(value)));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Covers every open page that should not be open, and uncovers the rest, all at once. Safe to repeat. */
export async function coverTabs(ctx: Context, policy: Policy, seen: Seen): Promise<void> {
  const { data } = ctx.store;
  const before = new Set(data.covered);
  const judged = seen.tabs.map((tab) => ({ tab, reason: ctx.judge(policy, tab.url).reason }));
  const covered = await Promise.all(judged.map(async ({ tab, reason }): Promise<boolean> => {
    // A discarded tab is not running. It is judged again when it loads.
    if (!reason) {
      if (!before.has(tab.id)) return false;
      ctx.lastStop.delete(tab.id);
      return !tab.discarded && !(await uncover(ctx, tab));
    }
    if (!tab.discarded && tab === seen.inFront) recordVisit(ctx, policy, tab, reason);
    if (!tab.discarded) await cover(ctx, tab, ctx.cover(policy, tab.url, reason));
    return true;
  }));
  data.covered = seen.tabs.filter((_tab, i) => covered[i]).map((tab) => tab.id);
}

/** Tells the page, putting our script in if there is none: it was open before the extension was, or before an update. */
async function tellPage(tabId: number, message: ToPage, inTime: () => boolean): Promise<void> {
  const send = (): Promise<unknown> => chrome.tabs.sendMessage(tabId, message, { frameId: 0 });
  try { await send(); } catch {
    if (!inTime()) return;
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'], injectImmediately: true });
    if (inTime()) await send();
  }
}

/** Nothing waits for this: a frame that is still loading would hold up the rest, and the page itself is dealt with already. */
function tellFrames(tabId: number, hold: boolean): void {
  chrome.scripting.executeScript({ target: { tabId, allFrames: true }, func: holdFrames, args: [hold], injectImmediately: true }).catch(() => undefined);
}

async function cover(ctx: Context, tab: OpenTab, what: Cover): Promise<void> {
  tellFrames(tab.id, true);
  if (tab.audible && !tab.mutedInfo?.muted) await chrome.tabs.update(tab.id, { muted: true }).catch(() => undefined);
  await ctx.patiently(tab.id, async (inTime) => {
    try { await tellPage(tab.id, { kind: 'cover', cover: what }, inTime); } catch {
      // Not a page we can draw on, such as data:. Move it off instead, unless it has already gone somewhere else.
      const current = await chrome.tabs.get(tab.id).catch(() => null);
      if (!inTime() || current?.url !== tab.shown) return;
      await chrome.tabs.update(tab.id, { url: blockedPage(tab.url) })
        .catch((error: unknown) => ctx.problem('A page could not be covered or closed: ' + messageOf(error)));
    }
  });
}
/** False if the page has not answered, so it may still be covered. */
async function uncover(ctx: Context, tab: OpenTab): Promise<boolean> {
  tellFrames(tab.id, false);
  // It throws for a page that cannot hold our script, and so cannot hold a cover.
  const done = await ctx.patiently(tab.id, (inTime) => tellPage(tab.id, { kind: 'uncover' }, inTime)).catch(() => null);
  if (tab.mutedInfo?.muted && tab.mutedInfo.extensionId === chrome.runtime.id) {
    await chrome.tabs.update(tab.id, { muted: false }).catch(() => undefined);
  }
  return done !== late;
}

/** One entry for each stop, not one for each look at it. */
export function recordVisit(ctx: Context, policy: Policy, tab: { id: number; url: string; title?: string | undefined }, reason: Cover['reason']): void {
  const described = describe(policy, tab);
  if (!described) return;
  const { blocked } = ctx.store.data;
  const key = [tab.id, described.url, reason].join(' ');
  const again = ctx.lastStop.get(tab.id) === key;
  ctx.lastStop.set(tab.id, key);
  if (again) return;
  blocked.push(BlockedVisit.parse({ id: newId(), at: ctx.stamp(), localDate: ctx.today(policy), tab: described, reason }));
}
