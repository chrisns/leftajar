import {
  builtInSites, closest, mayPicture, planFor, pot, readAddress, within,
  type Button, type Claim, type Order, type Pot, type Question, type RulesDraft, type SiteKind, type SiteRule, type Used, type WhyShut,
} from '@leftajar/contract';
import { dayAt, endOfDay, iso, momentsIn, ms, playClock } from './moments.ts';

/** What time on a page is taken from. 'free' takes from nothing. */
export type Spends = 'fun' | 'trust' | 'free';
export type State = { kind: SiteKind; shut: WhyShut | null; spends: Spends; /** Homework, not play: nothing may stop it from inside. */ homework: boolean; pot: Pot };
export type Stop = { at: number; why: WhyShut };
type Known = { rules: RulesDraft; url: string; orders: readonly Order[] };

const atHome = (kind: SiteKind): boolean => kind === 'school' || kind === 'neutral';
/** What a child may say about each kind. */
export const buttonsFor = (kind: SiteKind, rules: RulesDraft): Button[] => (kind === 'either' ? (rules.unlistedAfter ? ['for-school'] : ['for-school', 'finding-out']) : kind === 'play' ? ['for-school'] : []);

/** The button in force, if it means anything on this kind of page. A video needs a claim for that very video. */
export function buttonOf(kind: SiteKind, claim: Claim | null, at: number, rules: RulesDraft): Button | null {
  if (!claim || !buttonsFor(kind, rules).includes(claim.button) || (kind === 'play' && claim.page === null)) return null;
  return claim.finishedAt !== null && ms(claim.finishedAt) <= at ? null : claim.button;
}

/**
 * One page under one set of rules, asked about at any moment. at() is the whole of the house rules: read that first.
 * What cannot change with time is worked out once.
 */
export function openCase({ rules, url, orders }: Known) {
  const { timeZone } = rules;
  /** A call, a bank and the like count for nothing, so no minutes run out there and nothing may warn that they will. See usesOf(). */
  const counted = mayPicture(url, []);
  const each = [...new Map(orders.map((o) => [o.id, o])).values()].sort((a, b) => ms(a.at) - ms(b.at));
  const usual = closest<SiteRule>([...builtInSites, ...rules.sites], url);
  const usualKind = usual?.kind ?? rules.unlisted;
  // data: and the like can be neither pictured nor counted, so a game in one would be free. The source of a page runs nothing, and a
  // file on a phone or in an Android app may be homework: those two are judged as before.
  const uncountable = readAddress(url).kind === 'opaque' && !/^(view-source|externalfile):/i.test(url);

  /**
   * An order for a while is laid over the list, so the closest fit still wins and of two the same the newer. Opening a whole
   * domain therefore does not open a part that is shut, and can never turn homework into play.
   */
  function kindAt(at: number): SiteKind {
    if (uncountable) return 'closed';
    const now = iso(at);
    const opened = each.flatMap(({ what }) => (what.kind === 'open-site' && within(what, now) ? [{ ...what.site, kind: what.as }] : []));
    const kind = closest<SiteRule>([...(usual ? [usual] : []), ...opened], url)?.kind ?? usualKind;
    return atHome(usualKind) && !atHome(kind) ? usualKind : kind;
  }

  /** Neither lasts past the day of play it began in, whatever it says. */
  const ofToday = (what: { from: string }, at: number): boolean => ms(what.from) <= at && dayAt(ms(what.from), timeZone) === dayAt(at, timeZone);
  function hoursAt(at: number): 'open' | 'stopped' | 'fun-closed' | 'laptop-closed' {
    const plan = planFor(rules, dayAt(at, timeZone));
    const clock = playClock(at, timeZone);
    const now = iso(at);
    // A parent read it out for this very moment, so it goes over the hours, the end of the day and a stop from before. Not over one from after it.
    const stops = each.flatMap(({ what }) => (what.kind === 'stop-fun' && ofToday(what, at) && within(what, now) ? [ms(what.from)] : []));
    if (each.some(({ what }) => what.kind === 'code' && within(what, now) && stops.every((from) => from <= ms(what.from)))) return 'open';
    // The newest one that has begun, even if it is over: it took the place of those before it.
    const until = each.map((o) => o.what).findLast((w) => w.kind === 'fun-until' && ofToday(w, at));
    const longer = until?.kind === 'fun-until' && within(until, now);
    const { laptopOpens, laptopCloses } = plan;
    // Below, longer stands in for the two closing times and never for an opening time.
    // Hours that never open would shut homework all day. That is a slip and not a wish.
    const nonsense = laptopOpens !== null && laptopCloses !== null && laptopCloses <= laptopOpens;
    const laptop = nonsense || ((laptopOpens === null || laptopOpens <= clock) && (laptopCloses === null || clock < laptopCloses || longer));
    // Homework is never more shut than fun.
    if (!laptop) return 'laptop-closed';
    if (stops.length > 0) return 'stopped';
    return plan.funOpens <= clock && (clock < plan.funCloses || longer) ? 'open' : 'fun-closed';
  }

  /** THE decision for a page nobody has judged, once the parents have chosen. A press changes no count while minutes are left: it matters only where the page would shut. */
  function undecided(hours: 'open' | 'stopped' | 'fun-closed', money: Pot, pressed: boolean, say: (shut: WhyShut | null, spends?: Spends) => State): State {
    if (hours === 'open' && (rules.unlistedAfter === 'stays-free' || money.trustLeft + money.funLeft > 0)) return say(null, 'trust');
    return pressed ? { ...say(null), homework: true } : say(hours === 'open' ? 'no-time-left' : hours);
  }
  /** Seconds until what this page takes from is gone. */
  function lasts({ spends, pot: money }: State): number {
    if (spends === 'free') return Infinity;
    if (spends === 'fun') return money.funLeft;
    if (money.trustLeft > 0 || !rules.unlistedAfter) return money.trustLeft;
    return rules.unlistedAfter === 'uses-fun' ? money.funLeft : Infinity;
  }

  function at(moment: number, used: Used | null, said: Button | null): State {
    const kind = kindAt(moment);
    const money = pot(rules, dayAt(moment, timeZone), each, used);
    const hours = hoursAt(moment);
    const forSchool = said === 'for-school' && buttonsFor(kind, rules).includes(said);
    const findingOut = said === 'finding-out' && buttonsFor(kind, rules).includes(said);
    const staysFree = forSchool && rules.schoolPastTrust === 'stays-free';
    const chosen = kind === 'either' && rules.unlistedAfter !== undefined;
    const homework = atHome(kind) || (staysFree && !chosen);
    const say = (shut: WhyShut | null, spends: Spends = 'free'): State => ({ kind, shut, spends: counted ? spends : 'free', homework, pot: money });

    if (kind === 'closed') return say('closed');
    if (hours === 'laptop-closed') return say(hours);
    if (kind === 'ask') return say('ask');
    if (atHome(kind)) return say(null);
    if (chosen) return undecided(hours, money, forSchool, say);
    if (forSchool && money.trustLeft > 0) return say(null, 'trust'); // whatever the hours are for fun
    if (staysFree) return say(null);
    if (hours !== 'open') return say(hours);
    if (findingOut && money.trustLeft > 0) return say(null, 'trust');
    return money.funLeft > 0 ? say(null, 'fun') : say('no-time-left');
  }

  /** Every moment left in this day at which hours or orders can change, and its end. Between them only the minutes do. */
  function edges(from: number): number[] {
    const day = dayAt(from, timeZone);
    const { funOpens, funCloses, laptopOpens, laptopCloses } = planFor(rules, day);
    const spans = each.flatMap(({ what }) => ('from' in what ? [ms(what.from), ms(what.to)] : []));
    const end = endOfDay(day, timeZone);
    const clocks = momentsIn(from, end, day, [funOpens, funCloses, laptopOpens, laptopCloses].filter((c) => c !== null), timeZone);
    return [...new Set([...clocks, ...spans, end])].filter((m) => from < m && m <= end).sort((a, b) => a - b);
  }

  /**
   * When this page will shut if the child stays on it, spending as they go, and nobody changes anything. null: not before
   * the day ends. Play always gets an answer, at the latest the end of the day, so that no play page is without a deadline.
   */
  function nextStop(from: number, used: Used | null, said: Button | null): Stop | null {
    let now = from;
    let state = at(now, used, said);
    if (state.shut) return { at: now, why: state.shut };
    const { day } = state.pot;
    let [fun, trust] = used?.day === day ? [used.funSeconds, used.trustSeconds] : [0, 0];
    const ahead = edges(from);
    const end = ahead.at(-1)!;
    while (now < end) {
      const left = lasts(state);
      const next = Math.min(ahead.find((m) => m > now)!, now + Math.max(1, Math.round(left * 1000)));
      if (state.spends === 'fun') fun += (next - now) / 1000;
      if (state.spends === 'trust') trust += (next - now) / 1000;
      // Thousandths, so that adding up fractions cannot leave a sliver.
      [fun, trust] = [Math.round(fun * 1000) / 1000, Math.round(trust * 1000) / 1000];
      now = next;
      const homework = state.homework;
      state = at(now, { day, funSeconds: fun, trustSeconds: trust }, said);
      if (state.shut) return { at: now, why: state.shut };
      if (now >= end && !homework) return { at: end, why: 'fun-closed' };
    }
    return null;
  }

  /** When trust time runs out and fun time starts to go, on a page that stays open. null: it does not. */
  function trustEnds(from: number, used: Used | null, said: Button | null): number | null {
    const state = at(from, used, said);
    if (state.spends !== 'trust' || state.homework || state.pot.trustLeft === 0 || rules.unlistedAfter === 'stays-free') return null;
    const end = from + state.pot.trustLeft * 1000;
    const stop = nextStop(from, used, said);
    return stop && stop.at <= end ? null : end;
  }

  return { at, kindAt, hoursAt, edges, nextStop, trustEnds, lasts };
}
export type Case = ReturnType<typeof openCase>;

/** For the pages and the warnings, which look further than decide() does. */
export function caseFor(question: Question): { house: Case; now: number; said: Button | null } | null {
  if (!question.rules) return null;
  const now = ms(question.now);
  const house = openCase({ ...question, rules: question.rules });
  return { house, now, said: buttonOf(house.kindAt(now), question.claim, now, question.rules) };
}
