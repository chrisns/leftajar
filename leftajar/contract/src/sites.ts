import * as z from 'zod';
import { helpSites } from './help-sites.ts';
import { isOnSite, readAddress } from './address.ts';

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

/** alone: this host and its www, and no other part of the domain. Only ours: a rule from a parent cannot say it. */
export type BuiltIn = SiteRule & { alone?: true };
const google = (kind: SiteKind, domain: string, ...paths: (string | null)[]): SiteRule[] => paths.map((path) => ({ domain, path, kind }));
const alone = (...sites: SiteRule[]): BuiltIn[] => sites.map((s) => ({ ...s, alone: true }));
/**
 * Built into the extension, so a new or cut-off laptop still opens homework. The package is public: never put a family's
 * own list here. Pages published to the web ("/d/e/") could be anybody's game, so they are not school.
 */
const homeworkItself: readonly BuiltIn[] = [
  ...google('school', 'docs.google.com', '/document', '/spreadsheets', '/presentation', '/forms'),
  ...google('either', 'docs.google.com', '/document/d/e', '/spreadsheets/d/e', '/presentation/d/e'),
  ...google('school', 'drive.google.com', null),
  ...google('school', 'classroom.google.com', null),
  ...google('neutral', 'accounts.google.com', null),
  ...alone(...google('neutral', 'google.com', '/search')),
  ...alone(...google('neutral', 'google.co.uk', '/search')),
];
/** How a child gets there. Path "/" is the front page only, so the rest of the site is as it was. */
const frontDoors: readonly BuiltIn[] = [
  ...google('school', 'docs.google.com', '/', '/open'),
  ...['slides.google.com', 'sheets.google.com', 'forms.google.com', 'forms.gle'].flatMap((domain) => google('school', domain, null)),
  ...['google.com', 'google.co.uk'].flatMap((domain) => alone(...google('neutral', domain, '/', '/url'))), // "/url" passes a link on: see destination()
  ...google('neutral', 'accounts.youtube.com', null), // a step of every Google sign-in
];
export const builtInSites: readonly BuiltIn[] = [...homeworkItself, ...frontDoors];
/** What no rules may shut. The front doors are not in it: rules that were good before them must stay good, or a laptop would refuse them. */
export const neverShut: readonly SiteRule[] = homeworkItself.filter((s) => s.kind !== 'either');

/**
 * /%67ames and /%40name are /games and /@name to a web server, so they must be to us. A code is read where its sign may stand
 * bare in a path. The rest, such as %2F and %3B, would change which page it is: they stay, in capitals.
 */
export const plain = (path: string): string => path.replace(/%[0-9a-f]{2}/gi, (code) => {
  const char = String.fromCharCode(parseInt(code.slice(1), 16));
  return /[A-Za-z0-9._~!$&'()*+,=:@-]/.test(char) ? char : code.toUpperCase();
});
/** The same videos under another name. */
const oneName = (host: string): string => host.replace(/(^|\.)youtube-nocookie\.com$/, '$1youtube.com');
export function covers(site: Site & Pick<BuiltIn, 'alone'>, url: string): boolean {
  const address = readAddress(url);
  if (address.kind !== 'web') return false;
  const { host } = address;
  const { domain } = site;
  if (![host, oneName(host)].some((name) => name === domain || (site.alone ? name === 'www.' + domain : name.endsWith('.' + domain)))) return false;
  if (site.path === null) return true;
  // A school's own Google documents may sit under "/a/school.example/".
  const path = plain(address.path).replace(host === 'docs.google.com' ? /^\/a\/[^/]+(?=\/)/ : /^(?!)/, '');
  if (site.path === '/') return /^\/(u\/\d+\/?)?$/.test(path);
  const start = plain(site.path);
  return path === start || path.startsWith(start + '/');
}
/** The closest fit: longest domain, then longest path. Of two the same, the later. null if none fits. */
export function closest<T extends Site>(sites: readonly T[], url: string): T | null {
  const rank = (s: Site): number => s.domain.length * 1000 + plain(s.path ?? '').length;
  return sites.filter((s) => covers(s, url)).reduce<T | null>((best, s) => (best && rank(best) > rank(s) ? best : s), null);
}
/** No rule may name a help site, a part of one, or something as wide as "org.uk". The one list is 0.1's. Never start a second. */
export const coversHelp = ({ domain }: Site): boolean =>
  isOnSite('https://' + domain + '/', helpSites) || helpSites.some((help) => isOnSite('https://' + help + '/', [domain]));
