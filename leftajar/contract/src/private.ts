import { isOnSite, readAddress, reportableUrl, type Page } from './address.ts';
import { callSites } from './calls.ts';

/**
 * Never pictured, logged or named, even as a frame inside another page. A starter list for a parent to check by hand
 * twice a year: a charity's lapsed address in someone else's hands would be a place nobody can see.
 */
export const helpSites = [
  'beateatingdisorders.org.uk', 'ceop.police.uk', 'ceopeducation.co.uk', 'childbereavementuk.org', 'childline.org.uk',
  'childrenscommissioner.gov.uk', 'coramkidscape.org.uk', 'giveusashout.org', 'hopeagain.org.uk', 'kooth.com', 'nacoa.org.uk',
  'nationalbullyinghelpline.co.uk', 'nspcc.org.uk', 'refuge.org.uk', 'samaritans.org', 'themix.org.uk', 'winstonswish.org',
  'youngminds.org.uk',
  'iwf.org.uk', // Report Remove, where Childline hands a child on
  'nationaldahelpline.org.uk', // Refuge's chat
  'safecall.org.uk', // was Runaway Helpline
  'solunaapp.com', // Kooth's new name and address, September 2026
  'talkgrief.org', // Child Bereavement UK, ages 13 to 25
  // Not help sites, but where a help site sends a child. Exact hosts only. Never show these names to a child.
  'childbereavementuk.tfaforms.net', // Child Bereavement UK's message form
  'secure.callhandling.co.uk', // Beat's chat window
  'validate.perfdrive.com', // the robot check in front of CEOP
] as const;

const moneySites = [
  'americanexpress.com', 'bankofscotland.co.uk', 'barclaycard.co.uk', 'barclays.co.uk', 'capitalone.co.uk', 'chase.co.uk', 'co-operativebank.co.uk',
  'coventrybuildingsociety.co.uk', 'danskebank.co.uk', 'firstdirect.com', 'gohenry.com', 'halifax.co.uk', 'halifax-online.co.uk', 'hsbc.co.uk', 'hyperjar.com',
  'klarna.com', 'lloydsbank.co.uk', 'lloydsbank.com', 'mbna.co.uk', 'metrobankonline.co.uk', 'monzo.com', 'nationwide.co.uk', 'natwest.com', 'nsandi.com',
  'paypal.com', 'rbs.co.uk', 'revolut.com', 'roostermoney.com', 'santander.co.uk', 'starlingbank.com', 'tescobank.com', 'tsb.co.uk', 'ulsterbank.co.uk',
  'virginmoney.com', 'ybs.co.uk',
];
const signInSites = [
  '1password.com', '1password.eu', 'account.apple.com', 'accounts.google.com', 'appleid.apple.com', 'bitwarden.com', 'idmsa.apple.com',
  'login.live.com', 'login.microsoft.com', 'login.microsoftonline.com', 'myaccount.google.com', 'passwords.google.com', 'yoti.com',
];
/** Whole parts of a path, or of a "#/path". Catches the first step of a sign-in, before there is a password box to find. */
const signInPath = /\/(wp-login|log[-_]?in|log[-_]?on|sign[-_]?in|sign[-_]?on|sign[-_]?up|register|passwords?|(reset|forgot|forgotten)[-_]password)(\.\w{2,5})?(\/|$)/i;
/** login.school.example, and others whose first name says what they are for. */
const signInHost = /^(log-?in|log-?on|sign-?in|sign-?on|sso|auth|idp|accounts?)\.[^.]+\./i;

/**
 * Where a search is, and which part of the address holds its words. Only here do the words and the title count: an
 * address could otherwise be made to look like a call for help, and a game played unseen.
 */
const searches: { host: RegExp; path: RegExp; words: string; /** They can be a part of the path instead. */ inPath?: true }[] = [
  { host: /^(www\.|images\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, path: /^\/(search|ai|aimode)$/, words: 'q' },
  { host: /^(www\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, path: /^\/maps(\/|$)/, words: 'q|query|destination', inPath: true },
  { host: /^maps\.google\.(com|[a-z]{2}|com?\.[a-z]{2})$/, path: /^\//, words: 'q|query|destination', inPath: true },
  { host: /^((www|lite)\.)?qwant\.com$/, path: /^\//, words: 'q' },
  // Only what is sent in the address. What is typed there cannot be told, and a chat's name is the child's to choose: it could hide any chat.
  { host: /^(www\.)?chatgpt\.com$/, path: /^\/$/, words: 'q' },
  { host: /^((www|cn|m)\.)?bing\.com$/, path: /^\/(((images|videos|news)\/)?search|copilotsearch)$/, words: 'q' },
  { host: /^((www|html|lite|noai|start)\.)?duckduckgo\.com$/, path: /^\//, words: 'q' },
  { host: /^((www|m|music)\.)?youtube\.com$/, path: /^\/(results|search)$/, words: 'search_query' },
  { host: /^www\.ecosia\.org$/, path: /^\/(search|images|videos|news)$/, words: 'q' },
  { host: /^search\.brave\.com$/, path: /^\/(search|images|videos|news)$/, words: 'q' },
  { host: /^([a-z]{2}\.)?(search|(images|video)\.search)\.yahoo\.com$/, path: /^\/search/, words: 'p' },
  { host: /^((www|eu)\.)?startpage\.com$/, path: /^\/(do|sp)\/\w*search$/, words: 'query' },
  // For younger children.
  { host: /^(www\.)?swiggle\.org\.uk$/, path: /^\//, words: 'q' },
  { host: /^(www\.)?kiddle\.co$/, path: /^\/\w*\.php$/, words: 'q' },
];
/**
 * With the usual slips of the finger, and either kind of apostrophe. Words that homework uses too need more beside them:
 * "child line" is Childline, but not before "drawing", and "the mix" is a charity only before "chat" and the like, or
 * when it is the whole search. A title then goes on with the name of the search site. Every address in helpSites counts by itself.
 * A new help site needs its name here too.
 * Marked pure so that a page which asks none of this carries none of these names: parent/test/with-server.ts looks.
 */
const helpNames = /* @__PURE__ */ (() => new RegExp([
  ...helpSites.map((site) => new RegExp('(?<![\\w-])' + site.replaceAll('.', '[\\s.]+') + '(?![\\w-])')),
  /ch[il]+d+(?:['’]?s)?l(?!ink|inea)[iy]ne?/,
  /ch[il]+d+(?:['’]?s)?[\s-]+l[iy]n(?:es?)?\b(?!\W+(?:up|art|drawings?|graphs?|plots?|danc(?:e|es|ing)|of (?:symmetry|best))\b)/,
  /\bchil+d[iy]ne\b/, /child(?:ren)?['’]?s?\s*(?:help\s*line|commissioner)/, /child\s*bereavement\s*(?:uk|charity)/, /nspcc|samaritans|kooth|\bceop(?:\s*education)?\b|young\s*minds|\bnacoa|kidscape/, /winston['’]?s\s*wish(?!\s+(?:to|that)\b)/,
  /\bthe\s*mix(?:\.org|\s+(?:web\s*|peer\s*)?(?:chat|help\s*line|charity|phone)\b)/, /give\s*us\s*a?\s*shout/,
  /(?:bullying|\brunaways?|\bdomestic\s+(?:abuse|violence)|\bnational\s*da)\s*help\s*line/, /\btalk\s*grief\b/, /\binternet\s+watch\s+foundation\b|\biwf\s+(?:report|help\s*line|charity)\b/,
  /\bbeat\s*eating\s*disorders?\b/, /\bbeat\s+(?:help\s*line|charity)\b/, /\brefuge\s+(?:help\s*line|charity|phone|chat)\b/, /\bhope\s+again\s+(?:help\s*line|charity)\b|\bhopeagain\b/,
  /\bshout\s+(?:text(?:\s*line)?|crisis|help\s*line|charity)\b/, /^\W*(?:the\s*mix|shout|hope\s+again|refuge|beat|iwf)(?:\s+uk)?\W*(?:$|\s[-–|]\s|\sat\sduckduckgo)/,
  /\breport\s*remove\b|\bsafe\s?call\b|\bsoluna(?:\s*app)?\b/, /\b0800[\s-]*11[\s-]*11\b|\b116\s*123\b|\b85258\b/,
  // Misspelt, whole words only. Each is in the test, beside innocent searches that it must not hide. The list is closed.
  /\b(?:chiled|chield|childe|chaild|chyld|cild|shild|chald)[\s-]?line\b(?!\W+(?:up|art|drawings?|graphs?|plots?|danc(?:e|es|ing)|of (?:symmetry|best))\b)/,
  /\b(?:chilline|childilne|childine|childlien|childlne|childlnie|samaratans|samaritens|samaritins|samaratins|sammaritans|samartians|samaritons|samaritains|nspc|nsppc|npscc|nscpp)\b/,
  /\bsamaritan\s+(?:help\s*line|phone|number|chat)\b/,
].map((name) => name.source).join('|'), 'i'))();
/** Letters nobody can see, such as a soft hyphen, can come with a copied word. And wide letters are the same letters. */
const namesHelp = (text: string): boolean => helpNames.test(text.normalize('NFKC').replace(/\p{Default_Ignorable_Code_Point}/gu, ''));
function searchesForHelp(url: string, title: string): boolean {
  const address = readAddress(url);
  const place = address.kind === 'web' ? searches.find((s) => s.host.test(address.host) && s.path.test(address.path)) : undefined;
  if (!place || address.kind !== 'web') return false;
  const { searchParams } = new URL(url);
  return namesHelp(title) || place.words.split('|').some((name) => searchParams.getAll(name).some(namesHelp)) || (place.inPath === true && partsOf(address.path).some(namesHelp));
}
/** The words in a map's path. Not where it is: a helpline's number can turn up inside a position. */
const partsOf = (path: string): string[] => path.split('/').filter((part) => !/^(@|data=|-?\d+\.\d+,)/.test(part)).map((part) => {
  try { return decodeURIComponent(part.replaceAll('+', ' ')); } catch { return part; }
});

/**
 * The page that another site is showing a copy of, or is about to send somebody to: Google Translate, the Internet Archive, a
 * fast copy for phones, or a "you are leaving" page. With its question, which may be a search.
 */
function inner(url: string): string[] {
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
/** The address, and that of any page inside it: four deep, and tooDeep if there are more. */
function unwrap(url: string): { all: string[]; tooDeep: boolean } {
  const all = [url];
  let last = [url];
  for (let depth = 1; depth < 4; depth += 1) all.push(...(last = last.flatMap(inner)));
  return { all, tooDeep: last.some((u) => inner(u).length > 0) };
}
const layers = (url: string): string[] => unwrap(url).all;
/** A help site, or a search for one. Or a copy of a copy so deep that we cannot tell. */
const leadsToHelp = (url: string): boolean => unwrap(url).tooDeep || layers(url).some((u) => isOnSite(u, helpSites) || searchesForHelp(u, ''));

/** A help site, a search for one, or a copy of either. Ask before anything is told of a page, or run in it. */
export const isForHelp = (url: string): boolean => leadsToHelp(url);
export const isHelpSite = (url: string): boolean => layers(url).some((u) => isOnSite(u, helpSites));
export const isMoneySite = (url: string): boolean => layers(url).some((u) => isOnSite(u, moneySites));

/**
 * May this page be pictured, going by addresses alone? Give it the address in the bar and those of every frame.
 *
 * - The extension must ALSO look for password boxes, for a bank's or a call's frame on show, and for a live picture or voice. No address can tell those.
 * - Only help sites, and searches for one, count here inside a frame. Google Docs keeps a hidden accounts.google.com frame, so refusing for a
 *   sign-in frame would mean no document was ever pictured.
 * - The answer is yes or no and never why. Do not log or send which rule applied.
 */
export function mayPicture(url: string, frames: readonly string[]): boolean {
  // A call shows other people's children in their homes. The page's own address only: a document may carry a hidden call frame.
  return mayLookForCall(url) && !frames.some(leadsToHelp) && !layers(url).some((u) => isOnSite(u, callSites));
}
/** Nothing but a call could keep this page or frame out of the pictures. We run nothing in one that is out for another reason. */
export function mayLookForCall(url: string): boolean {
  if (readAddress(url).kind !== 'web') return false;
  return !leadsToHelp(url) && layers(url).every((u) => {
    const address = readAddress(u);
    if (address.kind !== 'web') return true; // a copy of nothing we can read
    const hash = /^#!?(\/[^?]*)/.exec(new URL(u.replace(/^blob:/, '')).hash)?.[1] ?? '';
    return !isOnSite(u, moneySites) && !isOnSite(u, signInSites)
      && !signInPath.test(address.path) && !signInPath.test(hash) && !signInHost.test(address.host);
  });
}

/**
 * A page with no title of its own is given its whole address as one, as Chrome would show it: often with no "https://" or
 * "www.". What follows a "?" or a "#" may be a private link or an email address, and must not leave the laptop.
 */
function withoutQuestion(title: string, url: string): string {
  const cut = title.replace(/(https?:\/\/[^\s?#]*)[?#]\S*/gi, '$1');
  const { host } = new URL(url.replace(/^blob:/, ''));
  const address = cut.toLowerCase().startsWith(host.replace(/^www\./, '') + '/') || cut.toLowerCase().startsWith(host + '/')
    || /^[^\s/?#]+\.[^\s/?#]+\/?[^\s?#]*[?#]\S+$/.test(cut); // by another spelling of the name, such as one with accents
  return address ? cut.replace(/[?#].*$/s, '') : cut;
}

/** What to send about a page, or null if nothing may be said about it. The title counts too, where it repeats a search, and also in a copy. */
export function describePage(url: string, title: string, frames: readonly string[]): Page | null {
  const reported = reportableUrl(url);
  return reported !== null && mayPicture(url, frames) && !layers(url).some((u) => searchesForHelp(u, title))
    ? { url: reported, title: withoutQuestion(title, url).slice(0, 300) } : null;
}
