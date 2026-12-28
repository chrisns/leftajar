// Runs both ways in the cached Playwright Chromium, headless, with pages served in process and no port.
//   node desktop-capture/try.mjs [output directory]
// The shared screen is Chromium's own FAKE test pattern. The real screen of the computer running this is never captured: do not remove the fake flags.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const out = process.argv[2] ?? new URL('./shots', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const extension = new URL('./extension', import.meta.url).pathname;
const report = {};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const save = (name, picture) => picture && writeFileSync(join(out, name + '.webp'), Buffer.from(picture.image.split(',')[1], 'base64'));
const brief = (m) => ({ tookMs: m.tookMs, displays: m.displays, notes: m.notes, windows: m.windows?.map((w) => [w.type, w.seen, w.pictured ? 'pictured' : w.label, w.title, w.error].filter(Boolean).join(' | ')), pictures: m.pictures.map((p) => p.width + 'x' + p.height + ' ' + p.bytes + ' bytes') });

async function open({ surface = 'monitor', answer = '', screens = '{0,0 1366x768}', extra = [], profile }, body) {
  const work = profile ?? mkdtempSync(join(tmpdir(), 'leftajar-desktop-'));
  const context = await chromium.launchPersistentContext(work, {
    channel: 'chromium', headless: true, viewport: null,
    args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension, '--screen-info=' + screens, '--window-size=1366,720', '--host-resolver-rules=MAP * ~NOTFOUND', ...extra,
      '--use-fake-device-for-media-stream=display-media-type=' + surface, '--use-fake-ui-for-media-stream' + answer],
  });
  try {
    await context.route(/^https?:/, (route) => {
      const { hostname } = new URL(route.request().url());
      const hue = [...hostname].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 360, 7);
      return route.fulfill({ contentType: 'text/html', body: '<title>' + hostname + '</title><body style="margin:0;height:100vh;background:hsl(' + hue + ' 70% 80%);font:40px sans-serif;border:12px solid hsl(' + hue + ' 70% 40%);box-sizing:border-box;padding:20px">' + hostname
        + (hostname === 'framed.example' ? '<iframe src="https://www.childline.org.uk/chat"></iframe>' : '') });
    });
    const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker', { timeout: 15_000 });
    await wait(500);
    report.version = context.browser()?.version();
    return await body(context, worker);
  } finally { await context.close(); if (!profile) rmSync(work, { recursive: true, force: true }); }
}
/** Opens blank first, so Playwright is attached before the page loads. Headless Chromium ignores the size until asked again. */
async function make(context, worker, { url, type, state, ...place }) {
  const [page, id] = await Promise.all([context.waitForEvent('page'),
    worker.evaluate(async (o) => (await chrome.windows.create(o)).id, { url: 'about:blank', type, ...place })]);
  await page.goto(url);
  await worker.evaluate(async ([w, change]) => { await chrome.windows.update(w, change); await leftajar.used(w); await new Promise((d) => setTimeout(d, 300)); }, [id, state ? { state } : place]);
  return id;
}
const startPage = async (context, worker) => { const p = await context.newPage(); await p.goto(new URL('start.html', worker.url()).href); await p.waitForSelector('body[data-ready]'); return p; };
const press = async (p) => { await p.click('#start'); await p.waitForFunction(() => document.getElementById('said').textContent); return p.textContent('#said'); };
const tryFun = async (p) => { await p.goto('https://fun.example/').catch(() => {}); return p.url().startsWith('chrome-extension:') ? 'shut' : 'open'; };
const scenes = {
  async windows() {
    await open({}, async (context, worker) => {
      await context.pages()[0].goto('https://homework.example/essay?name=secret');
      const first = await worker.evaluate(async () => { const [w] = await chrome.windows.getAll(); await chrome.windows.update(w.id, { left: 0, top: 0, width: 1366, height: 700 }); await leftajar.used(w.id); return w.id; });
      report.fullPageAlone = brief(await worker.evaluate(() => leftajar.rebuild()));
      await make(context, worker, { url: 'https://chat.example/', left: 60, top: 80, width: 560, height: 420 });
      await make(context, worker, { url: 'https://popup.example/', type: 'popup', left: 420, top: 240, width: 500, height: 360 });
      await make(context, worker, { url: 'chrome://settings', left: 840, top: 60, width: 480, height: 300 });
      await make(context, worker, { url: 'https://www.childline.org.uk/', left: 840, top: 380, width: 480, height: 300 });
      await make(context, worker, { url: 'https://away.example/', state: 'minimized' });
      const busy = await worker.evaluate(() => leftajar.rebuild());
      report.sixWindows = brief(busy); save('six-windows', busy.pictures[0]);
      report.leaks = { address: JSON.stringify(busy).includes('secret'), helpSite: JSON.stringify(busy.windows).includes('childline') };
      // The big window last used: it should cover everything.
      await worker.evaluate((id) => leftajar.used(id), first);
      report.coveredByBig = brief(await worker.evaluate(() => leftajar.rebuild()));
      report.frameWithHelpSite = await worker.evaluate(async (id) => { const [t] = await chrome.tabs.query({ windowId: id, active: true }); await chrome.tabs.update(t.id, { url: 'https://framed.example/' }); await new Promise((d) => setTimeout(d, 1200)); return (await leftajar.rebuild()).windows.find((w) => w.width === 1366); }, first);
      report.quota = await worker.evaluate(async () => {
        const shoot = () => chrome.tabs.captureVisibleTab({ format: 'jpeg' }).then(() => 'picture', (e) => e.message);
        await new Promise((d) => setTimeout(d, 1500)); return Promise.all([shoot(), shoot(), shoot()]);
      });
      report.systemPageAlone = await worker.evaluate(async () => { const w = (await chrome.windows.getAll({ populate: true })).find((x) => x.tabs[0].url.startsWith('chrome://settings')); await new Promise((d) => setTimeout(d, 1500)); return chrome.tabs.captureVisibleTab(w.id).then(() => 'picture', (e) => e.message); });
    });
  },
  async split() {
    await open({}, async (context, worker) => {
      await context.pages()[0].goto('https://left.example/');
      const result = await worker.evaluate(async () => {
        const [w] = await chrome.windows.getAll({ populate: true });
        await chrome.windows.update(w.id, { left: 0, top: 0, width: 1366, height: 700 });
        const other = await chrome.tabs.create({ url: 'https://right.example/', active: false });
        await new Promise((d) => setTimeout(d, 800));
        const api = typeof chrome.tabs.createSplit;
        if (api !== 'function') return { api, splitViewId: w.tabs[0].splitViewId };
        const error = await chrome.tabs.createSplit([w.tabs[0].id, other.id]).then(() => null, (e) => e.message);
        await new Promise((d) => setTimeout(d, 800));
        const tabs = (await chrome.tabs.query({})).map((t) => ({ url: t.url, active: t.active, split: t.splitViewId, width: t.width, height: t.height }));
        return { api, error, tabs, minute: await leftajar.rebuild() };
      });
      if (result.minute) { save('split-view', result.minute.pictures[0]); result.minute = brief(result.minute); }
      report.split = result;
    });
  },
  async app() {
    // --app opens the same kind of window (type "app") as an installed web app. A real install was refused here as "kNotInstallable".
    await open({ extra: ['--app=https://sums.example/'] }, async (context, worker) => {
      await context.pages()[0].goto('https://sums.example/');
      await worker.evaluate(async () => { const [w] = await chrome.windows.getAll({ windowTypes: ['app'] }); await chrome.windows.update(w.id, { left: 500, top: 120, width: 700, height: 500 }); });
      await make(context, worker, { url: 'https://homework.example/', left: 0, top: 0, width: 1366, height: 700 });
      const minute = await worker.evaluate(async () => { const [w] = await chrome.windows.getAll({ windowTypes: ['app'] }); await leftajar.used(w.id); return leftajar.rebuild(); });
      save('app-window', minute.pictures[0]);
      report.app = { listedByDefault: await worker.evaluate(async () => (await chrome.windows.getAll()).map((w) => w.type)), ...brief(minute) };
    });
  },
  async twoScreens() {
    await open({ screens: '{0,0 1366x768}{1366,0 1024x768}' }, async (context, worker) => {
      await context.pages()[0].goto('https://homework.example/');
      await worker.evaluate(async () => { const [w] = await chrome.windows.getAll(); await chrome.windows.update(w.id, { left: 0, top: 0, width: 1366, height: 700 }); await leftajar.used(w.id); });
      await make(context, worker, { url: 'https://video.example/', left: 1420, top: 40, width: 800, height: 600 });
      const minute = await worker.evaluate(() => leftajar.rebuild());
      minute.pictures.forEach((p, i) => save('two-screens-' + (i + 1), p));
      report.twoScreens = { displays: await worker.evaluate(async () => (await chrome.system.display.getInfo()).map((d) => d.bounds)), ...brief(minute) };
    });
  },
  async share() {
    await open({}, async (context, worker) => {
      const r = report.share = {};
      const page = context.pages()[0];
      r.funBefore = await tryFun(page);
      const start = await startPage(context, worker);
      // No click: the timer outlives the click Playwright pretends when it runs code.
      r.askedWithNoClick = await worker.evaluate(() => new Promise((done) => setTimeout(async () => { const answer = await leftajar.share('ask'); await leftajar.share('stop'); done(answer); }, 7000)));
      r.said = await press(start);
      r.clickReachedHiddenPage = await start.getAttribute('#said', 'data-clicked');
      r.funWhileSharing = await tryFun(page);
      await wait(1500);
      const picture = await worker.evaluate(() => leftajar.stillPicture());
      save('shared-fake-pattern', picture.pictures[0]); r.picture = brief(picture);
      const help = await make(context, worker, { url: 'https://www.childline.org.uk/', left: 60, top: 80, width: 560, height: 420 });
      r.withHelpSiteOpen = brief(await worker.evaluate(() => leftajar.stillPicture()));
      await worker.evaluate((id) => chrome.windows.remove(id), help);
      await start.close();
      r.liveAfterStartPageClosed = await worker.evaluate(() => leftajar.share('status'));

      // Stop the worker for real, then wake it.
      const again = await startPage(context, worker);
      const boot = () => again.evaluate(() => chrome.runtime.sendMessage({ to: 'worker', type: 'boot' }));
      const first = await boot();
      const cdp = await context.newCDPSession(page);
      await page.goto('https://homework.example/');
      await cdp.send('ServiceWorker.enable');
      await cdp.send('ServiceWorker.stopAllWorkers');
      const browserCdp = await context.newCDPSession(again);
      await browserCdp.send('ServiceWorker.enable'); await browserCdp.send('ServiceWorker.stopAllWorkers');
      await wait(1500);
      r.workerReallyRestarted = (await boot()) !== first;
      r.shareAfterWorkerDeath = await again.evaluate(() => chrome.runtime.sendMessage({ to: 'offscreen', type: 'status' }));
      r.funAfterWorkerDeath = await tryFun(page);

      const tell = (to, type) => again.evaluate((m) => chrome.runtime.sendMessage(m), { to, type });
      await tell('offscreen', 'stop'); await tell('worker', 'share');
      r.funAfterStop = await tryFun(page);
      await press(again); r.funAfterSecondStart = await tryFun(page);
      await again.evaluate(() => chrome.offscreen.closeDocument()); await tell('worker', 'share');
      r.funAfterHiddenPageDies = await tryFun(page);
      r.homework = await page.goto('https://homework.example/').then(() => page.url());
    });
    await open({ surface: 'window' }, async (context, worker) => {
      // The real code asks for a whole screen and the fake picker obeys. So hand keep() a window directly, as if the child had picked one.
      const start = await startPage(context, worker);
      report.pickedAWindow = await start.evaluate(async () => { const s = await navigator.mediaDevices.getDisplayMedia({ video: true }); const track = s.getVideoTracks()[0]; const surface = track.getSettings().displaySurface; const { keep } = await import('./share.js'); return { surface, answer: await keep(s), track: track.readyState }; });
    });
    await open({}, async (context, worker) => {
      // A pretend 'ended' event, because the fake screen has no Stop button to press.
      const start = await startPage(context, worker);
      report.endedEvent = await start.evaluate(async () => { const { keep, onChange, status } = await import('./share.js'); const heard = []; onChange((w) => heard.push(w)); const s = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'monitor' } }); await keep(s); const before = status(); s.getVideoTracks()[0].dispatchEvent(new Event('ended')); return { before, heard, after: status() }; });
    });
    await open({ answer: '=deny' }, async (context, worker) => {
      const start = await startPage(context, worker);
      report.refused = { said: await press(start), fun: await tryFun(await context.newPage()), help: await context.pages()[0].goto('https://www.childline.org.uk/').then((x) => x.status()) };
    });
    const profile = mkdtempSync(join(tmpdir(), 'leftajar-desktop-'));
    report.restart = {};
    await open({ profile }, async (context, worker) => { const start = await startPage(context, worker); await press(start); report.restart.funBefore = await tryFun(context.pages()[0]); });
    await open({ profile }, async (context) => { report.restart.funAfterBrowserRestart = await tryFun(context.pages()[0]); });
    rmSync(profile, { recursive: true, force: true });
  },
};
for (const [name, run] of Object.entries(scenes)) {
  try { await run(); } catch (error) { report[name + 'Failed'] = String(error).split('\n').slice(0, 4).join(' '); }
}
rmSync(join(extension, '_metadata'), { recursive: true, force: true }); // Chromium leaves this in any extension it loads from a folder.
writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
