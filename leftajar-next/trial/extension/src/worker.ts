import { ApiError, createClient, PairingCode, tidyCode, type Gap, type GapReason } from '@leftajar/contract';
import { managedSettings, tidyOrigin } from './address.ts';
import type { JoinMessage, JoinReply } from './messages.ts';
import { takeMinute } from './minute.ts';
import { pageChanged, tabGone } from './page.ts';
import { heartbeat, sendWaiting, type Link } from './send.ts';
import { minuteMs, type Shelf } from './shelf.ts';
import { showState, showTab } from './sign.ts';
import { newId, within, words } from './small.ts';
import { recall, remember, State } from './state.ts';
import { applyUpdate, askForUpdate, updateArrived } from './update.ts';

export type Deps = {
  fetch: (request: Request) => Promise<Response>;
  now: () => number;
  /** Milliseconds that only go forwards. */
  steady: () => number;
  /** Calls back every so often for as long as we are awake. */
  pulse?: (job: () => void) => void;
  wait: (ms: number) => Promise<void>;
  shelf: Shelf;
  shrink: (base64: string) => Promise<string | null>;
  /** May we restart? Not under half-typed work or a running game. */
  quiet: () => Promise<boolean>;
  /** The laptop belongs to this place from now on. What the limits held for another child goes. */
  becomes: (deviceId: string) => Promise<void>;
};
const timer = 'minute';
/** Chrome fires a late alarm late, never early, so half a period tells a repeat from the next one. */
const tooSoonMs = 30_000;
const longestGapMs = 6 * 60 * minuteMs;

/** Listeners go on at once, before anything is awaited, or Chrome would not wake us for them again. */
export function startWorker(deps: Deps): { settled: () => Promise<void> } {
  const jobs = new Set<Promise<void>>();
  const ready = start();
  // If even that fails, say so on the sign. The only cure is a new version, so take one at once (below).
  ready.catch(() => chrome.action.setBadgeText({ text: '!' }));
  let picturing = false;
  let sending = false;
  /** By the steady clock. */
  let ranAt = -Infinity;
  /** A worker just woken does not know when the last one ran. Only the clock on the wall can say that it is late. */
  const wokeAt = deps.steady();
  /** The alarm did not come, so until it does we keep the minute by ourselves. */
  let alone = false;
  /** When the last minute began, by both clocks, in this life of the worker. */
  let began: { steady: number; wall: number } | null = null;

  /** Nothing fails unseen: a job that throws leaves a note for a grown-up. */
  const run = (what: string, job: (worker: Worker) => Promise<void>): void => {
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
    const problem = (what: string): void => { void state.change((d) => { d.problems = [...d.problems, { at: deps.now(), what }].slice(-20); }); };
    await keepTime(state);
    // Stopped after the picture was safe and before we had noted so. It may have been sent by the next minute.
    const { unfinished } = state.data;
    if (unfinished && await deps.shelf.has(unfinished.id).catch(() => false)) await state.change((d) => { d.unfinished = null; });
    await showState(state);
    return { state, stamp, problem, shelf: deps.shelf, fetch: deps.fetch, now: deps.now, deps };
  }

  /** Makes sure the timer exists and is due within a minute. Chrome drops it on an update, and sometimes on a restart. */
  async function keepTime(state: State): Promise<void> {
    const now = deps.now();
    const alarm = await chrome.alarms.get(timer);
    const alive = await recall('alive') === true;
    // The laptop's clock may have been put back, which would leave the alarm hours away.
    if (alarm && alarm.scheduledTime <= now + minuteMs + 5000 && alarm.scheduledTime > now - 2 * minuteMs && alarm.periodInMinutes === 1) return;
    // A very late alarm just after waking is about to fire by itself. Setting it again does no harm, and is not our fault.
    if (alive && (!alarm || alarm.scheduledTime > now)) await remember({ timerLost: true });
    const last = state.data.lastMinute;
    const due = last !== null && last <= now ? last + minuteMs : now;
    await chrome.alarms.create(timer, { when: Math.max(now + 1000, due), periodInMinutes: 1 });
  }

  /**
   * Chrome's alarms stop for good when the laptop's clock is put back, and setting them again does not help while we are awake.
   * So anything that happens in the browser, and a pulse of our own, also ask whether a minute is due.
   */
  function nudge(): void {
    if (deps.steady() - ranAt < 20_000) return;
    const quiet = deps.steady() - Math.max(ranAt, wokeAt);
    run('Minute', async (worker) => {
      const { lastMinute: last } = worker.state.data;
      const now = deps.now();
      if (deps.steady() - ranAt < 20_000 || last === null) return;
      if (quiet < (alone ? 58_000 : 75_000) && now >= last - 5000 && now - last <= 90_000) return;
      alone = true;
      await everyMinute(worker);
    });
  }

  async function everyMinute(worker: Worker): Promise<void> {
    ranAt = deps.steady();
    await Promise.all([keepTime(worker.state), ordering]);
    if (!worker.state.data.joined) return restartIfQuiet(worker);
    if (!picturing) {
      picturing = true;
      // Whatever goes wrong here, the heartbeat must still go: it is how a parent hears of it, and how a mended version is found.
      try { await oneMinute(worker); } catch (error) {
        worker.problem('A minute failed: ' + words(error));
        await worker.state.change((d) => { d.failedInARow += 1; });
      } finally { picturing = false; }
    }
    await showState(worker.state);
    try {
      const newest = await heartbeat(worker);
      await askForUpdate(newest, deps.now(), worker.problem);
      await settleGaps(worker);
      if (!sending) {
        sending = true;
        try { await sendWaiting(worker); } finally { sending = false; }
      }
    } catch (error) {
      // Being offline is ordinary and would fill the notes. Anything else is worth one.
      const offline = error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError');
      if (!offline) worker.problem('Sending: ' + words(error));
    }
    await showState(worker.state);
    await restartIfQuiet(worker);
  }

  async function restartIfQuiet({ state }: Worker): Promise<void> {
    if (!picturing && !sending) await applyUpdate(state, deps.now(), deps.quiet);
  }

  async function oneMinute(worker: Worker): Promise<void> {
    const { state, stamp, problem } = worker;
    const at = deps.now();
    const { lastMinute: last, unfinished, joined } = state.data;
    if (!joined || (last !== null && at >= last && at - last < tooSoonMs)) return;

    // In the same run of the browser, time with no alarm was sleep. After a restart we do not know, and say nothing: the server shows 'no-word'.
    const alive = await recall('alive') === true;
    const lost = await recall('timerLost') === true;
    await remember({ alive: true, timerLost: false });
    if (alive && unfinished) await addGap(worker, joined.deviceId, unfinished.at, unfinished.at + minuteMs, 'failed');
    if (alive && !lost && last !== null && at - last > 1.5 * minuteMs) {
      // Both clocks agree that the time passed, so nobody need be asked.
      const sure = began !== null && Math.abs(deps.steady() - began.steady - (at - began.wall)) < minuteMs / 2;
      if (sure) await addGap(worker, joined.deviceId, last + minuteMs, at, 'not-in-use');
      else await state.change((d) => { d.unsure = [...d.unsure, { from: last + minuteMs, to: at, offsetMs: d.clockOffsetMs }].slice(-200); });
    }
    began = { steady: deps.steady(), wall: at };

    const id = newId();
    await state.change((d) => { d.lastMinute = at; d.unfinished = { id, at }; });
    let reason: GapReason | null = null;
    try {
      const outcome = await takeMinute(id, { now: deps.now, wait: deps.wait, shrink: deps.shrink, stamp, problem });
      if (outcome.ordinary !== 'none') await state.change((d) => { d.failedInARow = outcome.ordinary === 'failed' ? d.failedInARow + 1 : 0; });
      if ('gap' in outcome) reason = outcome.gap;
      else {
        try {
          const dropped = await deps.shelf.addMinute(outcome.minute, joined.deviceId);
          if (dropped > 0) problem('Too many pictures were waiting, so the oldest were dropped.');
          // On its own: the pictures are safe by now, and stay so.
          if (outcome.words.length > 0) await deps.shelf.addWords(id, outcome.words, joined.deviceId).catch((error: unknown) => { problem('The words of a page could not be saved: ' + words(error)); });
        } catch (error) {
          reason = 'no-room';
          problem('A picture could not be saved: ' + words(error));
        }
      }
    } catch (error) {
      reason = 'failed';
      problem('A minute failed: ' + words(error));
      await state.change((d) => { d.failedInARow += 1; });
    }
    if (reason) await addGap(worker, joined.deviceId, at, at + minuteMs, reason);
    await state.change((d) => { d.unfinished = null; if (!reason) d.openGap = null; });
  }

  /** A clock put forward looks just like sleep. Once home has said the time, a jump has shrunk to nothing and sleep has not. */
  async function settleGaps(worker: Worker): Promise<void> {
    const { state } = worker;
    const { unsure, joined, clockOffsetMs } = state.data;
    if (unsure.length === 0 || !joined) return;
    for (const { from, to, offsetMs } of unsure) {
      const began = from + offsetMs - clockOffsetMs; // addGap() adds the new one to both
      if (to - began > minuteMs / 2) await addGap(worker, joined.deviceId, began, to, 'not-in-use');
    }
    await state.change((d) => { d.unsure = d.unsure.slice(unsure.length); });
  }

  /** A run of minutes missed for one reason is one gap that grows. */
  async function addGap({ state, stamp }: Worker, deviceId: string, from: number, to: number, reason: GapReason): Promise<void> {
    const open = state.data.openGap;
    const joins = open && open.reason === reason && Math.abs(Date.parse(stamp(from)) - Date.parse(open.to)) < tooSoonMs
      && Date.parse(stamp(to)) - Date.parse(open.from) < longestGapMs;
    const gap: Gap = joins ? { ...open, to: stamp(to) } : { id: newId(), from: stamp(from), to: stamp(to), reason };
    if (Date.parse(gap.from) >= Date.parse(gap.to)) return;
    await deps.shelf.addGap(gap, deviceId);
    await state.change((d) => { d.openGap = gap; });
  }

  async function join({ state, fetch, problem }: Worker, message: JoinMessage): Promise<void> {
    if (state.data.joined && !state.data.refused) throw new Error('This laptop has already joined.');
    const managed = (await managedSettings()).serverUrl;
    const typed = managed ? null : tidyOrigin(message.address ?? '');
    const code = tidyCode(message.code);
    if (!PairingCode.safeParse(code).success) throw new Error('The code is 8 letters and numbers. Check it and try again.');
    const laptopName = message.laptopName.trim();
    if (!laptopName) throw new Error('Give the laptop a name.');
    const call = createClient({ origin: managed ? tidyOrigin(managed) : typed!, token: null, fetch });
    const reply = await call('pair', { code, laptopName, installId: state.data.installId, version: chrome.runtime.getManifest().version }, AbortSignal.timeout(20_000));
    // A different place may mean a different child. What the last one did must not be sent as this one's.
    await deps.shelf.forgetOthers(reply.deviceId);
    // Joining goes on without it: the limits find out for themselves within half a minute.
    await within(deps.becomes(reply.deviceId), 5000).catch((error: unknown) => { problem('Clearing the last limits: ' + words(error)); });
    const same = state.data.joined?.deviceId === reply.deviceId;
    await state.change((d) => {
      d.joined = { deviceId: reply.deviceId, token: reply.token, childName: reply.childName, typedOrigin: typed };
      Object.assign(d, { refused: false, keptDays: reply.keptDays, failedInARow: 0 });
      if (!same) Object.assign(d, { lastMinute: null, unfinished: null, openGap: null, unsure: [] });
    });
    await showState(state);
    run('First minute', everyMinute);
  }

  /** In turn: two windows can come forward at once, and each change starts from the last. */
  let ordering = Promise.resolve();
  const used = (id: number): Promise<void> => (ordering = ordering.then(() => windowUsed(id), () => windowUsed(id)));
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

  chrome.alarms.onAlarm.addListener((alarm) => { if (alarm.name === timer) { alone = false; run('Minute', everyMinute); } });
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
  chrome.windows.onFocusChanged.addListener((id) => { run('Window', () => used(id)); nudge(); });
  chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) pageChanged(tabId, deps.now()); nudge(); });
  chrome.tabs.onRemoved.addListener(tabGone);
  chrome.tabs.onActivated.addListener(({ tabId }) => { run('Sign', () => showTab(tabId, deps.now())); nudge(); });
  chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', () => showTab(tabId, deps.now())); });
  deps.pulse?.(nudge);
  chrome.runtime.onMessage.addListener((message: JoinMessage, sender, reply: (answer: JoinReply) => void) => {
    nudge(); // a page in use speaks to ./enforce/ three times a minute, and wakes us both
    // Only our own pages. A page on the web has no way in, and no script of ours in a web page sends anything.
    if (sender.id !== chrome.runtime.id || !sender.url?.startsWith(chrome.runtime.getURL('')) || message.kind !== 'join') return false;
    ready.then((worker) => join(worker, message)).then(() => { reply({ ok: true }); }, (error: unknown) => { reply({ ok: false, message: plain(error) }); });
    return true;
  });

  return { settled: async () => { await ready; while (jobs.size > 0) await Promise.all(jobs); } };
}

/** What a parent at the laptop reads when joining fails. */
function plain(error: unknown): string {
  if (error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError')) return 'The server did not answer. Check the address and that the laptop is online.';
  if (error instanceof ApiError && error.code === 'internal') return 'Something answered, but it does not look like our server.';
  if (error instanceof ApiError && error.code === 'too-many') return 'Too many wrong codes. Wait a few minutes.';
  if (error instanceof ApiError) return 'That code did not work. Make a new one on the parent page.';
  return words(error);
}
