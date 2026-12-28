import { plainPath, rankOf, siteMatches, type Grant, type Policy, type SiteMatch, type Verdict } from '@prototype/contract';
import { unlisted } from './context.ts';

type NetRule = chrome.declarativeNetRequest.Rule;
export type Compiled = { rules: NetRule[]; validUntil: number };

/**
 * Turns verdicts into network rules, which Chrome applies by itself while the worker is asleep or before it has started.
 * They are the floor, not the judge: /%73horts, /%40name and //shorts slip past a path rule here, and the cover then catches them.
 *
 * Each named site is asked about once. Bands keep the README's order: default, rules, live site grants, private sites.
 */
export function compile(policy: Policy, extraGrants: readonly Grant[], now: number, judge: (url: string) => Verdict): Compiled {
  const live = [...policy.grants, ...extraGrants]
    .filter((g) => g.kind === 'site')
    .filter((g) => Date.parse(g.from) <= now && now < Date.parse(g.until));
  const bands: SiteMatch[][] = [policy.rules.map((r) => r.match), live.map((g) => g.match), policy.confidential];

  const rules: NetRule[] = [];
  let validUntil = Infinity;
  const add = (url: string, condition: NetRule['condition']): void => {
    const verdict = judge(url);
    if (verdict.recheckAt) validUntil = Math.min(validUntil, Date.parse(verdict.recheckAt));
    rules.push({
      id: rules.length + 1,
      priority: rules.length + 1,
      action: verdict.outcome === 'allow'
        ? { type: 'allow' }
        : { type: 'redirect', redirect: { extensionPath: '/blocked.html' } },
      condition: { ...condition, resourceTypes: ['main_frame'] },
    });
  };

  add(unlisted, { regexFilter: '^https?://' });
  for (const band of bands) {
    // Later is stronger, and sorting keeps the order of ties, so a tie goes to the later one as in the contract.
    for (const match of band.toSorted((a, b) => rankOf(a) - rankOf(b))) {
      const url = `https://${match.domain}${match.path ?? '/'}`;
      if (!siteMatches(match, url)) continue; // a path no address can have
      add(url, match.path === null
        ? { requestDomains: [match.domain] }
        : { urlFilter: `||${match.domain}${plainPath(match.path).replace(/[*|^]/g, '*')}^`, isUrlFilterCaseSensitive: true });
    }
  }
  return { rules, validUntil };
}
