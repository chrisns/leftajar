import { bestMatch, isConfidential, readAddress, siteMatches, SiteMatch, withLastingRule, type Category, type OpenCategory, type Policy, type PolicyDraft, type Rule } from '@prototype/contract';
import { newId } from './ids.ts';
import { clockTime, iso } from './time.ts';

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
export function categoryOf(policy: PolicyDraft, url: string, now: string | number): Category {
  const at = typeof now === 'number' ? now : Date.parse(now);
  const live = policy.grants.filter((g) => g.kind === 'site').filter((g) => Date.parse(g.from) <= at && at < Date.parse(g.until));
  return (bestMatch(live, url) ?? bestMatch(policy.rules, url))?.category ?? policy.defaultCategory;
}

/** Everyone's homework sites as one list, with who has each. */
export function sharedHomework(policies: readonly Policy[]): { match: SiteMatch; who: Policy[] }[] {
  const all = new Map<string, { match: SiteMatch; who: Policy[] }>();
  for (const policy of policies) {
    for (const { match } of homeworkRules(policy)) {
      const row = all.get(siteName(match)) ?? { match, who: [] };
      row.who.push(policy);
      all.set(siteName(match), row);
    }
  }
  return [...all.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, row]) => row);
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
const yesesNow = (policy: PolicyDraft, now: string) =>
  policy.grants.filter((g) => g.kind === 'site').filter((g) => Date.parse(g.until) > Date.parse(now));

/** What a place is from now on, one step for each time a one-off yes runs out. The last step has no end. */
function stepsOf(policy: PolicyDraft, match: SiteMatch, now: string): { is: Category; until: number | null }[] {
  const ends = [...new Set(yesesNow(policy, now).map((g) => Date.parse(g.until)))].sort((a, b) => a - b);
  const steps: { is: Category; until: number | null }[] = [];
  for (const [from, until] of [Date.parse(now), ...ends].map((t, i): [number, number | null] => [t, ends[i] ?? null])) {
    const is = categoryOf(policy, urlFor(match), from);
    if (steps.at(-1)?.is === is) steps.at(-1)!.until = until;
    else steps.push({ is, until });
  }
  return steps;
}
/** "free time until 18:00, then blocked" */
export const inWords = (policy: PolicyDraft, match: SiteMatch, now: string): string => stepsOf(policy, match, now)
  .map(({ is, until }) => categoryWord[is].toLowerCase() + (until === null ? '' : ' until ' + clockTime(until, policy.timeZone))).join(', then ');

/** Already a lasting rule, with nothing that would beat it now or later. */
export const isSettled = (policy: PolicyDraft, match: SiteMatch, category: OpenCategory, now: string): boolean =>
  policy.rules.some((r) => siteName(r.match) === siteName(match) && r.category === category)
  && stepsOf(policy, match, now).every((step) => step.is === category);

/** Everything a parent has said about a place, to tell whether someone has said something else since. */
export const saidAbout = (policy: PolicyDraft, match: SiteMatch, now: string): string => JSON.stringify([
  policy.rules.find((r) => siteName(r.match) === siteName(match))?.category, ruleFor(policy, match),
  yesesNow(policy, now).filter((g) => siteMatches(g.match, urlFor(match))).map((g) => [siteName(g.match), g.category, Date.parse(g.until)]),
]);

export const withoutHomework = (draft: PolicyDraft, match: SiteMatch): PolicyDraft => {
  const goes = (item: { category: Category; match: SiteMatch }): boolean => item.category === 'homework' && siteName(item.match) === siteName(match);
  return { ...draft, rules: draft.rules.filter((r) => !goes(r)), grants: draft.grants.filter((g) => g.kind !== 'site' || !goes(g)) };
};

/** Sites that hold everything. Rules see an address and a path, and every video has the same path. */
export function homeworkWarning(match: SiteMatch): string | null {
  if (/(^|\.)youtube\.com$|^youtu\.be$/.test(match.domain) && (match.path === null || match.path === '/watch')) {
    return 'Every video would count as homework, with no time limit. Rules cannot tell one video from another, so an hour at a time is safer.';
  }
  if (match.domain === 'google.com' && match.path === null) return 'This covers most of Google, not one page of it.';
  return null;
}
/** The whole site, unless a rule already treats this site one way: then the page asked for is the likelier wish. */
export const startsWithPart = (policy: PolicyDraft, site: { whole: SiteMatch; part: SiteMatch | null }): boolean =>
  site.part !== null && policy.rules.some((r) => r.match.domain === site.whole.domain);

/** What else a parent should know about places inside this one, which can have rules and one-off yeses of their own. */
export function siteNotes(policy: PolicyDraft, match: SiteMatch, category: OpenCategory, lasting: boolean, now: string): string[] {
  const isInside = (item: { match: SiteMatch; category: Category }): boolean =>
    item.category !== category && siteName(item.match) !== siteName(match) && siteMatches(match, urlFor(item.match));
  const yeses = new Map(yesesNow(policy, now).filter(isInside).map((g) => [siteName(g.match), g.match]));
  const after = lasting ? withLastingRule(policy, { id: 'after', match, category }, now, newId) : policy;
  const stays = (place: SiteMatch): string => `${siteName(place)} stays ${inWords(after, place, now)}: a parent said yes to that today.`;

  const notes = policy.rules.filter(isInside).slice(0, 5).map((r) => {
    const name = siteName(r.match);
    if (!lasting) return yeses.has(name) ? stays(r.match) : `${name} is normally: ${categoryWord[r.category].toLowerCase()}. This covers it too, while it lasts.`;
    const [first, later] = stepsOf(after, r.match, now);
    if (later) return stays(r.match);
    // A one-off yes to the whole site had opened it, and ends with this.
    return `${name} ${categoryOf(policy, urlFor(r.match), now) === first!.is ? 'stays as it is' : 'goes back to'}: ${categoryWord[first!.is].toLowerCase()}.`;
  });
  for (const [name, place] of yeses) if (!policy.rules.some((r) => isInside(r) && siteName(r.match) === name)) notes.push(stays(place));
  const warning = category === 'leisure' ? null : homeworkWarning(match);
  return warning ? [warning, ...notes] : notes;
}

export const categoryWord: Record<Category, string> = {
  homework: 'Homework', always: 'Always allowed', leisure: 'Free time', ask: 'Needs asking', blocked: 'Blocked',
};
