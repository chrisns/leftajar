import { isHelpSite, playDay, type Ask, type Claim } from '@leftajar/contract';
import { usedNow } from '@leftajar/rules';
import type { MyTime } from './messages.ts';
import { allOrders, type Asked, type Data } from './state.ts';

const day = 24 * 60 * 60_000;
const week = 7 * day;
/** Still waiting for a grown-up. More minutes are asked for today; a site is forgotten at home after a week. Then the child may ask again. */
export function isWaiting({ ask, answer }: Asked, now: number, zone: string): boolean {
  if (answer !== null) return false;
  return ask.kind === 'time' ? playDay(ask.at, zone) === playDay(new Date(now).toISOString(), zone) : now - Date.parse(ask.at) < week;
}
/** What both of the child's pages show: all that is waiting, today's answers, and for two days or so what nobody answered. */
export function asksToShow(data: Data, now: number, zone: string): (Asked & { lapsed: boolean })[] {
  const today = playDay(new Date(now).toISOString(), zone);
  const all = data.asks.map((a) => ({ ...a, lapsed: a.answer === null && !isWaiting(a, now, zone) }));
  const over = all.filter((a) => (a.answer ? playDay(a.answer.at, zone) === today : a.lapsed && now - Date.parse(a.ask.at) < (a.ask.kind === 'time' ? 3 * day : week + 2 * day))).slice(-5);
  return all.filter((a) => (a.answer === null && !a.lapsed) || over.includes(a));
}
/** For the child's own page. parent/ draws it with the words a grown-up sees. */
export function myTime(data: Data, now: number): MyTime {
  const at = new Date(now).toISOString();
  const zone = data.rules[0]?.timeZone;
  return {
    at, day: playDay(at, zone ?? 'Europe/London'), rules: data.rules, orders: allOrders(data), codes: data.rules.length > 0 && !!data.codes?.secret, used: zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null,
    asks: asksToShow(data, now, zone ?? 'Europe/London').map(({ ask, unsent, answer, lapsed }) => ({ ask, sent: !unsent, answer, lapsed })),
  };
}

/** Of sites. More time is never held up by them. */
const mostAsks = 5;
/** The same rule for both doors: the cover on a page, and the child's own page. */
export function keepAsk(data: Data, ask: Ask, now: number): void {
  if (data.asks.some((a) => a.ask.id === ask.id)) return;
  if (ask.kind === 'site' && isHelpSite(ask.url)) throw new Error('That page cannot be asked for.');
  const open = data.asks.filter((a) => isWaiting(a, now, data.rules[0]?.timeZone ?? 'Europe/London'));
  if (open.some(({ ask: a }) => (a.kind === 'time' ? ask.kind === 'time' : ask.kind === 'site' && a.url === ask.url))) throw new Error('You have asked already. It is waiting for an answer.');
  if (ask.kind === 'site' && open.filter((a) => a.ask.kind === 'site').length >= mostAsks) throw new Error('A lot of questions are waiting already.');
  data.asks = [...data.asks, { ask, unsent: true, answer: null }].slice(-30);
}
/** Said after the time it speaks of. It is finished from the start, so it changes no count. */
export function keepClaim(data: Data, claim: Claim): void {
  if (claim.finishedAt === null) throw new Error('Only a page in use can be claimed as it goes.');
  if (data.claims.some((c) => c.claim.id === claim.id)) return;
  data.claims.push({ claim, page: null, lastUsed: Date.parse(claim.to), funMs: 0, unsent: true });
}
