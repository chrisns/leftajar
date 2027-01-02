import { addDays, appIn, appNamed, type AppRule, builtInSites, clockAt, closest, covers, givenBy, localDate, playDay, rulesFor, withCodesCut, type Ask, type AskAnswer, type CodeOrder, type Order, type WhyShut } from '@leftajar/contract';
import type { WarnedOf } from '@leftajar/rules';
import { allOrders, type Data } from './state.ts';

/** With cover-words.ts, every word the child reads from here. A person is named when a person decided. */
export const minutes = (seconds: number): string => hoursAnd(Math.ceil(seconds / 60));
/** What is left, rounded down as "My pictures" and the parents' page do, so that a child who looks at both reads one number. */
export const leftOf = (seconds: number): string => seconds > 0 && seconds < 60 ? 'under 1 min' : hoursAnd(Math.floor(seconds / 60));
const hoursAnd = (all: number): string => {
  const [h, m] = [Math.floor(all / 60), all % 60];
  return [h > 0 ? h + ' hr' : '', m > 0 || h === 0 ? m + ' min' : ''].filter(Boolean).join(' ');
};
/**
 * opened: homework only because a parent opened it for a while.
 * unlisted: whole minutes of fun that went on sites on no list today, which a grown-up may give back.
 * funGone: only the free minutes for sites on no list are left.
 * A listed game is left when it shuts, so what is not saved in it is lost. Said at 10 minutes, "save" would lose what came after.
 */
export function warning(secondsLeft: number, why: WarnedOf, opened = false, unlisted = 0, funGone = false): string {
  const left = 'About ' + minutes(secondsLeft);
  if (opened && why !== 'laptop-closed') return left + ' until this page stops being open as homework. Finish what you are doing.';
  const soon = secondsLeft <= 6 * 60;
  const next = soon ? ' Save now.' : ' Find a place to stop.';
  switch (why) {
    case 'no-time-left': return funGone ? left + ' until this page closes.' + next : left + ' of fun left today.' + next + (unlisted > 0 && !soon ? ` ${minutes(unlisted * 60)} went on sites that are on no list. You can go and ask for that back.` : '');
    case 'trust-ends': return left + ' of free time left. After that this page uses fun time.';
    case 'laptop-closed': return left + ' until the laptop closes. ' + (soon ? 'Finish and save now.' : 'Finish what you are writing.');
    case 'fun-closed': case 'stopped': return left + ' until fun closes.' + next;
    case 'ask': case 'closed': return left + ' until this site closes.';
  }
}
/** For the strip. It ends as warning() does, so the two agree. */
export const untilShut = (seconds: number, why: WhyShut): string =>
  leftOf(seconds) + (why === 'laptop-closed' ? ' until the laptop closes' : why === 'ask' || why === 'closed' ? ' until this site closes' : ' until fun closes');
/** The strip on homework and on searching. The number is there so that a child can plan, and see that it stands still. */
export const notUsed = (funLeft: number): string => 'Not using fun time' + (funLeft > 0 ? ` (${leftOf(funLeft)} left)` : '');
/** Something behind this page is paying: a game that is heard, or a film in a little box. */
export const behind = (left: number, fun: boolean): string => `Something else open is using ${fun ? 'fun' : 'free'} time: ${leftOf(left)} left`;
export const thenFun = ', then it uses fun time';
/** "16:00", "16:00 tomorrow", "09:00 on Saturday". The time at home, not the laptop's. */
export function whenAt(instant: string, now: string, timeZone: string): string {
  const [then, today] = [localDate(instant, timeZone), localDate(now, timeZone)];
  const days = Math.round((Date.parse(then) - Date.parse(today)) / 86_400_000);
  const clock = clockAt(instant, timeZone);
  return days === 0 ? clock : days === 1 ? clock + ' tomorrow' : clock + ' on ' + new Date(then).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
}
/** "today", "tomorrow", or "Saturday" when there is no play before then. */
const dayWords = (day: string, now: string, timeZone: string): string => {
  const today = playDay(now, timeZone);
  return day === today ? 'today' : day === addDays(today, 1) ? 'tomorrow' : new Date(day).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
};
export const gaveBackWords = (by: string, given: number, day = 'today'): string => `${by} gave you ${given} ${given === 1 ? 'minute' : 'minutes'} back, for ${day}.`;
/** How its id begins, and what is said when messages are found to be on. Each time has an id of its own: a page left open shows one id only once, and still says that it heard. */
export const messagesNews = 'messages-on-';
export const messagesOnWords = 'Your grown-ups can now read and search the comments in your Google documents.';
export const appPicturesNews = 'app-pictures-';
export const appPicturesWords = 'Leftajar now takes pictures of VLC too, once a minute while it is open. You can see them in My pictures.';
/** What it tells of begins once it is said, so it must be said to somebody, and soon. */
export const tellsOfLooking = (id: string): boolean => id.startsWith(messagesNews) || id.startsWith(appPicturesNews);
/** Did the child ask for this site? Then making it fun is a yes, and not a surprise. */
const askedOf = (order: Order, asks: readonly Pick<Data['asks'][number], 'ask'>[]): boolean =>
  asks.some(({ ask }) => ask.kind === 'site' && order.what.kind === 'open-site' && covers(order.what.site, ask.url));
type Held = Pick<Data, 'rules'> & Partial<Pick<Data, 'guardApps'>> & { asks: readonly Pick<Data['asks'][number], 'ask'>[] };
/** Made fun by a parent, unasked, when it was open and free: a loss to the child. A site that was shut has been opened, and that is good news. */
function madeFun(order: Order, { rules, asks }: Held, now: string, timeZone: string): boolean {
  const { what } = order;
  if (what.kind !== 'open-site' || what.as !== 'just-play' || askedOf(order, asks)) return false;
  const inForce = rulesFor(rules, playDay(now, timeZone));
  const usual = closest([...builtInSites, ...(inForce?.sites ?? [])], `https://${what.site.domain}${what.site.path ?? '/'}`)?.kind ?? inForce?.unlisted;
  return usual === 'school' || usual === 'neutral' || usual === 'either';
}
/** Said when a code is taken, and to the child's other laptops when they hear. */
export const codeGave = (what: CodeOrder, now: string, timeZone: string): string => `The code gave you ${hoursAnd(givenBy(what))} of fun. It is open until ${whenAt(what.to, now, timeZone)} at home.`;
/** An app by its own name. Its address means nothing to anybody. */
const siteName = ({ domain, path }: { domain: string; path: string | null }, { rules, asks, guardApps = [] }: Held): string => {
  const app = appIn(domain);
  const named: Pick<AppRule, 'app' | 'name'>[] = [...rules.flatMap((r) => r.apps ?? []), ...guardApps, ...asks.flatMap(({ ask }) => (ask.kind === 'site' && app && covers({ domain, path }, ask.url) && ask.title ? [{ app, name: ask.title }] : []))];
  return app ? appNamed(named, app) : domain + (path ?? '');
};
/** A parent's order, told to the child. */
export function news(order: Order, now: string, timeZone: string, held: Held = { rules: [], asks: [] }): string {
  const { by, what } = order;
  const until = (to: string): string => whenAt(to, now, timeZone);
  switch (what.kind) {
    case 'give': return `${by} gave you ${what.minutes} more minutes of fun.`;
    case 'code': return codeGave(what, now, timeZone);
    case 'stop-fun': return Date.parse(what.from) - Date.parse(now) > 30_000 ? `${by} will stop fun at ${until(what.from)}. Save before then.` : `${by} has stopped fun until ${until(what.to)}.`;
    case 'fun-until': return `${by} says fun can stay open until ${until(what.to)}. That adds no minutes.`;
    case 'open-site':
      if (madeFun(order, held, now, timeZone)) return `${siteName(what.site, held)} uses fun time from now${clockAt(what.to, timeZone) === '04:00' ? '' : ' until ' + until(what.to)}. ${by} decided.`;
      return `${by} opened ${siteName(what.site, held)} until ${until(what.to)}.${what.as === 'just-play' && !askedOf(order, held.asks) ? ' It uses fun time.' : ''}`;
    case 'correct': return what.minutes > 0 ? `${gaveBackWords(by, what.minutes, dayWords(what.day, now, timeZone))} Sorry it was late.` : `${by} moved ${-what.minutes} minutes. Not right? Go and say so.`;
  }
}
/** Has a code read out after this stop taken its place, and not been stopped itself? Then fun is open, and to speak of the stop would frighten for nothing. */
const givenUp = (stop: Order, orders: readonly Order[]): boolean => stop.what.kind === 'stop-fun'
  && withCodesCut(orders).some(({ what }) => what.kind === 'code' && Date.parse(what.from) >= Date.parse(stop.at) && Date.parse(what.to) >= Date.parse((stop.what as { to: string }).to));
/** What was said before, for our own page; null for a stop that a code has taken the place of. "For tomorrow" and "will stop" are put right once that time has come. The rest stands as it was said. */
export function newsNow({ id, text }: { id: string; text: string }, data: Pick<Data, 'orders' | 'given'>, now: string, timeZone: string): string | null {
  const orders = allOrders(data);
  const order = orders.find((o) => 'order-' + o.id === id);
  if (order && givenUp(order, orders)) return null;
  return order && (order.what.kind === 'correct' || order.what.kind === 'stop-fun') ? news(order, now, timeZone) : text;
}
/** May it pop up over homework? Only what the child is waiting for. A new kind of order does not compile until somebody chooses. */
const overHomework: Record<Order['what']['kind'], boolean> = { give: true, code: true, 'open-site': true, 'stop-fun': false, 'fun-until': false, correct: false };
export type Fresh = { id: string; text: string; overHomework: boolean; stop: boolean };
/** What has not been said yet, in words that are true now, because it may have waited. */
export function freshNews({ news: all, ...held }: Pick<Data, 'news' | 'orders' | 'given' | 'asks' | 'rules'> & Partial<Pick<Data, 'guardApps'>>, now: number, timeZone: string): Fresh[] {
  const orders = allOrders(held);
  return all.filter((n) => !n.said).flatMap(({ id, text, at }): Fresh[] => {
    // It waited overnight, and "for today" is no longer so.
    if (id.startsWith('gave-')) return playDay(new Date(at).toISOString(), timeZone) === playDay(new Date(now).toISOString(), timeZone) ? [{ id, text, overHomework: true, stop: false }] : [];
    const order = orders.find((o) => 'order-' + o.id === id);
    if (!order) return [{ id, text, overHomework: id.startsWith('ask-') || tellsOfLooking(id), stop: false }];
    if ('to' in order.what && Date.parse(order.what.to) <= now) return []; // over before it could be said
    if (givenUp(order, orders)) return [];
    const said = new Date(now).toISOString();
    return [{ id, text: news(order, said, timeZone, held), overHomework: overHomework[order.what.kind] && !madeFun(order, held, said, timeZone), stop: order.what.kind === 'stop-fun' }];
  });
}
export const asked = (ask: Ask): string => (ask.kind === 'time' ? `${ask.minutes} more minutes` : appIn(new URL(ask.url).hostname) !== null ? ask.title || 'an app' : new URL(ask.url).hostname.replace(/^www\./, ''));
/** Follows what was asked for, so that a yes to one thing is not read as a yes to another. */
export const answered = ({ by, says, note }: AskAnswer): string => `${by} said ${says === 'yes' ? 'yes' : 'not this time'}.${note ? ' ' + note : ''}`;
/** Silence is never a no, and an ask that never left this laptop was not ignored. Follows "15 more minutes: ". */
export const lapsedWords = (sent: boolean): string => (sent ? 'nobody answered, and nobody said no.' : 'it did not reach your grown-ups in time.') + ' You can ask again, or go and find them.';
