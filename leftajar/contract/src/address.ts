import * as z from 'zod';

const systemSchemes = ['about:', 'chrome:', 'chrome-extension:', 'chrome-untrusted:', 'devtools:', 'file:'];

export type Address =
  | { kind: 'web'; host: string; path: string }
  /** Browser pages, our own pages and local files. */
  | { kind: 'system' }
  /** data:, view-source:, unreadable and anything unforeseen. */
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
  return { kind: 'web', host: parsed.hostname.replace(/\.$/, ''), path: parsed.pathname };
}

/** "example.org" covers itself and its subdomains, and never example.org.evil.example. */
export function isOnSite(url: string, domains: readonly string[]): boolean {
  const address = readAddress(url);
  return address.kind === 'web' && domains.some((d) => address.host === d || address.host.endsWith('.' + d));
}

/** A link in a Google document or search goes through Google first: "google.com/url?q=...". It is judged by where it goes. Anything else is itself. */
export function destination(url: string): string {
  let at = url;
  for (let i = 0; i < 4; i += 1) {
    const { kind, host, path } = { host: '', path: '', ...readAddress(at) };
    if (kind !== 'web' || path !== '/url' || !/^(www\.)?google\.(com|co\.uk)$/.test(host)) return at;
    const { searchParams } = new URL(at);
    const next = searchParams.get('q') ?? searchParams.get('url') ?? '';
    if (readAddress(next).kind !== 'web') return at;
    at = next;
  }
  return at;
}

const longest = 2000;
/** What may leave the laptop: no query, fragment or credentials. null means report nothing. The same again changes nothing. */
export function reportableUrl(url: string): string | null {
  if (readAddress(url).kind !== 'web') return null;
  let { origin, pathname } = new URL(url.startsWith('blob:') ? url.slice(5) : url);
  // Cut in the middle, an address may end in half a code, or in "/.", which means something else.
  while ((origin + pathname).length > longest) ({ origin, pathname } = new URL((origin + pathname).slice(0, longest).replace(/%[0-9a-f]?$/i, '')));
  return origin + pathname;
}
/** Holds nothing private. Not quite "comes out of reportableUrl() as it went in": a laptop from before 0.3 may send one cut in the middle, and one odd page must not cost the whole minute. */
const maySend = (url: string): boolean => url.length <= longest && /^https?:\/\/[^/?#@]+(\/[^?#]*)?$/i.test(url) && readAddress(url).kind === 'web';

/** The page in a picture. The path is kept because it says which document it was. */
export const Page = z.object({
  url: z.string().refine(maySend, 'Send the output of reportableUrl(): no query, fragment or credentials'),
  title: z.string().max(300),
});
export type Page = z.infer<typeof Page>;
