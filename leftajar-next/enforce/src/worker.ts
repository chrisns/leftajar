import { isHelpSite, readAddress, reportableUrl, type Decide } from '@leftajar-next/contract';
import { finished, look as readClock, note, timeOf, warn, type Reading } from '@leftajar-next/rules';
import { finish, moveAlong, press, sayWhatFor } from './claims.ts';
import { deliver, forPage, type Told } from './deliver.ts';
import { judgeAt, type Judge, type Judged } from './judge.ts';
import { sendAsks, talk, type Line } from './link.ts';
import { isUsed, look, type OpenTab, type Seen } from './look.ts';
import type { Act, ForPage, FromOurs, FromPage, Reply, Say, View } from './messages.ts';
import { apply, compile } from './network.ts';
import { notOpen } from './network-name.ts';
import { plain } from './small.ts';
import { State } from './state.ts';
import { warning } from './words.ts';
import { viewOf } from './view.ts';

export type Deps = {
  decide: Decide;
  /** How to reach home and as which laptop. null: not joined. From 0.1's state and address. */
  line: () => Promise<Line | null>;
  /** 0.1's idea of the server's time, used until a check-in says better. */
  serverOffsetMs: () => Promise<number>;
  now?: () => number;
  steady?: () => number;
  /** How long home may hold a check-in open. */
  holdSeconds?: number;
};
export type Enforcer = {
  /** 0.1's join() calls this before anything of the new child's is saved. */
  becomes: (deviceId: string) => Promise<void>;
  /** May the extension restart? Not under half-typed work or a running game. */
  quiet: () => Promise<boolean>;
  /** For tests: when everything under way is done. */
  settled: () => Promise<void>;
};

const tick = 'enforce';
const next = 'enforce-next';
const minute = 60_000;
/** Notice when something far away ends fun with no warning: another laptop's minutes, or changed rules. Never after "stop now". */
const graceMs = 2 * minute;
const mostAsks = 5;

/** Joined into 0.1's worker. Listeners go on at once, before anything is awaited, or Chrome would not wake us for them again. */
export function startEnforcing(deps: Deps): Enforcer {
  const read = (): Reading => ({ wall: (deps.now ?? Date.now)(), steady: (deps.steady ?? (() => performance.now()))(), run });
  const run = crypto.randomUUID();
  /** Memory only. Losing it costs a repeat, never a minute. */
  const stopAt = new Map<number, number>();
  const pagesTold: Told = new Map();
  let grace: { tab: number; url: string; until: number } | null = null;
  let front: { key: string; since: number } = { key: '', since: 0 };
  let last: Seen | null = null;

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
  async function settle({ data }: State): Promise<{ now: number; passed: number }> {
    const before = data.clock;
    const reading = read();
    data.clock = before ? readClock(before, reading) : { ...reading, offsetMs: await deps.serverOffsetMs() };
    const now = timeOf(data.clock);
    const since = before ? timeOf(before) : now;
    if (data.inUse) data.notes = note(data.notes, since, now, data.inUse);
    const { send, keep } = finished(data.notes, now);
    data.notes = keep;
    for (const m of send) {
      const same = data.unsent.find((u) => u.at === m.at && u.as === m.as);
      if (same) same.seconds = Math.min(60, same.seconds + m.seconds); else data.unsent.push(m);
    }
    return { now, passed: Math.max(0, now - since) };
  }

  /** Counts, then makes the browser match the rules as they are now. Safe at any moment, and all it needs is saved. */
  async function review(s: State): Promise<void> {
    const { data } = s;
    const { now, passed } = await settle(s);
    const judge = judgeAt(s, now, deps.decide);
    const seen = last = await look(judge);
    const judged = new Map(seen.tabs.map((tab) => [tab.id, judge.of(tab.url)]));
    count(s, judge, seen, judged, now, passed);
    await s.save(); // before anything that waits for a page

    await apply(compile(data, judge, now, chrome.runtime.getURL(notOpen))).catch((error: unknown) => { data.trouble = 'Chrome would not take the list of sites: ' + plain(error); });
    const say = judge.rules ? warnings(s, seen, judged, now) : new Map<number, Say[]>();
    const orders = new Map(seen.tabs.map((tab) => {
      const j = judged.get(tab.id)!;
      const until = noticeFor(tab, j, now, passed);
      if (until !== null) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: warning((until - now) / 1000, 'fun-closed') }]);
      return [tab.id, forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until)] as const;
    }));
    const heard = await deliver(s, seen, wanted(judge, seen, orders), pagesTold);
    for (const n of data.news) if (!n.said && [...heard].some((id) => say.get(id)?.some((x) => x.id === n.id))) n.said = true;
    stopAt.clear();
    for (const [id, order] of orders) if (order.stop && !order.cover) stopAt.set(id, now + order.stop.inMs);
    await comeBack(judge, [...judged.values()], now, data.clock!.offsetMs);
  }
  /** Before there are rules nothing is said to any page, unless one is still covered from before. Help sites are never spoken to at all. */
  const wanted = (judge: Judge, seen: Seen, orders: ReadonlyMap<number, ForPage>): ReadonlyMap<number, ForPage> =>
    new Map([...orders].filter(([id]) => { const tab = seen.tabs.find((t) => t.id === id)!; return !isHelpSite(tab.url) && readAddress(tab.shown).kind !== 'system' && (judge.rules !== null || judge.broken || pagesTold.has(id)); }));

  /** One second is counted once: fun before a button's free time, and that before homework, however many are in use. */
  function count({ data }: State, judge: Judge, seen: Seen, judged: ReadonlyMap<number, Judged>, now: number, passed: number): void {
    const used = seen.tabs.filter((tab) => isUsed(seen, tab)).map((tab) => ({ tab, j: judged.get(tab.id)! })).filter(({ tab, j }) => j.shut === null && grace?.tab !== tab.id);
    const first = (['fun', 'trust', 'school'] as const).map((as) => used.find(({ j }) => j.uses === as)).find((u) => u !== undefined);
    data.inUse = first ? { as: first.j.uses!, claimId: first.j.claim?.claim.id ?? null } : null;
    if (judge.rules) {
      const claims = new Set(used.flatMap(({ j }) => (j.claim && (j.site === 'either' || j.site === 'play') ? [j.claim] : [])));
      moveAlong(data, now, Math.min(passed, minute), claims, first?.j.uses === 'fun', judge.rules.timeZone);
    }
    const inFront = seen.tabs.find((t) => t.showing);
    const key = inFront ? (judged.get(inFront.id)?.site === 'either' ? 'either' : inFront.url) : '';
    if (key !== front.key) front = { key, since: now };
  }

  function warnings({ data }: State, seen: Seen, judged: ReadonlyMap<number, Judged>, now: number): Map<number, Say[]> {
    const showing = seen.tabs.filter((t) => (t.showing || t.busy) && !judged.get(t.id)!.shut);
    const say = new Map<number, Say[]>();
    // The one that stops soonest speaks for all: what is left is shared.
    const soonest = showing.map((t) => judged.get(t.id)!).filter((j) => j.question !== null)
      .toSorted((a, b) => Date.parse(a.deadline ?? '9999-01-01') - Date.parse(b.deadline ?? '9999-01-01'))[0];
    if (soonest?.question) {
      const { say: due, told } = warn(soonest.question, data.told);
      data.told = told;
      // The page may have said it already, by its own clock. It knows by the id.
      const point = due && (told?.points[due.why] ?? []).toSorted((a, b) => a - b)[0];
      if (due) for (const t of showing) say.set(t.id, [{ id: `warn-${point}-${due.why}`, text: warning(due.secondsLeft, due.why) }]);
    }
    const fresh = data.news.filter((n) => !n.said).map(({ id, text }) => ({ id, text }));
    // On a covered page as well: "15 more minutes" is good news there.
    for (const t of seen.tabs.filter((one) => one.showing)) if (fresh.length > 0) say.set(t.id, [...(say.get(t.id) ?? []), ...fresh]);
    return say;
  }

  /** Until when a page may finish, or null. Only the page that was in use, once, and never while we were not looking. */
  function noticeFor(tab: OpenTab, j: Judged, now: number, passed: number): number | null {
    if (grace && now >= grace.until) grace = null;
    const had = stopAt.get(tab.id);
    if (!grace && (j.shut === 'no-time-left' || j.shut === 'fun-closed') && had !== undefined && had - now > graceMs && passed < graceMs && (tab.showing || tab.busy)) {
      grace = { tab: tab.id, url: tab.url, until: now + graceMs };
    }
    return grace?.tab === tab.id && grace.url === tab.url && j.shut !== null && j.shut !== 'stopped' ? grace.until : null;
  }

  /** The half-minute tick is only a floor. Chrome wakes us at the moment something changes. */
  async function comeBack(judge: Judge, all: readonly Judged[], now: number, offsetMs: number): Promise<void> {
    const times = [...all, judge.of('https://unlisted.invalid/')].flatMap((j) => [j.askAgainAt, j.deadline]).filter((t) => t !== null).map((t) => Date.parse(t));
    if (grace) times.push(grace.until);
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
  const becomes = (deviceId: string): Promise<void> => queue(async (s) => {
    if (s.data.deviceId === deviceId) return;
    const nobody = s.data.deviceId === null;
    if (!nobody) { s.forget(deviceId); grace = null; stopAt.clear(); }
    s.data.deviceId = deviceId;
    await review(s); // takes the last child's rules out of Chrome too
  });
  const tools = {
    line: deps.line, read, becomes,
    change: <T>(edit: (s: State) => T): Promise<T> => queue(edit),
  };
  function talkSoon(): void {
    if (talking || read().steady < quietUntil) return;
    talking = true;
    background((async () => {
      try {
        // Held open while the laptop is in use, so that a parent's "stop" arrives in a second. Otherwise once at each tick.
        const inUse = await chrome.idle.queryState(120) === 'active' || (last?.tabs.some((t) => t.busy) ?? false);
        const hold = inUse ? deps.holdSeconds ?? 25 : 0;
        const ended = await talk(tools, hold);
        // Asking an old server twice a minute what it cannot know helps nobody.
        if (ended === 'old-server') quietUntil = read().steady + 10 * minute;
        lookSoon();
        again = ended === 'told' && hold > 0;
      } finally { talking = false; }
      if (again) { again = false; setTimeout(talkSoon, 1000); }
    })());
  }

  // ---------- What the child does ----------
  async function act(s: State, url: string, title: string, what: Act): Promise<string> {
    const { data } = s;
    const { now } = await settle(s);
    const judge = judgeAt(s, now, deps.decide);
    const j = judge.of(url);
    let said: string;
    switch (what.what) {
      case 'press':
        press(data, { url, title, judged: j, since: front.key === (j.site === 'either' ? 'either' : url) ? front.since : now }, what.button, now);
        said = what.button === 'for-school' ? 'OK. A grown-up can look at the pictures later.' : 'Enjoy it.';
        break;
      case 'finish': if (j.claim) finish(j.claim, now); said = 'Finished.'; break;
      case 'words': if (j.claim) sayWhatFor(j.claim, what.words); said = 'Thank you.'; break;
      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).catch(() => undefined)); said = 'Asked. The answer will pop up here.'; break;
    }
    await review(s);
    return said;
  }
  function ask({ data }: State, url: string, title: string, what: Extract<Act, { what: 'ask' }>, at: number): void {
    const base = { id: crypto.randomUUID(), at: new Date(at).toISOString(), words: what.words?.trim().slice(0, 300) || null };
    const page = reportableUrl(url);
    if (what.for === 'site' && (page === null || isHelpSite(url))) throw new Error('That page cannot be asked for.');
    const open = data.asks.filter((a) => a.answer === null);
    if (open.some(({ ask: a }) => (a.kind === 'time' ? what.for === 'time' : what.for === 'site' && a.url === page))) throw new Error('You have asked already. It is waiting for an answer.');
    if (open.length >= mostAsks) throw new Error('A lot of questions are waiting already.');
    data.asks = [...data.asks, { ask: what.for === 'time' ? { ...base, kind: 'time' as const, minutes: 15 } : { ...base, kind: 'site' as const, url: page!, title: title.slice(0, 300) }, unsent: true, answer: null }].slice(-30);
  }

  /** A page has just opened, and must not wait for a whole look. */
  async function greet(s: State, tab: chrome.tabs.Tab, url: string): Promise<ForPage | null> {
    const { now } = await settle(s);
    const judge = judgeAt(s, now, deps.decide);
    if ((!judge.rules && !judge.broken) || isHelpSite(url)) return null;
    const j = judge.of(url);
    const kept = grace?.tab === tab.id && grace?.url === url && now < grace.until ? grace.until : null;
    return forPage(judge, { url, showing: tab.active }, j, now, s.data.clock!.offsetMs, [], kept);
  }
  async function fromPage(message: FromPage, sender: chrome.runtime.MessageSender): Promise<unknown> {
    const { tab } = sender;
    // Moves inside a page change the tab's address and not the sender's.
    const url = message.do.what === 'hello' ? sender.url ?? tab?.url : tab?.url ?? sender.url;
    if (tab?.id === undefined || !url) return null;
    switch (message.do.what) {
      case 'hello': { pagesTold.delete(tab.id); const order = await queue((s) => greet(s, tab, url)); lookSoon(); return order; }
      case 'here': { pagesTold.delete(tab.id); lookSoon(); return queue((s) => greet(s, tab, url)); }
      default: { const act_ = message.do; pagesTold.delete(tab.id); return queue((s) => act(s, url, tab.title ?? '', act_)); }
    }
  }
  async function fromOurs({ url, do: what }: FromOurs): Promise<unknown> {
    if (what.what === 'view') return queue(async (s): Promise<View> => { await review(s); return viewOf(s, timeOf(s.data.clock!), deps.decide, url); });
    return queue((s) => act(s, url ?? 'about:blank', '', what));
  }

  // ---------- Listeners ----------
  chrome.runtime.onMessage.addListener((message: FromPage | FromOurs, sender, reply: (r: Reply) => void) => {
    const ours = sender.url?.startsWith(chrome.runtime.getURL('')) ?? false;
    if (sender.id !== chrome.runtime.id || message.kind !== (ours ? 'leftajar-ours' : 'leftajar-page')) return false; // 0.1's, or nobody's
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
  chrome.idle.onStateChanged.addListener(lookSoon);
  const begin = (): void => { lookSoon(); talkSoon(); };
  chrome.runtime.onStartup.addListener(begin);
  chrome.runtime.onInstalled.addListener(begin);
  begin();

  return {
    becomes,
    quiet: () => queue(async (s) => {
      const judge = judgeAt(s, (await settle(s)).now, deps.decide);
      const seen = await look(judge);
      if (seen.tabs.some((t) => isUsed(seen, t) && judge.of(t.url).deadline !== null)) return false;
      const answers = await Promise.all(seen.tabs.map((t) => chrome.tabs.sendMessage(t.id, { kind: 'leftajar-typed' }, { frameId: 0 }).catch(() => false)));
      return !answers.includes(true);
    }),
    settled: async () => { for (let before: unknown = null; before !== tail || loose.size > 0;) { before = tail; await tail; await Promise.all(loose); } },
  };
}
