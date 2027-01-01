import {
  addDays, appIn, appNamed, type AppKind, type AppRule, clockAt, givenBy, neverShut, planFor, playDay, type Arrival, type AskAnswerInput, type Counted, type Order, type RulesDraft, type Site, type SiteKind,
} from '@leftajar/contract';
import { longDate } from './times.ts';

// The words for time, sites and orders, once, so that a parent and a child read the same ones.

/** Whole minutes, rounded down, so nobody is promised one that is nearly gone. */
export function minutes(seconds: number): string {
  if (seconds > 0 && seconds < 60) return 'under 1 min';
  return minutesOf(Math.floor(seconds / 60));
}
export function minutesOf(total: number): string {
  const [h, m] = [Math.floor(total / 60), total % 60];
  return h === 0 ? m + ' min' : m === 0 ? h + ' h' : `${h} h ${m} min`;
}

export type KindWords = { /** On a button. */ short: string; /** What it means. */ long: string };
export const kindWords: Record<SiteKind, KindWords> = {
  school: { short: 'Homework', long: 'Never uses fun time, and fun shutting does not shut it.' },
  neutral: { short: 'Neither', long: 'Like a search page or a library. Free, and its minutes are not noted.' },
  either: { short: 'Could be either', long: 'Treated like a site on no list: the free minutes first, then as the limits say.' },
  play: { short: 'Fun, at times school', long: 'Uses fun time. The child can say one page is for school, such as a video a teacher set.' },
  'just-play': { short: 'Fun', long: 'Always uses fun time. The page can close when fun ends, so work not saved in it may be lost.' },
  ask: { short: 'Ask first', long: 'Shut until one of you says yes.' },
  closed: { short: 'Shut', long: 'Shut, however much time is left.' },
};
/** The order they are offered in. */
export const kinds: readonly SiteKind[] = ['school', 'either', 'play', 'just-play', 'neutral', 'ask', 'closed'];
export type OpenAs = NonNullable<AskAnswerInput['open']>['as'];
const appNames = new Map<string, Pick<AppRule, 'app' | 'name'>>();
/** An app is kept as an address that means nothing to anybody. Whoever reads the rules, or hears from a laptop, says here what each is called. */
export const knowApps = (apps: readonly Pick<AppRule, 'app' | 'name'>[] = []): void => { for (const a of apps) appNames.set(a.app, a); };
export const appWords = (app: string): string => appNamed([...appNames.values()], app);
export const siteWords = (site: Site): string => { const app = appIn(site.domain); return app ? appWords(app) : site.domain + (site.path ?? ''); };
export const appKindWords: Record<AppKind, KindWords> = {
  school: { short: 'Homework', long: 'Never uses fun time, and fun shutting does not shut it.' },
  'just-play': { short: 'Fun', long: 'Uses the same fun time as games and videos in Chrome.' },
  ask: { short: 'Ask first', long: 'Shut until one of you says yes.' },
  closed: { short: 'Shut', long: 'Shut, however much time is left.' },
};
/** Built in, so nobody has to type them and nobody can shut them. */
export const alwaysHomework: readonly string[] = neverShut.filter((s) => s.kind === 'school').map(siteWords);

export const askWhat = (minutesAsked: number): string => minutesOf(minutesAsked) + ' more';

/** "tomorrow", or "on Saturday 12 December" when there is no play before then. */
export const dayName = (day: string, today: string): string => (day === today ? 'today' : day === addDays(today, 1) ? 'tomorrow' : 'on ' + longDate(day));

/** What one order did, without who. */
export function orderWords({ what }: Order, timeZone: string, at: string): string {
  // A correction made today may be for tomorrow. One for a day that is over is not on show.
  const when = 'day' in what && what.day !== playDay(at, timeZone) ? ' ' + dayName(what.day, playDay(at, timeZone)) : '';
  switch (what.kind) {
    case 'give': return minutesOf(what.minutes) + ' more fun' + when;
    case 'correct': return what.minutes > 0 ? minutesOf(what.minutes) + ' given back' + when : minutesOf(-what.minutes) + ' taken off' + when;
    case 'code': return `${minutesOf(givenBy(what))} more fun from a one-time code, open until ${clockAt(what.to, timeZone)}`;
    case 'stop-fun': return `Fun ${Date.parse(what.from) > Date.parse(at) ? 'stops at ' + clockAt(what.from, timeZone) : 'stopped'} until ${untilWords(what.to, timeZone, at)}`;
    case 'fun-until': return 'Fun may go on until ' + clockAt(what.to, timeZone);
    case 'open-site': return what.as === 'just-play' ? `${siteWords(what.site)} uses fun time until ${untilWords(what.to, timeZone, at)}` : `${siteWords(what.site)} open as ${kindWords[what.as].short.toLowerCase()} until ${untilWords(what.to, timeZone, at)}`;
    default: throw new Error('No words for this order: ' + String(what satisfies never));
  }
}
/** "17:40", or "the end of today" for the moment the day of play turns. */
export const untilWords = (to: string, timeZone: string, at: string): string => {
  const clock = clockAt(to, timeZone);
  return clock === '04:00' && Date.parse(to) - Date.parse(at) < 86_400_000 ? 'the end of today' : clock;
};

/** "Waiting" is said only of a laptop that can hear. */
export function arrivalWords(arrival: Arrival): string {
  switch (arrival) {
    case 'waiting': return 'waiting for the laptop';
    case 'done': return 'on the laptop';
    case 'cannot': return 'the laptop could not do this';
    case 'too-late': return 'too late, the laptop never heard';
    case 'laptop-too-old': return 'not done, this laptop is too old. It must update first';
    default: throw new Error('No words for this: ' + String(arrival satisfies never));
  }
}

export const countedWords: Record<Counted['as'] | 'said', string> = { fun: 'fun', trust: 'free as marked', said: 'said to be for school', school: 'homework' };

/** The same, where a clock is chosen for sites on no list. Nobody has said that any of it was homework. */
export const countedSince: typeof countedWords = { ...countedWords, trust: 'on sites on no list', said: 'carried on after fun ended' };

/** What the rules mean for one day, in whole sentences. The check a parent reads before saving. */
export function dayWords(rules: RulesDraft, date: string): string[] {
  const plan = planFor(rules, date);
  const type = { school: 'a school day', weekend: 'the weekend', holiday: 'a holiday' }[plan.type];
  return [
    `${longDate(date)} is ${type}.`,
    plan.funMinutes === 0 ? 'No fun time.' : `${minutesOf(plan.funMinutes)} of fun, between ${plan.funOpens} and ${plan.funCloses}.`,
    homeworkWords(plan),
  ];
}
export const homeworkWords = ({ laptopOpens, laptopCloses }: { laptopOpens: string | null; laptopCloses: string | null }): string =>
  laptopOpens === null && laptopCloses === null ? 'Homework at any time.'
    : `Homework${laptopOpens === null ? '' : ' from ' + laptopOpens}${laptopCloses === null ? '' : ' until ' + laptopCloses}.`;

/** What becomes of a site on no list. */
export function unlistedWords(rules: Pick<RulesDraft, 'unlisted' | 'unlistedAfter' | 'trustMinutes'>): string {
  if (rules.unlisted === 'just-play') return 'A site on no list uses fun time.';
  if (rules.unlisted === 'ask') return 'A site on no list stays shut until a grown-up says yes.';
  if (!rules.unlistedAfter) return 'A site on no list uses fun time, unless the child says it is for school or for finding out.';
  if (rules.unlistedAfter === 'stays-free') return 'A site on no list is free while fun is open, for as long as it lasts.';
  return rules.trustMinutes === 0 ? 'A site on no list uses fun time. Either of you can give it back.'
    : `Sites on no list are free for ${minutesOf(rules.trustMinutes)} a day, all of them together. After that they use fun time, and either of you can give it back.`;
}
/** The button where a clock is chosen for sites on no list. The laptop's words are in extension/src/enforce/page/box.ts. */
export const stillWords = 'I still need this page';
export const buttonWords = { 'for-school': 'For school', 'finding-out': 'Just finding out' } as const;
/** What the two buttons cost, for one child. */
export const trustWords = (rules: RulesDraft): string => rules.unlistedAfter
  ? `When fun ends, a site on no list is covered. "${stillWords}" opens that one site again and costs nothing. You see that it was pressed.`
  :   `${minutesOf(rules.trustMinutes)} a day are free for the buttons "For school" and "Just finding out". After that, ${rules.schoolPastTrust === 'stays-free' ? '"For school" stays free and "Just finding out" uses fun time' : 'both use fun time, and a grown-up can give school minutes back'}.`;
export const tomorrowOf = (day: string): string => addDays(day, 1);
