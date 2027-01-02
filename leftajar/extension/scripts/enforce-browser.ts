// Usage: node scripts/enforce-browser.ts [--keep directory] [--part name]     About six minutes. A part alone takes one or two, in a browser of its own,
// so that they can run side by side.
// The joined extension in Playwright's Chromium, with the real family server and made-up sites, all on this computer.
// --keep writes pictures of what a child sees.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import type { MinuteUpload, RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium, type BrowserContext, type Page, type Worker } from 'playwright';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { highOurs, cloudgamePage, openSites, pressOurs, reads } from './made-up.ts';
import { minuteNow } from './rig.ts';

const { keep, part } = parseArgs({ options: { keep: { type: 'string' }, part: { type: 'string' } } }).values;
const names = ['strip', 'buttons', 'clock', 'counting', 'floating', 'inside', 'blank', 'blank-homework', 'stopping', 'sound', 'pictures', 'tricks', 'dead', 'morning'] as const;
if (part === undefined) {
  const passed = names.map((name) => spawnSync(process.execPath, [import.meta.filename, '--part', name, ...(keep ? ['--keep', keep] : [])], { stdio: 'inherit' }).status === 0);
  process.exit(passed.every(Boolean) ? 0 : 1);
}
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
const plain = `<video id=v muted autoplay playsinline width=320></video><script>const c=document.createElement('canvas'),d=c.getContext('2d');let n=0;setInterval(()=>{d.fillStyle='hsl('+(n++%360)+' 70% 45%)';d.fillRect(0,0,300,150)},40);v.srcObject=c.captureStream(25);v.play()</script>`;
const essay = '<h1>My work</h1><textarea id=t rows=6 cols=60></textarea>';
// 10 pixels to the rem, as on YouTube: our boxes must not take their size from it.
const small = '<style>html{font-size:62.5%}</style>';
// Tones. The first is from a player, the second made by the page itself, as a game's is, with nothing in it that can be paused.
const tone = (to: string): string => `{const a=new AudioContext(),o=a.createOscillator();o.start();${to}}`;
const player = '<video id=m loop></video><script>' + tone('const d=a.createMediaStreamDestination();o.connect(d);const c=document.createElement("canvas"),g=c.getContext("2d");let n=0;setInterval(()=>{g.fillStyle="hsl("+(n++%360)+" 70% 45%)";g.fillRect(0,0,300,150)},200);m.srcObject=new MediaStream([...d.stream.getTracks(),...c.captureStream(5).getTracks()]);m.play();') + '</script>';
const sounds: Record<string, string> = { 'radio.example': player, 'beeps.example': '<script>' + tone('o.connect(a.destination);') + '</script>', 'embeds.example': '<iframe allow="autoplay *" src="https://radio.example/"></iframe>' };
const sites = await openSites(work, (host, where) => (host.startsWith('cloudgame.') ? cloudgamePage + (where === '/left' ? player : '') : small + (/^(.+\.)?youtube\.com$/.test(host) ? plain : essay + (sounds[host] ?? (where.includes('/music/') ? player : '')))));

// ---- Home ----
const timeZone = noonZone(Date.now());
const home = await openHome(Date.now, { timeZone });
/** Every minute home took: when its picture was begun, and which pages are in it. */
const minutes: { at: number; pages: string[] }[] = [];
/** Everything the laptop sent, as it came. Pictures are left out: in base64 they could spell anything. */
const bodies: string[] = [];
const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: async (request) => {
  const body = await request.clone().text();
  bodies.push(decodeURIComponent(request.url) + ' ' + body.replace(/"(full|small)":"[^"]*"/g, ''));
  const reply = await home.family.fetch(request);
  if (reply.ok && request.url.endsWith('/api/sendMinute')) {
    const { at, windows } = JSON.parse(body) as MinuteUpload;
    minutes.push({ at: Date.parse(at), pages: windows.flatMap((w) => (w.pictured ? [w.page.url] : [])) });
  }
  return reply;
} });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const origin = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
const alex = await home.parent();
const control = async () => (await alex('control', {})).children[0]!;
const all = { funOpens: '04:00', laptopOpens: null };
let version = 0;
/** All day long, with this many minutes of fun. */
async function rules(funMinutes: number, more: Partial<RulesDraft> = {}): Promise<void> {
  const day = { ...all, funMinutes };
  const night = { funCloses: '23:59', laptopCloses: null };
  await alex('saveRules', { childId: 'child-1', basedOn: version, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone, ...more, sites: [...exampleRules.juniper.sites, { domain: 'cloudgame.now.gg', path: null, kind: 'just-play' }], days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } });
  version += 1;
}
let orders = 0;
const press = (what: Parameters<typeof alex<'press'>>[1]['press']) => alex('press', { childId: 'child-1', id: 'order-' + (orders += 1), press: what }).then(() => 'order-' + orders);
const [stopNow, takeBack] = [() => press({ kind: 'stop-fun', inMinutes: 0, forMinutes: 30 }), (orderId: string) => alex('takeBack', { childId: 'child-1', orderId })];

// ---- The browser ----
const open = async (): Promise<BrowserContext> => {
  const context = await chromium.launchPersistentContext(profile, {
    // macOS may keep a browser that is new to it off the local network, and then no stream arrives. CHECK_CHROMIUM names one that is let through.
    ...(process.env['CHECK_CHROMIUM'] ? { executablePath: process.env['CHECK_CHROMIUM'] } : { channel: 'chromium' }), headless: true, viewport: null, ignoreHTTPSErrors: true,
    // Muted, no tab ever counts as sounding. So this one sounds, into no loudspeaker.
    ...(part === 'sound' && { ignoreDefaultArgs: ['--mute-audio'] }),
    args: [...(part === 'sound' ? ['--disable-audio-output', '--autoplay-policy=no-user-gesture-required'] : []), '--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768',
      `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
  });
  context.on('page', saysNo); // not told of the tab that is there from the start
  return context;
};
let asked = 0;
/** Says no to "Leave site?", as a child could, and counts it. On a tab without this, Playwright says yes by itself and nobody hears of it. */
const saysNo = (page: Page): void => { page.on('dialog', (dialog) => { asked += 1; void dialog.dismiss().catch(() => undefined); }); };
async function worker(): Promise<Worker> {
  return until('the worker', 15, async () => {
    for (const found of context.serviceWorkers().toReversed()) if (await Promise.race([found.evaluate(() => typeof chrome.alarms).catch(() => ''), pause(500)]) === 'object') return found;
    return null;
  });
}
const saved = async <T>(key: string): Promise<T> => (await worker()).evaluate(async (k) => (await chrome.storage.local.get(k))[k], 'enforce.' + key) as Promise<T>;
/** Chrome would call a child with a controller idle, so the script says which. */
const somebodyThere = async (state: 'active' | 'idle'): Promise<void> => (await worker()).evaluate((s) => chrome.storage.session.set({ testIdle: s }), state);
/** Fun seconds so far, those home knows and those still here, and the moment they were counted up to. Read in one go, or a minute on its way home is missed or seen twice. */
async function counted(as: 'fun' | 'school' = 'fun'): Promise<{ seconds: number; at: number }> {
  type Kept = { 'enforce.used'?: { funSeconds: number }[]; 'enforce.unsent'?: { as: string; seconds: number }[]; 'enforce.notes'?: { as: string; ms: number }[]; 'enforce.clock': { wall: number } };
  const { 'enforce.used': used, 'enforce.unsent': unsent, 'enforce.notes': notes, 'enforce.clock': clock } =
    await (await worker()).evaluate(() => chrome.storage.local.get(['enforce.used', 'enforce.unsent', 'enforce.notes', 'enforce.clock'])) as Kept;
  const here = (unsent ?? []).filter((m) => m.as === as).reduce((s, m) => s + m.seconds, 0) + (notes ?? []).filter((m) => m.as === as).reduce((s, m) => s + m.ms / 1000, 0);
  return { seconds: here + (as === 'fun' ? used?.at(-1)?.funSeconds ?? 0 : 0), at: clock.wall };
}
const fun = async (as: 'fun' | 'school' = 'fun'): Promise<number> => (await counted(as)).seconds;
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

const cover = (page: Page): Promise<string> => reads(page, 'leftajar-cover');
const shot = async (page: Page, name: string): Promise<void> => { if (keep) await page.screenshot({ path: path(keep, name + '.png') }); };
const go = async (page: Page, url: string): Promise<string> => { await page.goto(url).catch(() => undefined); await pause(700); return page.url(); };
/** A picture of this page, begun after now and taken by home. due: not left to the laptop's own timer. One from earlier in the run, or already on its way, proves nothing. */
async function newPicture(url: string, due = false): Promise<void> {
  const from = Date.now();
  if (due) await minuteNow(context);
  await until('a new picture of ' + url, 75, () => minutes.some((m) => m.at > from && m.pages.includes(url)));
}
const isNotOpen = (url: string): boolean => url.includes('/not-open.html#');

const [cloudgame, doc, hamsters, tube, bitesize, childline] = ['https://cloudgame.now.gg/game/race', 'https://docs.google.com/document/d/castles/edit', 'https://hamsters.example/care', 'https://www.youtube.com/', 'https://www.bbc.co.uk/bitesize/', 'https://www.childline.org.uk/'];
await buildExtension({ out, updateUrl: null });
const before = 'chrome.idle.queryState = async () => (await chrome.storage.session.get("testIdle")).testIdle ?? "active";'
  // Chrome ends a worker that hangs and starts another. This one hangs again each time.
  + 'chrome.storage.local.get("testDead").then((s) => { if (s.testDead) for (;;); });';
writeFileSync(path(out, 'worker.js'), before + '\n' + readFileSync(path(out, 'worker.js'), 'utf8'));
let context = await open();
const base = new URL('.', (await worker()).url()).href;

/** A laptop that has just joined, in a browser of its own, with these minutes of fun. null is before there are rules. */
async function fresh(funMinutes: number | null): Promise<Page> {
  if (funMinutes !== null) await rules(funMinutes);
  const page = context.pages()[0]!;
  const { code } = await alex('makePairingCode', { childId: 'child-1' });
  const setup = await context.newPage();
  await setup.goto(base + 'setup.html');
  await setup.getByLabel('Server address').fill(origin);
  await setup.getByLabel('A name for this laptop').fill('Blue laptop');
  await setup.getByLabel('Code from the parent page').fill(code);
  await setup.getByRole('button', { name: 'We have read this' }).click();
  await setup.getByText('This laptop has joined').waitFor();
  for (const extra of context.pages()) if (extra !== page) await extra.close();
  if (funMinutes === null) return page;
  // The limits look for a new home twice a minute. "strip" waits for that; here they look at once.
  await (await worker()).evaluate(() => chrome.alarms.create('enforce-next', { when: Date.now() + 50 }));
  await until('the rules', 45, async () => ((await saved<object[] | undefined>('rules')) ?? []).length > 0);
  return page;
}
/** Two pages with half-typed words: one that shuts with fun, and homework. */
async function halfTyped(): Promise<{ typing: Page; homework: Page }> {
  const typing = await context.newPage();
  await go(typing, hamsters);
  await typing.locator('#t').click();
  await typing.keyboard.type('Hamsters sleep all day');
  const homework = await context.newPage();
  await go(homework, doc);
  await homework.locator('#t').click();
  await homework.keyboard.type('The keep had four floors');
  return { typing, homework };
}
const written = '<canvas></canvas><h1>Karts</h1>';
// Blank tabs that somebody else filled.
const games = 'https://games.example/play'; // on no list, and silent: it costs only while in front
const framed = '<iframe src="' + games + '" style="width:90vw;height:80vh"></iframe>';
/** A tab this page opens and writes into, as games sites do. Its address stays about:blank. */
const blankFrom = async (from: Page, inside: string): Promise<Page> => {
  const [tab] = await Promise.all([context.waitForEvent('page'), from.evaluate((html) => { window.open('about:blank')!.document.body.innerHTML = html; }, inside)]);
  return tab;
};
/** Eight seconds in front. Whether it costs fun, not how much: that is timed above. */
const costs = async (tab: Page, wanted: 'fun' | 'no fun'): Promise<string> => {
  await tab.bringToFront();
  const cost = await costOf(8);
  equal(tab.url(), 'about:blank'); // or it was not that kind of tab we timed
  if ((cost >= 5) !== (wanted === 'fun')) throw new Error(`${cost} s of fun, wanted ${wanted}`);
  return cost + ' s';
};

const parts: Record<typeof names[number], () => Promise<void>> = {
  strip: async () => {
    const page = await fresh(null);
    await check('0.1 joins with our worker beside it, and before there are rules nothing is stopped', async () => {
      equal([await go(page, cloudgame), await reads(page, 'leftajar-strip')], [cloudgame, '']);
    });
    await rules(60);
    await check('rules arrive while the child plays, and the strip shows what is left', () => until('the strip', 45, async () => / fun (left|closes)/.test(await reads(page, 'leftajar-strip'))).then(() => reads(page, 'leftajar-strip')));

    await check('homework has the strip too: no fun time is used, and what lies under it can be pressed and read', async () => {
      await go(page, doc);
      const said = await until('the strip', 10, async () => { const all = await reads(page, 'leftajar-strip'); return all.startsWith('Homework') && all.includes('Not using fun time') && all; });
      await shot(page, 'strip-homework');
      await page.evaluate(() => { const under = document.createElement('button'); under.id = 'under'; under.textContent = 'Theirs'; under.style.cssText = 'position:fixed;right:0;bottom:0;width:340px;height:60px'; under.onclick = () => { under.textContent = 'Pressed'; }; document.body.append(under); });
      const { width, height } = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
      await page.mouse.click(width - 60, height - 20);
      equal(await page.evaluate(() => [document.querySelector('#under')!.textContent, Number(getComputedStyle(document.querySelector('leftajar-strip')!).opacity) < 0.5]), ['Pressed', true]);
      await page.mouse.move(100, 100);
      equal(await page.evaluate(() => getComputedStyle(document.querySelector('leftajar-strip')!).opacity), '1');
      return said;
    });
    await check('and it stays off paper when the page is printed', async () => {
      const drawn = (): Promise<string> => page.evaluate(() => getComputedStyle(document.querySelector('leftajar-strip')!).display);
      const before = await drawn();
      await page.emulateMedia({ media: 'print' });
      const printed = await drawn();
      await page.emulateMedia({ media: null });
      equal([before === 'none', printed, await drawn()], [false, 'none', before]);
    });
  },
  buttons: async () => {
    const page = await fresh(60);
    // ---- The child's buttons ----
    await go(page, hamsters);
    await check('our strip keeps its size on a site with small sizes of its own', async () => {
      await until('the buttons', 10, async () => (await reads(page, 'leftajar-strip')).includes('Just finding out'));
      const high = await highOurs(page, 'leftajar-strip', 'For school');
      if (high < 43.5) throw new Error('the button is ' + high + ' high');
      return high + ' high';
    });
    await check('For school: free from the press on', async () => {
      await until('the buttons', 10, async () => (await reads(page, 'leftajar-strip')).includes('Just finding out'));
      await shot(page, 'strip');
      await page.evaluate(() => { const strip = document.querySelector('leftajar-strip')!; if (strip.shadowRoot) throw new Error('A page can see inside'); strip.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
      await pressOurs(page, 'leftajar-strip', 'For school');
      await until('Finished', 5, async () => (await reads(page, 'leftajar-strip')).includes('Finished'));
      return 'fun ' + near(await costOf(8), 0);
    });
    await check('Finished ends it', async () => { await pressOurs(page, 'leftajar-strip', 'Finished'); await until('the buttons again', 5, async () => (await reads(page, 'leftajar-strip')).includes('Just finding out')); });
  },
  clock: async () => {
    const page = await fresh(60);
    // ---- A site on no list, where the parents have chosen a clock ----
    await rules(60, { trustMinutes: 45, unlistedAfter: 'uses-fun' });
    await check('a site on no list says that it is free, and then uses fun time', async () => {
      await go(page, hamsters);
      const said = await until('the strip', 45, async () => { const all = await reads(page, 'leftajar-strip'); return all.includes('free left, then it uses fun time') && !all.includes('For school') && all; });
      await shot(page, 'strip-free');
      return said;
    });
    await check('fun ends: "I still need this page" opens that site and no other', async () => {
      const id = await stopNow();
      await until('the cover', 15, async () => (await cover(page)).includes('I still need this page'));
      await shot(page, 'still-need');
      await pressOurs(page, 'leftajar-cover', 'I still need this page');
      await until('it lifts', 5, async () => await cover(page) === '');
      await until('the strip says so', 5, async () => (await reads(page, 'leftajar-strip')).includes('Carrying on'));
      const inside = new URL('/another-page', hamsters).href;
      equal([await go(page, inside), isNotOpen(await go(page, 'https://new.example/'))], [inside, true]);
      await go(page, hamsters);
      await takeBack(id);
      await until('Finished', 10, async () => (await reads(page, 'leftajar-strip')).includes('Finished'));
      await pressOurs(page, 'leftajar-strip', 'Finished');
    });
  },
  counting: async () => {
    const page = await fresh(60);
    await go(page, cloudgame);

    // ---- Counting ----
    await check('the stand-in stream really arrives through WebRTC', () => page.waitForFunction('v.readyState > 2 && v.videoWidth === 640 && v.srcObject.getTracks()[0].label !== "" && !v.paused', null, { timeout: 40_000 }).then(() => true));
    await somebodyThere('idle');
    await check('Cloudgame, muted, with Chrome saying nobody is there: counted', async () => near(await costOf(12), 12));
    await page.evaluate('v.pause()');
    await check('the same with the stream stopped: not counted', async () => near(await costOf(12), 0));
    await somebodyThere('active');
    await go(page, tube);
    const second = await context.newPage();
    await go(second, doc);
    await check('a silent video in a tab behind homework: homework', async () => near(await costOf(10), 0));
  },
  floating: async () => {
    const page = await fresh(60);
    await go(page, tube);
    const second = await context.newPage();
    await go(second, doc);
    await page.bringToFront();
    await check('floating above homework (picture-in-picture): counted', async () => {
      await page.evaluate('v.requestPictureInPicture()');
      await second.bringToFront();
      return near(await costOf(10), 10);
    });
    await check('the same paused, with somebody there: counted, as a still page on show is', async () => {
      await page.evaluate('v.pause()');
      return near(await costOf(10), 10);
    });
    await somebodyThere('idle');
    await check('paused in its little box with nobody there: not counted', async () => near(await costOf(10), 0));
  },
  inside: async () => {
    const page = await fresh(60);
    await go(page, tube);
    const second = await context.newPage();
    await go(second, doc);
    await somebodyThere('idle');
    // Many players keep their video in a part of the page with its own root, where the page names only the part.
    await page.bringToFront();
    await page.evaluate("{ const inside = v; const part = document.createElement('div'); document.body.append(part); part.attachShadow({ mode: 'closed' }).append(inside); globalThis.inside = inside; void inside.play(); }");
    await page.evaluate('inside.requestPictureInPicture()');
    await second.bringToFront();
    await check('floating from inside a closed part of a page, with nobody there: counted', async () => near(await costOf(10), 10));
    await page.evaluate('inside.pause()');
    await check('the same paused: not counted', async () => near(await costOf(10), 0));
    await somebodyThere('active');
    await page.bringToFront();
    await page.evaluate('document.exitPictureInPicture()').catch(() => undefined);
    await go(page, tube);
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
  },
  blank: async () => {
    await fresh(60);
    // ---- Blank tabs that somebody else filled ----
    const opener = await context.newPage();
    await go(opener, games);
    const blank = await blankFrom(opener, written);
    await check('a blank tab with a game written into it by a games page: fun', () => costs(blank, 'fun'));
    const next = await blankFrom(blank, written);
    await check('a blank tab opened from that one: fun', () => costs(next, 'fun'));
    await go(opener, bitesize);
    await check('the first one, once the games page has gone on to homework: still fun', () => costs(blank, 'fun'));
  },
  'blank-homework': async () => {
    await fresh(60);
    const opener = await context.newPage();
    await go(opener, bitesize);
    // Bitesize, because only its whole address says that it is homework.
    const [sheet, game] = [await blankFrom(opener, '<h1>To print</h1>'), await blankFrom(opener, framed)];
    await check('a blank tab opened by homework, as a sheet to print: no fun', () => costs(sheet, 'no fun'));
    await check('the same with a game framed in it: fun', () => costs(game, 'fun'));
    await go(opener, childline);
    const chat = await blankFrom(opener, framed);
    await check('a blank tab opened by a help site, whatever is in it: no fun', () => costs(chat, 'no fun'));
  },
  stopping: async () => {
    const page = await fresh(60);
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
      const said = await until('the warning', 15, async () => { const all = await reads(page, 'leftajar-note'); return all.includes('will stop fun at') && all; });
      await takeBack(id);
      return said;
    });

    // ---- Stopping ----
    const { typing, homework } = await halfTyped();
    await page.bringToFront();
    saysNo(page); // the game's tab. Not sooner: above, this script itself leaves the game, and it may ask then
    let stop = '';
    await check('Stop fun now: the game is left within seconds, with no "Leave site?" to say no to', async () => {
      const at = Date.now();
      stop = await stopNow();
      await until('it goes', 10, () => asked > 0 || isNotOpen(page.url()));
      if (asked > 0) throw new Error('Chrome asked ' + asked + ' times');
      await page.getByText('A grown-up has stopped fun for now').waitFor({ timeout: 5000 });
      await shot(page, 'not-open');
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
    await check('a note can be read on a covered page', async () => {
      const top = { x: 340, y: 0, width: 680, height: 200 };
      await until('older notes to go', 20, async () => await reads(typing, 'leftajar-note') === '');
      const bare = await typing.screenshot({ clip: top });
      const id = await press({ kind: 'give', minutes: 5 });
      const said = await until('the note', 10, () => reads(typing, 'leftajar-note'));
      await pause(700); // longer than the cover takes to climb back on top
      const under = [bare.equals(await typing.screenshot({ clip: top }))];
      // The page opens something of its own: the cover climbs over that, and the note must come with it.
      await typing.evaluate(() => { const theirs = document.createElement('div'); theirs.popover = 'manual'; document.documentElement.append(theirs); theirs.showPopover(); setTimeout(() => { theirs.remove(); }, 300); });
      await pause(700);
      under.push(bare.equals(await typing.screenshot({ clip: top })));
      await takeBack(id);
      if (under.includes(true)) throw new Error('It is there, but under the cover: ' + under.join());
      return said;
    });
    await check('and Childline on the cover is as big as the rest', async () => {
      const high = await highOurs(typing, 'leftajar-cover', 'Childline');
      if (high < 26.5) throw new Error('the line is ' + high + ' high');
      return high + ' high';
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
    await check('a covered page is still pictured, with fun stopped', async () => {
      await newPicture(hamsters, true);
      if (await cover(typing) === '') throw new Error('it was not covered');
    });
    await check('nothing new opens, and homework and help do', async () => {
      const more = await context.newPage();
      const found = [];
      for (const url of [cloudgame, tube, 'https://new.example/', doc, bitesize + 'x', childline]) found.push(isNotOpen(await go(more, url)));
      const spoken = await more.evaluate(() => document.querySelectorAll('leftajar-strip,leftajar-cover,leftajar-note').length);
      await more.close();
      equal([found, spoken], [[true, true, true, false, false, false], 0]);
    });
    await check('nor does a game in a data: address', async () => {
      const more = await context.newPage();
      await go(more, 'data:text/html,' + written);
      await until('it goes', 10, () => isNotOpen(more.url()));
      await more.close();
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
      await mine.getByRole('heading', { name: 'My time' }).waitFor();
      equal(await mine.getByLabel('Say why, if you like').evaluate((e) => getComputedStyle(e, '::placeholder').color), 'rgb(82, 96, 109)');
      await mine.getByLabel('Say why, if you like').fill('one more race');
      await mine.getByRole('button', { name: 'Ask for 15 more minutes' }).click();
      const ask = await until('it reaches home', 10, async () => (await control()).asks[0]?.ask);
      await mine.getByText('You have asked.').waitFor({ timeout: 5000 });
      equal(await mine.getByRole('button', { name: 'Ask for 15 more minutes' }).count(), 0);
      await alex('answerAsk', { askId: ask.id, says: 'no', note: 'Tea is ready', minutes: null, open: null });
      await mine.getByText('Alex said not this time. Tea is ready').first().waitFor({ timeout: 20_000 });
      await shot(mine, 'my-time');
      await mine.close();
      equal(ask.words, 'one more race');
    });
  },
  sound: async () => {
    const page = await fresh(60);
    type Heard = { audible: string[]; muted: string[] };
    const heard = async (): Promise<Heard> => (await worker()).evaluate(async () => {
      // Not the page of ours that the game is sent to. It has no player, but Chrome leaves the sound sign, or our mute, on its tab for a moment.
      const tabs = (await chrome.tabs.query({})).filter((t) => !t.url!.startsWith(chrome.runtime.getURL('')));
      const at = (which: chrome.tabs.Tab[]): string[] => which.map((t) => new URL(t.url!).host + (t.url!.includes('/left') ? '/left' : '')).toSorted();
      // Chrome says audible of a muted tab as well.
      return { audible: at(tabs.filter((t) => t.audible && !t.mutedInfo?.muted)), muted: at(tabs.filter((t) => t.mutedInfo?.muted)) };
    });
    const kept: Record<string, Page> = {};
    // Words are typed in each, so that each is covered where it is and not left.
    for (const host of Object.keys(sounds)) {
      const tab = kept[host] = await context.newPage();
      await go(tab, `https://${host}/`);
      await tab.locator('#t').click();
      await tab.keyboard.type('My words');
    }
    const music = await context.newPage();
    await go(music, 'https://docs.google.com/document/d/music/edit');
    await go(page, 'https://cloudgame.now.gg/left'); // a game: this one is left
    await kept['radio.example']!.bringToFront();
    await kept['radio.example']!.waitForFunction('m.readyState > 2');
    await kept['radio.example']!.evaluate('m.requestPictureInPicture()');
    await music.bringToFront();
    const [covered, homework] = [Object.keys(sounds).toSorted(), 'docs.google.com'];
    await check('five tabs sound at once, one of them in a floating box and one from a player inside another page', async () => {
      await until('all of them', 15, async () => (await heard()).audible.length === 5);
      equal(await heard(), { audible: [...covered, homework, 'cloudgame.now.gg/left'].toSorted(), muted: [] });
    });
    let stop = '';
    await check('Stop fun: every one but homework is silent, also those in tabs behind, and the floating box is gone', async () => {
      const at = Date.now();
      stop = await stopNow();
      await until('silence', 20, async () => (await heard()).audible.join() === homework);
      const took = ((Date.now() - at) / 1000).toFixed(1);
      await until('the covers', 10, async () => (await Promise.all(Object.values(kept).map(cover))).every((c) => c !== ''));
      // The game is muted first, and its tab may still be on its way to our page.
      await until('only the covered ones muted', 10, async () => (await heard()).muted.join() === covered.join());
      equal(await kept['radio.example']!.evaluate('[m.paused, document.pictureInPictureElement === null]'), [true, true]);
      equal(await kept['embeds.example']!.frames()[1]!.evaluate('m.paused'), true);
      if (!isNotOpen(page.url())) throw new Error('the game is still at ' + page.url());
      return took + ' s';
    });
    await check('the page cannot start its player again under the cover', async () => {
      await kept['radio.example']!.evaluate('void m.play()');
      await pause(1500);
      equal(await kept['radio.example']!.evaluate('m.paused'), true);
      equal((await heard()).audible, [homework]);
    });
    await takeBack(stop);
    await check('taken back: no tab stays muted, the words are there, and homework never stopped', async () => {
      await until('the sound', 30, async () => (await heard()).muted.length === 0);
      equal(await Promise.all(Object.values(kept).map((tab) => tab.locator('#t').inputValue())), covered.map(() => 'My words'));
      equal(await music.evaluate('m.paused'), false);
      await until('the tone the page makes by itself', 15, async () => (await heard()).audible.includes('beeps.example'));
    });
  },
  pictures: async () => {
    const page = await fresh(60);
    await go(page, cloudgame);
    await check('0.1 still takes its pictures beside us, with fun open', async () => {
      await newPicture(cloudgame);
      if (!bodies.some((b) => b.includes('cloudgame.now.gg'))) throw new Error('its name was not in what was sent, so the search for a help page proves nothing');
    });
  },
  tricks: async () => {
    const page = await fresh(60);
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
        await until(url, 5, async () => / fun (left|closes)/.test(await reads(trick, 'leftajar-strip')));
      }
      await go(trick, bitesize + 'topics/z%20b');
      await until('the homework strip', 5, async () => (await reads(trick, 'leftajar-strip')).startsWith('Homework'));
    });
    await check('a game framed in a typed data: address: left at once, with fun still to spend', async () => {
      // The second is so long that Chrome would refuse its address after ours.
      for (const more of ['', '<!--' + '" <'.repeat(400_000) + '-->']) {
        await go(trick, 'data:text/html,<iframe src="' + hamsters + '"></iframe>' + more);
        await until('it goes', 10, () => isNotOpen(trick.url()));
      }
    });
    await trick.close();
  },
  dead: async () => {
    // ---- Our worker dead ----
    const page = await fresh(0);
    // A minute that a parent gave, on top of none. It starts to run when the game opens.
    await press({ kind: 'give', minutes: 1 });
    await until('the minute', 45, async () => !isNotOpen(await go(page, 'https://new.example/')));
    const { typing, homework } = await halfTyped();
    await page.bringToFront();
    await go(page, cloudgame);
    const stops = await counted().then(({ seconds, at }) => at + (60 - seconds) * 1000);
    let went = 0;
    page.on('framenavigated', (frame) => { if (frame === page.mainFrame() && isNotOpen(frame.url())) went ||= Date.now(); });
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
      // It asks us once more and gives us four seconds to answer. The rest is for a slow computer.
      await until('it goes', Math.max(0, stops - Date.now()) / 1000 + 15, () => went > 0);
      const late = (went - stops) / 1000;
      if (late < -3 || late > 15) throw new Error(late.toFixed(1) + ' s from its time');
      await page.getByText('Childline').waitFor({ timeout: 10_000 });
      await pause(1000);
      await shot(page, 'not-open-worker-dead');
      return late.toFixed(1) + ' s from the moment worked out here';
    });
    await check('and the half-typed page is covered with its words kept', async () => {
      await until('the cover', 45, () => cover(typing));
      equal(await typing.locator('#t').inputValue(), 'Hamsters sleep all day');
    });
    await check('homework never noticed', async () => { equal([await cover(homework), await homework.locator('#t').inputValue()], ['', 'The keep had four floors']); });
  },
  morning: async () => {
    // ---- The next morning, and our worker never starts ----
    const page = await fresh(0);
    await until('fun is shut', 15, async () => isNotOpen(await go(page, cloudgame)));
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
      equal(await more.title(), await more.locator('h1').textContent()); // the tab says what the page says, never the site
      await shot(more, 'not-open-no-worker');
    });
  },
};

try {
  console.log('Chromium ' + (context.browser()?.version() ?? '?'));
  const chosen = names.find((name) => name === part);
  if (!chosen) throw new Error('--part is one of: ' + names.join(', '));
  await parts[chosen]();
  await check('nothing went wrong at home, and no help page was ever sent', async () => {
    equal(home.problems.map(String), []);
    await control();
    equal([bodies.length > 2, bodies.some((b) => b.includes('/api/checkIn'))], [true, true]); // or there would be nothing to find it in
    if ([...bodies, ...home.sent.map((s) => s.body)].some((b) => /childline/i.test(b))) throw new Error('it was sent');
  });
} finally {
  await context.close().catch(() => undefined);
  sites.close();
  http.closeAllConnections(); http.close();
  await home.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exit(failed === 0 ? 0 : 1);
