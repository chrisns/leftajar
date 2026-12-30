import { readAddress } from './address.ts';

/**
 * The page that another site is showing a copy of, or is about to send somebody to: Google Translate, the Internet Archive, a
 * fast copy for phones, or a "you are leaving" page. With its question, which may be a search.
 */
export function inner(url: string): string[] {
  const address = readAddress(url);
  if (address.kind !== 'web' || url.startsWith('blob:')) return [];
  const { host, path } = address;
  const { search, searchParams } = new URL(url);
  const whole = (found: string): string => (/^https?:\/\//i.test(found) ? found : 'https://' + found);
  const full = (found: string | undefined): string[] => (found ? [whole(found) + search] : []);
  const named = (...names: string[]): string[] => names.flatMap((n) => searchParams.getAll(n)).filter((found) => /^https?:\/\//i.test(found));
  if (host.endsWith('.translate.goog')) return full(host.slice(0, -'.translate.goog'.length).replace(/--|-/g, (dash) => (dash === '-' ? '.' : '-')) + path);
  if (/^translate\.google\./.test(host)) return searchParams.getAll('u').filter(Boolean).map(whole);
  if (/^(www\.)?translatetheweb\.com$/.test(host)) return searchParams.getAll('a').filter(Boolean).map(whole);
  if (/^(www\.)?google\./.test(host) && path === '/url') return named('q', 'url');
  if (/^(www\.)?google\./.test(host) && path === '/imgres') return named('imgurl', 'imgrefurl');
  if (/^((www|m|music)\.)?youtube\.com$/.test(host) && path === '/redirect') return named('q');
  // The archive's own address may have lost a slash from "https://" on the way.
  // The date is often left out. A first part with a dot or a colon is no date but the page itself.
  if (host === 'web.archive.org') return full(/^\/(?:web|save)\/(?:[^/.:]+\/)?(.+?)\**$/.exec(path)?.[1]?.replace(/^(https?):\/+/i, '$1://'));
  if (/(^|\.)(cdn\.ampproject\.org|bing-amp\.com)$/.test(host)) return full(/^\/\w+\/(?:s\/)?(.+)$/.exec(path)?.[1]);
  if (/^www\.(google|bing)\./.test(host)) return full(/^\/amp\/(?:s\/)?(.+)$/.exec(path)?.[1]);
  return [];
}

/** Every page inside a copy, however deep, the nearest first. Empty for a page that is no copy. */
export function copied(url: string): string[] {
  const all: string[] = [];
  for (let last = inner(url); last.length > 0 && all.length < 50; last = last.flatMap(inner)) all.push(...last);
  return all;
}
