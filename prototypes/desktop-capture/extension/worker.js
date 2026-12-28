import { hiddenWindows, look, plain, rebuild, tabIsPrivate } from './rebuild.js';
import { splitPartner } from './layout.js';

const boot = Math.random().toString(36).slice(2); // New each time Chrome starts this worker. For try.mjs.

// --- Which window was used last. Kept in session storage because Chrome may stop this worker at any time. ---
let order = null;
async function getOrder() {
  if (order) return order;
  const saved = (await chrome.storage.session.get('order')).order;
  if (saved) return (order ??= saved);
  const last = await chrome.windows.getLastFocused().catch(() => null);
  return (order ??= last?.id >= 0 ? [last.id] : []);
}
async function used(id) {
  if (id < 0) return;
  const before = await getOrder();
  order = [id, ...before.filter((other) => other !== id)];
  await chrome.storage.session.set({ order });
}
chrome.windows.onFocusChanged.addListener(used);
chrome.windows.onRemoved.addListener(async (id) => {
  order = (await getOrder()).filter((other) => other !== id);
  await chrome.storage.session.set({ order });
});

// --- The screen share. The hidden page holds it, so it outlives this worker. ---
async function hiddenPage() {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({ url: 'offscreen.html', reasons: ['DISPLAY_MEDIA'], justification: 'Holds the screen share the child started, to take one picture a minute.' })
    .catch((error) => { if (!String(error).includes('single offscreen')) throw error; });
}
const share = (type) => chrome.offscreen.hasDocument().then((there) => (there ? chrome.runtime.sendMessage({ to: 'offscreen', type }) : null)).catch(() => null);

// Fun sites are shut by a rule in the package. Only this session rule opens them, and Chrome forgets it when the browser closes.
// So every failure (a crash, a restart, this worker dying) leaves fun shut and homework open.
async function setFun(open) {
  const { addRules, removeRuleIds } = open
    ? { addRules: [{ id: 1, priority: 2, action: { type: 'allow' }, condition: { requestDomains: ['fun.example'], resourceTypes: ['main_frame'] } }], removeRuleIds: [1] }
    : { removeRuleIds: [1] };
  await chrome.declarativeNetRequest.updateSessionRules({ addRules, removeRuleIds });
}
async function check() {
  const live = !!(await share('status'))?.live;
  await setFun(live);
  await chrome.action.setBadgeText({ text: live ? 'ON' : '' });
  return live;
}

/** A still of the shared screen, unless a help site might be on it. Looks before and after, because windows move. */
async function stillPicture() {
  const began = Date.now();
  const clear = async () => {
    const { windows } = await look();
    const hidden = await hiddenWindows(windows);
    for (const w of windows) {
      if (w.state === 'minimized' || hidden.has(w.id)) continue;
      for (const tab of [w.tabs.find((t) => t.active), splitPartner(w)]) if (tab && await tabIsPrivate(tab)) return false;
    }
    return true;
  };
  if (!(await share('status'))?.live) return { way: 'share', at: began, live: false, notes: ['The screen is not being shared.'], pictures: [] };
  const picture = await clear() ? await share('still') : null;
  const good = picture && await clear();
  return { way: 'share', at: began, live: true, tookMs: Date.now() - began, notes: good ? [] : [plain], pictures: good ? [{ source: 'whole screen', ...picture }] : [] };
}

let busy = null;
const takeBoth = () => (busy ??= (async () => {
  await check();
  if (await chrome.idle.queryState(60) === 'locked') return { skipped: 'locked' };
  const minute = { rebuilt: await rebuild(await getOrder()), shared: await stillPicture() };
  await chrome.storage.local.set({ minute });
  return minute;
})().finally(() => { busy = null; }));

chrome.alarms.onAlarm.addListener(() => takeBoth());
chrome.alarms.get('minute').then((alarm) => { if (!alarm) chrome.alarms.create('minute', { periodInMinutes: 1 }); });
chrome.idle.onStateChanged.addListener((state) => { if (state === 'active') check(); });
chrome.action.onClicked.addListener(() => chrome.tabs.create({ url: 'start.html' }));
chrome.runtime.onMessage.addListener((message, _from, reply) => {
  if (message.to !== 'worker') return false;
  const jobs = { ready: hiddenPage, share: check, take: takeBoth, boot: async () => boot };
  jobs[message.type]().then((answer) => reply(answer ?? null));
  return true;
});
check();

globalThis.leftajar = { rebuild: async () => rebuild(await getOrder()), stillPicture, check, share, getOrder, used, takeBoth }; // For try.mjs.
