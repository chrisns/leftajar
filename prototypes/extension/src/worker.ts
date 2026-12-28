import {
  ChildRequest, isConfidential, localNow, type FetchHandler, type OpenCategory, type Policy,
} from '@prototype/contract';
import { Context, messageOf, newId, unlisted } from './context.ts';
import { closeSpan, keepTime, pickCounted, settle, startCounting, tickMinutes, warn } from './counting.ts';
import { coverTabs, recordVisit, refreshNetworkRules } from './enforce.ts';
import type { Engine } from './engine.ts';
import { askableUrl, Link, managedSettings } from './link.ts';
import type { Changed, FromOurPages, FromPage, Reply, View, Why } from './messages.ts';
import { takePicture } from './pictures.ts';
import { reopen, restart } from './restart.ts';
import type { Asked, ByDay } from './store.ts';
import { asJudged, idleAfterSeconds, isBlank, listTabs, look } from './tabs.ts';
import { realTimers, type Timers } from './timers.ts';
import type { Cover } from './words.ts';

const mostOpenAsks = 10;
/** How long each day's total is kept. */
const daysKept = 14;
/** Chrome ends a worker after 30 seconds without a call to it, so this keeps us alive as well as watching the alarms. */
const pulseMs = 20_000;
/** How far from its time an alarm can be before something is wrong. */
const alarmSlackMs = 5000;

export type Worker = { settled: () => Promise<void> };

/** Starts the extension. Call it once, straight away: Chrome only wakes a worker for listeners added as it loads. */
export function startWorker(options: { engine: Engine; fetch?: FetchHandler; now?: () => number; steady?: () => number; timers?: Timers; patienceMs?: number }): Worker {
  const ctx = new Context({ engine: options.engine, fetch: options.fetch ?? ((r) => fetch(r)), now: options.now ?? Date.now,
    steady: options.steady ?? options.now ?? (() => performance.now()), timers: options.timers ?? realTimers, patienceMs: options.patienceMs ?? 2000 });
  const { store } = ctx;
  /** The last address each tab asked the network for. Memory only: it may be private, and it is needed for a moment. */
  const lastAddress = new Map<number, string>();

  // ---------- One thing at a time ----------
  let tail: Promise<unknown> = Promise.resolve();
  const queue = <T>(job: () => Promise<T>): Promise<T> => {
    const result = tail.then(async () => {
      await start(); // if the disk could not be read last time, this tries again
      try { return await job(); } finally { await ctx.save(); }
    });
    tail = result.catch(() => undefined);
    return result;
  };
  const background = (job: Promise<unknown>): void => { job.catch((e: unknown) => { ctx.problem(messageOf(e)); console.error(e); }); };
  let reviewWaiting = false;
  const reviewSoon = (): void => {
    if (reviewWaiting) return;
    reviewWaiting = true;
    const job = queue(async () => { reviewWaiting = false; await safeReview(); });
    job.catch(() => { reviewWaiting = false; }); // the disk could not be read, so the line above never ran
    background(job);
  };
  ctx.again = reviewSoon;
  const link = new Link(ctx, queue, safeReview);
  /** A broken engine leaves the last network rules in place and must not stop us hearing from the server, which may fix it. */
  async function safeReview(): Promise<void> {
    try { await review(); } catch (error) { ctx.problem('The rules could not be applied: ' + messageOf(error)); console.error(error); }
  }

  async function start(): Promise<void> {
    if (store.loaded) return;
    await store.load();
    if (!store.freshBrowser) return;
    store.data.sample = null;
    closeSpan(ctx);
    // covered stays: an update looks like a new browser, but its pages and their covers are still there.
    await reopen(ctx);
  }

  // ---------- The heart of it ----------
  let callOff: () => void = () => undefined;
  /** Counts the time since last time, then makes the browser match the rules as they are now. Safe at any moment. */
  async function review(): Promise<void> {
    const { data } = store;
    const { policy } = data;
    if (!policy) return;
    const before = data.lastLook ? data.lastLook.at + data.clockOffsetMs : ctx.time();
    keepTime(ctx);
    settle(ctx, policy, before);
    await tidy(policy);

    const seen = await look(ctx, policy);
    const picked = pickCounted(seen, (url) => ctx.judge(policy, url));
    startCounting(ctx, policy, picked);
    if (picked && data.warned) await warn(ctx, policy, picked, data.warned);
    data.warned = { at: ctx.time(), left: ctx.judge(policy, unlisted).leisureSecondsLeft };
    await refreshNetworkRules(ctx, policy);
    await coverTabs(ctx, policy, seen);

    const left = ctx.judge(policy, unlisted).leisureSecondsLeft;
    await chrome.action.setBadgeText({ text: picked?.verdict.charged ? String(Math.ceil(left / 60)) : '' });
    const next = Math.min(
      picked?.verdict.charged ? ctx.time() + left * 1000 : Infinity,
      ...seen.tabs.map((tab) => ctx.judge(policy, tab.url).recheckAt).filter((at) => at !== null).map((at) => Date.parse(at)),
    );
    // The regular tick covers anything further off. Before Chrome 153 an alarm cannot be set for so soon, so there is a timer
    // of our own too. The alarm is for when this worker is no longer here.
    callOff();
    const wait = Math.max(1, next - ctx.time());
    if (wait < tickMinutes * 60_000) {
      callOff = ctx.timers.after(wait, reviewSoon);
      await chrome.alarms.create('deadline', { when: ctx.now() + wait });
    }
    chrome.runtime.sendMessage({ kind: 'changed' } satisfies Changed).catch(() => undefined); // throws when none of our pages is open
  }

  async function tidy(policy: Policy): Promise<void> {
    const { data } = store;
    if (data.lock && !data.lock.told && !ctx.lock()) {
      data.lock = { ...data.lock, told: true };
      await ctx.tell('The laptop is no longer paused.');
    } else if (data.lock?.told && ctx.lock()) data.lock = { ...data.lock, told: false }; // the clock was wrong

    // Nothing below is thrown away on this laptop's word for the time: a clock put forward and back would lose it for good.
    if (!data.lastSyncAt) return;
    const now = Date.parse(data.lastSyncAt);
    const today = localNow(data.lastSyncAt, policy.timeZone).localDate;
    if (data.lock?.until && data.lock.told && Date.parse(data.lock.until) <= now) data.lock = null;
    const inPolicy = new Set(policy.grants.map((g) => g.id));
    // Rules saved after a grant was made, and without it, mean a parent took it back.
    data.extraGrants = data.extraGrants.filter((g) => !inPolicy.has(g.id) && Date.parse(policy.issuedAt) < Date.parse(g.issuedAt)
      && (g.kind === 'time' ? g.localDate >= today : Date.parse(g.until) > now));
    const oldestDay = new Date(now - daysKept * 86_400_000).toISOString().slice(0, 10);
    const recent = (days: ByDay): ByDay => Object.fromEntries(Object.entries(days).filter(([day]) => day >= oldestDay));
    data.ledger = recent(data.ledger);
    data.elsewhere = recent(data.elsewhere);
    // What the server would already have deleted need not wait here for it.
    const oldest = now - policy.retentionDays * 86_400_000;
    data.spans = data.spans.filter((s) => Date.parse(s.endedAt) >= oldest);
    data.blocked = data.blocked.filter((b) => Date.parse(b.at) >= oldest);
    data.pictures = data.pictures.filter((p) => Date.parse(p.takenAt) >= oldest);
    data.quarantine = data.quarantine.filter((q) => Date.parse(q.at) >= oldest);
    // One about a site that is now private has been deleted at home, so no answer will come. It is open anyway.
    data.asks = data.asks.filter((a) => Date.parse(a.request.createdAt) >= oldest && !(a.request.kind === 'site' && isConfidential(policy, a.request.url)));
    data.notices = data.notices.filter((n) => Date.parse(n.at) >= oldest);
  }

  async function regularPicture(): Promise<void> {
    const { policy, lastPictureAt } = store.data;
    if (policy?.screenshots.mode !== 'interval' || policy.screenshots.everyMinutes === null) return;
    const since = lastPictureAt === null ? Infinity : ctx.time() - Date.parse(lastPictureAt);
    // A last one well in the future was taken while the clock was wrong, and says nothing about when the next is due.
    if (since > -60_000 && since < policy.screenshots.everyMinutes * 60_000) return;
    if ((await chrome.idle.queryState(idleAfterSeconds)) !== 'active') return;
    const result = await takePicture(ctx, policy, null);
    if (result.status === 'done') await ctx.tell('A regular picture of this page was taken.', { id: 'picture', quiet: true, keep: false });
  }

  /**
   * Chrome puts a new version in only while the extension rests, and this one never does. So take it at once: open pages keep
   * their covers and the network rules stay.
   */
  let updateWaiting = false;
  async function takeUpdate(): Promise<void> {
    if (!updateWaiting) return;
    await safeReview();
    if (await restart(ctx)) updateWaiting = false;
    else ctx.problem('A new version is waiting until this laptop can save.');
  }

  const setTick = (): Promise<void> => chrome.alarms.create('tick', { periodInMinutes: tickMinutes });
  /**
   * Chrome rings alarms by the laptop's clock. When that is put back, none rings until it has caught up, new ones included,
   * and only starting the extension again gets them going (seen in Chromium). Till then this does their work.
   */
  let lateBefore = false;
  async function pulse(): Promise<void> {
    const alarm = await chrome.alarms.get('tick');
    if (!alarm) { await setTick(); return; }
    const early = alarm.scheduledTime - ctx.now() > tickMinutes * 60_000 + alarmSlackMs;
    const late = ctx.now() - alarm.scheduledTime > alarmSlackMs;
    // Just after a sleep an alarm is late, and rings in a moment. One still late at the next pulse is not going to.
    const stuck = early || (late && lateBefore);
    lateBefore = late;
    if (!stuck) return;
    tick();
    if (early) await setTick();
    await queue(async () => {
      if (store.data.alarmsRestarted) return; // it did not help, and doing it again would only close pages
      store.data.alarmsRestarted = true;
      if (!(await restart(ctx))) store.data.alarmsRestarted = false;
    });
  }

  function tick(): void {
    reviewSoon();
    if (updateWaiting) background(queue(takeUpdate));
    background(queue(regularPicture));
    background(queue(async () => store.data.enrolment === null).then((alone) => (alone ? link.enrolFromManaged() : link.keepSyncing())));
  }

  // ---------- What the child asks and sees ----------
  async function ask(policy: Policy, request: ChildRequest): Promise<void> {
    const { data } = store;
    const open = data.asks.filter((a) => a.decision === null && a.state !== 'not-accepted');
    const same = (a: Asked): boolean => a.request.kind === 'time'
      ? request.kind === 'time' : request.kind === 'site' && a.request.url === request.url;
    if (open.some(same)) throw new Error('You have already asked. It is waiting for an answer.');
    if (open.length >= mostOpenAsks) throw new Error('A lot of questions are already waiting for an answer.');
    if (request.kind === 'site' && isConfidential(policy, request.url)) throw new Error('That site is always open. You do not need to ask.');
    data.asks = [...data.asks, { request, state: 'waiting-to-send', decision: null }];
  }
  const askTime = (minutes: number, reason: string | null): ChildRequest =>
    ChildRequest.parse({ id: newId(), createdAt: ctx.stamp(), kind: 'time', minutes, reason: reason?.trim() || null });
  const askSite = (url: string, reason: string | null): ChildRequest =>
    ChildRequest.parse({ id: newId(), createdAt: ctx.stamp(), kind: 'site', url: askableUrl(url), reason: reason?.trim() || null });
  /** Goes at once if it can. If not it waits in the queue, and the popup says so. */
  const sendAsks = (): void => { link.flush().catch(() => undefined); };

  function needPolicy(): Policy {
    const { policy } = store.data;
    if (!policy) throw new Error('This laptop is not set up yet.');
    return policy;
  }
  const coverOf = (policy: Policy, url: string): Cover | null => {
    const { reason } = ctx.judge(policy, url);
    return reason && ctx.cover(policy, url, reason);
  };
  /** Is this kind of site open now? Asked of the first rule that really has that category at the moment. */
  const isOpen = (policy: Policy, category: OpenCategory): boolean | null => {
    const verdict = policy.rules.filter((r) => r.category === category)
      .map((r) => ctx.judge(policy, `https://${r.match.domain}${r.match.path ?? '/'}`)).find((v) => v.category === category);
    return verdict ? verdict.outcome === 'allow' : null;
  };

  async function view(): Promise<View> {
    const { data } = store;
    const problems = data.problems.map((p) => p.what);
    const { policy } = data;
    if (!policy || !data.enrolment) return { enrolled: false, managedServer: (await managedSettings()).serverUrl, problems };
    await review();
    const seen = await look(ctx, policy);
    const tab = seen.tabs.find((t) => t.active && t.windowId === seen.inFront?.windowId) ?? seen.inFront;
    const verdict = tab && ctx.judge(policy, tab.url);
    const counts = !verdict || verdict.category === 'system' ? null
      : verdict.category === 'confidential' ? 'private'
      : verdict.reason ? 'stopped' : verdict.charged ? 'free-time' : verdict.category === 'homework' ? 'homework' : 'free';
    return {
      enrolled: true, childName: policy.childName,
      leisure: {
        leftSeconds: ctx.judge(policy, unlisted).leisureSecondsLeft, open: isOpen(policy, 'leisure'),
        usedSeconds: ctx.used(policy).everywhere, playableSeconds: ctx.outlook(policy, unlisted)?.playableSecondsToday ?? null,
      },
      homeworkOpen: isOpen(policy, 'homework'),
      page: tab && counts ? { counts, label: counts === 'private' ? '' : new URL(tab.url).hostname } : null,
      lock: ctx.lock(), asks: data.asks.slice(-10), notices: data.notices.slice(-10), tabs: listTabs(policy, seen.tabs),
      pictures: policy.screenshots.mode, everyMinutes: policy.screenshots.everyMinutes, lastPictureAt: data.lastPictureAt, retentionDays: policy.retentionDays,
      waiting: data.spans.length + data.blocked.length + data.pictures.length + data.asks.filter((a) => a.state === 'waiting-to-send').length,
      lastSyncAt: data.lastSyncAt, tokenRefused: data.tokenRefused, problems,
    };
  }

  /** What stopped the page this block page replaced, and is it still stopped? */
  async function why(tabId: number | undefined, known: string | null): Promise<Why> {
    const policy = needPolicy();
    const url = known ?? (tabId === undefined ? undefined : lastAddress.get(tabId)) ?? null;
    if (url === null || tabId === undefined) return { url: null, cover: null };
    const cover = coverOf(policy, url);
    if (known === null && cover) {
      const tab = await chrome.tabs.get(tabId);
      ctx.lastStop.delete(tabId);
      recordVisit(ctx, policy, { ...tab, id: tabId, url, title: '' }, cover.reason);
    }
    return { url, cover };
  }

  async function answerOurs(message: FromOurPages, sender: chrome.runtime.MessageSender): Promise<unknown> {
    switch (message.kind) {
      case 'view': return queue(view);
      case 'why': return queue(() => why(sender.tab?.id, message.url));
      case 'enrol': await queue(async () => undefined); await link.enrol(message); return null;
      case 'my-day': return link.myDay(await queue(async () => {
        const noon = Date.parse(ctx.today(needPolicy()) + 'T12:00:00Z');
        return new Date(noon - message.daysAgo * 86_400_000).toISOString().slice(0, 10);
      }));
      case 'ask-time': await queue(() => ask(needPolicy(), askTime(message.minutes, message.reason))); sendAsks(); return null;
      case 'ask-site': await queue(() => ask(needPolicy(), askSite(message.url, message.reason))); sendAsks(); return null;
    }
  }
  async function answerPage(message: FromPage, tab: chrome.tabs.Tab): Promise<unknown> {
    const { policy } = await queue(async () => store.data);
    const judged = policy && await asJudged(ctx, policy, tab);
    if (!judged) return null;
    const { url } = judged;
    const verdict = ctx.judge(policy, url);
    if (message.kind === 'hello') { reviewSoon(); return verdict.reason && ctx.cover(policy, url, verdict.reason); }
    const wanted = verdict.reason && ctx.cover(policy, url, verdict.reason).ask;
    if (!wanted) return null;
    await queue(() => ask(policy, wanted === 'time' ? askTime(15, null) : askSite(url, null)));
    sendAsks();
    return null;
  }

  // ---------- Listeners ----------
  chrome.runtime.onMessage.addListener((message: FromOurPages | FromPage, sender, reply: (r: Reply) => void) => {
    const ours = sender.url?.startsWith(chrome.runtime.getURL('')) ?? false;
    const fromPage = message.kind === 'hello' || message.kind === 'ask-from-cover';
    if (sender.id !== chrome.runtime.id || ours === fromPage) return false;
    const answer = fromPage ? (sender.tab ? answerPage(message, sender.tab) : Promise.resolve(null)) : answerOurs(message, sender);
    answer.then((value) => reply({ ok: true, value }), (error: unknown) => reply({ ok: false, message: messageOf(error) }));
    return true;
  });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name !== 'tick') { reviewSoon(); return; }
    background(queue(async () => { store.data.alarmsRestarted = false; }));
    tick();
  });
  chrome.webRequest.onBeforeRequest.addListener((request) => {
    if (/^https?:/.test(request.url)) lastAddress.set(request.tabId, request.url);
    return undefined;
  }, { urls: ['http://*/*', 'https://*/*'], types: ['main_frame'] });
  chrome.tabs.onActivated.addListener(reviewSoon);
  chrome.tabs.onUpdated.addListener((_id, change) => {
    if (change.url !== undefined || change.title !== undefined || change.audible !== undefined || change.status !== undefined) reviewSoon();
  });
  chrome.tabs.onRemoved.addListener((id) => {
    for (const about of [lastAddress, ctx.lastStop, ctx.stuck, ctx.inside]) about.delete(id);
    reviewSoon();
  });
  chrome.windows.onFocusChanged.addListener(reviewSoon);
  chrome.webNavigation.onCommitted.addListener((d) => {
    if (d.frameId === 0) reviewSoon();
    else chrome.tabs.get(d.tabId).then((tab) => { if (isBlank(tab.url)) reviewSoon(); }, () => undefined); // a site framed in a blank tab
  });
  chrome.webNavigation.onHistoryStateUpdated.addListener((d) => { if (d.frameId === 0) reviewSoon(); });
  chrome.idle.onStateChanged.addListener(reviewSoon);
  chrome.storage.onChanged.addListener((_changes, area) => { if (area === 'managed') tick(); });
  chrome.runtime.onStartup.addListener(tick);
  chrome.runtime.onInstalled.addListener(tick);
  chrome.runtime.onUpdateAvailable.addListener(() => { updateWaiting = true; background(queue(takeUpdate)); });

  // Not in the queue: this is what wakes us to try again if the disk cannot be read.
  background((async () => {
    chrome.idle.setDetectionInterval(idleAfterSeconds);
    // Creating it again would put the next tick back every time the worker wakes.
    if (!(await chrome.alarms.get('tick'))) await setTick();
  })());
  ctx.timers.every(pulseMs, () => { background(pulse()); });
  tick();

  return {
    settled: async () => { for (let seen = null as unknown; seen !== tail;) { seen = tail; await tail; await new Promise((r) => { setTimeout(r, 0); }); } },
  };
}
