import * as z from 'zod';

const Address = z.string().max(2000).refine((url) => stripAddress(url) === url, 'Send stripAddress(url): web pages only, no query, fragment or sign-in');

/** A page a parent may be told about. Never build one for a page that must not be pictured, even to say so. */
export const Page = z.strictObject({
  url: Address,
  title: z.string().max(300),
  /** The YouTube video id: the one part of a query we keep, because /watch is every video. Null elsewhere. */
  video: z.string().regex(/^[A-Za-z0-9_-]{1,20}$/).nullable(),
});
export type Page = z.infer<typeof Page>;

/** Drops the query (searches live there), the fragment and any sign-in details. Null means do not mention this page. */
export function stripAddress(url: string): string | null {
  let parsed: URL;
  try { parsed = new URL(url); } catch { return null; }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  return (parsed.origin + parsed.pathname).slice(0, 2000);
}

export function describePage(url: string, title: string): Page | null {
  const address = stripAddress(url);
  if (address === null) return null;
  const { hostname, pathname, searchParams } = new URL(url);
  const isVideo = /(^|\.)youtube\.com$/.test(hostname) && pathname === '/watch';
  const video = Page.shape.video.safeParse(isVideo ? searchParams.get('v') : null);
  return { url: address, title: title.slice(0, 300), video: video.success ? video.data : null };
}

/** Same key, same page. Titles change while a page is open, so they do not count. */
export const pageKey = (page: Page): string => (page.video === null ? page.url : page.url + '#' + page.video);

/** A site and everything under it. path matches whole segments; null is the whole site. */
export const Site = z.strictObject({
  domain: z.string().max(253).regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/),
  path: z.string().max(500).regex(/^(\/[^/?#\s]+)+$/).nullable(),
});
export type Site = z.infer<typeof Site>;

export function siteCovers(site: Site, url: string): boolean {
  const address = stripAddress(url.startsWith('blob:') ? url.slice(5) : url);
  if (address === null) return false;
  const { hostname, pathname } = new URL(address);
  const host = hostname.replace(/\.$/, '');
  return (host === site.domain || host.endsWith('.' + site.domain)) &&
    (site.path === null || pathname === site.path || pathname.startsWith(site.path + '/'));
}

/** Always private, whatever the settings say. Parents may add to the list, never remove from it. */
export const helpSites: readonly Site[] = [
  'childline.org.uk', 'nspcc.org.uk', 'samaritans.org', 'giveusashout.org', 'kooth.com', 'ceop.police.uk',
].map((domain) => ({ domain, path: null }));

/** Pages with comments a laptop could copy. With no text from one, say it was not read: silence would pass for "no messages". */
export const mayHaveComments = (page: Page): boolean => /^https:\/\/docs\.google\.com\/(document|spreadsheets|presentation)\//.test(page.url);
