import { countFault, isBroken, tellFault } from './faults.ts';
import { hour, takeMinute, type Outcome, type Tools } from './minute.ts';
import { dropOpened, noteOpened } from './opened-from.ts';
import { readPageText } from './page-text.ts';
import type { Privacy } from './private.ts';
import { refreshRules, standing } from './rules.ts';
import { sendWaiting } from './send.ts';
import { callServer, patient } from './server.ts';
import { readSettings } from './settings.ts';
import { tooOld, type Shelf } from './shelf.ts';
import { showSign, whichSign } from './sign.ts';
import { watchForStirs } from './stirs.ts';
import { alarmName, keepTimer, minuteAt } from './time.ts';

export type Parts = { openShelf: () => Promise<Shelf>; alike: Tools['alike']; seeOutcome?: (outcome: Outcome | 'crashed') => void };

/**
 * Chrome stops this code between minutes, or at any moment. So nothing that matters is only in memory: waiting minutes are in
 * the database, rules in local storage, and the timer is Chrome's. Listeners must be added at once, before any waiting.
 */
export function start(parts: Parts): void {
  let shelf: Promise<Shelf> | null = null;
  const theShelf = (): Promise<Shelf> => (shelf ??= parts.openShelf().catch((error: unknown) => { shelf = null; throw error; }));
  let taking = false;
  let sending = false;

  watchForStirs();
  chrome.alarms.onAlarm.addListener(({ name }) => { if (name === alarmName) void tick(); });
  chrome.runtime.onInstalled.addListener(() => undefined); // Being listed is enough to wake us, and waking sets the timer.
  chrome.runtime.onStartup.addListener(() => undefined);
  chrome.windows.onFocusChanged.addListener((windowId) => { if (windowId !== chrome.windows.WINDOW_ID_NONE) void used(windowId); signSoon(); }, { windowTypes: ['normal', 'popup', 'app'] });
  chrome.tabs.onActivated.addListener(() => { signSoon(); });
  chrome.tabs.onUpdated.addListener((_id, change) => { if (change.url !== undefined || change.status === 'complete') signSoon(); });
  chrome.tabs.onRemoved.addListener((tabId) => { void dropOpened(tabId); });
  chrome.webNavigation.onCreatedNavigationTarget.addListener(({ sourceTabId, tabId, url }) => {
    void privacyNow().then((privacy) => (privacy ? noteOpened(privacy, sourceTabId, tabId, url) : undefined));
  });
  void keepTimer();
  void drawSign();

  async function privacyNow(): Promise<Privacy | null> {
    const [settings, { state, rules }] = await Promise.all([readSettings(), standing()]);
    return settings && rules && state === 'on' ? { rules, ownServer: settings.server } : null;
  }

  async function tick(): Promise<void> {
    // First: whatever else goes wrong, the next minute must still come.
    await keepTimer(new Date().getUTCMinutes() === 0);
    const settings = await readSettings();
    const call = settings && patient(callServer(settings));
    try {
      if (call && (await standing()).state === 'none') await refreshRules(call);
      const minute = minuteAt(Date.now());
      const { lastMinute } = await chrome.storage.session.get<{ lastMinute?: string }>('lastMinute');
      const privacy = await privacyNow();
      if (privacy && !taking && lastMinute !== minute) {
        taking = true;
        try { await takeAndCount(privacy, minute, settings?.copyPageText === true); } finally { taking = false; }
      }
      // These hold with no server and no rules too.
      await tidy();
    } finally {
      if (call && !sending) {
        sending = true;
        try { await refreshRules(call); await tellFault(call); await sendWaiting(await theShelf(), call); }
        catch { console.error('Leftajar: sending failed'); } finally { sending = false; }
      }
      await drawSign();
    }
  }

  async function tidy(): Promise<void> {
    const db = await theShelf();
    // Old by the clock for five minutes, not at one look: a clock that jumps ahead and back must not empty the shelf.
    const old = tooOld(await db.heads(), Date.now()), { oldSince } = await chrome.storage.session.get<{ oldSince?: number }>('oldSince');
    if (old.length === 0) { if (oldSince !== undefined) await chrome.storage.session.remove('oldSince'); }
    else if (oldSince === undefined || oldSince > Date.now()) await chrome.storage.session.set({ oldSince: Date.now() });
    else if (Date.now() - oldSince >= 5 * 60_000) await db.forget(old, true);
    await db.forgetNewsBefore(Date.now() - hour);
  }

  async function takeAndCount(privacy: Privacy, minute: string, copyText: boolean): Promise<void> {
    let outcome: Outcome | 'crashed';
    try {
      outcome = await takeMinute(privacy, { shelf: await theShelf(), alike: parts.alike, readText: copyText ? readPageText : null }, await lastUsed());
      if (outcome.kept) await chrome.storage.session.set({ lastMinute: minute });
    } catch { outcome = 'crashed'; } // Not logged with a time or a page: the count below is the only trace.
    await countFault(outcome);
    parts.seeOutcome?.(outcome);
  }

  async function lastUsed(): Promise<number[]> {
    return (await chrome.storage.session.get<{ lastUsed?: number[] }>('lastUsed')).lastUsed ?? [];
  }
  async function used(windowId: number): Promise<void> {
    await chrome.storage.session.set({ lastUsed: [windowId, ...(await lastUsed()).filter((id) => id !== windowId)].slice(0, 30) });
  }

  let signTimer: ReturnType<typeof setTimeout> | undefined;
  function signSoon(): void { clearTimeout(signTimer); signTimer = setTimeout(() => { void drawSign(); }, 300); }
  async function drawSign(): Promise<void> {
    try {
      const [settings, { state }, broken, window] = await Promise.all([readSettings(), standing(), isBroken(), chrome.windows.getLastFocused().catch(() => null)]);
      await showSign(await whichSign(await privacyNow(), settings ? state : 'none', broken, window?.id ?? null));
    } catch { /* The window closed while we looked. The next change draws it again. */ }
  }
}
