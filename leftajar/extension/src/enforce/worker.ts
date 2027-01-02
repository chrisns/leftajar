import { appUrl, Ask, Claim, clockAt, copied, describePage, destination, isHelpSite, picturedApps, playDay, readAddress, tidyCode, reportableUrl, type Decide } from '@leftajar/contract';
import { finished, longestGapMs, look as readClock, note, timeOf, warn, type Reading } from '@leftajar/rules';
import { finish, moveAlong, press, sayWhatFor } from './claims.ts';
import { asYouTube, isAtHome, isFilmPage, isNoAddress } from './address.ts';
import { coolDown, useCode } from './codes.ts';
import { deliver, forPage, notOpenPage, withHelp, unlistedToday, type Told } from './deliver.ts';
import { allowFor, appsInUse, GuardCode, guardLine, usualGuard, type GuardSaid, type GuardSees, type Socket } from './guard.ts';
import { judgeAt, stillAt, type Judge, type Judged } from './judge.ts';
import { addNews, askTheTime, sendAsks, sendClaims, sendCodes, talk, type Line } from './link.ts';
import { addressesIn, isBlank, isUsed, judgedAs, judgeTab, look, type OpenTab, type Seen } from './look.ts';
import type { Act, ForPage, FromOurs, FromPage, Reply, Say, View } from './messages.ts';
import { keepAsk, keepClaim, myTime } from './my-time.ts';
import { apply, compile } from './network.ts';
import type { AppPicture } from '../minute.ts';
import { notOpen } from './network-name.ts';
import { plain, within } from './small.ts';
import { State } from './state.ts';
import { appPicturesNews, appPicturesWords, freshNews, messagesNews, messagesOnWords, minutes, tellsOfLooking, warning } from './words.ts';
import { viewOf } from './view.ts';

export type Deps = {
  decide: Decide;
  /** How to reach home and as which laptop. null: not joined. From ../state.ts and ../address.ts. */
  line: () => Promise<Line | null>;
  /** The heartbeat's idea of the server's time, used until a check-in says better. */
  serverOffsetMs: () => Promise<number>;
  /** Must a grown-up still join this laptop before there is fun? null: Chrome has not said yet. From ../address.ts. */
  mustJoin: () => Promise<boolean | null>;
  /** Have the parents turned messages on for this child? From ../state.ts. */
  messagesOn: () => Promise<boolean>;
  /** The home's help line in words, or null for none. From ../state.ts. */
  helpLine: () => Promise<string | null>;
  /** Where the guard app is, if the parents' settings say so. From ../address.ts. */
  guardAddress?: () => Promise<string | undefined>;
  guardSocket?: (address: string) => Socket;
  now?: () => number;
  steady?: () => number;
  /** How long home may hold a check-in open. */
  holdSeconds?: number;
};
export type Enforcer = {
  /** join() calls this before anything of the new child's is saved. */
  becomes: (deviceId: string) => Promise<void>;
  /** May the extension restart? Not under half-typed work or a running game. */
  quiet: () => Promise<boolean>;
  /** Has the child been told that messages are on? Until then none may be copied. */
  toldOfMessages: () => Promise<boolean>;
  /** A picture of an Android app that may be pictured and is open, or null. See picturedApps. */
  appPicture: () => Promise<AppPicture | null>;
  /** Is one of those making a sound? */
  appPlaying: () => boolean;
  /** For tests: when everything under way is done. */
  settled: () => Promise<void>;
};

const tick = 'enforce';
const next = 'enforce-next';
const minute = 60_000;
/** Stands for the guard app where the tabs' ids are. Chrome's begin at 1. */
const guardTab = -1;
/** Notice when something far away ends fun with no warning: another laptop's minutes, or changed rules. Never after "stop now". */
const graceMs = 2 * minute;
/** How long home has to say what the time is, before a clock that has just jumped is believed. */
const doubtMs = 10_000;
/** Sites a parent opened as homework are remembered this long after, for the work still in them. */
const workMs = 7 * 24 * 60 * minute;

/** Beside ../worker.ts, which takes the pictures. Listeners go on at once, before anything is awaited, or Chrome would not wake us for them again. */
export function startEnforcing(deps: Deps): Enforcer {
  const read = (): Reading => ({ wall: (deps.now ?? Date.now)(), steady: (deps.steady ?? (() => performance.now()))(), run });
  const run = crypto.randomUUID();
  /** When each open page was to stop, at the last look. Memory only: a worker stopped just before fun ends far away costs that page its two minutes, and no words. */
  const stopAt = new Map<number, { url: string; at: number }>();
  const pagesTold: Told = new Map();
  /** By the steady clock. Until then the time is in doubt. */
  let doubtUntil = 0;
  const sure = { now: false };
  let front: { key: string; since: number } = { key: '', since: 0 };
  let last: Seen | null = null;
  /** The page that time is being taken for, at the last look. */
  let charged: Judged | null = null;
  /** What the guard app said last. null: there is no line to it. */
  let sees: GuardSees | null = null;
  let guardTriedAt = -Infinity;
  /** What it has been told of one app's own minutes, and answers to what was pressed on its cover. */
  const appSaid = new Set<string>();
  let forGuard: Say[] = [];

  // ---------- One thing at a time ----------
  let state: Promise<State> | null = null;
  const loaded = (): Promise<State> => (state ??= State.load().catch((error: unknown) => { state = null; throw error; }));
  let tail: Promise<unknown> = Promise.resolve();
  function queue<T>(job: (s: State) => T | Promise<T>): Promise<T> {
    const result = tail.then(async () => { const s = await loaded(); try { return await job(s); } finally { await s.save(); } });
    tail = result.catch(() => undefined);
    return result;
  }
  const loose = new Set<Promise<unknown>>();
  /** Nothing fails unseen, and a failure never stops the next look. */
  function background(job: Promise<unknown>): void {
    const going = job.catch(async (error: unknown) => { console.warn('Leftajar: ' + plain(error)); await loaded().then((s) => { s.data.trouble = plain(error); }, () => undefined); })
      .finally(() => { loose.delete(going); });
    loose.add(going);
  }
  let waiting = false;
  function lookSoon(): void {
    if (waiting) return;
    waiting = true;
    background(queue((s) => { waiting = false; return review(s); }));
  }

  // ---------- The heart of it ----------
  /** The time now, after giving what has passed to what was in use when we last looked. */
  async function settle(s: State): Promise<{ now: number; passed: number }> {
    const { data } = s;
    const before = data.clock;
    const reading = read();
    data.clock = before ? readClock(before, reading) : { ...reading, offsetMs: await deps.serverOffsetMs() };
    if (before) coolDown(data, before.run === reading.run ? Math.max(0, reading.steady - before.steady) : null, reading.wall - before.wall);
    // Put forward, or asleep: they look the same from here, and only home knows.
    const jumped = before?.run === reading.run && reading.wall - before.wall - (reading.steady - before.steady) > minute;
    if (jumped || (before?.run === reading.run && reading.wall < before.wall)) sure.now = false;
    if (jumped) {
      doubtUntil = reading.steady + doubtMs;
      background(within(askTheTime(tools), doubtMs).then(lookSoon));
    }
    const now = timeOf(data.clock);
    const since = before ? timeOf(before) : now;
    if (data.inUse) data.notes = note(data.notes, since, now, data.inUse);
    if (before) useApps(data, now, Math.min(longestGapMs, Math.max(0, now - since)));
    const { send, keep } = finished(data.notes, now);
    data.notes = keep;
    for (const m of send) {
      const same = data.unsent.find((u) => u.at === m.at && u.as === m.as);
      if (same) same.seconds = Math.min(60, same.seconds + m.seconds); else data.unsent.push(m);
    }
    return { now, passed: Math.max(0, now - since) };
  }

  /** What one app has used of the minutes it has of its own. Beside the one count, and never in it. */
  function useApps(data: State['data'], now: number, passed: number): void {
    const zone = data.rules[0]?.timeZone;
    if (!zone || passed === 0) return;
    const today = playDay(new Date(now).toISOString(), zone);
    for (const app of data.inApps) {
      const had = data.appUse.find((u) => u.app === app && u.day === today);
      if (had) had.seconds += passed / 1000; else data.appUse.push({ day: today, app, seconds: passed / 1000 });
    }
    const days = [...new Set(data.appUse.map((u) => u.day))].sort().slice(-7);
    data.appUse = data.appUse.filter((u) => days.includes(u.day));
  }

  // ---------- The guard app ----------
  const guard = guardLine(deps.guardSocket ?? ((address) => new WebSocket(address)), lookSoon, (said) => { fromGuard(said); }, () => { sees = null; lookSoon(); });
  /** Pictures asked for and not yet answered. */
  const asked = new Map<string, (said: Extract<GuardSaid, { kind: 'picture' }> | null) => void>();
  const pictured = (): string | undefined => picturedApps.find((app) => sees?.open.includes(app));
  async function appPicture(): Promise<AppPicture | null> {
    const app = pictured();
    const { data } = await loaded();
    if (!app || !sees?.pictures || !data.appPicturesTold) return null;
    const id = crypto.randomUUID();
    const answer = new Promise<Extract<GuardSaid, { kind: 'picture' }> | null>((done) => { asked.set(id, done); });
    if (!guard.tell({ kind: 'picture', id, app })) { asked.delete(id); return null; }
    const said = await within(answer, 8000).catch(() => null);
    asked.delete(id);
    if (!said?.jpeg || said.app !== app) return null;
    const [left, top, width, height] = said.at as [number, number, number, number];
    return { page: { url: appUrl(app), title: data.guardApps.find((a) => a.app === app)?.name ?? app }, jpeg: said.jpeg, at: { left, top, width, height }, screen: said.screen ?? 0 };
  }
  function fromGuard(said: GuardSaid): void {
    if (said.kind === 'picture') { asked.get(said.id)?.(said); return; }
    if (said.kind === 'state') {
      sees = said;
      if (said.apps) { const { apps } = said; background(queue((s) => { s.data.guardApps = apps; })); }
      lookSoon();
      return;
    }
    background(queue(async (s) => {
      const { now } = await settle(s);
      const id = 'asked-' + crypto.randomUUID();
      try {
        ask(s, appUrl(said.app), s.data.guardApps.find((a) => a.app === said.app)?.name ?? said.app, { what: 'ask', for: said.for, words: null }, now);
        forGuard.push({ id, text: 'Saved for your grown-ups. You can go and ask, too.' });
        background(sendAsks(tools).catch(() => undefined));
      } catch (error) { forGuard.push({ id, text: plain(error) }); }
      await review(s);
    }));
  }
  async function joinGuard(code: string): Promise<boolean> {
    guardTriedAt = read().steady;
    const address = await deps.guardAddress?.().catch(() => undefined) ?? usualGuard;
    if (address !== 'off') return guard.connect(address, code);
    // Only a parent can set this. Without it a laptop whose Android was turned off for good would keep fun shut for ever.
    await queue((s) => {
      if (s.data.guardKey === null) return undefined;
      Object.assign(s.data, { guardKey: null, guardOff: true, guardVersion: null, guardBlind: false, guardAway: 0, guardApps: [], appUse: [] });
      return review(s);
    });
    talkSoon();
    return false;
  }
  /** At each look. The guard may start after us, and Android may restart it. */
  function keepGuard(key: string | null): void {
    if (key !== null && !guard.on && !guard.trying && read().steady - guardTriedAt > 10_000) background(joinGuard(key));
  }
  /** Typed by a parent from the guard's own screen. Kept only once a guard has shown that it has the same one. */
  async function newGuard(typed: string): Promise<string> {
    const code = GuardCode.safeParse(tidyCode(typed));
    if (!code.success) throw new Error('That is not the code. It has 16 letters and numbers.');
    if (!await joinGuard(code.data)) throw new Error('The guard app did not answer to that code. Is it open, and is the code right?');
    await queue((s) => { s.data.guardKey = code.data; s.data.guardOff = false; s.data.guardAway = 0; return review(s); });
    talkSoon();
    return 'Joined. This laptop now looks after Android apps too.';
  }
  /** How long the laptop has been in use with nobody looking at Android. Away from it, nothing is lost. */
  function watchGuard(data: State['data'], seen: Seen, passed: number): void {
    if (data.guardKey === null) return;
    if (sees) data.guardVersion = sees.version;
    data.guardBlind = sees !== null && !(sees.sees && sees.covers);
    if (sees && !data.guardBlind) data.guardAway = 0;
    else if (seen.state === 'active') data.guardAway += Math.min(passed, minute);
    if (data.guardAway >= minute) data.trouble = data.guardBlind ? 'The guard app has lost a permission that it needs.' : 'The guard app does not answer.';
  }

  /** Counts, then makes the browser match the rules as they are now. Safe at any moment, and all it needs is saved. */
  async function review(s: State): Promise<void> {
    const { data } = s;
    const { now, passed } = await settle(s);
    remember(data, now);
    // What Chrome has said stands until it says otherwise. What it has never said locks nobody out: we ask again at each look.
    data.unjoined = data.rules.length === 0 && !s.broken && (await deps.mustJoin() ?? data.unjoined);
    keepGuard(data.guardKey);
    const judge = judgeAt(s, now, deps.decide);
    const seen = last = await look(judge);
    watchGuard(data, seen, passed);
    const apps = new Map([...new Set([...data.guardApps.map((a) => a.app), ...(sees?.open ?? []), ...(sees?.sounding ? [sees.sounding] : [])])].map((app) => [app, judge.app(app)]));
    const judged = new Map(seen.tabs.map((tab) => [tab.id, judgeTab(judge, tab)]));
    count(s, judge, seen, judged, apps, now, passed);
    await s.save(); // before anything that waits for a page
    const toldBefore = data.told;

    const wrong = await apply(compile(data, judge, now, chrome.runtime.getURL(notOpen))).catch((error: unknown) => 'Chrome would not take the list of sites: ' + plain(error));
    if (wrong !== null) data.trouble = wrong;
    newsOfMessages(data, await deps.messagesOn().catch(() => null), now);
    if (sees?.pictures && !data.appPicturesTold && !data.news.some((n) => !n.said && n.id.startsWith(appPicturesNews))) addNews(data, appPicturesNews + crypto.randomUUID(), now, appPicturesWords);
    if (sees && !sees.pictures && data.appPicturesTold) data.trouble = 'The guard app may not take pictures any more. Its permission in Android is off.';
    const nobody = data.news.some((n) => !n.said) && !await somebodyThere(seen);
    const say = warnings(s, judge, seen, judged, apps, now, nobody);
    const help = await deps.helpLine().catch(() => null);
    const orders = new Map(seen.tabs.map((tab) => {
      const j = judged.get(tab.id)!;
      const until = noticeFor(data, tab, j, now, passed);
      if (until !== null && until - now > doubtMs) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: warning((until - now) / 1000, 'fun-closed') }]);
      return [tab.id, withHelp(forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until, charged), help)] as const;
    }));
    const heard = new Set(await deliver(s, seen, wanted(judge, seen, orders), pagesTold));
    if (guard.on && guard.tell(allowFor(judge, data.guardApps, apps, now, [...say.get(guardTab) ?? [], ...forGuard], help))) {
      forGuard = [];
      if (sees?.sees && sees.covers) heard.add(guardTab);
    }
    // No page in front could show it, such as one still loading: say it at the next look. A hidden page that heard says each only once.
    const warned = seen.tabs.filter((t) => t.showing && say.get(t.id)?.some((x) => x.id.startsWith('warn-')));
    if (warned.length > 0 && !warned.some((t) => heard.has(t.id)) && !(heard.has(guardTab) && say.has(guardTab))) data.told = toldBefore;
    for (const n of data.news) if (!n.said && [...heard].some((id) => say.get(id)?.some((x) => x.id === n.id))) {
      n.said = true;
      if (n.id.startsWith(messagesNews)) data.messagesTold = true;
      if (n.id.startsWith(appPicturesNews)) data.appPicturesTold = true;
    }
    stopAt.clear();
    for (const { id, url } of seen.tabs) { const order = orders.get(id); if (order?.stop && !order.cover) stopAt.set(id, { url, at: now + order.stop.inMs }); }
    await comeBack(judge, [...judged.values(), ...data.inApps.flatMap((app) => apps.get(app) ?? [])], now, data.clock!.offsetMs, data.grace?.until ?? null);
  }
  /** null: could not be read just now, so nothing changes. Turned off, it is forgotten, so that the child hears of it again the next time. */
  function newsOfMessages(data: State['data'], on: boolean | null, now: number): void {
    if (on && !data.messagesTold && !data.news.some((n) => !n.said && n.id.startsWith(messagesNews))) addNews(data, messagesNews + crypto.randomUUID(), now, messagesOnWords);
    if (on !== false) return;
    data.messagesTold = false;
    data.news = data.news.filter((n) => !n.id.startsWith(messagesNews));
  }
  /** An order goes when it is over. That the page may hold work does not. */
  function remember(data: State['data'], now: number): void {
    for (const { id, what } of data.orders) {
      if (what.kind !== 'open-site' || what.as === 'play' || what.as === 'just-play' || data.work.some((w) => w.id === id)) continue;
      data.work.push({ id, domain: what.site.domain, path: what.site.path, until: Date.parse(what.to) + workMs });
    }
    data.work = data.work.filter((w) => w.until > now);
  }
  /** Before there are rules nothing is said to any page, unless one is still covered from before. Help sites are never spoken to at all. */
  const wanted = (judge: Judge, seen: Seen, orders: ReadonlyMap<number, ForPage>): ReadonlyMap<number, ForPage> =>
    new Map([...orders].filter(([id]) => { const tab = seen.tabs.find((t) => t.id === id)!; return !isHelpSite(tab.url) && readAddress(tab.url).kind !== 'system' && (judge.rules !== null || judge.broken || pagesTold.has(id)); }));

  /** One second is counted once: fun before a button's free time, and that before homework, however many are in use. */
  function count({ data }: State, judge: Judge, seen: Seen, judged: ReadonlyMap<number, Judged>, apps: ReadonlyMap<string, Judged>, now: number, passed: number): void {
    data.inApps = appsInUse(sees, seen).filter((app) => apps.get(app)?.shut === null);
    const used: { j: Judged }[] = seen.tabs.filter((tab) => isUsed(seen, tab)).map((tab) => ({ j: judged.get(tab.id)! })).filter(({ j }) => j.shut === null)
      .concat(data.inApps.map((app) => ({ j: apps.get(app)! })));
    const first = (['fun', 'trust', 'school'] as const).map((as) => used.find(({ j }) => j.uses === as)).find((u) => u !== undefined);
    // A press speaks only for a page that has the button, and never for the homework list.
    const said = first && (first.j.site === 'either' || (first.j.site === 'play' && first.j.claim?.page)) ? first.j.claim : null;
    charged = first?.j ?? null;
    data.inUse = first ? { as: first.j.uses!, claimId: said?.claim.id ?? null } : null;
    if (judge.rules) {
      const claims = new Set(used.flatMap(({ j }) => (j.claim && (j.site === 'either' || j.site === 'play') ? [j.claim] : [])));
      moveAlong(data, now, Math.min(passed, minute), claims, first?.j.uses === 'fun', judge.rules.timeZone);
    }
    const inFront = seen.tabs.find((t) => t.showing);
    const key = inFront ? (judged.get(inFront.id)?.site === 'either' ? 'either' : inFront.url) : '';
    if (key !== front.key) front = { key, since: now };
  }

  /** Fifteen seconds is the least Chrome will measure. It calls a film or a controller idle, and we do not. */
  async function somebodyThere(seen: Seen): Promise<boolean> {
    const hands = await chrome.idle.queryState(15);
    return hands === 'active' || (hands === 'idle' && (seen.tabs.some((t) => t.showing && t.busy) || Boolean(sees?.sounding && sees.open.includes(sees.sounding))));
  }
  /** nobody: what the child is waiting for stays on the page until somebody moves. */
  function warnings({ data }: State, judge: Judge, seen: Seen, judged: ReadonlyMap<number, Judged>, apps: ReadonlyMap<string, Judged>, now: number, nobody: boolean): Map<number, Say[]> {
    const showing = seen.tabs.filter((t) => (t.showing || t.busy || t.boxed) && !judged.get(t.id)!.shut);
    const say = new Map<number, Say[]>();
    // Homework, searching and the like have no deadline. What does not touch them waits for another page.
    const calm = (t: OpenTab): boolean => { const j = judged.get(t.id)!; return j.shut === null && j.deadline === null; };
    const fresh = freshNews(data, now, data.rules[0]?.timeZone ?? 'Europe/London')
      .filter((n) => !tellsOfLooking(n.id) || !nobody);
    const news = new Map(seen.tabs.filter((t) => t.showing).map((t) => [t.id, fresh.filter((n) => n.overHomework || !calm(t))]));
    // The one that stops soonest speaks for all: what is left is shared.
    const open = data.inApps.map((app) => [app, apps.get(app)!] as const);
    const soonest = [...showing.map((t) => judged.get(t.id)!), ...open.map(([, j]) => j)].filter((j) => j.question !== null)
      .toSorted((a, b) => Date.parse(a.deadline ?? '9999-01-01') - Date.parse(b.deadline ?? '9999-01-01'))[0];
    if (soonest?.question) {
      const { say: due, told } = warn(soonest.question, data.told);
      data.told = told;
      // The page may have said it already, by its own clock. It knows by the id.
      const point = due && (told?.points[due.why] ?? []).toSorted((a, b) => a - b)[0];
      const opened = isWork(soonest) && !isAtHome(judge.sites, soonest.question.url);
      // "Alex will stop fun at 17:05" is this warning, with a name to it.
      if (due && open.some(([, j]) => j.deadline !== null)) say.set(guardTab, [{ id: `warn-${point}-${due.why}`, text: warning(due.secondsLeft, due.why) }]);
      if (due) for (const t of showing) if (due.why !== 'stopped' || !news.get(t.id)?.some((n) => n.stop)) say.set(t.id, [{ id: `warn-${point}-${due.why}`, text: warning(due.secondsLeft, due.why, opened, unlistedToday(soonest.question), soonest.funLeft <= 0) }]);
    }
    if (sees?.open.length) news.set(guardTab, fresh.filter((n) => n.overHomework || open.some(([, j]) => j.deadline !== null)));
    for (const [app, j] of open) {
      if (!j.ownLimit) continue;
      const left = (Date.parse(j.deadline!) - now) / 1000;
      const due = (judge.rules?.warnAt ?? []).filter((m) => left <= m * 60).toSorted((a, b) => a - b)[0];
      const id = `app-${app}-${playDay(j.question!.now, judge.rules!.timeZone)}-${due}`;
      if (due === undefined || appSaid.has(id)) continue;
      appSaid.add(id);
      say.set(guardTab, [...(say.get(guardTab) ?? []), { id, text: `About ${minutes(left)} left of this one today.${left <= 360 ? ' Save now.' : ' Find a place to stop.'}` }]);
    }
    // On a covered page as well: "15 more minutes" is good news there.
    for (const [tab, some] of news) if (some.length > 0) say.set(tab, [...(say.get(tab) ?? []), ...some.map(({ id, text, overHomework }) => ({ id, text, ...(nobody && overHomework && { wait: true }) }))]);
    return say;
  }

  const isWork = (j: Judged): boolean => j.site === 'school' || j.site === 'neutral';

  /** Until when a page may finish, or null. Only the page that was in use, once, and never while we were not looking. Never after the child's own press: see act(). */
  function noticeFor(data: State['data'], tab: OpenTab, j: Judged, now: number, passed: number): number | null {
    // Over, open again, or put there by a clock that ran ahead.
    if (data.grace && (now >= data.grace.until || data.grace.until > now + graceMs || (data.grace.tab === tab.id && j.shut === null))) data.grace = null;
    // For that very page: a video for school that moves on by itself must not buy two minutes of the next.
    const before = stopAt.get(tab.id);
    const had = before?.url === tab.url ? before.at : undefined;
    if (!data.grace && (j.shut === 'no-time-left' || j.shut === 'fun-closed') && had !== undefined && (tab.showing || tab.busy || tab.boxed)) {
      const doubt = doubtUntil - read().steady;
      if (doubt > 0) data.grace = { tab: tab.id, url: tab.url, until: now + doubt };
      else if (had - now > graceMs && passed < graceMs) data.grace = { tab: tab.id, url: tab.url, until: now + graceMs };
    }
    const { grace } = data;
    return grace?.tab === tab.id && grace.url === tab.url && j.shut !== null && j.shut !== 'stopped' ? grace.until : null;
  }

  /** The half-minute tick is only a floor. Chrome wakes us at the moment something changes. */
  async function comeBack(judge: Judge, all: readonly Judged[], now: number, offsetMs: number, graceUntil: number | null): Promise<void> {
    const times = [...all, judge.of('https://unlisted.invalid/')].flatMap((j) => [j.askAgainAt, j.deadline]).filter((t) => t !== null).map((t) => Date.parse(t));
    if (graceUntil !== null) times.push(graceUntil);
    const soon = Math.min(...times.filter((t) => t > now));
    if (Number.isFinite(soon)) await chrome.alarms.create(next, { when: soon - offsetMs + 50 });
    const alarm = await chrome.alarms.get(tick);
    // Put back by hours, the laptop's clock would leave it hours away.
    if (!alarm || alarm.scheduledTime > now - offsetMs + minute) await chrome.alarms.create(tick, { periodInMinutes: 0.5 });
  }

  // ---------- Talking to home ----------
  let talking = false;
  let again = false;
  let quietUntil = 0;
  /** By the steady clock: when a talk last began, and until when home is taken to be out of reach. */
  let talkedAt = -Infinity;
  let awayUntil = 0;
  const becomes = (deviceId: string): Promise<void> => queue(async (s) => {
    if (s.data.deviceId === deviceId) return;
    const nobody = s.data.deviceId === null;
    if (!nobody) { s.forget(deviceId); stopAt.clear(); }
    s.data.deviceId = deviceId;
    await review(s); // takes the last child's rules out of Chrome too
  });
  const tools = {
    line: deps.line, read, becomes, sure, look: lookSoon, appsSent: { to: '', what: '', seconds: 0 },
    change: <T>(edit: (s: State) => T): Promise<T> => queue(edit),
  };
  function talkSoon(): void {
    if (talking || read().steady < quietUntil) return;
    talking = true;
    talkedAt = read().steady;
    background((async () => {
      try {
        // Held open while the laptop is in use, so that a parent's "stop" arrives in a second. Otherwise once at each tick.
        const inUse = await chrome.idle.queryState(120) === 'active' || (last?.tabs.some((t) => t.busy) ?? false) || !!sees?.sounding;
        const hold = inUse ? deps.holdSeconds ?? 25 : 0;
        const ended = await talk(tools, hold);
        // Asking an old server twice a minute what it cannot know helps nobody.
        if (ended === 'old-server') quietUntil = read().steady + 10 * minute;
        if (ended === 'away') awayUntil = read().steady + 10_000;
        lookSoon();
        again = ended === 'told' && hold > 0;
      } finally { talking = false; }
      if (again) { again = false; setTimeout(talkSoon, 1000); }
    })());
  }

  /** From a page in use. Chrome's alarms stop for good when the laptop's clock is put back, and then this is all that is left. */
  function talkIfQuiet(): void { const { steady } = read(); if (steady >= awayUntil && steady - talkedAt > 25_000) talkSoon(); }

  // ---------- What the child does ----------
  /** tabId: the tab the page is in. None for our own page, which speaks of an address. */
  async function act(s: State, shown: string, title: string, what: Act, tabId: number | null = null): Promise<string> {
    const { data } = s;
    const { now } = await settle(s);
    const judge = judgeAt(s, now, deps.decide);
    const judged = tabId === null ? shown : await judgedAs(tabId, shown, judge);
    const url = asYouTube(destination(judged));
    const j = judgeTab(judge, { shown, url: judged }); // not url: a link through Google is still the page shown
    // Two minutes to finish are for what others did. A child who presses a button knows what it does.
    if (what.what === 'press' || what.what === 'finish') stopAt.clear();
    let said: string;
    switch (what.what) {
      case 'press':
        press(data, { url, title, judged: j, since: front.key === (j.site === 'either' ? 'either' : url) ? front.since : now, frames: tabId === null ? null : await addressesIn(tabId) }, what.button, now);
        said = stillAt(j) ? 'Carrying on. Your grown-ups can see this.' : what.button === 'for-school' ? 'OK. A grown-up can look at the pictures later.' : 'Enjoy it.';
        break;
      case 'finish': if (j.claim) finish(j.claim, now); said = 'Finished.'; break;
      case 'words': if (j.claim) sayWhatFor(j.claim, what.words); said = 'Thank you.'; break;
      case 'code':
        said = await useCode(s, what.typed, now, clockAt(new Date(now).toISOString(), data.rules[0]?.timeZone ?? 'Europe/London'));
        background(sendCodes(tools).catch(() => undefined));
        break;
      // Its title goes home only where its picture could: a call's or a bank's has names in it, and a search's has the question.
      case 'ask': {
        // Of a copy, the site inside may be what is shut. Then a yes must name that one, or it would open nothing. The title is still judged by the copy.
        // Where Chrome will not say what is framed in it, it may be a bank, so no title.
        const frames = tabId === null ? [] : await addressesIn(tabId);
        ask(s, copied(url).find((u) => u === j.question?.url) ?? url, (frames && describePage(url, title, frames)?.title) ?? '', what, now);
        background(sendAsks(tools).catch(() => undefined));
        said = 'Saved for your grown-ups. The answer will pop up here. You can go and ask, too.';
        break;
      }
    }
    await review(s);
    return said;
  }
  function ask({ data }: State, url: string, title: string, what: Extract<Act, { what: 'ask' }>, at: number): void {
    const base = { id: crypto.randomUUID(), at: new Date(at).toISOString(), words: what.words?.trim().slice(0, 300) || null };
    const page = isNoAddress(url) ? null : reportableUrl(url); // a saved page has no address to ask for
    if (what.for === 'site' && (page === null || isHelpSite(url))) throw new Error('That page cannot be asked for.');
    const made = Ask.safeParse(what.for === 'time' ? { ...base, kind: 'time', minutes: 15 } : { ...base, kind: 'site', url: page, title });
    if (!made.success) throw new Error('That page cannot be asked for.');
    keepAsk(data, made.data, at);
  }

  /** A page has just opened, and must not wait for a whole look. */
  async function greet(s: State, tab: chrome.tabs.Tab & { id: number }, shown: string): Promise<ForPage | null> {
    const { now } = await settle(s);
    const judge = judgeAt(s, now, deps.decide);
    if (!judge.rules && !judge.broken) return null;
    const url = await judgedAs(tab.id, shown, judge);
    if (isHelpSite(url)) return null;
    const j = judgeTab(judge, { shown, url });
    const { grace } = s.data;
    const kept = grace?.tab === tab.id && grace?.url === url && now < grace.until ? grace.until : null;
    return withHelp(forPage(judge, { shown, url, showing: tab.active }, j, now, s.data.clock!.offsetMs, [], kept, charged), await deps.helpLine().catch(() => null));
  }
  /** A page can refuse to go when its own window is told to, and cannot refuse Chrome. Judged by where it is now: it may have moved on while we waited our turn, to a help site at that. */
  async function leave(s: State, id: number): Promise<null> {
    const tab = await chrome.tabs.get(id).catch(() => null);
    const order = tab?.url ? await greet(s, { ...tab, id }, tab.url) : null;
    if (order?.cover) await chrome.tabs.update(id, { url: notOpenPage((order.inside ?? tab!.url!).slice(0, 100_000)) });
    return null;
  }
  async function fromPage(message: FromPage, sender: chrome.runtime.MessageSender): Promise<unknown> {
    const tab = sender.tab?.id === undefined ? null : { ...sender.tab, id: sender.tab.id };
    // Moves inside a page change the tab's address and not the sender's. A blank tab written into speaks with the address of whoever wrote it.
    const url = message.do.what === 'hello' && !isBlank(tab?.url ?? '') ? sender.url ?? tab?.url : tab?.url ?? sender.url;
    if (!tab || !url) return null;
    switch (message.do.what) {
      case 'hello': { pagesTold.delete(tab.id); const order = await queue((s) => greet(s, tab, url)); lookSoon(); return order; }
      case 'leave': return queue((s) => leave(s, tab.id));
      case 'here': { pagesTold.delete(tab.id); lookSoon(); talkIfQuiet(); return queue((s) => greet(s, tab, url)); }
      default: { const act_ = message.do; pagesTold.delete(tab.id); return queue((s) => act(s, url, tab.title ?? '', act_, tab.id)); }
    }
  }
  async function fromOurs({ url, do: what }: FromOurs): Promise<unknown> {
    if (what.what === 'view') return queue(async (s): Promise<View> => { await review(s); return viewOf(s, timeOf(s.data.clock!), deps.decide, url); });
    if (what.what === 'guard') return newGuard(what.code);
    if (what.what === 'my-time') return queue(async (s) => { const { now } = await settle(s); return myTime(s.data, now); });
    if (what.what === 'keep-ask' || what.what === 'keep-claim') {
      await queue((s) => { if (what.what === 'keep-ask') keepAsk(s.data, Ask.parse(what.ask), timeOf(s.data.clock ?? { ...read(), offsetMs: 0 })); else keepClaim(s.data, Claim.parse(what.claim)); });
      // Saved is enough for the child. It goes home now if it can, and otherwise with the next talk.
      background((what.what === 'keep-ask' ? sendAsks(tools) : sendClaims(tools)).catch(() => undefined));
      return null;
    }
    return queue((s) => act(s, url ?? 'about:blank', '', what));
  }

  // ---------- Listeners ----------
  chrome.runtime.onMessage.addListener((message: FromPage | FromOurs, sender, reply: (r: Reply) => void) => {
    const root = chrome.runtime.getURL('');
    const ours = !!sender.url?.startsWith(root) && !isFilmPage(sender.url, root); // the films are judged like a page on the web
    if (sender.id !== chrome.runtime.id || message.kind !== (ours ? 'leftajar-ours' : 'leftajar-page')) return false; // for ../worker.ts, or nobody
    const answer = message.kind === 'leftajar-ours' ? fromOurs(message) : fromPage(message, sender);
    answer.then((value) => { reply({ ok: true, value }); }, (error: unknown) => { reply({ ok: false, message: plain(error) }); });
    return true;
  });
  chrome.alarms.onAlarm.addListener(({ name }) => { if (name === tick || name === next) { lookSoon(); talkSoon(); } });
  chrome.tabs.onActivated.addListener(lookSoon);
  chrome.tabs.onUpdated.addListener((_id, change) => { if (change.url !== undefined || change.audible !== undefined || change.status !== undefined) lookSoon(); });
  chrome.tabs.onRemoved.addListener((id) => { pagesTold.delete(id); lookSoon(); });
  chrome.windows.onFocusChanged.addListener(lookSoon);
  chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) { pagesTold.delete(tabId); lookSoon(); } });
  chrome.webNavigation.onHistoryStateUpdated.addListener(({ frameId }) => { if (frameId === 0) lookSoon(); });
  chrome.webNavigation.onReferenceFragmentUpdated.addListener(({ frameId }) => { if (frameId === 0) lookSoon(); });
  // Somebody is back. An answer may have come while they were away, so ask now and not at the next tick.
  chrome.idle.onStateChanged.addListener((idle) => { lookSoon(); if (idle === 'active') talkSoon(); });
  const begin = (): void => { lookSoon(); talkSoon(); };
  chrome.runtime.onStartup.addListener(begin);
  chrome.runtime.onInstalled.addListener(begin);
  begin();

  return {
    becomes,
    toldOfMessages: async () => (await loaded()).data.messagesTold,
    appPicture,
    appPlaying: () => { const app = pictured(); return app !== undefined && (sees?.sounding === app || (last !== null && appsInUse(sees, last).includes(app))); },
    async quiet() {
      const tabs = await queue(async (s) => {
        const judge = judgeAt(s, (await settle(s)).now, deps.decide);
        const seen = await look(judge);
        return seen.tabs.some((t) => isUsed(seen, t) && judgeTab(judge, t).deadline !== null) ? null : seen.tabs;
      });
      // Outside the queue and not for long: a page showing alert() never answers, and a stop must not wait for it. It may hold words, so it says no.
      const holds = async (id: number): Promise<boolean> => await within(chrome.tabs.sendMessage<unknown, boolean>(id, { kind: 'leftajar-typed' }, { frameId: 0 }).catch(() => false), 2000) ?? true;
      return tabs !== null && !(await Promise.all(tabs.map((t) => holds(t.id)))).includes(true);
    },
    settled: async () => { for (let before: unknown = null; before !== tail || loose.size > 0;) { before = tail; await tail; await Promise.all(loose); } },
  };
}
