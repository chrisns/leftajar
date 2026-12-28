import { bestMatch, isConfidential, readAddress, SiteMatch, type Category, type Policy, type PolicyDraft, type Rule } from '@prototype/contract';

export const siteName = (match: SiteMatch): string => match.domain + (match.path ?? '');
export const hostOf = (url: string): string => new URL(url).hostname.replace(/^www\./, '');

/** Endings shared by strangers. The contract accepts them, but a rule for one would cover half the country. */
const sharedEnding = /^(co|org|ac|gov|sch|ltd|plc|me|net|nhs|police)\.uk$/;

export type TypedSite = { ok: true; whole: SiteMatch; part: SiteMatch | null } | { ok: false; problem: string };

/** Takes what a parent types or pastes: "bbc.co.uk/bitesize" or a full address with a query. */
export function readTypedSite(typed: string): TypedSite {
  const text = typed.trim();
  if (!text) return { ok: false, problem: 'Type or paste a site address.' };
  const url = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : 'https://' + text;
  const address = readAddress(url);
  const domain = address.kind === 'web' ? address.host.replace(/^www\./, '') : '';
  const whole = SiteMatch.safeParse({ domain, path: null });
  if (!whole.success) return { ok: false, problem: 'That does not look like a site. Try something like bbc.co.uk.' };
  if (sharedEnding.test(domain)) return { ok: false, problem: domain + ' is an ending that many sites share. Type the whole name.' };
  const path = address.kind === 'web' ? address.path.replace(/\/+$/, '') : '';
  const part = SiteMatch.safeParse({ domain, path });
  return { ok: true, whole: whole.data, part: path && part.success ? part.data : null };
}

/** Step 3 of the README: a live site grant, else the most specific rule, else the default. */
export function categoryOf(policy: Policy, url: string, now: string): Category {
  const at = Date.parse(now);
  const live = policy.grants.filter((g) => g.kind === 'site').filter((g) => Date.parse(g.from) <= at && at < Date.parse(g.until));
  return (bestMatch(live, url) ?? bestMatch(policy.rules, url))?.category ?? policy.defaultCategory;
}

const urlFor = (match: SiteMatch): string => 'https://' + siteName(match);
export const isHelpSite = (policy: PolicyDraft, match: SiteMatch): boolean => isConfidential(policy, urlFor(match));

export const homeworkRules = (policy: PolicyDraft): Rule[] =>
  policy.rules.filter((r) => r.category === 'homework').sort((a, b) => siteName(a.match).localeCompare(siteName(b.match)));

/** What the site counts as before the change, so a parent sees what they are replacing. */
export const ruleFor = (policy: PolicyDraft, match: SiteMatch): Category => bestMatch(policy.rules, urlFor(match))?.category ?? policy.defaultCategory;

export function withRule(draft: PolicyDraft, rule: Rule): PolicyDraft {
  return { ...draft, rules: [...draft.rules.filter((r) => siteName(r.match) !== siteName(rule.match)), rule] };
}
export const withoutRule = (draft: PolicyDraft, id: string): PolicyDraft => ({ ...draft, rules: draft.rules.filter((r) => r.id !== id) });

export const categoryWord: Record<Category, string> = {
  homework: 'Homework', always: 'Always allowed', leisure: 'Leisure', ask: 'Needs asking', blocked: 'Blocked',
};
