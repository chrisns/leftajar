import { Domain, readAddress, SiteMatch, type Policy } from '@prototype/contract';

/** Shared endings, where one rule would open thousands of unrelated sites. A short list, not the full public suffix list. */
const tooBroad = ['co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'sch.uk', 'me.uk', 'com.au', 'github.io', 'blogspot.com', 'web.app', 'pages.dev'];

export type SiteChoices = { ok: true; matches: SiteMatch[] } | { ok: false; problem: string };

/** From something pasted or typed: the whole site first, then narrower parts of it. */
export function readSite(text: string): SiteChoices {
  const typed = text.trim();
  if (!typed) return { ok: false, problem: 'Paste or type a web address.' };
  const address = readAddress(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : 'https://' + typed);
  const domain = address.kind === 'web' ? address.host.replace(/^www\./, '') : '';
  if (address.kind !== 'web' || !Domain.safeParse(domain).success) {
    return { ok: false, problem: 'That does not look like a web address. Try something like bbc.co.uk/bitesize.' };
  }
  if (tooBroad.includes(domain)) return { ok: false, problem: `${domain} is an ending shared by many sites. Add the rest of the address.` };
  const path = address.path.replace(/\/+$/, '');
  const first = /^\/[^/]+/.exec(path)?.[0] ?? null;
  const paths = [...new Set([null, first, path || null])];
  return { ok: true, matches: paths.map((p) => ({ domain, path: p })).filter((m) => SiteMatch.safeParse(m).success) };
}

/** Sites that hold everything. Rules see an address and a path, and every video has the same path. */
export function homeworkWarning(match: SiteMatch): string | null {
  const youtube = /(^|\.)youtube\.com$/.test(match.domain) && (match.path === null || match.path === '/watch');
  if (youtube) return 'Every video would count as homework, with no time limit. Rules cannot tell one video from another, so an hour at a time is safer.';
  if (match.domain === 'google.com' && match.path === null) return 'This covers most of Google, not one page of it.';
  return null;
}

export const siteName = (match: SiteMatch): string => match.domain + (match.path ?? '');
export const sameSite = (a: SiteMatch, b: SiteMatch): boolean => siteName(a) === siteName(b);

export const pageName = (url: string): string => {
  const { host, pathname } = new URL(url);
  return host.replace(/^www\./, '') + (pathname === '/' ? '' : pathname);
};
export const hostName = (url: string): string => new URL(url).host.replace(/^www\./, '');

/** Whole site, unless a rule already treats this site one way: then the narrow part is the likelier wish. */
export const likelyMatch = (matches: SiteMatch[], policies: Policy[]): SiteMatch | undefined =>
  (policies.some((p) => p.rules.some((r) => r.match.domain === matches[0]?.domain)) && matches[1]) || matches[0];
