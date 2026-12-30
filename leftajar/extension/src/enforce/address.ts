import { builtInSites, closest, destination, readAddress, type SiteKind, type SiteRule } from '@leftajar/contract';
import { isOddPath } from './odd.ts';

export const looksOdd = (url: string): boolean => { const address = readAddress(url); return address.kind === 'web' && isOddPath(address.path); };

/**
 * The address as the most obliging server could read it: "/bitesize/..%2Fgames" is "/games" to some. We ask about both and
 * the stricter answer wins, so a trick can never make a page homework. null if there is nothing to straighten.
 */
export function straightened(url: string): string | null {
  if (!looksOdd(url)) return null;
  const { origin, search, pathname } = new URL(url.replace(/^blob:/, ''));
  let path = pathname;
  for (let i = 0; i < 6; i += 1) {
    const once = path.replace(/(%[0-9a-f]{2})+/gi, (codes) => { try { return decodeURIComponent(codes); } catch { return codes; } });
    if (once === path) break;
    path = once;
  }
  const parts: string[] = [];
  for (const part of path.replace(/\p{Cc}/gu, '').split(/[/\\]+/).map((p) => p.replace(/;.*$/, ''))) {
    if (part === '..') parts.pop();
    else if (part !== '' && part !== '.') parts.push(encodeURIComponent(part));
  }
  return origin + '/' + parts.join('/') + search;
}

/** A youtu.be link only forwards, and is stopped before it can. No yes can name youtu.be, so it is judged, asked for and opened as the video itself. */
export const asYouTube = (url: string): string => url.replace(/^https?:\/\/(?:www\.)?youtu\.be\/([\w-]+)\/?(?:\?|(?=#|$))/, 'https://www.youtube.com/watch?v=$1&');

/** Tells one page from another where the address without its "?" cannot: two videos, two levels. It never leaves the laptop. */
export function onePage(url: string): string {
  const { hostname, pathname, search, searchParams, hash } = new URL(url.replace(/^blob:/, ''));
  const host = hostname.replace(/\.$/, '').replace(/^(www|m)\./, '').replace('youtube-nocookie.com', 'youtube.com');
  const video = host === 'youtube.com' && pathname === '/watch' ? searchParams.get('v') : host === 'youtu.be' ? pathname.slice(1)
    : host === 'youtube.com' && isAlone(url) ? /^\/embed\/([\w-]+)$/.exec(pathname)?.[1] ?? null : null;
  // A game may hold every level behind one address and change only what follows the "#".
  return video === null ? host + pathname + search + hash.replace(/:~:.*$/, '') : 'youtube.com/watch?v=' + video;
}
/** false for a page that goes from one video to the next by itself, or shows many: saying "for school" of it would open them all. */
export function isAlone(url: string): boolean {
  const { hostname, pathname, searchParams } = new URL(url.replace(/^blob:/, ''));
  if (!/(^|\.)youtube(-nocookie)?\.com\.?$/.test(hostname)) return true;
  if (pathname.startsWith('/embed/')) return !/^\/embed\/(videoseries|live_stream)\b/.test(pathname) && !searchParams.has('list') && !searchParams.has('playlist');
  return !/^\/(tv|playlist|feed|gaming|shorts)?(\/|$)/.test(pathname) || /^\/shorts\/[\w-]+$/.test(pathname);
}

/** What one press of "I still need this page" covers: the site, or on YouTube the one video. It never leaves the laptop, and never opens a page that is listed as fun. */
export const oneSite = (url: string): string => {
  const { hostname } = new URL(url.replace(/^blob:/, ''));
  return still + (/(^|\.)(youtube(-nocookie)?\.com|youtu\.be)\.?$/.test(hostname) ? onePage(url) : hostname.replace(/\.$/, '').replace(/^www\./, ''));
};
const still = 'site ';
/** The site in such a key. null for one video or page of YouTube. */
export const siteIn = (key: string): string | null => /^site ([^/]+)$/.exec(key)?.[1] ?? null;
export const isOneSite = (key: string): boolean => key.startsWith(still);

/** Stands for a site on no list. .invalid never resolves. */
export const elsewhere = 'https://unlisted.invalid/';
/** Stands for our own page that plays saved films, which is fun and nothing of ours. */
export const films = 'https://film.invalid/';
export const filmSite: SiteRule = { domain: 'film.invalid', path: null, kind: 'play' };
export const filmPage = 'film.html';
/** Is there no address on the web to name, to ask for or to go back to? */
export const isNoAddress = (url: string): boolean => url === elsewhere || url === films;
export const isFilmPage = (url: string, ours: string): boolean => url.replace(/[?#].*$/, '') === ours + filmPage;
/**
 * What a page that is not on the web is judged as. A saved game, or another extension's page, is no page of ours: it is as fun as
 * a site on no list, and no less than what is framed in it. A saved worksheet or picture can hold no game. null: Chrome's or our own.
 */
export function madeElsewhere(url: string, ours: string): string | null {
  const made = url.replace(/^blob:/, '');
  if (made.startsWith('chrome-extension:')) return isFilmPage(url, ours) ? films : made.startsWith(ours) ? null : elsewhere;
  // Chrome opens "karts.htm%6C" as karts.html, and leaves the code in the address.
  const name = url.replace(/[?#].*$/, '').replace(/%([2-7][0-9a-f])/gi, (_, code: string) => String.fromCharCode(parseInt(code, 16)));
  // The endings Chrome's own list opens as HTML, XML, SVG or a saved web page. With no ending, it does not look for HTML.
  return /^file:.*\.([esx]?html?|xht|svgz?|mht(ml)?|eml|xml|rss|xsl|xslt|xbl)$/i.test(name) ? elsewhere : null;
}

/** Homework, search and sign-in, by the lists alone. What we fall back on when the rules cannot be used: it asks nobody and has no clock. */
export function isAtHome(sites: readonly SiteRule[], url: string): boolean {
  const kinds = [url, straightened(url)].filter((u) => u !== null).map((u): SiteKind | undefined => closest([...builtInSites, ...sites], u)?.kind);
  return kinds.every((kind) => kind === 'school' || kind === 'neutral');
}
