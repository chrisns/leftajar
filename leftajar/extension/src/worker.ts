import { ApiError, callService, createClient, PairingCode, tidyCode, type GapReason } from '@leftajar/contract';
import { managedSettings, tidyOrigin } from './address.ts';
import { noteTell, refileCalls, sendCalls, watchCalls } from './calls.ts';
import { addGap, explain, shelveGaps, signOfLife } from './gaps.ts';
import type { JoinMessage, JoinReply, TellMessage, TellReply } from './messages.ts';
import { takeMinute, type Apps, type Outcome } from './minute.ts';
import { pageChanged, pageMoved, tabGone, tabTurned } from './page.ts';
import { clockOffset, heartbeat, sendWaiting, type Link } from './send.ts';
import { doubtfulMs, minuteMs, room, settableAfterMs, type Shelf } from './shelf.ts';
import { showSign, showState, showTab, signs } from './sign.ts';
import { newId, within, words } from './small.ts';
import { recall, remember, State, type Saved } from './state.ts';
import { noteOwnPages, openOwnPages } from './own-pages.ts';
import { applyUpdate, askForUpdate, updateArrived } from './update.ts';

export type Deps = {
  fetch: (request: Request) => Promise<Response>;
  now: () => number;
  wait: (ms: number) => Promise<void>;
  shelf: Shelf;
  shrink: (base64: string) => Promise<string | null>;
  /** May we restart? Not under half-typed work or a running game. */
  quiet: () => Promise<boolean>;
  /** The laptop belongs to this place from now on. What the limits held for another child goes. */
  becomes: (deviceId: string) => Promise<void>;
  /** Has the child been told that messages are on? Until then none are copied. */
  toldOfMessages: () => Promise<boolean>;
  /** Android apps, through the guard app. */
  apps?: Apps;
};
const timer = 'minute';
/** Chrome fires a late alarm late, never early, so half a period tells a repeat from the next one. */
const tooSoonMs = 30_000;
/** Longer than this since the last minute and the clock may have been changed, so home is asked the time first. */
const jumpMs = 90_000;
/** A minute that Chrome has left hanging for this long is given up, and the next one starts. */
const stuckMs = 90_000;
const sendingMs = 5 * minuteMs;
const tickMs = 20_000;
/** 200 seconds. The longest honest wait is about 140: a quick minute, then one that waits for everything. */
const silentTicks = 10;
/** Pages of our own server, which show other days and perhaps another child's. */
const ours = ({ lastOrigin, joined }: Saved): string[] => [lastOrigin, joined?.typedOrigin].filter((o) => typeof o === 'string');

/** Listeners go on at once, before anything is awaited, or Chrome would not wake us for them again. */
export function startWorker(deps: Deps): { settled: () => Promise<void>; stop: () => void } {
  const jobs = new Set<Promise<void>>();
  const ready = start();
  // If even that fails, say so on the sign. The only cure is a new version, so take one at once (below).
  // Until told otherwise Chrome shows the manifest's title, which says that pictures are on.
  ready.catch(() => Promise.all([chrome.action.setBadgeText({ text: '!' }), chrome.action.setTitle({ title: signs.bad })]));
  /** The minute being pictured. One given up finds another here, or none, and then saves nothing. */
  let picturing: { at: number } | null = null;
  let sending = false;
  const busy = (): boolean => sending || (picturing !== null && Math.abs(deps.now() - picturing.at) < stuckMs);

  /** Ticks since a minute last got past its picture. A count and not a time: it stops in sleep, and nobody can set it. */
  let silent = 0;
  /** True until a minute says otherwise, so a worker woken after the alarms stopped lives long enough to notice. */
  let inUse = true;
  let mending = false;
  // Chrome stops an idle worker after 30 seconds, and then nobody would see that the alarms have stopped.
  const watch = setInterval(() => {
    if (inUse) void chrome.runtime.getPlatformInfo();
    silent += 1;
    if (silent >= silentTicks) mend();
  }, tickMs);

  /** In turn: two events can come at once, and each change to what we remember starts from the last. */
  let ordering = Promise.resolve();
  const inTurn = (job: () => Promise<void>): Promise<void> => (ordering = ordering.then(job, job));

  /** In turn as well: a page that opens during a minute must not start the same call twice. */
  let watching = Promise.resolve();
  const watchTheCalls = (worker: Worker): Promise<void> => {
    const job = (): Promise<void> => watchCalls(worker).catch((error: unknown) => { worker.problem('Looking for calls: ' + words(error)); });
    return (watching = watching.then(job));
  };
  /** A call has just opened. Home is told now and not at the end of the minute. */
  async function callOpened(worker: Worker): Promise<void> {
    await watchTheCalls(worker);
    await sendCalls(worker).catch(() => undefined); // the next minute tries again
  }

  /** Nothing fails unseen: a job that throws leaves a note for a grown-up. */
  const run = (what: string, job: (worker: Worker) => Promise<void>): void => {
    const now = deps.now();
    void inTurn(() => signOfLife(now)).catch(() => undefined);
    const going = ready.then(job).catch(async (error: unknown) => {
      const note = what + ': ' + words(error);
      console.warn(note);
      await ready.then((w) => { w.problem(note); }, () => undefined);
    }).finally(() => { jobs.delete(going); });
    jobs.add(going);
  };

  type Worker = Link & { deps: Deps };
  async function start(): Promise<Worker> {
    const state = await State.load();
    const stamp = (ms: number): string => new Date(ms + state.data.clockOffsetMs).toISOString();
    const problem = (what: string): void => { void state.change((d) => { d.problems = [...d.problems.filter((p) => p.what !== what), { at: deps.now(), what }].slice(-20); }); };
    await keepTime(state);
    await sign(state);
    return { state, stamp, problem, shelf: deps.shelf, fetch: deps.fetch, now: deps.now, deps };
  }

  async function sign(state: State): Promise<void> {
    if (!await showState(state)) return;
    run('Sign', async () => {
      const tabs = await chrome.tabs.query({ active: true });
      await Promise.all(tabs.map(({ id }) => id !== undefined && showTab(id, deps.now(), ours(state.data), state)));
    });
  }

  /** Makes sure the timer exists and is due within a minute. Chrome drops it on an update, and sometimes on a restart. */
  async function keepTime(state: State): Promise<void> {
    const now = deps.now();
    const alarm = await chrome.alarms.get(timer);
    const alive = Boolean(await recall('minute'));
    // The laptop's clock may have been put back, which would leave the alarm hours away.
    if (alarm && alarm.scheduledTime <= now + minuteMs + 5000 && alarm.scheduledTime > now - 2 * minuteMs && alarm.periodInMinutes === 1) return;
    // A very late alarm just after waking is about to fire by itself. Setting it again does no harm, and is not our fault.
    if (alive && (!alarm || alarm.scheduledTime > now)) await remember({ timerLost: true });
    const last = state.data.lastMinute;
    const due = last !== null && last <= now ? last + minuteMs : now;
    await chrome.alarms.create(timer, { when: Math.max(now + 1000, due), periodInMinutes: 1 });
  }

  /** Put the clock back and Chrome's alarms stop until the old time comes round. Only restarting the extension cures it. */
  function mend(): void {
    if (mending) return;
    mending = true;
    // The right time first, or the next picture is filed hours out. Restart whatever happens.
    const going = within(ready.then(heartbeat), 25_000).then(() => undefined, () => undefined)
      .then(() => within(noteOwnPages(deps.now()), 5000)).catch(() => undefined)
      .finally(() => { jobs.delete(going); chrome.runtime.reload(); });
    jobs.add(going);
  }

  /**
   * The time has jumped and home is away, so nobody can say what the time is. If the clock went back, carry on from the last
   * minute. If it was then put right, by other Wi-Fi say, go by it again: a picture stamped ahead would be dropped at home.
   */
  async function carryOn(state: State): Promise<void> {
    const { lastMinute, clockOffsetMs, homeOffsetMs, jumps } = state.data;
    if (lastMinute === null) return;
    const now = deps.now();
    const on = now - lastMinute;
    if (on < -minuteMs) {
      // Back by as much as it once went on: that was the clock and not sleep, and only undoes it.
      const undoes = (jump: number): boolean => -on >= jump * 0.75 && -on <= jump + 5 * minuteMs;
      await state.change((d) => {
        if (jumps.some(undoes)) Object.assign(d, { jumps: [], doubts: d.doubts.filter(({ ms }) => !undoes(ms)) });
        else d.clockOffsetMs += minuteMs - on;
        d.lastMinute = now - minuteMs; // the same moment by the new clock, so that this is done once
      });
    } else if (on > jumpMs) {
      const settable = !await recall('heardHome') || jumps.reduce((sum, jump) => sum + jump, 0) > settableAfterMs;
      // We had carried on from a clock put back. If it can now be true that no time went back, it has been put right.
      const putRight = homeOffsetMs !== null && homeOffsetMs !== clockOffsetMs && now + homeOffsetMs >= lastMinute + clockOffsetMs - minuteMs;
      await state.change((d) => {
        if (putRight) d.clockOffsetMs = homeOffsetMs;
        // Put right and then some: what it went past the time we had is a jump like any other.
        const past = on + d.clockOffsetMs - clockOffsetMs;
        if (past <= jumpMs) return;
        d.jumps = [...d.jumps, past].slice(-20);
        if (settable && past > doubtfulMs) d.doubts = [...d.doubts, { before: now + d.clockOffsetMs, ms: past }].slice(-20);
      });
    }
  }

  async function everyMinute(worker: Worker): Promise<void> {
    const { state } = worker;
    await Promise.all([keepTime(state), ordering]);
    if (!state.data.joined) { silent = 0; return restartIfQuiet(worker); }
    const homeAnswered = await recall('homeAnswered') === true; // as it was before the time since the last minute
    await checkClock(worker);
    await dropOld(worker);
    if (picturing && Math.abs(deps.now() - picturing.at) < stuckMs) {
      // The alarm can also follow close on the minute taken at joining, and then nothing was missed.
      if (deps.now() - picturing.at >= tooSoonMs) {
        worker.problem('A minute was missed because the one before it had not finished.');
        await state.change((d) => { d.failedInARow += 1; });
      }
    } else {
      const mine = picturing = { at: deps.now() };
      const current = (): boolean => picturing === mine;
      // Whatever goes wrong here, the heartbeat must still go: it is how a parent hears of it, and how a mended version is found.
      try { await oneMinute(worker, mine.at, current, homeAnswered); } catch (error) {
        worker.problem('A minute failed: ' + words(error));
        if (current()) await state.change((d) => { d.failedInARow += 1; });
      } finally { if (current()) { picturing = null; silent = 0; } }
    }
    await sign(state);
    await watchTheCalls(worker);
    try {
      const rules = JSON.stringify(state.data.callRules);
      const newest = await heartbeat(worker);
      if (JSON.stringify(state.data.callRules) !== rules) await watchTheCalls(worker);
      await dropOld(worker); // we may only now know the date, and what waited too long is not sent
      await askForUpdate(newest, deps.now(), worker.problem);
      // By itself: slow or failing, it must never hold up the pictures.
      const calls = sendCalls(worker).catch(() => undefined);
      if (!sending) {
        sending = true;
        try { await within(sendWaiting(worker), sendingMs); } finally { sending = false; }
      }
      await calls;
    } catch (error) {
      // Being offline is ordinary and would fill the notes. Anything else is worth one.
      const offline = error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError');
      if (!offline) worker.problem('Sending: ' + words(error));
    }
    await sign(state);
    await restartIfQuiet(worker);
  }

  /** Without this, the first minute after the clock is changed would be filed at the wrong time. Sleep looks the same, and asking then does no harm. */
  async function checkClock(worker: Worker): Promise<void> {
    const { data } = worker.state;
    const last = (await recall('minute'))?.at ?? data.lastMinute;
    const since = last === null ? 0 : deps.now() - last;
    if (since >= 0 && since <= jumpMs) return;
    const before = data.clockOffsetMs;
    // The picture matters more than its time, so a slow home is not waited for. The heartbeat after the picture asks again.
    await within(heartbeat(worker), 5000).catch(() => carryOn(worker.state));
    // It was the clock, so how long ago the last minute was cannot be told. Say nothing, as after a restart.
    if (Math.abs(data.clockOffsetMs - before) > tooSoonMs) await remember({ minute: null });
  }

  /**
   * Whatever the laptop is doing, so that nothing here outlives the days the child was told. The one exception is a
   * jump of days while home is away and somebody could have set the clock: one put forward would otherwise delete everything that waits. See tooOld.
   */
  async function dropOld({ state, problem }: Worker): Promise<void> {
    const days = Math.min(room.days, state.data.keptDays ?? room.days);
    const home = deps.now() + state.data.clockOffsetMs;
    const dropped = await within(deps.shelf.dropOld(home, days, Math.max(home, deps.now()), state.data.doubts), 5000).catch((error: unknown) => { problem('Clearing old pictures: ' + words(error)); return 0; });
    if (dropped > 0) problem('Some pictures waited too long to be sent, so they were dropped.');
  }

  async function restartIfQuiet({ state }: Worker): Promise<void> {
    // Chrome may put it in at any moment that this worker stops, so they are noted while it waits too.
    if (await recall('updateWaiting')) await noteOwnPages(deps.now()).catch(() => undefined);
    if (!busy()) await applyUpdate(state, deps.now(), deps.quiet);
  }

  async function oneMinute(worker: Worker, at: number, current: () => boolean, homeAnswered: boolean): Promise<void> {
    const { state, stamp, problem } = worker;
    const { joined } = state.data;
    const before = await recall('minute');
    const last = before?.at ?? state.data.lastMinute;
    if (!joined || (last !== null && at >= last && at - last < tooSoonMs)) return;
    const { deviceId } = joined;
    const missed = (from: number, to: number, reason: GapReason): Promise<void> => addGap(worker, deviceId, { from, to, reason });

    await shelveGaps(worker);
    // Only within one run of the browser. After a restart we do not know, and say nothing: the server shows 'no-word'.
    const [lost, slept] = [await recall('timerLost'), await recall('slept') ?? []];
    const id = newId();
    await remember({ minute: { at, ended: false, id }, timerLost: false, slept: [] });
    let from = before ? before.at + minuteMs : at;
    // Stopped between saving the picture and saying so: nothing failed.
    const saved = before?.id !== undefined && !before.ended && (await within(deps.shelf.newest(deviceId, 1), 5000).catch(() => []))[0]?.id === before.id;
    if (before && !before.ended && !saved) {
      // The lid shut halfway, or it was our own fault.
      if (slept.some((s) => s.from < from && s.to > from)) from = before.at;
      else {
        await missed(before.at, from, 'failed');
        await state.change((d) => { d.failedInARow += 1; });
      }
    }
    // Out of touch with home, anybody can set the clock, and that looks just like sleep. Then say nothing.
    if (before && !lost) for (const span of explain({ from, to: at }, slept)) if (homeAnswered || span.reason !== 'not-in-use') await missed(span.from, span.to, span.reason);
    await state.change((d) => { d.lastMinute = at; });

    let reason: GapReason | 'asleep' | null = null;
    let ordinary: Outcome['ordinary'] = 'none';
    try {
      const outcome = await takeMinute(id, { now: deps.now, wait: deps.wait, shrink: deps.shrink, apps: deps.apps, stamp, problem, ours: ours(state.data), copyMessages: state.data.copyMessages === true && await deps.toldOfMessages().catch(() => false), showSign: (tabId, off) => showSign(tabId, off, state) });
      if (!current()) return;
      ordinary = outcome.ordinary;
      if ('gap' in outcome) reason = outcome.gap;
      else {
        const dropped = await deps.shelf.addMinute(outcome.minute, deviceId);
        if (dropped > 0) problem('Too many pictures were waiting, so the oldest were dropped.');
        if (outcome.words.length > 0) await deps.shelf.addWords(id, outcome.words).catch((error: unknown) => { problem('The words of a page could not be saved: ' + words(error)); });
      }
    } catch (error) {
      const full = /quota/i.test(String(error));
      reason = full ? 'no-room' : 'failed';
      ordinary = 'failed';
      problem((full ? 'There was no room for a picture: ' : 'A minute failed: ') + words(error));
    }
    if (!current()) return;
    if (reason === 'asleep') {
      // The lid shut halfway. The next minute sees how long for, and explains this one with it.
      await remember({ minute: { at: at - minuteMs, ended: true } });
      return;
    }
    inUse = reason !== 'not-in-use';
    if (reason) await missed(at, at + minuteMs, reason);
    await state.change((d) => {
      if (ordinary === 'worked') Object.assign(d, { failedInARow: 0, blindMinutes: 0 });
      if (ordinary === 'failed') d.failedInARow += 1;
      if (ordinary === 'blind') d.blindMinutes += 1;
      if (!reason) d.openGap = null;
    });
    await remember({ minute: { at, ended: true } });
  }

  let joining = false;
  /** One at a time. Two at once, from two set-up pages, could leave the laptop as one child's and home thinking it is another's. */
  async function join(worker: Worker, message: JoinMessage): Promise<void> {
    if (joining) throw new Error('This laptop is joining. Wait a moment.');
    joining = true;
    try { await joinNow(worker, message); } finally { joining = false; }
  }
  async function joinNow({ state, fetch, problem }: Worker, message: JoinMessage): Promise<void> {
    if (state.data.joined && !state.data.refused) throw new Error('This laptop has already joined.');
    const managed = (await managedSettings()).serverUrl;
    const typed = managed ? null : tidyOrigin(message.address ?? '');
    const code = tidyCode(message.code);
    if (!PairingCode.safeParse(code).success) throw new Error('The code is 8 letters and numbers. Check it and try again.');
    const laptopName = message.laptopName.trim();
    if (!laptopName) throw new Error('Give the laptop a name.');
    const origin = managed ? tidyOrigin(managed) : typed!;
    const call = createClient({ origin, token: null, fetch });
    // The code works once, so find out first whether Chrome can save our place. A new value each time, in case Chrome skips one it has already.
    await within(chrome.storage.local.set({ roomCheck: deps.now() }), 10_000).catch(() => {
      throw new Error('This laptop has not joined, because Chrome could not save anything. It may be full. Delete something in Files first, then restart it and try again.');
    });
    const asked = deps.now();
    const reply = await call('pair', { code, laptopName, installId: state.data.installId, version: chrome.runtime.getManifest().version }, AbortSignal.timeout(20_000));
    const old = state.data.joined;
    const samePlace = old?.deviceId === reply.deviceId;
    // A minute under way belongs to the old place. Given up here, it saves nothing, and the new place has its first at once.
    if (!samePlace) picturing = null;
    // The code is used up now, so our place comes before anything else that could fail.
    await state.changeAll((d) => {
      d.joined = { deviceId: reply.deviceId, token: reply.token, childName: reply.childName, typedOrigin: typed, childId: reply.childId };
      Object.assign(d, { refused: false, keptDays: reply.keptDays, failedInARow: 0, blindMinutes: 0, lastOrigin: origin });
      if (reply.timeZone) d.timeZone = reply.timeZone;
      const offset = reply.serverTime ? clockOffset(reply.serverTime, asked, deps.now()) : null;
      if (offset !== null) d.homeOffsetMs = d.clockOffsetMs = Math.abs(offset) > 2000 ? Math.round(offset) : 0;
      Object.assign(d, { jumps: [], doubts: [] });
      if (!samePlace) refileCalls(d, reply.deviceId, old?.childId !== undefined && old.childId === reply.childId);
      if (!samePlace) Object.assign(d, { lastMinute: null, openGap: null, gapsToShelve: [], /* It may be another child's. The heartbeat says. */ copyMessages: null, helpLine: null });
    });
    if (!samePlace) await remember({ minute: null, callTabs: {} });
    // A different place may mean a different child. What the last one did is never sent as this one's: it goes by place.
    // Our server gives the same laptop and child the same place every time, even when rebuilt (placeOf), so refile is only
    // for one that does not.
    const sameChild = old?.childId !== undefined && old.childId === reply.childId;
    try {
      if (old && !samePlace && sameChild) await within(deps.shelf.refile(old.deviceId, reply.deviceId), 10_000);
      await within(deps.shelf.forgetOthers(reply.deviceId), 10_000);
    } catch (error) { problem('Clearing what was waiting before: ' + words(error)); }
    // Joining goes on without it: the limits find out for themselves within half a minute.
    await within(deps.becomes(reply.deviceId), 5000).catch((error: unknown) => { problem('Clearing the last limits: ' + words(error)); });
    await sign(state);
    run('First minute', everyMinute);
    if (state.stuck) throw new Error('This laptop has joined and is taking pictures, but Chrome could not save that. Free some space, restart it, and see if it still knows.');
  }

  /** "Something on a call upset me". Saved first, then sent. The page says which of the two has happened, and only that. */
  async function tellHome(worker: Worker): Promise<TellReply> {
    await noteTell(worker);
    await within(sendCalls(worker), 15_000).catch(() => undefined);
    const { stuck, data } = worker.state;
    return data.tells.length === 0 ? { ok: true, reached: 'home' } : stuck ? { ok: false } : { ok: true, reached: 'waiting' };
  }

  async function windowUsed(id: number): Promise<void> {
    if (id < 0) return;
    await remember({ windowOrder: [id, ...(await recall('windowOrder') ?? []).filter((other) => other !== id)].slice(0, 50) });
  }
  async function openOurPage({ state }: { state: State }): Promise<void> {
    const url = chrome.runtime.getURL(state.data.joined && !state.data.refused ? 'day.html' : 'setup.html');
    const [there] = await chrome.tabs.query({ url });
    if (there?.id !== undefined) {
      await chrome.tabs.update(there.id, { active: true });
      await chrome.windows.update(there.windowId, { focused: true });
    } else await chrome.tabs.create({ url }).catch(() => chrome.windows.create({ url })); // there may be no window yet
  }

  run('Our pages', () => openOwnPages(deps.now()));
  chrome.alarms.onAlarm.addListener((alarm) => { if (alarm.name === timer) run('Minute', everyMinute); });
  chrome.runtime.onStartup.addListener(() => { run('Starting', async () => undefined); });
  chrome.runtime.onInstalled.addListener(({ reason }) => {
    run('Installing', async (worker) => { if (reason === 'install' && !worker.state.data.joined) await openOurPage(worker); });
  });
  chrome.runtime.onUpdateAvailable.addListener(({ version }) => {
    ready.catch(() => { chrome.runtime.reload(); });
    run('Update', async (worker) => { await updateArrived(version, deps.now()); await restartIfQuiet(worker); });
  });
  chrome.idle.onStateChanged.addListener((now) => { if (now !== 'active') run('Quiet', restartIfQuiet); });
  chrome.action.onClicked.addListener(() => { run('Opening', openOurPage); });
  chrome.windows.onFocusChanged.addListener((id) => { run('Window', () => inTurn(() => windowUsed(id))); });
  const mayBeCall = (url: string): void => { if (callService(url)?.joining) run('Call', callOpened); };
  chrome.webNavigation.onCommitted.addListener(({ tabId, frameId, url }) => { if (frameId !== 0) return; pageChanged(tabId, deps.now(), url); mayBeCall(url); });
  for (const moved of [chrome.webNavigation.onHistoryStateUpdated, chrome.webNavigation.onReferenceFragmentUpdated]) {
    moved.addListener(({ tabId, frameId, url }) => { if (frameId !== 0) return; pageMoved(tabId, deps.now(), url); mayBeCall(url); });
  }
  chrome.tabs.onRemoved.addListener(tabGone);
  chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data), state)); });
  chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data), state)); });
  chrome.runtime.onMessage.addListener((message: JoinMessage | TellMessage, sender, reply: (answer: JoinReply | TellReply) => void) => {
    // Only our own pages. A page on the web has no way in, and no script of ours in a web page sends anything.
    if (sender.id !== chrome.runtime.id || !sender.url?.startsWith(chrome.runtime.getURL(''))) return false;
    if (message.kind === 'tell') {
      ready.then(tellHome).then(reply, () => { reply({ ok: false }); });
      return true;
    }
    if (message.kind !== 'join') return false;
    ready.then((worker) => join(worker, message)).then(() => { reply({ ok: true }); }, (error: unknown) => { reply({ ok: false, message: plain(error) }); });
    return true;
  });

  return { settled: async () => { await ready; while (jobs.size > 0) await Promise.all(jobs); }, stop: () => { clearInterval(watch); } };
}

/** What a parent at the laptop reads when joining fails. */
function plain(error: unknown): string {
  if (error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError')) return 'The server did not answer. Check the address and that the laptop is online.';
  // A SyntaxError is a web page where our server's answer should be. Nothing here answers 'too-many' to joining: see pair() in the server.
  if (error instanceof SyntaxError || (error instanceof ApiError && error.code === 'internal')) return 'Something answered, but it does not look like our server.';
  if (error instanceof ApiError) return 'That code did not work. If somebody has made a newer one, use that. If not, make a new one on the parent page.';
  return words(error);
}
