// Runs first inside the extension's code, in a test browser only. A test browser has no lid, no Android apps and nobody at the
// keyboard, and a scripted evening has its own clock. Everything else is the real extension in real Chromium.
// DESK is "FAST" or "REAL", put in by run.ts. In REAL the clock and Chrome's own timer are left alone.
if (globalThis.ServiceWorkerGlobalScope && globalThis instanceof ServiceWorkerGlobalScope) {
  const desk = async () => (await chrome.storage.session.get('testDesk')).testDesk ?? { lidOpen: false, outsideChrome: false, handsOffSince: null };

  // Stands in for: the lid, and hands on the keyboard. Whether a video is playing is still asked for real.
  chrome.idle.queryState = async (seconds) => {
    const { lidOpen, handsOffSince } = await desk();
    return !lidOpen ? 'locked' : handsOffSince !== null && Date.now() - handsOffSince > seconds * 1000 ? 'idle' : 'active';
  };
  // Stands in for: an Android app over everything. A GUESS at what ChromeOS reports, still to be tried on a Chromebook.
  const getAll = chrome.windows.getAll.bind(chrome.windows);
  chrome.windows.getAll = async (query) => {
    const windows = await getAll(query);
    return (await desk()).outsideChrome ? windows.map((w) => ({ ...w, focused: false, state: 'minimized' })) : windows;
  };

  // Playwright makes every tab believe it is in front, so a video left in another tab would count as being watched. Chrome itself
  // tells such a tab that it is hidden. Only that one question is answered here.
  const executeScript = chrome.scripting.executeScript.bind(chrome.scripting);
  chrome.scripting.executeScript = async (script) => (String(script.func).includes('pictureInPictureElement') && !(await chrome.tabs.get(script.target.tabId)).active
    ? [{ frameId: 0, documentId: '', result: false }] : executeScript(script));

  // The laptop draws lots each hour for the second it takes the picture at. The script is timed for half past.
  if ('DESK' === 'REAL') Math.random = () => 0.5;

  if ('DESK' === 'FAST') {
    const RealDate = Date;
    let ahead = Date.parse('2026-12-17T16:00:00Z') - RealDate.now();
    globalThis.Date = class extends RealDate {
      constructor(...given) { if (given.length === 0) super(RealDate.now() + ahead); else super(...given); }
      static now() { return RealDate.now() + ahead; }
    };
    // Stands in for: Chrome's timer. It keeps real time, so it cannot ring for a pretend minute.
    let alarm;
    const heard = [];
    chrome.alarms.get = async () => alarm;
    chrome.alarms.create = async (name, { when, periodInMinutes }) => { alarm = { name, scheduledTime: when, periodInMinutes }; };
    chrome.alarms.onAlarm.addListener = (listener) => { heard.push(listener); };
    globalThis.standIns = {
      setClock(ms) { ahead = ms - RealDate.now(); },
      ring() {
        if (alarm) alarm = { ...alarm, scheduledTime: alarm.scheduledTime + 60_000 };
        for (const listener of heard) listener({ name: 'picture' });
      },
    };
  }
}
