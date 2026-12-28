import * as z from 'zod';
import { helpSites, isOnSite, readAddress } from './v01.ts';

export const Domain = z.string().max(253)
  .regex(/^(?=.*[a-z])[a-z0-9-]+(\.[a-z0-9-]+)+$/, 'Use a bare lower-case domain such as example.org')
  .refine((d) => !d.startsWith('www.'), 'Leave out www: example.org already covers www.example.org');
const PathStart = z.string().max(500).regex(/^(\/[^/?#\s]+)+$/, 'Use a path such as /games, with no trailing slash');
/** Covers subdomains. A path covers whole parts: /games covers /games/chess and not /gamesroom. null is the whole site. */
export const Site = z.object({ domain: Domain, path: PathStart.nullable() });
export type Site = z.infer<typeof Site>;

/**
 * What a site is, not whether its time is spent: a child's button can change that for a while.
 * NEVER add a kind. A laptop that does not know it could not read its rules at all. Add an optional field.
 */
export const SiteKind = z.enum([
  /** The homework list. Free, no button, and nothing of ours shuts it but laptop hours, if the parents set any. */
  'school',
  /** Neither: search results, the library. Free, no button, and its minutes are not recorded. */
  'neutral',
  /** Could be either: For school, and Just finding out. Fun until the child says. */
  'either',
  /** Fun, but one page of it may be set work, such as a video. For school only, for that page. */
  'play',
  /** Fun. No button. */
  'just-play',
  /** Shut until a parent says yes. */
  'ask',
  /** Shut. No amount of time opens it. */
  'closed',
]);
export type SiteKind = z.infer<typeof SiteKind>;
export const SiteRule = Site.extend({ kind: SiteKind });
export type SiteRule = z.infer<typeof SiteRule>;

const google = (kind: SiteKind, domain: string, ...paths: (string | null)[]): SiteRule[] => paths.map((path) => ({ domain, path, kind }));
/**
 * Built into the extension, so a new or cut-off laptop still opens homework. The package is public: never put a family's
 * own list here. Pages published to the web ("/d/e/") could be anybody's game, so they are not school.
 */
export const builtInSites: readonly SiteRule[] = [
  ...google('school', 'docs.google.com', '/document', '/spreadsheets', '/presentation', '/forms'),
  ...google('either', 'docs.google.com', '/document/d/e', '/spreadsheets/d/e', '/presentation/d/e'),
  ...google('school', 'drive.google.com', null),
  ...google('school', 'classroom.google.com', null),
  ...google('neutral', 'accounts.google.com', null),
  ...google('neutral', 'google.com', '/search'),
  ...google('neutral', 'google.co.uk', '/search'),
];

/** /%67ames is /games to a web server, so it must be to us. */
const plain = (path: string): string => path.replace(/%[0-9a-f]{2}/gi, (code) => {
  const char = String.fromCharCode(parseInt(code.slice(1), 16));
  return /[A-Za-z0-9._~-]/.test(char) ? char : code;
});
export function covers(site: Site, url: string): boolean {
  const address = readAddress(url);
  if (address.kind !== 'web' || !isOnSite(url, [site.domain])) return false;
  const path = plain(address.path);
  return site.path === null || path === site.path || path.startsWith(site.path + '/');
}
/** The closest fit: longest domain, then longest path. Of two the same, the later. null if none fits. */
export function closest<T extends Site>(sites: readonly T[], url: string): T | null {
  const rank = (s: Site): number => s.domain.length * 1000 + (s.path?.length ?? 0);
  return sites.filter((s) => covers(s, url)).reduce<T | null>((best, s) => (best && rank(best) > rank(s) ? best : s), null);
}
/** No rule may name a help site, a part of one, or something as wide as "org.uk". The one list is 0.1's. Never start a second. */
export const coversHelp = ({ domain }: Site): boolean =>
  isOnSite('https://' + domain + '/', helpSites) || helpSites.some((help) => isOnSite('https://' + help + '/', [domain]));
