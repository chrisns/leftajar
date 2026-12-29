import { builtInSites, helpSites, plain, readAddress, within, type BuiltIn, type Site, type SiteRule } from '@leftajar/contract';
import { siteIn } from './address.ts';
import type { Judge } from './judge.ts';
import { plain as inWords } from './small.ts';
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

/** A site by each name it goes by, as in the contract's covers(). */
const names = (domain: string): string[] => (/(^|\.)youtube\.com$/.test(domain) ? [domain, domain.replace(/youtube\.com$/, 'youtube-nocookie.com')] : [domain]);
const isDocs = ({ domain }: Site): boolean => domain === 'docs.google.com';
/** A code in a pattern, its letters in either case: a list of what is open minds the difference. */
const inCode = (code: string): string => code.replace(/[A-F]/g, (hex) => `[${hex}${hex.toLowerCase()}]`);
/**
 * A path as plain() leaves it. A sign may still be written in code, as in covers(). To Chrome that is as large as five letters, and it
 * refuses the whole list for one pattern that is too large (89 letters here): in a long path the sign is left as it is.
 */
function eitherWay(path: string): string {
  const signs = /[~!$&'()*+,=:@]/g;
  const fits = path.length + 4 * (path.match(signs)?.length ?? 0) <= 85;
  return path.replace(/%[0-9A-F]{2}|[^]/g, (part) => {
    if (part.length === 3) return inCode(part);
    return fits && part.search(signs) === 0 ? `(?:${escaped(part)}|${inCode('%' + part.charCodeAt(0).toString(16).toUpperCase())})` : escaped(part);
  });
}
/** The same pages as covers(), for a site with a path. */
function pattern(site: BuiltIn): string {
  const host = site.alone ? '(?:www\\.)?' + escaped(site.domain) : '[^/]+';
  const path = site.path === '/' ? '\\/(?:u\\/\\d+\\/?)?' : (isDocs(site) ? '(?:\\/a\\/[^/]+)?' : '') + eitherWay(plain(site.path!)) + '(?:\\/.*)?';
  return `^https?://${host}${path}(?:\\?.*)?$`;
}

/** A longer domain beats a shorter, then a longer path, as in the contract's closest(): only sites inside one another ever meet. */
const rank = ({ domain, path }: Site): number => domain.split('.').length * 1000 + (path?.split('/').length ?? 0);
const sample = ({ domain, path }: Site): string => `https://${domain}${path ?? '/'}`;
/** A page of the site that nobody has been to. What a child said of one page, even its front page, must not answer for the rest. */
const anyPage = ({ domain, path }: Site): string => `https://${domain}${path ?? ''}/${crypto.randomUUID()}`;

export function compile(data: Data, judge: Judge, now: number, ourPage: string): Net {
  if (!judge.rules && !judge.broken) return { floor: [], now: [], marks: [] };
  const at = new Date(now).toISOString();
  const opened = data.orders.flatMap(({ what }) => (what.kind === 'open-site' && within(what, at) ? [{ ...what.site, kind: what.as }] : []));
  // Of two the same, the later.
  const sites: BuiltIn[] = [...new Map([...builtInSites, ...judge.sites, ...opened].map((s: BuiltIn) => [s.domain + (s.path ?? ''), s])).values()];
  const usual: BuiltIn[] = [...new Map([...builtInSites, ...judge.sites].map((s: BuiltIn) => [s.domain + (s.path ?? ''), s])).values()];
  const isHomework = (s: SiteRule): boolean => s.kind === 'school' || s.kind === 'neutral';

  const layer = (all: readonly BuiltIn[], base: number, isOpen: (s: SiteRule) => boolean, othersOpen: boolean): Rule[] => {
    const rules: Omit<Rule, 'id'>[] = [];
    const add = (open: boolean, priority: number, condition: Rule['condition']): void => {
      const action: Rule['action'] = open ? { type: 'allow' } : { type: 'redirect', redirect: { regexSubstitution: ourPage + '#\\0' } };
      rules.push({ priority, action, condition: { ...condition, resourceTypes: ['main_frame'] } });
    };
    add(othersOpen, base + 1, { regexFilter: '^https?://.*' });
    // Whole sites share one rule for each length, so a long list stays cheap.
    const whole = Map.groupBy(all.filter((s) => s.path === null), (s) => rank(s) * 2 + Number(isOpen(s)));
    for (const group of whole.values()) add(isOpen(group[0]!), base + rank(group[0]!), { regexFilter: '^https?://.*', requestDomains: group.flatMap((s) => names(s.domain)) });
    for (const s of all.filter((one) => one.path !== null).slice(0, mostPatterns)) {
      const open = isOpen(s);
      add(open, base + rank(s), { requestDomains: names(s.domain), regexFilter: pattern(s), isUrlFilterCaseSensitive: open });
    }
    add(true, top, { requestDomains: [...helpSites] });
    // A link on its way through Google. Where it lands is asked about by itself.
    add(true, top, { requestDomains: ['google.com', 'google.co.uk'], regexFilter: '^https?://(?:www\\.)?google\\.(?:com|co\\.uk)/url\\?.*$' });
    return rules.map((rule, i) => ({ id: i + 1, ...rule }));
  };
  const openNow = (url: string): boolean => judge.of(url).shut === null;
  // Every listed site of one kind has one answer. Only what a parent opened for a while is asked about by itself.
  const kinds = new Map<string, boolean>();
  const isOpenNow = (s: SiteRule): boolean => {
    if (opened.includes(s as (typeof opened)[number])) return openNow(anyPage(s));
    if (!kinds.has(s.kind)) kinds.set(s.kind, openNow(anyPage(s)));
    return kinds.get(s.kind)!;
  };
  const nowRules = layer(sites, 200_000, isOpenNow, openNow(unlisted));
  // One site that the child still needs, or one video a child has said is for school, on a site that is otherwise shut.
  for (const { page, claim } of data.claims) {
    if (!page || claim.finishedAt !== null || !openNow(page.url)) continue;
    const site = siteIn(page.key);
    if (site !== null) {
      // As high as if that site were on the list, so that a game or a closed part listed inside it keeps its own answer.
      nowRules.push({ id: nowRules.length + 1, priority: 200_000 + rank({ domain: site, path: null }), action: { type: 'allow' }, condition: { regexFilter: `^https?://(?:www\\.)?${escaped(site)}(?::\\d+)?/.*`, resourceTypes: ['main_frame'] } });
      continue;
    }
    const video = /^(?:site )?youtube\.com\/watch\?v=([\w-]+)$/.exec(page.key)?.[1];
    const { host, pathname, search } = new URL(page.url);
    // A pattern holding a whole address is too large for Chrome from about 114 characters. A plain filter is not. In one, "*" would be anything and "^" is any one sign.
    const only: Rule['condition'][] = video ? [{ regexFilter: `^https?://([a-z]+\\.)?youtube(-nocookie)?\\.com/(watch\\?(.*&)?v=${video}(&.*)?|embed/${video}(\\?.*)?)$` }]
      : ['http', 'https'].map((scheme) => ({ urlFilter: `|${scheme}://${(host + pathname + search).replaceAll('*', '^')}|` }));
    for (const condition of only) nowRules.push({ id: nowRules.length + 1, priority: 400_000, action: { type: 'allow' }, condition: { ...condition, resourceTypes: ['main_frame'], isUrlFilterCaseSensitive: true } });
  }
  return { floor: layer(usual, 0, isHomework, false), now: nowRules, marks: marks(usual.filter(isHomework), usual.filter((s) => !isHomework(s))) };
}

const patterns = (site: Site & Pick<BuiltIn, 'alone'>): string[] => {
  const { domain, path } = site;
  const hosts = site.alone ? [domain, 'www.' + domain] : names(domain).map((name) => '*.' + name);
  if (path === null) return hosts.map((host) => `*://${host}/*`);
  const start = plain(path);
  if (start.includes('*')) return []; // in one of these, "*" is anything
  const paths = path === '/' ? ['/', ...[0, 1, 2, 3].map((n) => `/u/${n}/`)] : [...new Set([start, path, start.replaceAll('~', '%7E'), ...(isDocs(site) ? ['/a/*' + start] : [])])];
  return hosts.flatMap((host) => paths.flatMap((p) => [p, ...(path === '/' ? [] : [p + '/*']), p + '?*']).map((p) => `*://${host}${p}`));
};
function marks(homework: BuiltIn[], others: BuiltIn[]): Script[] {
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
  // Homework from end to end: whatever its address says, it is homework. See main.ts.
  const whole = homework.filter((h) => h.path === null && !parts.some((s) => holds(h, s)));
  return [
    { ...base, js: ['whole.js'], id: 'leftajar-mark-whole', matches: whole.flatMap(patterns) },
    { ...base, js: [...base.js], id: 'leftajar-mark', matches: ['http://*/*', 'https://*/*'], excludeMatches: [...homework, ...help].flatMap(patterns) },
    ...(parts.length > 0 ? [{ ...base, js: [...base.js], id: 'leftajar-mark-parts', matches: parts.flatMap(patterns), ...(deeper.length > 0 ? { excludeMatches: deeper.flatMap(patterns) } : {}) }] : []),
  ];
}

/**
 * Chrome takes a list whole or not at all. When it refuses one, each pattern is asked about, and those it cannot take are left to the
 * check of every tab. It refuses any letter outside ASCII too, and does not say so when asked. Gives back how many.
 */
async function put(rules: Rule[], update: (addRules: Rule[]) => Promise<void>): Promise<number> {
  try { await update(rules); return 0; } catch (error) {
    const fits = await Promise.all(rules.map(async ({ action, condition: { regexFilter: regex, isUrlFilterCaseSensitive: isCaseSensitive = false } }) =>
      regex === undefined || (/^[ -~]*$/.test(regex) && (await chrome.declarativeNetRequest.isRegexSupported({ regex, isCaseSensitive, requireCapturing: action.type === 'redirect' })).isSupported)));
    const left = fits.filter((fit) => !fit).length;
    if (left === 0) throw error;
    await update(rules.filter((_rule, i) => fits[i]));
    return left;
  }
}
/**
 * Told to Chrome only when it changed. Session storage goes with the browser, just as the session rules do. One list that fails
 * does not hold up the other two, and is tried again at the next look. Gives back what went wrong, for a grown-up.
 */
export async function apply(net: Net): Promise<string | null> {
  const before = ((await chrome.storage.session.get('enforce.net'))['enforce.net'] ?? {}) as Partial<Record<keyof Net, { print: string; left: number }>>;
  const told = { ...before };
  const { declarativeNetRequest: dnr, scripting } = chrome;
  let wrong: string | null = null;
  const tell = async (name: keyof Net, job: () => Promise<number>): Promise<void> => {
    const print = hash(net[name]);
    if (told[name]?.print === print) return;
    delete told[name];
    try { told[name] = { print, left: await job() }; } catch (error) { wrong = 'Chrome would not take the list of sites: ' + inWords(error); }
  };
  await tell('now', () => put(net.now, async (addRules) => dnr.updateSessionRules({ removeRuleIds: (await dnr.getSessionRules()).map((r) => r.id), addRules })));
  await tell('floor', () => put(net.floor, async (addRules) => dnr.updateDynamicRules({ removeRuleIds: (await dnr.getDynamicRules()).map((r) => r.id), addRules })));
  await tell('marks', async () => {
    const old = (await scripting.getRegisteredContentScripts()).map((s) => s.id).filter((id) => id.startsWith('leftajar-mark'));
    if (old.length > 0) await scripting.unregisterContentScripts({ ids: old });
    if (net.marks.length > 0) await scripting.registerContentScripts(net.marks);
    return 0;
  });
  if (JSON.stringify(told) !== JSON.stringify(before)) await chrome.storage.session.set({ 'enforce.net': told });
  const left = Math.max(told.now?.left ?? 0, told.floor?.left ?? 0);
  return wrong ?? (left > 0 ? `Chrome could not take ${left} of the pages on the list: an address is too long, or has unusual letters.` : null);
}
function hash(value: unknown): string {
  let h = 5381n;
  for (const char of JSON.stringify(value)) h = ((h * 33n) ^ BigInt(char.codePointAt(0)!)) & 0xffffffffffffffffn;
  return h.toString(36);
}
