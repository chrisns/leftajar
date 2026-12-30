import { addDays, builtInSites, clockAt, closest, covers, rulesFor, within, type DayNotes, type DayView } from '@leftajar/contract';
import type { Split } from '@leftajar/rules';
import { funNow, type Held } from './fun.ts';
import { html, type Html } from './html.ts';
import { outcomeOf, type Outcome, type Span } from './judge.ts';
import { giveRows, type GiveRow } from './rows.ts';
import { minutes } from './say.ts';
import type { Sender } from './sender.ts';
import { stopsOf } from './strips.ts';
import { longDate } from './times.ts';
import { gaveLines } from './told.ts';

// Counted time under a day, and one tap to give a stretch of it back. A row says what was and what a tap does, and no more: to say no, do nothing.

/** What one tap would do. */
export type Giving = { back: Split; /** Each stretch, and what must be sent for it besides the answer. */ sends: { span: Span; sends: Outcome['sends'] }[]; /** When fun would end, played without a break. null if it is not open, or some of it goes to a later day. */ until: string | null };
export type Give = GiveRow & Giving & { key: string; /** After a press: free, and shown. */ carriedOn: number; gave: string[]; /** For a row that returns nothing. */ nothing: string; /** On no list, and the first row of its site. */ unlisted: boolean; /** Can it be made fun for the rest of today? */ canBeFun: boolean };
type About = { notes: DayNotes; held: Held; /** This parent, or null if the page does not know. */ by: string | null; at: string };

export const totalOf = (back: Split): number => back.today + (back.later?.minutes ?? 0);

/** One after another, each knowing of those before it. So a minute that only the first can bring back is not said twice. */
export function givingOf(spans: readonly Span[], { notes, held, by, at }: About): Giving | null {
  const rules = rulesFor(held.rules, held.day);
  if (!rules) return null;
  let known: Outcome['next'] = { notes, held };
  let [freed, over] = [0, 0];
  let later: Split['later'] = null;
  const sends = spans.map((span) => {
    const one = outcomeOf({ says: 'school', span, ...known, rules, by, at });
    known = one.next;
    freed += one.freed;
    over += totalOf(one.back) - Math.ceil(one.freed / 60);
    if (one.back.later) later = { day: one.back.later.day, minutes: one.back.later.minutes + (later?.minutes ?? 0) };
    return { span, sends: one.sends };
  });
  const total = Math.ceil(freed / 60) + over; // Rounded once, not for each stretch.
  const next = later as Split['later'];
  const back: Split = { today: Math.max(0, total - (next?.minutes ?? 0)), later: next };
  const fun = funNow(known.held, at);
  return { back, sends, until: next === null && fun?.now === 'open' ? new Date(Date.parse(at) + fun.fits * 1000).toISOString() : null };
}
/** Why there is nothing to give. */
export const nothingWords = ({ answers }: Pick<DayNotes, 'answers'>): string => (answers.some((a) => a.says === 'school') ? 'Nothing left to give back' : 'It used no fun time');

export function givesOf({ day, ...about }: About & { day: Pick<DayView, 'laptops'> }): Give[] {
  const { notes, held } = about;
  const rules = rulesFor(held.rules, held.day);
  if (!rules) return [];
  const newest = [...held.rules].sort((a, b) => a.version - b.version).at(-1)!;
  const seen = new Set<string>();
  const isFirst = (site: string): boolean => !seen.has(site) && Boolean(seen.add(site));
  const isListed = (site: string): boolean => [rules, newest].some((r) => closest([...builtInSites, ...r.sites], `https://${site}/`) !== null);
  const isFun = (site: string): boolean => held.orders.some(({ what }) => what.kind === 'open-site' && what.as === 'just-play' && within(what, about.at) && covers(what.site, `https://${site}/`));
  const siteOf = ({ site }: GiveRow): Pick<Give, 'unlisted' | 'canBeFun'> => {
    const unlisted = site !== null && !isListed(site) && isFirst(site);
    return { unlisted, canBeFun: unlisted && rules.unlisted === 'either' && !isFun(site) };
  };
  return giveRows(day, notes, rules).map((row) => ({
    ...siteOf(row),
    ...row, ...givingOf(row.spans, about)!, key: `${row.site ?? ''} ${row.spans[0]!.deviceId} ${row.spans[0]!.from}`,
    carriedOn: notes.counted.filter((m) => m.as === 'school' && m.claimId !== null && row.spans.some((s) => s.deviceId === m.deviceId && within(s, m.at))).reduce((sum, m) => sum + m.seconds, 0),
    gave: gaveLines(notes, row.spans), nothing: nothingWords(notes),
  }));
}

/** The button names the day, so that a gift for tomorrow is never pressed as one for today. */
export function giveWords({ back, until }: Giving, today: string, timeZone: string): string {
  if (!back.later) return `Give ${back.today} back${until ? `, fun until ${clockAt(until, timeZone)}` : ''}`;
  const { day, minutes: later } = back.later;
  const when = day === addDays(today, 1) ? 'tomorrow' : longDate(day);
  return back.today > 0 ? `Give ${totalOf(back)} back: ${back.today} today, ${later} ${when}` : `Give ${later} back, for ${when}`;
}
/** May a tap on a button that said `said` still do this? The child may be playing on, so a minute or two is no surprise. */
export const asSaid = (said: Split, now: Split): boolean => said.later?.day === now.later?.day && Math.abs(said.today - now.today) <= 2 && Math.abs((said.later?.minutes ?? 0) - (now.later?.minutes ?? 0)) <= 2;

type Options = { day: DayView; owner: string; /** The day of play now. */ today: string; sender?: Sender | undefined; /** The numbers moved before a tap got through. */ moved?: boolean };
export function drawGives(gives: readonly Give[], { day, owner, today, sender, moved = false }: Options): Html | false {
  const zone = day.timeZone;
  return gives.length > 0 && html`<section class="gives" aria-label="Time that counted"><h3>Time that counted</h3>
    ${moved && html`<p class="alarm" role="alert">The minutes changed before your tap. Nothing was given. Look at the button again.</p>`}
    ${sender && (sender.state === 'lost' || sender.state === 'refused') && html`<p class="alarm" role="alert">${sender.why} ${sender.state === 'lost' && html`<button data-do="give-back-again" data-owner="${owner}">Try again</button>`}</p>`}
    <ul>${gives.map((g) => {
      const [first] = g.spans;
      const times = g.spans.length === 1 ? `${clockAt(first!.from, zone)} to ${clockAt(first!.to, zone)}, ` : '';
      const stop = g.site === null ? undefined : stopsOf(day.laptops.find((l) => l.deviceId === first!.deviceId)!).find((s) => s.kind === 'minute' && s.to > Date.parse(first!.from));
      const some = totalOf(g.back) > 0;
      const all = g.carriedOn >= g.seconds;
      return html`<li data-key="${g.key}"><div><p><b>${g.site ?? 'Other counted time, no picture'}</b> <small>${times}${minutes(g.seconds)}</small></p>
        ${g.carriedOn > 0 && html`<p>Carried on after fun ended, ${minutes(g.carriedOn)}.</p>`}${g.gave.map((l) => html`<p>${l}</p>`)}${!some && !all && html`<p>${g.nothing}.</p>`}</div>
        ${stop && html`<button class="quiet" data-do="open" data-where="${owner}/${first!.deviceId}" data-stop="${stop.key}" aria-label="See ${g.site}, ${times}the first picture">See it</button>`}
        ${some && html`<button class="quiet" data-do="give-back" data-owner="${owner}" data-row="${g.key}" ${(sender?.state === 'busy' || sender?.state === 'lost') && 'disabled'}>${giveWords(g, today, zone)}</button>`}
        ${g.canBeFun && html`<button class="quiet" data-do="fun-from-now" data-owner="${owner}" data-site="${g.site}" ${(sender?.state === 'busy' || sender?.state === 'lost') && 'disabled'} aria-label="${g.site}: fun from now, today">Fun from now, today</button>`}
        ${g.unlisted && html`<button class="quiet" data-do="put-on-list" data-owner="${owner}" data-site="${g.site}" aria-label="Put ${g.site} on a list">Put on a list</button>`}</li>`;
    })}</ul></section>`;
}
