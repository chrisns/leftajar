// Usage: node scripts/browser.ts [--keep directory]     About six minutes. Not between 23:00 and 04:00: fun is shut then in any rules.
// The joined extension in Playwright's Chromium, with the real family server and made-up sites, all on this computer.
// --keep writes pictures of what a child sees.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:https';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleRules } from '@leftajar-next/contract/example';
import { createHttpServer } from '@leftajar-next/control';
import { chromium, type BrowserContext, type Page, type Worker } from 'playwright';
import { draftOf, openHome } from '../test/home.ts';
import { buildJoined } from './build.ts';

const { keep } = parseArgs({ options: { keep: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
const work = mkdtempSync(path(tmpdir(), 'leftajar-enforce-browser-'));
const [out, profile] = [path(work, 'built'), path(work, 'profile')];
const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
async function until<T>(what: string, seconds: number, look: () => T | Promise<T>): Promise<NonNullable<T>> {
  for (const end = Date.now() + seconds * 1000; ;) {
    const found = await look();
    if (found) return found;
    if (Date.now() > end) throw new Error('Never happened: ' + what);
    await pause(200);
  }
}
let failed = 0;
async function check(what: string, job: () => unknown): Promise<void> {
  try { const found = await job(); if (found === false) throw new Error('was false'); console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : '')); }
  catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).split('\n')[0]); }
}
const equal = (found: unknown, wanted: unknown): void => { if (JSON.stringify(found) !== JSON.stringify(wanted)) throw new Error('found ' + JSON.stringify(found) + ', wanted ' + JSON.stringify(wanted)); };

// ---- The sites ----
/** Moving pictures that reach a <video> through WebRTC, as a streamed game's do, sent from this same page. */
const stream = `<style>body{margin:0;background:#000}video{width:100vw;height:80vh}</style><div id=stage><video id=v muted autoplay playsinline></video></div><script>
const c=document.createElement('canvas'),d=c.getContext('2d');c.width=640;c.height=360;let n=0;setInterval(()=>{d.fillStyle='hsl('+(n++%360)+' 70% 45%)';d.fillRect(0,0,640,360);d.fillStyle='#fff';d.font='40px sans-serif';d.fillText('Race '+n,40,180)},40);
(async()=>{const a=new RTCPeerConnection(),b=new RTCPeerConnection();a.onicecandidate=e=>b.addIceCandidate(e.candidate);b.onicecandidate=e=>a.addIceCandidate(e.candidate);b.ontrack=e=>{v.srcObject=new MediaStream([e.track]);v.play()};
c.captureStream(25).getTracks().forEach(t=>a.addTrack(t));await a.setLocalDescription(await a.createOffer());await b.setRemoteDescription(a.localDescription);await b.setLocalDescription(await b.createAnswer());await a.setRemoteDescription(b.localDescription);})();
addEventListener('beforeunload',e=>{e.preventDefault()});</script>`;
const plain = `<video id=v muted autoplay playsinline width=320></video><script>const c=document.createElement('canvas'),d=c.getContext('2d');let n=0;setInterval(()=>{d.fillStyle='hsl('+(n++%360)+' 70% 45%)';d.fillRect(0,0,300,150)},40);v.srcObject=c.captureStream(25);v.play()</script>`;
const essay = '<h1>My work</h1><textarea id=t rows=6 cols=60></textarea>';
const body = (host: string): string => (host.startsWith('cloudgame.') ? stream : host.endsWith('youtube.com') ? plain : essay);
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', path(work, 'k'), '-out', path(work, 'c'), '-days', '2', '-subj', '/CN=made-up'], { stdio: 'ignore' });
const sites = createServer({ key: readFileSync(path(work, 'k')), cert: readFileSync(path(work, 'c')) }, (request, reply) => {
  const host = request.headers.host ?? '';
  reply.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>Page at ' + host + '</title>' + body(host));
});
await new Promise<void>((done) => { sites.listen(0, '127.0.0.1', done); });

// ---- Home ----
const home = await openHome(Date.now);
const heard: { name: string; at: number }[] = [];
const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: (request) => { heard.push({ name: new URL(request.url).pathname.slice(5), at: Date.now() }); return home.family.fetch(request); } });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const origin = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
const alex = await home.parent();
const control = async () => (await alex('control', {})).children[0]!;
const all = { funOpens: '04:00', laptopOpens: null };
let version = 0;
/** All day long, with this many minutes of fun. */
async function rules(funMinutes: number): Promise<void> {
  const day = { ...all, funMinutes };
  const night = { funCloses: '23:59', laptopCloses: null };
  await alex('saveRules', { childId: 'child-1', basedOn: version, from: 'today', draft: { ...draftOf(exampleRules.juniper), days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } });
  version += 1;
}
let orders = 0;
const press = (what: Parameters<typeof alex<'press'>>[1]['press']) => alex('press', { childId: 'child-1', id: 'order-' + (orders += 1), press: what }).then(() => 'order-' + orders);
const [stopNow, takeBack] = [() => press({ kind: 'stop-fun', inMinutes: 0, forMinutes: 30 }), (orderId: string) => alex('takeBack', { childId: 'child-1', orderId })];

// ---- The browser ----
const open = async (): Promise<BrowserContext> => {
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
    args: ['--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768',
      `--host-resolver-rules=MAP *:443 127.0.0.1:${(sites.address() as AddressInfo).port}`],
  });
  context.on('page', (page) => { page.on('dialog', (dialog) => { asked += 1; void dialog.dismiss().catch(() => undefined); }); });
  return context;
};
let asked = 0;
async function worker(): Promise<Worker> {
  return until('the worker', 15, async () => {
    for (const found of context.serviceWorkers().toReversed()) if (await Promise.race([found.evaluate(() => typeof chrome.alarms).catch(() => ''), pause(500)]) === 'object') return found;
    return null;
  });
}
const saved = async <T>(key: string): Promise<T> => (await worker()).evaluate(async (k) => (await chrome.storage.local.get(k))[k], 'enforce.' + key) as Promise<T>;
/** Chrome would call a child with a controller idle, so the script says which. */
const somebodyThere = async (state: 'active' | 'idle'): Promise<void> => (await worker()).evaluate((s) => chrome.storage.session.set({ testIdle: s }), state);
/** Fun seconds so far: those home knows and those still here. */
async function fun(as: 'fun' | 'school' = 'fun'): Promise<number> {
  const [used, unsent, notes] = [await saved<{ funSeconds: number }[]>('used'), await saved<{ as: string; seconds: number }[]>('unsent'), await saved<{ as: string; ms: number }[]>('notes')];
  const here = (unsent ?? []).filter((m) => m.as === as).reduce((s, m) => s + m.seconds, 0) + (notes ?? []).filter((m) => m.as === as).reduce((s, m) => s + m.ms / 1000, 0);
  return here + (as === 'fun' ? used?.at(-1)?.funSeconds ?? 0 : 0);
}
/** What was added in this many seconds, looking at both ends. */
async function costOf(seconds: number, as: 'fun' | 'school' = 'fun'): Promise<number> {
  const look = async (): Promise<void> => { await (await worker()).evaluate(() => chrome.alarms.create('enforce-next', { when: Date.now() + 50 })); await pause(2000); };
  await look();
  const before = await fun(as);
  await pause(seconds * 1000 - 2000);
  await look();
  return Math.round(await fun(as) - before);
}
const near = (found: number, wanted: number): string => { if (Math.abs(found - wanted) > 3) throw new Error(`${found} s, wanted about ${wanted}`); return found + ' s'; };

type Node = { nodeName: string; nodeValue: string; backendNodeId: number; children?: Node[]; shadowRoots?: Node[]; attributes?: string[] };
const kids = (n: Node): Node[] => [...(n.shadowRoots ?? []), ...(n.children ?? [])];
const text = (n: Node): string => (n.nodeName === '#text' ? n.nodeValue : kids(n).map(text).filter(Boolean).join(' | '));
const find = (n: Node, fits: (n: Node) => boolean): Node | null => { if (fits(n)) return n; for (const k of kids(n)) { const f = find(k, fits); if (f) return f; } return null; };
/** Our boxes are closed to the page and to Playwright, so they are read through Chrome's own tools. */
async function ours(page: Page, name: string): Promise<Node | null> {
  const session = await page.context().newCDPSession(page);
  try { return find((await session.send('DOM.getDocument', { depth: -1, pierce: true })).root as Node, (n) => n.nodeName === name.toUpperCase()); } finally { await session.detach(); }
}
const reads = async (page: Page, name: string): Promise<string> => { const n = await ours(page, name).catch(() => null); return n ? text(n) : ''; };
/** A real press of the mouse in the middle of one of our buttons. */
async function pressOurs(page: Page, name: string, label: string): Promise<void> {
  const button = find((await ours(page, name))!, (n) => n.nodeName === 'BUTTON' && text(n) === label);
  if (!button) throw new Error('No button ' + label);
  const session = await page.context().newCDPSession(page);
  const { model } = await session.send('DOM.getBoxModel', { backendNodeId: button.backendNodeId });
  await session.detach();
  const [x1, y1, , , x2, y2] = model.content as [number, number, number, number, number, number];
  await page.mouse.click((x1 + x2) / 2, (y1 + y2) / 2);
}
const cover = (page: Page): Promise<string> => reads(page, 'leftajar-cover');
const shot = async (page: Page, name: string): Promise<void> => { if (keep) await page.screenshot({ path: path(keep, name + '.png') }); };
const go = async (page: Page, url: string): Promise<string> => { await page.goto(url).catch(() => undefined); await pause(700); return page.url(); };
const isNotOpen = (url: string): boolean => url.includes('/not-open.html#');

const [cloudgame, doc, hamsters, tube, bitesize, childline] = ['https://cloudgame.example/game/race', 'https://docs.google.com/document/d/castles/edit', 'https://hamsters.example/care', 'https://www.youtube.com/', 'https://www.bbc.co.uk/bitesize/', 'https://www.childline.org.uk/'];
await buildJoined(out, 'chrome.idle.queryState = async () => (await chrome.storage.session.get("testIdle")).testIdle ?? "active";'
  // Chrome ends a worker that hangs and starts another. This one hangs again each time.
  + 'chrome.storage.local.get("testDead").then((s) => { if (s.testDead) for (;;); });');
let context = await open();
try {
  console.log('Chromium ' + (context.browser()?.version() ?? '?'));
  const base = new URL('.', (await worker()).url()).href;
  const page = context.pages()[0]!;
  await check('0.1 joins with our worker beside it, and before there are rules nothing is stopped', async () => {
    const { code } = await alex('makePairingCode', { childId: 'child-1' });
    const setup = await context.newPage();
    await setup.goto(base + 'setup.html');
    await setup.getByLabel('Server address').fill(origin);
    await setup.getByLabel('A name for this laptop').fill('Blue laptop');
    await setup.getByLabel('Code from the parent page').fill(code);
    await setup.getByRole('button', { name: 'We have read this' }).click();
    await setup.getByText('This laptop has joined').waitFor();
    for (const extra of context.pages()) if (extra !== page) await extra.close();
    equal([await go(page, cloudgame), await reads(page, 'leftajar-strip')], [cloudgame, '']);
  });
  await rules(60);
  await check('rules arrive while the child plays, and the strip shows what is left', () => until('the strip', 45, async () => (await reads(page, 'leftajar-strip')).includes('of fun left')).then(() => reads(page, 'leftajar-strip')));

  // ---- Counting ----
  await check('the stand-in stream really arrives through WebRTC', () => page.waitForFunction('v.readyState > 2 && v.videoWidth === 640 && v.srcObject.getTracks()[0].label !== "" && !v.paused', null, { timeout: 10_000 }).then(() => true));
  await somebodyThere('idle');
  await check('Cloudgame, muted, with Chrome saying nobody is there: counted', async () => near(await costOf(12), 12));
  await page.evaluate('v.pause()');
  await check('the same with the stream stopped: not counted', async () => near(await costOf(12), 0));
  await somebodyThere('active');
  await go(page, tube);
  const second = await context.newPage();
  await go(second, doc);
  await check('a silent video in a tab behind homework: homework', async () => near(await costOf(10), 0));
  await page.bringToFront();
  await check('floating above homework (picture-in-picture): counted', async () => {
    await page.evaluate('v.requestPictureInPicture()');
    await second.bringToFront();
    return near(await costOf(10), 10);
  });
  await page.bringToFront();
  await page.evaluate('document.exitPictureInPicture()').catch(() => undefined);
  await second.close();
  await check('two windows side by side, a muted video in one and homework in the other: fun, once', async () => {
    const [other] = await Promise.all([context.waitForEvent('page'), (await worker()).evaluate(async (url) => {
      const [first] = await chrome.windows.getAll();
      await chrome.windows.update(first!.id!, { left: 0, top: 0, width: 680, height: 700 });
      await chrome.windows.create({ url, left: 683, top: 0, width: 680, height: 700, focused: true });
    }, doc)]);
    await pause(1500);
    const cost = await costOf(10);
    await other.close();
    await (await worker()).evaluate(async () => { const [first] = await chrome.windows.getAll(); await chrome.windows.update(first!.id!, { left: 0, top: 0, width: 1366, height: 760 }); });
    return near(cost, 10);
  });

  // ---- The child's buttons ----
  await go(page, hamsters);
  await check('For school: free from the press on', async () => {
    await until('the buttons', 10, async () => (await reads(page, 'leftajar-strip')).includes('Just finding out'));
    await shot(page, 'strip');
    await page.evaluate(() => { const strip = document.querySelector('leftajar-strip')!; if (strip.shadowRoot) throw new Error('A page can see inside'); strip.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    await pressOurs(page, 'leftajar-strip', 'For school');
    await until('Finished', 5, async () => (await reads(page, 'leftajar-strip')).includes('Finished'));
    return 'fun ' + near(await costOf(8), 0);
  });
  await check('Finished ends it', async () => { await pressOurs(page, 'leftajar-strip', 'Finished'); await until('the buttons again', 5, async () => (await reads(page, 'leftajar-strip')).includes('Just finding out')); });

  // ---- Words over a full-screen game ----
  await go(page, cloudgame);
  await page.waitForFunction('v.readyState > 2');
  await page.evaluate('v.requestFullscreen()');
  await check('a note from a parent shows above a full-screen game, which stays full screen', async () => {
    await press({ kind: 'give', minutes: 5 });
    const said = await until('the note', 10, () => reads(page, 'leftajar-note'));
    await shot(page, 'full-screen-note');
    equal(await page.evaluate(() => [document.fullscreenElement?.tagName, document.querySelector('leftajar-note')?.matches(':popover-open'), document.querySelector('leftajar-strip') === null]), ['VIDEO', true, true]);
    return said;
  });
  await check('and so does a warning', async () => {
    const id = await press({ kind: 'stop-fun', inMinutes: 5, forMinutes: 30 });
    const said = await until('the warning', 15, async () => { const all = await reads(page, 'leftajar-note'); return all.includes('until fun closes') && all; });
    await takeBack(id);
    return said;
  });

  // ---- Stopping ----
  const typing = await context.newPage();
  await go(typing, hamsters);
  await typing.locator('#t').click();
  await typing.keyboard.type('Hamsters sleep all day');
  const homework = await context.newPage();
  await go(homework, doc);
  await homework.locator('#t').click();
  await homework.keyboard.type('The keep had four floors');
  await page.bringToFront();
  let stop = '';
  await check('Stop fun now: the game is left within seconds, with no "Leave site?" to say no to', async () => {
    const at = Date.now();
    stop = await stopNow();
    await until('it goes', 10, () => isNotOpen(page.url()));
    await page.getByText('A grown-up has stopped fun for now').waitFor({ timeout: 5000 });
    await shot(page, 'not-open');
    if (asked > 0) throw new Error('Chrome asked ' + asked + ' times');
    return ((Date.now() - at) / 1000).toFixed(1) + ' s';
  });
  await check('half-typed words are covered, kept and shown; homework is untouched', async () => {
    await typing.bringToFront();
    const words = await until('the cover', 10, () => cover(typing));
    await shot(typing, 'cover');
    await typing.mouse.click(60, 100);
    await typing.keyboard.type('XX');
    equal([await typing.locator('#t').inputValue(), words.includes('Your words are safe'), await cover(homework), await homework.locator('#t').inputValue()], ['Hamsters sleep all day', true, '', 'The keep had four floors']);
  });
  await check('a page that tears the cover down gets it back', async () => {
    await typing.evaluate(() => { document.querySelector('leftajar-cover')!.remove(); document.body.inert = false; });
    await pause(600);
    equal([await cover(typing) !== '', await typing.evaluate(() => document.body.inert)], [true, true]);
    await typing.evaluate(() => { const c = document.querySelector<HTMLElement>('leftajar-cover')!; c.style.setProperty('display', 'none', 'important'); const d = document.createElement('dialog'); d.id = 'theirs'; document.documentElement.append(d); d.showModal(); });
    await pause(600);
    equal(await typing.evaluate(() => document.elementFromPoint(300, 300)?.localName), 'leftajar-cover');
    await typing.evaluate(() => { document.querySelector('#theirs')!.remove(); });
  });
  await check('nothing new opens, and homework and help do', async () => {
    const more = await context.newPage();
    const found = [];
    for (const url of [cloudgame, tube, 'https://new.example/', doc, bitesize + 'x', childline]) found.push(isNotOpen(await go(more, url)));
    const spoken = await more.evaluate(() => document.querySelectorAll('leftajar-strip,leftajar-cover,leftajar-note').length);
    await more.close();
    equal([found, spoken], [[true, true, true, false, false, false], 0]);
  });
  await takeBack(stop);
  await check('taken back: the cover lifts, the words are there and can be added to; the game comes back by itself', async () => {
    await until('it lifts', 20, async () => await cover(typing) === '');
    await typing.bringToFront();
    await typing.locator('#t').press('End');
    await typing.keyboard.type(' and run all night');
    equal(await typing.locator('#t').inputValue(), 'Hamsters sleep all day and run all night');
    await page.bringToFront();
    await until('the game', 45, () => page.url() === cloudgame);
  });

  await check('My time: the child asks from it, with a reason, and reads the answer there', async () => {
    const mine = await context.newPage();
    await mine.goto(base + 'not-open.html');
    await mine.getByLabel('Say why, if you like').fill('one more race');
    await mine.getByRole('button', { name: 'Ask for 15 more minutes' }).click();
    const ask = await until('it reaches home', 10, async () => (await control()).asks[0]?.ask);
    await alex('answerAsk', { askId: ask.id, says: 'no', note: 'Tea is ready', minutes: null, open: null });
    await mine.getByText('Alex said not this time. Tea is ready').first().waitFor({ timeout: 20_000 });
    await shot(mine, 'my-time');
    await mine.close();
    equal(ask.words, 'one more race');
  });

  // ---- Dressed-up addresses ----
  const trick = await context.newPage();
  await check('shorts in every spelling, typed, linked to or slipped to inside the page: shut', async () => {
    for (const url of ['https://www.youtube.com/shorts/a', 'https://www.youtube.com/%73horts/a', 'https://m.youtube.com/x/..%2fshorts/a', 'https://www.youtube.com./shorts/a']) {
      await go(trick, url);
      await until(url, 5, async () => isNotOpen(trick.url()) || (await cover(trick)).includes('This site is closed'));
    }
    await go(trick, tube);
    equal(await cover(trick), '');
    await trick.evaluate(() => { history.pushState(0, '', '/shorts/abc'); });
    await until('the cover', 5, () => cover(trick));
    await trick.evaluate(() => { history.back(); });
    await until('it lifts', 5, async () => await cover(trick) === '');
  });
  await check('dressed up as homework, it costs fun like anything else', async () => {
    for (const url of ['https://www.bbc.co.uk/bitesize/..%2Fgames', 'https://docs.google.com.games.example/document/d/a', 'https://docs.google.com@new.example/document/d/a', 'https://new.example/?x=https://docs.google.com/document/d/a']) {
      await go(trick, url);
      await until(url, 5, async () => (await reads(trick, 'leftajar-strip')).includes('of fun left'));
    }
    await go(trick, bitesize + 'topics/z%20b');
    equal(await reads(trick, 'leftajar-strip'), '');
  });
  await trick.close();

  // ---- Our worker dead ----
  await page.bringToFront();
  await go(page, cloudgame);
  await check('0.1 still takes its pictures beside us', () => until('a minute at home', 75, () => heard.some((h) => h.name === 'sendMinute')).then(() => true));
  // The next whole minute of fun after about 45 seconds from now. Alex has given five of them.
  const left = Math.max(0, Math.ceil((await fun() + 45) / 60) * 60 - 5 * 60);
  await rules(left / 60);
  const stops = await until('new rules', 45, async () => {
    const held = await saved<{ version: number }[]>('rules');
    return held.some((r) => r.version === version) && held;
  }).then(async () => Date.now() + ((left + 5 * 60) - await fun()) * 1000);
  await pause(2500);
  await (await worker()).evaluate(() => chrome.storage.local.set({ testDead: true }));
  void (await worker()).evaluate(() => { for (;;); }).catch(() => undefined);
  await check('with our worker dead: a new fun page shuts itself, also one dressed up as homework; homework opens and stays', async () => {
    const more = await context.newPage();
    await go(more, doc);
    equal([more.url(), await cover(more)], [doc, '']);
    await go(more, 'https://new.example/');
    await until('it shuts', 15, async () => isNotOpen(more.url()) || await cover(more));
    // Chrome's list and the mark both take these for homework.
    for (const url of ['https://www.bbc.co.uk/bitesize/..%2Fgames', 'https://docs.google.com/document/d/%65/x/pub']) { await go(more, url); await until(url, 15, async () => isNotOpen(more.url()) || await cover(more)); }
    await go(more, doc);
    await pause(12_000);
    equal([more.url(), await cover(more)], [doc, '']);
    await more.close();
  });
  await check('the game keeps its own deadline', async () => {
    await page.bringToFront();
    if (page.url() !== cloudgame) throw new Error('it went too early');
    await until('it goes', Math.max(0, stops - Date.now()) / 1000 + 45, () => isNotOpen(page.url()));
    await page.getByText('Childline').waitFor({ timeout: 10_000 });
    await pause(1000);
    await shot(page, 'not-open-worker-dead');
    return ((Date.now() - stops) / 1000).toFixed(0) + ' s from the moment worked out here';
  });
  await check('and the half-typed page is covered with its words kept', async () => {
    await until('the cover', 45, () => cover(typing));
    equal(await typing.locator('#t').inputValue(), 'Hamsters sleep all day and run all night');
  });
  await check('homework never noticed', async () => { equal([await cover(homework), await homework.locator('#t').inputValue()], ['', 'The keep had four floors']); });

  // ---- The next morning, and our worker never starts ----
  await context.close();
  rmSync(path(profile, 'Default/Service Worker'), { recursive: true }); // Chrome keeps its own copy of the worker
  writeFileSync(path(out, 'worker.js'), 'throw new Error("broken on purpose");');
  context = await open();
  await check('the browser starts again and our worker never does: fun is shut, homework, sign-in and help are open', async () => {
    const more = context.pages()[0]!;
    const found = [];
    for (const url of [cloudgame, 'https://new.example/', 'https://www.youtube.com/shorts/a', doc, bitesize, 'https://accounts.google.com/signin', childline]) found.push(isNotOpen(await go(more, url)));
    equal(found, [true, true, true, false, false, false, false]);
    await go(more, cloudgame);
    await more.getByText('Leftajar is not answering').waitFor({ timeout: 10_000 });
    await shot(more, 'not-open-no-worker');
  });
  await check('nothing went wrong at home, and no help page was ever sent', async () => {
    equal(home.problems.map(String), []);
    await control();
    if (home.sent.some((s) => s.body.includes('childline'))) throw new Error('it was sent');
  });
} finally {
  await context.close().catch(() => undefined);
  sites.closeAllConnections(); sites.close();
  http.closeAllConnections(); http.close();
  await home.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exit(failed === 0 ? 0 : 1);
