import * as z from 'zod';
import { builtInSites, closest, coversHelp, neverShut, plain, SiteKind, SiteRule } from './sites.ts';
import { AppRule } from './apps.ts';
import { addDays, ClockTime } from './times.ts';
import { Id, Instant, LocalDate, ShortText } from './primitives.ts';

// ---------- What day is it? ----------

export const DayType = z.enum(['school', 'weekend', 'holiday']);
export type DayType = z.infer<typeof DayType>;
/** Both ends are included. */
const Dates = z.object({ from: LocalDate, to: LocalDate }).refine((d) => d.from <= d.to, 'Ends before it starts');
/** One child's, typed by a parent from that school's own page once a year. Two schools need two. */
export const Calendar = z.object({
  terms: z.array(Dates).max(20),
  /** Half terms, bank holidays, training days. */
  daysOff: z.array(z.object({ name: ShortText, dates: Dates })).max(60),
  /** After this, Monday to Friday count as school days. Warn the parents 60 days before. */
  knownUntil: LocalDate,
  /** A parent's word for one date, such as a snow day. Beats everything. */
  chosen: z.array(z.object({ date: LocalDate, type: DayType })).max(100),
});
export type Calendar = z.infer<typeof Calendar>;

export function dayType(calendar: Calendar, date: string): DayType {
  const chosen = calendar.chosen.findLast((c) => c.date === date);
  if (chosen) return chosen.type;
  const isIn = (d: { from: string; to: string }): boolean => d.from <= date && date <= d.to;
  if ([0, 6].includes(new Date(date).getUTCDay())) return 'weekend';
  if (calendar.daysOff.some((d) => isIn(d.dates))) return 'holiday';
  return date > calendar.knownUntil || calendar.terms.some(isIn) ? 'school' : 'holiday';
}

// ---------- The rules ----------

const DayPlan = z.object({
  funMinutes: z.number().int().min(0).max(1440), funOpens: ClockTime,
  /** null: homework may start at any hour. */
  laptopOpens: ClockTime.nullable(),
});
const Night = z.object({
  funCloses: ClockTime,
  /** null: homework never closes. Homework is unlimited, so this is the default until the parents choose a time. */
  laptopCloses: ClockTime.nullable(),
});
const minutes = z.number().int().min(0).max(1440);

/** What a parent edits, for one child. */
export const RulesDraft = z.object({
  timeZone: z.string().refine((timeZone) => { try { return Boolean(new Intl.DateTimeFormat('en-GB', { timeZone })); } catch { return false; } }, 'Not a time zone'),
  /** The homework list is the ones that say 'school'. builtInSites are in force as well. */
  sites: z.array(SiteRule).max(2000),
  /** Android apps, where the guard app is. One that is not here is as a site on no list. Not there: no parent has chosen anything. */
  apps: z.array(AppRule).max(500).optional(),
  /** What a site on no list is. */
  unlisted: SiteKind.extract(['either', 'just-play', 'ask']),
  calendar: Calendar,
  days: z.object({ school: DayPlan, weekend: DayPlan, holiday: DayPlan }),
  /** Closing times look at tomorrow: Sunday is a night before school, and Friday is not. */
  nights: z.object({ beforeSchool: Night, other: Night }),
  /** Free minutes a day for sites on no list, or before unlistedAfter was chosen for the two buttons, shared. */
  trustMinutes: minutes,
  /** For school, once those are gone: still free, or fun time that a parent can give back? Just finding out always becomes fun. */
  schoolPastTrust: z.enum(['stays-free', 'uses-fun']),
  /**
   * What a page on no list does once the day's free minutes are gone, for whichever way the parents choose. Not there: the two buttons, as
   * before. A family starts with 'uses-fun', and the limits sheet changes it.
   */
  unlistedAfter: z.enum(['uses-fun', 'stays-free']).optional(),
  /** May a parent's answer take minutes from another day? If not, answers only give back. */
  mayTakeMinutes: z.boolean(),
  /** Say how long is left at these many minutes. */
  warnAt: z.array(z.number().int().min(1).max(60)).max(5),
}).superRefine((draft, ctx) => {
  const wrong = (path: (string | number)[], message: string): void => { ctx.addIssue({ code: 'custom', path, message }); };
  const keys = draft.sites.map((s) => s.domain + (s.path ?? ''));
  keys.forEach((key, i) => { if (keys.indexOf(key) !== i) wrong(['sites', i], 'Already in the list'); });
  draft.apps?.forEach(({ app }, i) => { if (draft.apps!.findIndex((a) => a.app === app) !== i) wrong(['apps', i], 'Already in the list'); });
  for (const day of DayType.options) for (const night of ['beforeSchool', 'other'] as const) {
    if (draft.days[day].funOpens >= draft.nights[night].funCloses) wrong(['nights', night], 'Fun closes before it opens');
  }
  // 08:00 typed for 20:00 would shut homework all day.
  for (const night of ['beforeSchool', 'other'] as const) {
    const { funCloses, laptopCloses } = draft.nights[night];
    if (laptopCloses !== null && laptopCloses < funCloses) wrong(['nights', night], 'Homework cannot shut before fun does');
  }
});
export type RulesDraft = z.infer<typeof RulesDraft>;

/** What a laptop obeys. Whole in itself and good for ever, so being cut off is never a reason to lock anything. */
export const Rules = RulesDraft.safeExtend({
  childId: Id,
  /** Goes up with each save. After a restored backup the server must start above the highest any laptop reports. */
  version: z.number().int().min(1),
  /** The day of play it starts. Tomorrow unless a parent says today. */
  startsOn: LocalDate,
  savedBy: ShortText, savedAt: Instant,
});
export type Rules = z.infer<typeof Rules>;

/** A laptop may hold today's rules and tomorrow's. null: it has never had any, and then it stops NOTHING. */
export const rulesFor = (held: readonly Rules[], day: string): Rules | null =>
  held.filter((r) => r.startsOn <= day).sort((a, b) => a.version - b.version).at(-1) ?? null;

export function planFor(rules: RulesDraft, day: string) {
  const type = dayType(rules.calendar, day);
  const night = dayType(rules.calendar, addDays(day, 1)) === 'school' ? rules.nights.beforeSchool : rules.nights.other;
  return { type, ...rules.days[type], ...night };
}

/** The most fun a laptop will take from any server in a day. A bigger number is more likely a fault. */
export const mostFunMinutes = 240;
/**
 * The laptop asks this itself before it believes new rules, and the server before it saves them. null if they are fine.
 * If not, the laptop keeps what it had, and says so in its next check-in. So a slip or fault at home cannot shut the
 * built-in homework sites or name a help site. It cannot know which of the family's own sites should have been there.
 */
export function whatIsWrongWith(rules: RulesDraft): string | null {
  const help = rules.sites.find(coversHelp);
  if (help) return 'A help site can have no rule. It is always open and never recorded.';
  // One document by its own id may be shut. "/d/e" is not one: it is every published page or form.
  const oneDocument = /^(docs\.google\.com\/(document|spreadsheets|presentation|forms)|drive\.google\.com\/file)(\/u\/\d+)?\/d\/(?!e$)./;
  const homework = rules.sites.find(({ domain, path, kind }) => {
    // Small letters, because Chrome's own rules for what is shut do not tell /Document from /document.
    const start = plain(path ?? '/').toLowerCase();
    if (kind === 'school' || kind === 'neutral' || oneDocument.test(domain + start)) return false;
    const under = closest(builtInSites, 'https://' + domain + start);
    // "/a/school.example" holds all of a school's own documents.
    return (under !== null && neverShut.includes(under)) || (domain === 'docs.google.com' && /^\/a(\/|$)/.test(start));
  });
  if (homework) return `This would shut or charge for homework: ${homework.domain}${homework.path ?? ''}`;
  if (DayType.options.some((type) => rules.days[type].funMinutes > mostFunMinutes)) return `More than ${mostFunMinutes / 60} hours of fun in a day`;
  return null;
}
