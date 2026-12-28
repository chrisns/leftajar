import { helpSites, pageKey, describePage, siteCovers, type CaptureRules, type Page, type Site } from '#contract';
import type { SkipReason } from '#contract/laptop-only';

/** Money sites used in the UK, on top of the parents' list. Not complete: password and card boxes are also checked. */
const moneySites: readonly Site[] = [
  'aibni.co.uk', 'americanexpress.com', 'bankofscotland.co.uk', 'barclaycard.co.uk', 'barclays.co.uk', 'capitalone.co.uk', 'chase.co.uk',
  'co-operativebank.co.uk', 'coventrybuildingsociety.co.uk', 'danskebank.co.uk', 'firstdirect.com', 'gohenry.com', 'halifax.co.uk',
  'halifax-online.co.uk', 'hsbc.co.uk', 'hyperjar.com', 'klarna.com', 'lloydsbank.co.uk', 'lloydsbank.com', 'marcus.co.uk',
  'metrobankonline.co.uk', 'monzo.com', 'nationwide.co.uk', 'natwest.com', 'nsandi.com', 'paypal.com', 'principality.co.uk', 'rbs.co.uk',
  'revolut.com', 'roostermoney.com', 'santander.co.uk', 'skipton.co.uk', 'starlingbank.com', 'tescobank.com', 'tsb.co.uk', 'ulsterbank.co.uk',
  'virginmoney.com', 'wise.com', 'ybs.co.uk',
].map((domain) => ({ domain, path: null }));

export type Privacy = { rules: CaptureRules; ownServer: string };
const covered = (sites: readonly Site[], url: string): boolean => sites.some((site) => siteCovers(site, url));

/** A help site counts wherever it is, even in a frame nobody can see. */
export const isHelp = ({ rules }: Privacy, url: string): boolean => covered(helpSites, url) || covered(rules.moreHelpSites, url);
/** One of these counts in a page's address, or in a frame that can be seen. */
export const isNever = ({ rules }: Privacy, url: string): boolean => covered(moneySites, url) || covered(rules.neverPictured, url);

/** A page made on the spot (blob:) belongs to the site that made it, and has no address of its own. */
const realAddress = (url: string): string => (/^blob:https?:/.test(url) ? new URL(url).origin + '/' : url);

/** Everything the address alone can settle. Null means carry on and look at the page. */
export function addressProblem(privacy: Privacy, url: string): SkipReason | null {
  if (isHelp(privacy, url)) return 'help-site';
  if (isNever(privacy, url)) return 'never-pictured';
  const page = describePage(realAddress(url), '');
  if (!page) return 'browser-page';
  if (new URL(url).origin === new URL(privacy.ownServer).origin) return 'our-own-page';
  return privacy.rules.refusedPages.includes(pageKey(page)) ? 'refused-page' : null;
}

/** The only way a page gets a name. Null for every page that must not be mentioned. */
export function nameOf(privacy: Privacy, tab: { url?: string | undefined; title?: string | undefined }): Page | null {
  if (!tab.url || addressProblem(privacy, tab.url)) return null;
  return describePage(realAddress(tab.url), isAddress(tab.url, tab.title ?? '') ? '' : tab.title ?? '');
}
/** Until a page names itself Chrome shows its address as the title, search words and all. */
function isAddress(url: string, title: string): boolean {
  const bare = (text: string): string => text.toLowerCase().replace(/^blob:/, '').replace(/^https?:\/\//, '').replace(/^www\./, '');
  const host = bare(new URL(realAddress(url)).host);
  return title === 'about:blank' || bare(title) === host || ['/', '?', '#', ':'].some((mark) => bare(title).startsWith(host + mark));
}
