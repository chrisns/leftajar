// Way 1: put the screen back together from a picture of each Chrome window. No click, no prompt.
import { arrange, pageArea, splitPartner } from './layout.js';
import { isPrivate } from './private.js';

const types = ['normal', 'popup', 'app', 'panel', 'devtools']; // Chrome's page says apps are left out unless asked for. Chromium 151 listed them anyway. Ask.
const gapMs = 550;      // captureVisibleTab allows two a second for the whole extension.
const mostWindows = 8;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const soon = (promise, ms, otherwise) => Promise.race([promise.catch(() => otherwise), wait(ms).then(() => otherwise)]);

/** One wording for help sites, pages still loading, and pictures that failed, so the box never says which it was. */
export const plain = 'Not pictured';

const systemPages = [
  [/^chrome:\/\/(os-)?settings/, 'Settings'], [/^chrome:\/\/file-manager/, 'Files'], [/^chrome:\/\/camera-app/, 'Camera'],
  [/^chrome-untrusted:\/\/(terminal|crosh)/, 'Terminal'], [/^chrome:\/\/media-app/, 'Gallery'], [/^chrome:\/\/help-app/, 'Explore'],
  [/^devtools:/, 'Developer tools'], [/^chrome:\/\/(newtab|new-tab-page)/, 'New tab'], [/^https:\/\/chromewebstore\.google\.com/, 'Chrome Web Store'],
  [/^(chrome|chrome-untrusted|about):/, 'A Chrome page'], [/^chrome-extension:/, 'An extension page'], [/^file:/, 'A saved file'],
];
const systemName = (url) => systemPages.find(([pattern]) => pattern.test(url))?.[1] ?? null;

export async function look() {
  const [windows, displays] = await Promise.all([chrome.windows.getAll({ populate: true, windowTypes: types }), chrome.system.display.getInfo()]);
  return { windows, displays };
}

/** Windows whose page says it is hidden. A system page cannot be asked. */
export async function hiddenWindows(windows) {
  const found = await Promise.all(windows.map(async (w) => {
    const tab = w.tabs.find((t) => t.active);
    if (!tab || w.state === 'minimized' || systemName(tab.url ?? '')) return null;
    const said = await soon(chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => document.visibilityState }), 500, null);
    return said?.[0]?.result === 'hidden' ? w.id : null;
  }));
  return new Set(found.filter((id) => id !== null));
}

/** True if the tab, or any frame inside it, is a help site. If Chrome cannot say, treat it as one. */
export async function tabIsPrivate(tab) {
  if (isPrivate(tab.url ?? '') || isPrivate(tab.pendingUrl ?? '')) return true;
  const frames = await soon(chrome.webNavigation.getAllFrames({ tabId: tab.id }), 500, undefined);
  return frames === undefined || (frames ?? []).some((f) => isPrivate(f.url));
}

async function shoot(win) {
  const tab = win.tabs.find((t) => t.active);
  if (!tab) return { label: plain };
  const system = systemName(tab.url ?? '');
  if (await tabIsPrivate(tab)) return { label: plain };
  if (system && !tab.url.startsWith('file:')) return { label: system + ' (cannot be pictured)', title: tab.title };
  if (tab.status !== 'complete') return { label: plain };
  const began = performance.now();
  const take = () => chrome.tabs.captureVisibleTab(win.id, { format: 'jpeg', quality: 70 });
  let error;
  const url = await take().catch(async (e) => {
    if (!String(e).includes('PER_SECOND')) { error = String(e); return null; }
    await wait(1100); // Something else in the extension used this second's two.
    return take().catch((again) => { error = String(again); return null; });
  });
  // The page may have changed while the picture was taken. If so the picture could be of either page: throw it away.
  const after = await chrome.tabs.get(tab.id).catch(() => null);
  if (!url || !after?.active || after.windowId !== win.id || after.url !== tab.url || after.status !== 'complete' || await tabIsPrivate(after)) {
    return { label: plain, error };
  }
  return { url, title: after.title, address: new URL(after.url).origin + new URL(after.url).pathname, ms: Math.round(performance.now() - began) };
}

export async function rebuild(order) {
  const began = Date.now();
  const { windows, displays } = await look();
  const placed = arrange({ displays, windows, order, hidden: await hiddenWindows(windows) });
  const shots = new Map();
  let last = 0;
  for (const win of placed.filter((w) => w.seen === 'on show')) {
    if (shots.size >= mostWindows) { shots.set(win.id, { label: plain }); continue; }
    await wait(Math.max(0, last + gapMs - Date.now()));
    last = Date.now();
    shots.set(win.id, await shoot(win));
  }

  const notes = [];
  const box = (w) => [w.left, w.top, w.width, w.height, w.state].join();
  const now = new Map((await chrome.windows.getAll({ windowTypes: types })).map((w) => [w.id, box(w)]));
  if (now.size !== windows.length || windows.some((w) => now.get(w.id) !== box(w))) notes.push('Windows were moved, opened or closed during the picture.');
  if (!windows.some((w) => w.focused) && await chrome.idle.queryState(60) === 'active') {
    notes.push('Something that is not a Chrome window may have been in front. It cannot be seen from here.');
  }
  if (placed.some((w) => w.seen === 'on show' && !w.orderKnown)) notes.push('Which window was in front is partly a guess.');

  const list = [];
  for (const w of placed) {
    const shot = shots.get(w.id);
    const tab = w.tabs.find((t) => t.active);
    if (!shot && (!tab || await tabIsPrivate(tab))) continue; // A gap in the list would give a help site away. Leave it out.
    // The other half of a split window cannot be pictured, but its name can be given, unless it is a help site.
    const partner = splitPartner(w);
    const beside = shot?.url && partner && !(await tabIsPrivate(partner)) ? partner.title : undefined;
    list.push({ type: w.type, beside, seen: w.seen, showing: w.showing, left: w.left, top: w.top, width: w.width, height: w.height,
      title: shot ? shot.title ?? null : tab.title, pictured: !!shot?.url, label: shot?.label ?? null, error: shot?.error, ms: shot?.ms });
  }
  const pictures = [];
  for (const display of displays) pictures.push({ source: 'rebuilt', display: display.id, ...(await draw(display, placed, shots)) });
  return { way: 'rebuild', at: began, tookMs: Date.now() - began, displays: displays.length, windows: list, notes, pictures };
}

async function draw(display, placed, shots) {
  const { bounds, workArea } = display;
  const scale = Math.min(1, 1366 / bounds.width);
  const canvas = new OffscreenCanvas(Math.round(bounds.width * scale), Math.round(bounds.height * scale));
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  c.translate(-bounds.left, -bounds.top);
  c.textBaseline = 'middle';
  const text = (words, x, y, width, size, colour) => {
    c.save(); c.beginPath(); c.rect(x, y - size, width, size * 2); c.clip();
    c.fillStyle = colour; c.font = size + 'px sans-serif'; c.fillText(words, x, y); c.restore();
  };
  const grey = (r, words) => {
    c.fillStyle = '#c9ccd1'; c.fillRect(r.left, r.top, r.width, r.height);
    c.save(); c.beginPath(); c.rect(r.left, r.top, r.width, r.height); c.clip();
    c.strokeStyle = '#bbbfc5'; c.lineWidth = 2; c.beginPath();
    for (let x = r.left - r.height; x < r.left + r.width; x += 24) { c.moveTo(x, r.top + r.height); c.lineTo(x + r.height, r.top); }
    c.stroke(); c.restore();
    text(words, r.left + 14, r.top + r.height / 2, r.width - 20, 16, '#3c4043');
  };
  grey(bounds, '');
  c.fillStyle = '#e8eaed'; c.fillRect(workArea.left, workArea.top, workArea.width, workArea.height);
  if (workArea.height < bounds.height) text('Shelf and system bars: cannot be pictured', bounds.left + 14, workArea.top > bounds.top ? bounds.top + 12 : bounds.top + bounds.height - 14, bounds.width, 13, '#3c4043');

  for (const w of placed.filter((p) => p.seen === 'on show').reverse()) {
    const shot = shots.get(w.id);
    const page = pageArea(w);
    c.fillStyle = '#fff'; c.fillRect(w.left, w.top, w.width, w.height);
    if (page.top - w.top > 16) text(shot.title ?? '', w.left + 14, w.top + Math.min(20, (page.top - w.top) / 2), w.width - 28, 13, '#3c4043');
    if (page.width < w.width) {
      const beside = splitPartner(w);
      const besideName = beside ? 'The other half of a split window (cannot be pictured)' : 'A side panel (cannot be pictured)';
      const left = page.left > w.left ? w.left : page.left + page.width;
      if (beside || page.rough) grey({ left, top: page.top, width: w.width - page.width, height: page.height }, besideName);
    }
    if (shot.url) {
      const image = await createImageBitmap(await (await fetch(shot.url)).blob());
      c.drawImage(image, page.left, page.top, page.width, page.height);
      image.close();
    } else grey(page, shot.label);
    c.strokeStyle = '#5f6368'; c.lineWidth = 1; c.strokeRect(w.left + 0.5, w.top + 0.5, w.width - 1, w.height - 1);
  }
  const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.6 });
  return { width: canvas.width, height: canvas.height, bytes: blob.size, image: await dataUrl(blob) };
}

export async function dataUrl(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return 'data:' + blob.type + ';base64,' + btoa(binary);
}
