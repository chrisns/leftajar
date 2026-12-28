
const out = {};
const tryit = async (k, f) => { try { out[k] = await f(); } catch (e) { out[k] = 'ERR ' + (e && e.message || e); } };
let hook;
try { chrome.webRequest.onBeforeRequest.addListener(d => ({cancel: true}), {urls: ['*://*/wr-blocked*']}, ['blocking']); hook = 'registered'; } catch (e) { hook = 'ERR ' + e.message; }
async function probe() {
  out.version = chrome.runtime.getManifest().version;
  out.blockingWebRequestListener = hook;
  await tryit('self', async () => { const s = await chrome.management.getSelf(); return {installType: s.installType, mayDisable: s.mayDisable, enabled: s.enabled}; });
  await tryit('managed', () => chrome.storage.managed.get());
  await tryit('dnr', async () => { await chrome.declarativeNetRequest.updateDynamicRules({removeRuleIds: [1], addRules: [{id: 1, action: {type: 'block'}, condition: {urlFilter: '/dnr-blocked', resourceTypes: ['main_frame', 'xmlhttprequest']}}]}); return 'set'; });
  await tryit('fetchControl', async () => (await fetch('http://127.0.0.1:8000/plain')).status);
  const t = await chrome.tabs.create({url: 'http://127.0.0.1:8000/page.html', active: true});
  await new Promise(r => setTimeout(r, 4000));
  await tryit('capture', async () => { const d = await chrome.tabs.captureVisibleTab(t.windowId, {format: 'jpeg', quality: 40}); return d.slice(0, 23) + ' len ' + d.length; });
  for (const p of ['wr-blocked', 'dnr-blocked', 'plain']) {
    await tryit('nav_' + p, async () => { const n = await chrome.tabs.create({url: 'http://127.0.0.1:8000/' + p}); await new Promise(r => setTimeout(r, 2500)); const g = await chrome.tabs.get(n.id); return g.title + ' | ' + g.url + ' | ' + g.status; });
  }
  await fetch('http://127.0.0.1:8000/report', {method: 'POST', body: JSON.stringify(out)});
}
chrome.runtime.onInstalled.addListener(probe);
chrome.runtime.onStartup.addListener(probe);
