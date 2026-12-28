import { builtInSites, closest, readAddress, type SiteKind, type SiteRule } from '@leftajar-next/contract';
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

/** Tells one page from another where the address without its "?" cannot: two videos, two levels. It never leaves the laptop. */
export function onePage(url: string): string {
  const { hostname, pathname, search, searchParams } = new URL(url.replace(/^blob:/, ''));
  const host = hostname.replace(/\.$/, '').replace(/^(www|m)\./, '');
  const video = host === 'youtube.com' && pathname === '/watch' ? searchParams.get('v') : host === 'youtu.be' ? pathname.slice(1) : null;
  return video === null ? host + pathname + search : 'youtube.com/watch?v=' + video;
}

/** Homework, search and sign-in, by the lists alone. What we fall back on when the rules cannot be used: it asks nobody and has no clock. */
export function isAtHome(sites: readonly SiteRule[], url: string): boolean {
  const kinds = [url, straightened(url)].filter((u) => u !== null).map((u): SiteKind | undefined => closest([...builtInSites, ...sites], u)?.kind);
  return kinds.every((kind) => kind === 'school' || kind === 'neutral');
}
