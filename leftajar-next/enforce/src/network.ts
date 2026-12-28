import { builtInSites, helpSites, readAddress, within, type Site, type SiteRule } from '@leftajar-next/contract';
import type { Judge } from './judge.ts';
import type { Data } from './state.ts';

type Rule = chrome.declarativeNetRequest.Rule;
type Script = chrome.scripting.RegisteredContentScript;
/** What Chrome does by itself. Nothing here needs our worker. */
export type Net = {
  /** Outlives the browser: fun is shut. All that is left if our worker never starts again. */
  floor: Rule[];
  /** Laid over it, and gone when the browser closes: what is open now. */
  now: Rule[];
  /** Puts a mark in every page that is not homework. A page with the mark that hears nothing from us shuts itself. */
  marks: Script[];
};
const unlisted = 'https://unlisted.invalid/'; // .invalid never resolves
/** Chrome takes a thousand rules with patterns in each set. The rest are left to the check of every tab. */
const mostPatterns = 900;
const top = 1_000_000;
const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');

/** A longer domain beats a shorter, then a longer path, as in the contract's closest(): only sites inside one another ever meet. */
const rank = ({ domain, path }: Site): number => domain.split('.').length * 1000 + (path?.split('/').length ?? 0);
const sample = ({ domain, path }: Site): string => `https://${domain}${path ?? '/'}`;

export function compile(data: Data, judge: Judge, now: number, ourPage: string): Net {
  if (!judge.rules && !judge.broken) return { floor: [], now: [], marks: [] };
  const at = new Date(now).toISOString();
  const opened = data.orders.flatMap(({ what }) => (what.kind === 'open-site' && within(what, at) ? [{ ...what.site, kind: what.as }] : []));
  // Of two the same, the later.
  const sites = [...new Map([...builtInSites, ...judge.sites, ...opened].map((s) => [s.domain + (s.path ?? ''), s])).values()];
  const usual = [...new Map([...builtInSites, ...judge.sites].map((s) => [s.domain + (s.path ?? ''), s])).values()];
  const isHomework = (s: SiteRule): boolean => s.kind === 'school' || s.kind === 'neutral';

  const layer = (all: readonly SiteRule[], base: number, isOpen: (s: SiteRule) => boolean, othersOpen: boolean): Rule[] => {
    const rules: Omit<Rule, 'id'>[] = [];
    const add = (open: boolean, priority: number, condition: Rule['condition']): void => {
      const action: Rule['action'] = open ? { type: 'allow' } : { type: 'redirect', redirect: { regexSubstitution: ourPage + '#\\0' } };
      rules.push({ priority, action, condition: { ...condition, resourceTypes: ['main_frame'] } });
    };
    add(othersOpen, base + 1, { regexFilter: '^https?://.*' });
    // Whole sites share one rule for each length, so a long list stays cheap.
    const whole = Map.groupBy(all.filter((s) => s.path === null), (s) => rank(s) * 2 + Number(isOpen(s)));
    for (const group of whole.values()) add(isOpen(group[0]!), base + rank(group[0]!), { regexFilter: '^https?://.*', requestDomains: group.map((s) => s.domain) });
    for (const s of all.filter((one) => one.path !== null).slice(0, mostPatterns)) {
      const open = isOpen(s);
      add(open, base + rank(s), { requestDomains: [s.domain], regexFilter: `^https?://[^/]+${escaped(s.path!)}(?:[/?].*)?$`, isUrlFilterCaseSensitive: open });
    }
    add(true, top, { requestDomains: [...helpSites] });
    return rules.map((rule, i) => ({ id: i + 1, ...rule }));
  };
  const openNow = (url: string): boolean => judge.of(url).shut === null;
  // Every listed site of one kind has one answer. Only what a parent opened for a while is asked about by itself.
  const kinds = new Map<string, boolean>();
  const isOpenNow = (s: SiteRule): boolean => {
    if (opened.includes(s as (typeof opened)[number])) return openNow(sample(s));
    if (!kinds.has(s.kind)) kinds.set(s.kind, openNow(sample(s)));
    return kinds.get(s.kind)!;
  };
  const nowRules = layer(sites, 200_000, isOpenNow, openNow(unlisted));
  // One video a child has said is for school, on a site that is otherwise shut.
  for (const { page, claim } of data.claims) {
    if (!page || claim.finishedAt !== null || !openNow(page.url)) continue;
    const video = /^youtube\.com\/watch\?v=([\w-]+)$/.exec(page.key)?.[1];
    const { host, pathname, search } = new URL(page.url);
    nowRules.push({ id: nowRules.length + 1, priority: 400_000, action: { type: 'allow' }, condition: { resourceTypes: ['main_frame'], isUrlFilterCaseSensitive: true,
      regexFilter: video ? `^https?://([a-z]+\\.)?youtube\\.com/watch\\?(.*&)?v=${video}(&.*)?$` : `^https?://${escaped(host + pathname + search)}$` } });
  }
  return { floor: layer(usual, 0, isHomework, false), now: nowRules, marks: marks(usual.filter(isHomework), usual.filter((s) => !isHomework(s))) };
}

const patterns = ({ domain, path }: Site): string[] => {
  const site = `*://*.${domain}`;
  return path === null ? [site + '/*'] : path.includes('*') ? [] : [site + path, site + path + '/*', site + path + '?*'];
};
function marks(homework: SiteRule[], others: SiteRule[]): Script[] {
  const holds = (outer: Site, inner: Site): boolean => {
    const address = readAddress(sample(inner));
    return address.kind === 'web' && (address.host === outer.domain || address.host.endsWith('.' + outer.domain)) && rank(inner) > rank(outer)
      && (outer.path === null || (inner.path ?? '').startsWith(outer.path + '/'));
  };
  const help = helpSites.map((domain) => ({ domain, path: null }));
  const base = { js: ['mark.js'], runAt: 'document_start', persistAcrossSessions: true } as const;
  // A part of a homework site that is not homework, such as a page published for anybody.
  const parts = others.filter((s) => homework.some((h) => holds(h, s)));
  const deeper = homework.filter((h) => parts.some((s) => holds(s, h)));
  return [
    { ...base, js: [...base.js], id: 'leftajar-mark', matches: ['http://*/*', 'https://*/*'], excludeMatches: [...homework, ...help].flatMap(patterns) },
    ...(parts.length > 0 ? [{ ...base, js: [...base.js], id: 'leftajar-mark-parts', matches: parts.flatMap(patterns), ...(deeper.length > 0 ? { excludeMatches: deeper.flatMap(patterns) } : {}) }] : []),
  ];
}

/** Told to Chrome only when it changed. Session storage goes with the browser, just as the session rules do. */
export async function apply(net: Net): Promise<void> {
  const told = ((await chrome.storage.session.get('enforce.net'))['enforce.net'] ?? {}) as Record<string, string>;
  const print = { floor: hash(net.floor), now: hash(net.now), marks: hash(net.marks) };
  const { declarativeNetRequest: dnr, scripting } = chrome;
  if (told['now'] !== print.now) await dnr.updateSessionRules({ removeRuleIds: (await dnr.getSessionRules()).map((r) => r.id), addRules: net.now });
  if (told['floor'] !== print.floor) await dnr.updateDynamicRules({ removeRuleIds: (await dnr.getDynamicRules()).map((r) => r.id), addRules: net.floor });
  if (told['marks'] !== print.marks) {
    const old = (await scripting.getRegisteredContentScripts()).map((s) => s.id).filter((id) => id.startsWith('leftajar-mark'));
    if (old.length > 0) await scripting.unregisterContentScripts({ ids: old });
    if (net.marks.length > 0) await scripting.registerContentScripts(net.marks);
  }
  if (JSON.stringify(told) !== JSON.stringify(print)) await chrome.storage.session.set({ 'enforce.net': print });
}
function hash(value: unknown): string {
  let h = 5381n;
  for (const char of JSON.stringify(value)) h = ((h * 33n) ^ BigInt(char.codePointAt(0)!)) & 0xffffffffffffffffn;
  return h.toString(36);
}
