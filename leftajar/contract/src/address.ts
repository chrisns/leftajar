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

/** What may leave the laptop: no query, fragment or credentials. null means report nothing. */
export function reportableUrl(url: string): string | null {
  if (readAddress(url).kind !== 'web') return null;
  const parsed = new URL(url.startsWith('blob:') ? url.slice(5) : url);
  const text = parsed.origin + parsed.pathname;
  // Cut just after "/..", an address means another place. Read again, so that what we send reads the same at the other end.
  return text.length <= 2000 ? text : new URL(text.slice(0, 2000)).href;
}

/** The page in a picture. The path is kept because it says which document it was. */
export const Page = z.object({
  url: z.string().refine((url) => reportableUrl(url) === url, 'Send the output of reportableUrl(): no query, fragment or credentials'),
  title: z.string().max(300),
});
export type Page = z.infer<typeof Page>;
