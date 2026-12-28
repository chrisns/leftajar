import * as z from 'zod';
import { siteMatches, SiteMatch } from './address.ts';
import { Id, Instant, LocalDate, Seconds, ShortText } from './primitives.ts';

/**
 * homework: allowed in homework hours, never charged.   always: allowed at any hour, never charged.
 * leisure:  allowed in leisure hours, charged.          ask: stopped until a parent says yes.
 * blocked:  stopped, though a child may still ask.
 */
export const Category = z.enum(['homework', 'always', 'leisure', 'ask', 'blocked']);
export type Category = z.infer<typeof Category>;
/** The categories a page can have while it is open and in use. */
export const OpenCategory = Category.extract(['homework', 'always', 'leisure']);
export type OpenCategory = z.infer<typeof OpenCategory>;

const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Includes "from", excludes "to". 24:00 is the end of the day. A window cannot cross midnight: use two. */
export const Window = z
  .strictObject({ from: z.string().regex(clock), to: z.union([z.string().regex(clock), z.literal('24:00')]) })
  .refine((w) => w.from < w.to, 'A window must end after it starts');
export type Window = z.infer<typeof Window>;

export const DayPlan = z.strictObject({
  leisureMinutes: z.number().int().min(0).max(1440),
  leisureWindows: z.array(Window).max(10),
  homeworkWindows: z.array(Window).max(10),
});
export type DayPlan = z.infer<typeof DayPlan>;

export const Rule = z.strictObject({ id: Id, match: SiteMatch, category: Category });
export type Rule = z.infer<typeof Rule>;

const grantBase = { id: Id, issuedAt: Instant };
export const Grant = z.discriminatedUnion('kind', [
  /** More leisure minutes on one day. Does not open a closed window. */
  z.strictObject({ ...grantBase, kind: z.literal('time'), localDate: LocalDate, minutes: z.number().int().min(1).max(1440) }),
  /** Leisure hours are also open between these moments. Adds no minutes. */
  z.strictObject({ ...grantBase, kind: z.literal('hours'), from: Instant, until: Instant }),
  /** A site has this category for a while, whatever the rules say. */
  z.strictObject({ ...grantBase, kind: z.literal('site'), match: SiteMatch, category: OpenCategory, from: Instant, until: Instant }),
]).refine((g) => g.kind === 'time' || Date.parse(g.from) < Date.parse(g.until), 'A grant must end after it starts');
export type Grant = z.infer<typeof Grant>;

/** Every policy must list these. Adding more is welcome; removing one is refused. */
export const helpSites: readonly SiteMatch[] = [
  'childline.org.uk', 'nspcc.org.uk', 'samaritans.org', 'giveusashout.org', 'kooth.com', 'ceop.police.uk',
].map((domain) => ({ domain, path: null }));

const PlanName = z.string().regex(/^[a-z][a-z0-9-]{0,30}$/);
const matchKey = (m: SiteMatch): string => m.domain + (m.path ?? '');
const timeZones = z.string().refine((tz) => {
  try { return Boolean(new Intl.DateTimeFormat('en-GB', { timeZone: tz })); } catch { return false; }
}, 'Unknown time zone');

/** What a parent edits. */
export const PolicyDraft = z.strictObject({
  timeZone: timeZones,
  rules: z.array(Rule).max(2000),
  defaultCategory: Category,
  plans: z.record(PlanName, DayPlan),
  week: z.strictObject({
    mon: PlanName, tue: PlanName, wed: PlanName, thu: PlanName, fri: PlanName, sat: PlanName, sun: PlanName,
  }),
  /** Holidays and one-off days, both ends included. Beats the week. Must not overlap. */
  calendar: z.array(z.strictObject({ label: ShortText, from: LocalDate, to: LocalDate, plan: PlanName })).max(200),
  grants: z.array(Grant).max(500),
  warnAtMinutes: z.array(z.number().int().min(1).max(60)).max(5),
  /** Never logged, captured, blocked, charged or locked. */
  confidential: z.array(SiteMatch),
  screenshots: z.strictObject({
    mode: z.enum(['off', 'on-request', 'interval']),
    everyMinutes: z.number().int().min(1).max(120).nullable(),
    /** Logged as usual, but never pictured. */
    neverCapture: z.array(SiteMatch),
  }),
  /** The server deletes activity and pictures after this. In the policy so the child can be shown it. */
  retentionDays: z.number().int().min(1).max(30),
}).superRefine((policy, ctx) => {
  const problem = (path: (string | number)[], message: string): void => { ctx.addIssue({ code: 'custom', path, message }); };
  const checkPlan = (name: string, path: (string | number)[]): void => {
    if (!Object.hasOwn(policy.plans, name)) problem(path, `No plan called "${name}"`);
  };
  for (const [day, name] of Object.entries(policy.week)) checkPlan(name, ['week', day]);
  policy.calendar.forEach((entry, i) => {
    checkPlan(entry.plan, ['calendar', i, 'plan']);
    if (entry.from > entry.to) problem(['calendar', i], 'Ends before it starts');
    if (policy.calendar.slice(0, i).some((other) => entry.from <= other.to && other.from <= entry.to)) {
      problem(['calendar', i], 'Overlaps an earlier entry');
    }
  });
  const unique = (values: string[], path: string): void => {
    values.forEach((value, i) => { if (values.indexOf(value) !== i) problem([path, i], 'Duplicate'); });
  };
  unique(policy.rules.map((r) => r.id), 'rules');
  unique(policy.rules.map((r) => matchKey(r.match)), 'rules');
  unique(policy.grants.map((g) => g.id), 'grants');
  for (const site of helpSites) {
    if (!policy.confidential.some((c) => matchKey(c) === matchKey(site))) problem(['confidential'], `Must include ${site.domain}`);
  }
  if ((policy.screenshots.mode === 'interval') !== (policy.screenshots.everyMinutes !== null)) {
    problem(['screenshots', 'everyMinutes'], 'Set for interval mode, null otherwise');
  }
});
export type PolicyDraft = z.infer<typeof PolicyDraft>;

/**
 * Adds a lasting rule that also counts from this moment. A one-off yes beats every rule, so one for the same place ends here:
 * otherwise homework would go on using free time until it ran out. One for a wider place cannot end, as it is also about
 * other pages. The rule's own place then gets a one-off to match, and places inside it that have rules of their own stay as
 * the wider yes left them. Safe to repeat.
 */
export function withLastingRule<P extends PolicyDraft>(draft: P, rule: Rule, now: string, newId: () => string): P {
  const url = (match: SiteMatch): string => 'https://' + matchKey(match);
  const isHere = (match: SiteMatch): boolean => matchKey(match) === matchKey(rule.match);
  const rules = [...draft.rules.filter((r) => !isHere(r.match)), rule];
  const grants = draft.grants.filter((g) => g.kind !== 'site' || !isHere(g.match));
  const live = grants.filter((g) => g.kind === 'site').filter((g) => Date.parse(g.until) > Date.parse(now));
  const over = live.filter((g) => siteMatches(g.match, url(rule.match)) && g.category !== rule.category);
  const category = OpenCategory.safeParse(rule.category);
  if (over.length === 0 || !category.success) return { ...draft, rules, grants };

  const inside = rules.filter((r) => r.category !== rule.category && !isHere(r.match) && siteMatches(rule.match, url(r.match)));
  const kept = inside.flatMap(({ match }) => {
    const own = live.filter((g) => matchKey(g.match) === matchKey(match));
    return live.filter((g) => siteMatches(g.match, url(match)) && !own.includes(g) && !own.some((o) => o.category === g.category && o.until === g.until))
      .sort((a, b) => matchKey(a.match).length - matchKey(b.match).length).map((g) => ({ ...g, id: newId(), match }));
  });
  const until = new Date(Math.max(...over.map((g) => Date.parse(g.until)))).toISOString();
  // Of two for one place the later wins, so what a parent said about a place inside still comes after its copy.
  return { ...draft, rules, grants: [...kept, ...grants, { id: newId(), issuedAt: now, kind: 'site', match: rule.match, category: category.data, from: now, until }] };
}

/** What a laptop enforces. Complete in itself, so it works offline. The server sets these four fields. */
export const Policy = PolicyDraft.safeExtend({
  childId: Id, childName: ShortText, version: z.number().int().min(1), issuedAt: Instant,
});
export type Policy = z.infer<typeof Policy>;

export function planFor(policy: PolicyDraft, day: { localDate: string; weekday: keyof PolicyDraft['week'] }): DayPlan {
  const special = policy.calendar.find((e) => e.from <= day.localDate && day.localDate <= e.to);
  const plan = policy.plans[special?.plan ?? policy.week[day.weekday]];
  if (!plan) throw new Error('Policy names a missing plan: it was not validated');
  return plan;
}

export const isConfidential = (policy: PolicyDraft, url: string): boolean =>
  policy.confidential.some((match) => siteMatches(match, url));

export const mayCapture = (policy: PolicyDraft, url: string): boolean =>
  policy.screenshots.mode !== 'off' && !isConfidential(policy, url) &&
  !policy.screenshots.neverCapture.some((match) => siteMatches(match, url));

/** Leisure used by one child on one local day, over every laptop. */
export const LeisureUsed = z.strictObject({ localDate: LocalDate, seconds: Seconds });
export type LeisureUsed = z.infer<typeof LeisureUsed>;
