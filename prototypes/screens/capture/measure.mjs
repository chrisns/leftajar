// Measures real captures in the cached Chromium: size, delay, what survives near-duplicate removal, and windows.
// Usage: node measure.mjs <output directory>     Desktop Chromium, not a Chromebook.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { article, chat, doc, scene, unkind } from './pages.mjs';

const out = process.argv[2] ?? 'measured';
mkdirSync(out, { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'leftajar-measure-'));
const probe = new URL('./probe', import.meta.url).pathname;
const context = await chromium.launchPersistentContext(work, {
  channel: 'chromium', headless: true, viewport: { width: 1366, height: 650 },
  args: ['--disable-extensions-except=' + probe, '--load-extension=' + probe],
});
const report = { version: context.browser()?.version() };
try {
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
  await worker.evaluate(() => chrome.alarms.clearAll());
  await worker.evaluate(() => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const bytes = (url) => Math.round((url.length - url.indexOf(',') - 1) * 0.75);
    const pixels = async (url, w, h) => {
      const image = await createImageBitmap(await (await fetch(url)).blob());
      const canvas = new OffscreenCanvas(w || image.width, h || Math.round(image.height * (w || image.width) / image.width));
      const c = canvas.getContext('2d', { willReadFrequently: true });
      c.imageSmoothingQuality = 'high';
      c.drawImage(image, 0, 0, canvas.width, canvas.height);
      return { canvas, c };
    };
    const grey = ({ canvas, c }) => { const d = c.getImageData(0, 0, canvas.width, canvas.height).data; return Float32Array.from({ length: d.length / 4 }, (_, i) => 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]); };
    const dhash = async (url, n) => { const g = grey(await pixels(url, n + 1, n)); const bits = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) bits.push(g[y * (n + 1) + x] > g[y * (n + 1) + x + 1] ? 1 : 0); return bits; };
    const apart = (a, b) => a.reduce((sum, bit, i) => sum + (bit !== b[i] ? 1 : 0), 0);
    globalThis.probe = {
      async snap(quality = 60) { await wait(600); const began = performance.now(); const url = await chrome.tabs.captureVisibleTab({ format: 'jpeg', quality }); return { url, ms: performance.now() - began, bytes: bytes(url) }; },
      async sizes() {
        const found = {};
        for (const q of [90, 60, 40]) { const s = await this.snap(q); found['jpeg' + q] = s.bytes; found.captureMs = Math.round(s.ms); }
        const best = (await this.snap(90)).url;
        for (const [w, q] of [[0, 0.6], [0, 0.4], [1024, 0.5], [800, 0.5]]) {
          const began = performance.now();
          const blob = await (await pixels(best, w)).canvas.convertToBlob({ type: 'image/webp', quality: q });
          found['webp' + (w || 'Full') + '_' + q * 100] = blob.size; found.webpMs = Math.round(performance.now() - began);
        }
        return found;
      },
      async compare(a, b) {
        const [h8a, h8b, h16a, h16b] = await Promise.all([dhash(a, 8), dhash(b, 8), dhash(a, 16), dhash(b, 16)]);
        const [ga, gb] = [grey(await pixels(a)), grey(await pixels(b))];
        const width = (await pixels(a)).canvas.width; const tile = 32; const tiles = new Map(); let changed = 0;
        for (let i = 0; i < ga.length; i++) if (Math.abs(ga[i] - gb[i]) > 40) { changed++; const k = Math.floor((i % width) / tile) + ',' + Math.floor(i / width / tile); tiles.set(k, (tiles.get(k) ?? 0) + 1); }
        return { dhash64: apart(h8a, h8b), dhash256: apart(h16a, h16b), changedPixels: changed, changedPercent: +(100 * changed / ga.length).toFixed(3), tilesOver20px: [...tiles.values()].filter((n) => n > 20).length };
      },
    };
  });
  const page = await context.newPage();
  let html = '';
  await context.route('https://page.example/**', (route) => route.fulfill({ contentType: 'text/html', body: html })); // about:blank cannot be captured
  const show = async (next) => { html = next; await page.goto('https://page.example/'); await page.bringToFront(); await page.waitForTimeout(300); };
  const snap = (quality) => worker.evaluate((q) => globalThis.probe.snap(q), quality);

  // 1. Sizes
  report.sizes = {};
  const pages = { doc: doc({ extra: [unkind] }), chat: chat(), article, game: scene(3), video: scene(9, 4) };
  for (const [w, h] of [[1366, 650], [1920, 960]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const [name, html] of Object.entries(pages)) { await show(html); report.sizes[w + ' ' + name] = await worker.evaluate(() => globalThis.probe.sizes()); }
    for (const url of ['https://en.wikipedia.org/wiki/Volcano', 'https://www.bbc.co.uk/bitesize/primary', 'https://spaceplace.nasa.gov/volcanoes2/en/']) {
      try { await page.goto(url, { timeout: 25_000 }); await page.waitForTimeout(1500); report.sizes[w + ' ' + new URL(url).host] = await worker.evaluate(() => globalThis.probe.sizes()); }
      catch (error) { report.sizes[w + ' ' + url] = String(error).slice(0, 90); }
    }
    await page.goto('about:blank');
  }
  await page.setViewportSize({ width: 1366, height: 650 });

  // 2. Near-duplicates. Each pair is what two pictures a minute apart might hold.
  const pairs = {
    'same page, untouched': [doc(), doc()],
    'only the text cursor blinked': [doc(), doc({ caret: true })],
    'one word typed': [doc(), doc({ typed: 1 })],
    'twenty words typed': [doc(), doc({ typed: 20 })],
    'ONE UNKIND COMMENT ADDED': [doc(), doc({ extra: [unkind] })],
    'one-word comment added': [doc(), doc({ extra: ['Loser'] })],
    'comment replaced by another of like length': [doc({ extra: ['Your project is lovely and we all want you in our group.'] }), doc({ extra: [unkind] })],
    'comment panel opened': [doc({ panel: false }), doc()],
    'page scrolled by six lines': [doc(), doc({ scroll: 6 })],
    'one new chat message': [chat(), chat(['You are so annoying'])],
    'video, one minute on': [scene(9, 4), scene(19, 4)],
    'doc to chat': [doc(), chat()],
  };
  report.pairs = {};
  for (const [name, [a, b]] of Object.entries(pairs)) {
    await show(a); const one = await snap(60); await show(b); const two = await snap(60);
    report.pairs[name] = await worker.evaluate(([x, y]) => globalThis.probe.compare(x, y), [one.url, two.url]);
  }
  await show(doc({ extra: [unkind] }));
  for (const [name, w, q] of [['full-60', 0, 0], ['webp-1024', 1024, 0.5], ['webp-800', 800, 0.5]]) {
    const best = (await snap(w ? 90 : 60)).url;
    const data = w ? await worker.evaluate(async ([url, width, quality]) => {
      const image = await createImageBitmap(await (await fetch(url)).blob());
      const canvas = new OffscreenCanvas(width, Math.round(image.height * width / image.width)); const c = canvas.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(image, 0, 0, canvas.width, canvas.height);
      const back = new OffscreenCanvas(canvas.width, canvas.height); const b = back.getContext('2d'); b.drawImage(await createImageBitmap(await canvas.convertToBlob({ type: 'image/webp', quality })), 0, 0);
      const raw = new Uint8Array(await (await back.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (const n of raw) s += String.fromCharCode(n); return 'data:image/png;base64,' + btoa(s);
    }, [best, w, q]) : best;
    writeFileSync(join(out, name + (w ? '.png' : '.jpg')), Buffer.from(data.split(',')[1], 'base64'));
  }

  // 3. Quota and windows
  report.windows = await worker.evaluate(async () => {
    const found = {};
    const go = async (id, extra = {}) => { const began = performance.now(); return Promise.race([
      chrome.tabs.captureVisibleTab(id, { format: 'jpeg', quality: 40, ...extra }).then((u) => 'picture ' + Math.round(performance.now() - began) + ' ms', (e) => 'refused: ' + e.message),
      new Promise((done) => setTimeout(() => done('no answer in 6 s'), 6000))]); };
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const first = (await chrome.windows.getLastFocused()).id;
    const second = (await chrome.windows.create({ url: 'data:text/html,<body style="background:tomato"><h1>second', focused: true })).id;
    await wait(1500);
    found['data: page in second window'] = await go(second);
    const [t] = await chrome.tabs.query({ windowId: second }); await chrome.tabs.update(t.id, { url: 'https://example.com/' }); await wait(2500);
    found['three calls at once over two windows'] = await Promise.all([go(first), go(second), go(first)]);
    await wait(1500);
    found['first window, not focused'] = await go(first);
    for (const state of ['minimized']) { const w = await chrome.windows.update(second, { state }).catch((e) => e.message); await wait(1500); found['second window ' + (w.state ?? w)] = await go(second); }
    await chrome.windows.update(second, { state: 'normal' }); await wait(1200);
    const other = await chrome.tabs.create({ windowId: second, url: 'chrome://version', active: true }); await wait(1500);
    found['chrome:// page'] = await go(second);
    await chrome.tabs.update(other.id, { url: 'https://example.com/?right' }); await wait(2500);
    if (chrome.tabs.createSplit) {
      const tabs = await chrome.tabs.query({ windowId: second });
      found.split = await chrome.tabs.createSplit(tabs.slice(0, 2).map((x) => x.id)).then((id) => 'made ' + id, (e) => 'failed: ' + e.message);
      await wait(1500);
      const now = await chrome.tabs.query({ windowId: second });
      found['split tabs'] = now.map((x) => ({ active: x.active, split: x.splitViewId, width: x.width }));
      const url = await chrome.tabs.captureVisibleTab(second, { format: 'png' }).catch((e) => e.message);
      if (url.startsWith('data:')) { const image = await createImageBitmap(await (await fetch(url)).blob()); found['split picture width'] = image.width; } else found['split picture'] = url;
    } else found.split = 'createSplit not in this build';
    await chrome.windows.remove(second);
    return found;
  });

  // 4. Picture-in-picture
  await show('<title>Clip</title><body style="background:#fff"><video muted autoplay width=640 height=360></video><button>go</button><script>const c=document.createElement("canvas");c.width=640;c.height=360;const x=c.getContext("2d");setInterval(()=>{x.fillStyle="hsl("+Date.now()/20%360+" 80% 50%)";x.fillRect(0,0,640,360)},50);const v=document.querySelector("video");v.srcObject=c.captureStream();document.querySelector("button").onclick=()=>v.requestPictureInPicture().then(()=>document.title="popped",(e)=>document.title="failed "+e.message)</script>');
  await page.waitForTimeout(600); await page.click('button'); await page.waitForTimeout(1200);
  report.pip = { result: await page.title() };
  writeFileSync(join(out, 'pip.jpg'), Buffer.from((await snap(60)).url.split(',')[1], 'base64'));

  // 5. A burst: the cost of one picture on a desktop computer, twelve in a row
  await show(doc());
  const burst = []; for (let i = 0; i < 12; i++) burst.push(Math.round((await snap(60)).ms));
  report.burstMs = burst;
} finally {
  writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 1));
  await context.close();
  rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}
console.log(JSON.stringify(report, null, 1));
