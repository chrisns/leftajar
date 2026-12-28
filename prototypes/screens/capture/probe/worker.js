// Throwaway probe. Times one-minute pictures with nothing attached to the worker, so Chrome is free to put it to sleep.
// Reports to a local server only. Two rules side by side:
//   plain: a one-minute alarm, one picture per alarm.
//   prototype: the rule in extension/src/worker.ts today, a 30 second alarm that skips unless 60 seconds have passed since the last picture.
const boot = Math.random().toString(36).slice(2, 8);
const home = 'http://127.0.0.1:8791/log';
const say = (row) => fetch(home, { method: 'POST', body: JSON.stringify({ boot, ...row }) }).catch(() => undefined);

async function picture() {
  const began = performance.now();
  try {
    const url = await chrome.tabs.captureVisibleTab({ format: 'jpeg', quality: 60 });
    return { ms: Math.round(performance.now() - began), bytes: Math.round((url.length - 23) * 0.75) };
  } catch (error) { return { ms: Math.round(performance.now() - began), error: String(error) }; }
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  const at = Date.now();
  const late = Math.round(at - alarm.scheduledTime);
  if (alarm.name === 'prototype') {
    const { last } = await chrome.storage.local.get('last');
    if (last && Date.now() - last < 60_000) { await say({ rule: 'prototype', at, late, skipped: true }); return; }
    const shot = await picture();
    await chrome.storage.local.set({ last: Date.now() });
    await say({ rule: 'prototype', at, late, ...shot });
  } else {
    await say({ rule: 'plain', at, late, ...(await picture()) });
  }
});
chrome.runtime.onInstalled.addListener(async () => {
  await chrome.storage.local.clear();
  const mode = await fetch(home).then((r) => r.text()).catch(() => 'both');
  if (mode === 'plain') { await chrome.alarms.create('plain', { periodInMinutes: 1 }); return; } // a full minute between, so the worker sleeps
  await chrome.alarms.create('prototype', { periodInMinutes: 0.5 });
  setTimeout(() => chrome.alarms.create('plain', { periodInMinutes: 1 }), 7000); // apart, so the two never share a second
});
