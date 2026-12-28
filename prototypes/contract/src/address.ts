import * as z from 'zod';

/** A bare host name, lower case, no scheme, port or wildcard: "example.org". Covers its subdomains. */
export const Domain = z.string().max(253)
  .regex(/^(?=.*[a-z])[a-z0-9-]+(\.[a-z0-9-]+)+$/, 'Use a bare lower-case domain such as example.org')
  .refine((d) => !d.startsWith('www.'), 'Leave out www: example.org already covers www.example.org');

/** Path matches whole segments: /games covers /games and /games/chess, not /gamesroom. null is the whole site. */
export const SiteMatch = z.strictObject({
  domain: Domain,
  path: z.string().max(500).regex(/^(\/[^/?#\s]+)+$/, 'Use a path such as /games, with no trailing slash').nullable(),
});
export type SiteMatch = z.infer<typeof SiteMatch>;

const systemSchemes = ['about:', 'chrome:', 'chrome-extension:', 'chrome-untrusted:', 'devtools:', 'file:'];

export type Address =
  | { kind: 'web'; host: string; path: string }
  /** Browser pages and local files: allowed, not charged, not reported. */
  | { kind: 'system' }
  /** data:, unparseable and anything unforeseen: gets the default category. */
  | { kind: 'opaque' };

export function readAddress(url: string): Address {
  let parsed: URL;
  try {
    parsed = new URL(url.startsWith('blob:') ? url.slice(5) : url);
  } catch {
    return { kind: 'opaque' };
  }
  if (systemSchemes.includes(parsed.protocol)) return { kind: 'system' };
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return { kind: 'opaque' };
  // Most web servers read //games as /games, so it must be the same page to us.
  return { kind: 'web', host: parsed.hostname.replace(/\.$/, ''), path: plainPath(parsed.pathname).replace(/\/{2,}/g, '/') };
}

/**
 * One spelling for each path. /%67ames is /games to a web server, /%40x is /@x and %c3 is %C3, so they must be to us. What is
 * left encoded would mean something else decoded, or does to some servers: %2F, %3F, %23 and %25.
 */
export function plainPath(path: string): string {
  if (/^[\w.~!$&'()*+,;=:@/-]*$/.test(path)) return path;
  return path.replace(/%[0-9a-f]{2}|[^%/]/giu, (part) => {
    const char = part.length === 3 && part.startsWith('%') ? String.fromCharCode(parseInt(part.slice(1), 16)) : part;
    if (/^[\w.~!$&'()*+,;=:@-]$/.test(char)) return char;
    if (part !== char) return part.toUpperCase();
    return [...new TextEncoder().encode(part)].map((byte) => '%' + byte.toString(16).toUpperCase().padStart(2, '0')).join('');
  });
}

export function siteMatches(match: SiteMatch, url: string): boolean {
  const address = readAddress(url);
  if (address.kind !== 'web') return false;
  const hostFits = address.host === match.domain || address.host.endsWith('.' + match.domain);
  if (!hostFits || match.path === null) return hostFits;
  const path = plainPath(match.path);
  return address.path === path || address.path.startsWith(path + '/');
}

/** Higher for a match that says more: the longest domain first, then the longest path, however it is spelt. */
export const rankOf = ({ domain, path }: SiteMatch): number => domain.length * 1000 + (path === null ? 0 : plainPath(path).length);

/** The most specific match: longest domain first, then longest path. A tie goes to the later item. */
export function bestMatch<T extends { match: SiteMatch }>(items: readonly T[], url: string): T | null {
  const rank = ({ match }: T): number => rankOf(match);
  return items
    .filter((item) => siteMatches(item.match, url))
    .reduce<T | null>((best, item) => (best && rank(best) > rank(item) ? best : item), null);
}

/** What may leave the laptop: no query, fragment or credentials. null means report nothing. */
export function reportableUrl(url: string): string | null {
  if (readAddress(url).kind !== 'web') return null;
  const parsed = new URL(url.startsWith('blob:') ? url.slice(5) : url);
  let text = parsed.origin + parsed.pathname;
  // Read again after cutting: a cut can leave "/." at the end, which reads as another, shorter address.
  for (let length = 2000; text.length > 2000 || new URL(text).href !== text; length -= 1) text = new URL(text.slice(0, length)).href;
  return text;
}
export const ReportedUrl = z.string().refine(
  (url) => reportableUrl(url) === url, 'Send the output of reportableUrl(): no query, fragment or credentials');
