import { destination, isOnSite, readAddress, reportableUrl, type Page } from './address.ts';

/**
 * Never pictured, logged or named, even as a frame inside another page. A starter list for a parent to check by hand
 * twice a year: a charity's lapsed address in someone else's hands would be a place nobody can see.
 */
export const helpSites = [
  'beateatingdisorders.org.uk', 'ceop.police.uk', 'ceopeducation.co.uk', 'childbereavementuk.org', 'childline.org.uk',
  'childrenscommissioner.gov.uk', 'coramkidscape.org.uk', 'giveusashout.org', 'hopeagain.org.uk', 'kooth.com', 'nacoa.org.uk',
  'nationalbullyinghelpline.co.uk', 'nspcc.org.uk', 'refuge.org.uk', 'samaritans.org', 'themix.org.uk', 'winstonswish.org',
  'youngminds.org.uk',
] as const;

const moneySites = [
  'americanexpress.com', 'bankofscotland.co.uk', 'barclays.co.uk', 'chase.co.uk', 'co-operativebank.co.uk', 'firstdirect.com', 'gohenry.com',
  'halifax.co.uk', 'halifax-online.co.uk', 'hsbc.co.uk', 'klarna.com', 'lloydsbank.co.uk', 'lloydsbank.com', 'metrobankonline.co.uk',
  'monzo.com', 'nationwide.co.uk', 'natwest.com', 'nsandi.com', 'paypal.com', 'rbs.co.uk', 'revolut.com', 'roostermoney.com', 'santander.co.uk',
  'starlingbank.com', 'tsb.co.uk', 'virginmoney.com',
];
const signInSites = [
  '1password.com', '1password.eu', 'account.apple.com', 'accounts.google.com', 'appleid.apple.com', 'bitwarden.com', 'idmsa.apple.com',
  'login.live.com', 'login.microsoft.com', 'login.microsoftonline.com', 'myaccount.google.com', 'passwords.google.com',
];
/** Whole parts of a path. Catches the first step of a sign-in, before there is a password box to find. */
const signInPath = /\/(log-?in|sign-?in|sign-?up|register|password|passwords|reset-password|forgot-password)(\/|$)/i;

/** Also a link that goes there by way of Google. */
export const isHelpSite = (url: string): boolean => isOnSite(destination(url), helpSites);

/**
 * May this page be pictured, going by addresses alone? Give it the address in the bar and those of every frame.
 *
 * - The extension must ALSO look for password boxes, which no address can show.
 * - Only help sites count inside a frame. Google Docs keeps a hidden accounts.google.com frame, so refusing for a
 *   sign-in frame would mean no document was ever pictured.
 * - The answer is yes or no and never why. Do not log or send which rule applied.
 */
export function mayPicture(url: string, frames: readonly string[]): boolean {
  const address = readAddress(url);
  if (address.kind !== 'web') return false;
  if (isOnSite(url, moneySites) || isOnSite(url, signInSites) || signInPath.test(address.path)) return false;
  return !isHelpSite(url) && !frames.some(isHelpSite);
}

/** What to send about a page, or null if nothing may be said about it. */
export function describePage(url: string, title: string, frames: readonly string[]): Page | null {
  const reported = reportableUrl(url);
  return reported !== null && mayPicture(url, frames) ? { url: reported, title: title.slice(0, 300) } : null;
}
