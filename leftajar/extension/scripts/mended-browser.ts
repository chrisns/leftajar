// Usage: node scripts/mended-browser.ts [--part name]     About four minutes. A part alone takes one or less, in a browser of its own.
// What only a real Chromium can show of faults found by people who tried to break it: who hears what a child types to us, whether half-typed
// work holds back a restart with everything joined up as in index.ts, and homework at odd addresses with our worker dead.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium, type Page } from 'playwright';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { openSites, pressOurs, reads } from './made-up.ts';
import { join, minuteNow, pause, until, worker } from './rig.ts';

const { part } = parseArgs({ options: { part: { type: 'string' } } }).values;
const names = ['typed', 'broken', 'update', 'blanks', 'ways', 'dead'];
if (part === undefined) {
  const passed = names.map((name) => spawnSync(process.execPath, [import.meta.filename, '--part', name], { stdio: 'inherit' }).status === 0);
  process.exit(passed.every(Boolean) ? 0 : 1);
}
if (!names.includes(part)) throw new Error('--part is one of: ' + names.join(', '));
const work = mkdtempSync(path(tmpdir(), 'leftajar-mended-browser-'));
const out = path(work, 'built');
let failed = 0;
async function check(what: string, job: () => unknown): Promise<void> {
  try { const found = await job(); console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : '')); }
  catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).split('\n')[0]); }
}
const equal = (found: unknown, wanted: unknown): void => { if (JSON.stringify(found) !== JSON.stringify(wanted)) throw new Error('found ' + JSON.stringify(found) + ', wanted ' + JSON.stringify(wanted)); };

/** Listens as early and as widely as a page can. */
const nosy = '<script>heard=[];for(const t of ["keydown","keypress","keyup","beforeinput","textInput","input","compositionend","paste"])for(const c of [true,false])addEventListener(t,e=>{heard.push(e.key??e.data??t)},c)</script><h1>Hamsters</h1><textarea id=t></textarea>';
const sites = await openSites(work, () => nosy);
const timeZone = noonZone(Date.now());
const home = await openHome(Date.now, { timeZone });
const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: home.family.fetch });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const origin = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
const alex = await home.parent();
const day = { funOpens: '04:00', laptopOpens: null, funMinutes: 60 };
const night = { funCloses: '23:59', laptopCloses: null };
await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone, days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } });

await buildExtension({ out, updateUrl: null });
const built = readFileSync(path(out, 'worker.js'), 'utf8');
/** The same worker, with a way for this script to break the rules under it: for a site and for an Android app. */
const breakable = built.replace(/if \((\w+)\.broken\) throw/g, 'if ($1.broken || globalThis.testBroken) throw');
if (breakable === built) throw new Error('The worker has changed: no place found to break the rules');
writeFileSync(path(out, 'worker.js'), [
  'chrome.idle.queryState = async () => (await chrome.storage.session.get("testIdle")).testIdle ?? "active";',
  // Told apart from a real one, which would end this check.
  'chrome.runtime.reload = () => { void chrome.storage.local.get("testReloads").then((s) => chrome.storage.local.set({ testReloads: (s.testReloads ?? 0) + 1 })); };',
  'chrome.storage.local.get("testDead").then((s) => { if (s.testDead) for (;;); });',
  breakable].join('\n'));
const context = await chromium.launchPersistentContext(path(work, 'profile'), {
  channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
  args: ['--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768', `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
});
const go = async (page: Page, url: string): Promise<string> => { await page.goto(url).catch(() => undefined); await pause(700); return page.url(); };
const isNotOpen = (url: string): boolean => url.includes('/not-open.html#');
const saved = async (key: string): Promise<unknown> => (await worker(context)).evaluate(async (k) => (await chrome.storage.local.get(k))[k], key);
try {
  const page = context.pages()[0]!;
  await join(context, { origin }, (await alex('makePairingCode', { childId: 'child-1' })).code);
  for (const extra of context.pages()) if (extra !== page) await extra.close();
  await page.bringToFront();
  // The limits look for a new home twice a minute. Here they look at once.
  await (await worker(context)).evaluate(() => chrome.alarms.create('enforce-next', { when: Date.now() + 50 }));
  await go(page, 'https://hamsters.example/care');
  await until('the strip', 45, async () => (await reads(page, 'leftajar-strip')).includes('For school'));

  const stopped = async (): Promise<void> => { await alex('press', { childId: 'child-1', id: 'stop-0', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } }); };

  if (part === 'typed') {
    await check('Chrome takes every rule we give it', async () => {
      const [now, floor, scripts] = await (await worker(context)).evaluate(async () => [(await chrome.declarativeNetRequest.getSessionRules()).length, (await chrome.declarativeNetRequest.getDynamicRules()).length, (await chrome.scripting.getRegisteredContentScripts()).map((s) => s.id).filter((id) => id.startsWith('leftajar-mark')).toSorted()] as const);
      equal([now > 10, floor > 10, scripts, await saved('enforce.trouble')], [true, true, ['leftajar-mark', 'leftajar-mark-parts', 'leftajar-mark-whole'], null]);
      return now + ' for now and ' + floor + ' for when our worker is gone';
    });
    await check('what a child types to us is kept, and the page hears none of it', async () => {
      const heard = (): Promise<string[]> => page.evaluate('heard') as Promise<string[]>;
      await page.locator('#t').click();
      await page.keyboard.type('ab');
      if (!(await heard()).includes('a')) throw new Error('this page hears nothing at all, so it shows nothing');
      await page.locator('#t').fill('');
      await pressOurs(page, 'leftajar-strip', 'For school');
      await until('the question', 10, async () => (await reads(page, 'leftajar-strip')).includes('Finished'));
      await page.evaluate('heard=[]');
      await pressOurs(page, 'leftajar-strip', 'What is it for?');
      await page.keyboard.type('worried about Mum');
      await page.keyboard.press('Backspace');
      equal(await heard(), []);
      await pressOurs(page, 'leftajar-strip', 'Save');
      return until('the words are kept', 10, async () => { const said = await reads(page, 'leftajar-strip'); return said.includes('For school: worried about Mu') && said; });
    });
  }

  if (part === 'broken') {
    await check('the rules break: a page inside its time keeps playing with its sound on', async () => {
      const playing = await context.newPage();
      await go(playing, 'https://games.example/');
      await until('its strip', 20, () => reads(playing, 'leftajar-strip'));
      await playing.evaluate(() => { const [c, v] = [document.createElement('canvas'), document.createElement('video')]; const d = c.getContext('2d')!; let n = 0; setInterval(() => { d.fillStyle = 'hsl(' + n++ + ' 70% 45%)'; d.fillRect(0, 0, 300, 150); }, 40); v.id = 'v'; v.muted = true; v.srcObject = c.captureStream(25); document.body.append(v); return v.play(); });
      const how = async (): Promise<unknown> => [await (await worker(context)).evaluate(async () => (await chrome.tabs.query({ url: 'https://games.example/*' }))[0]?.mutedInfo?.muted), await playing.evaluate('v.paused'), await reads(playing, 'leftajar-cover')];
      await (await worker(context)).evaluate(() => { (globalThis as { testBroken?: boolean }).testBroken = true; });
      try {
        await until('the fault is noticed', 40, async () => String(await saved('enforce.trouble')).includes('could not be used'));
        await pause(25_000);
        equal(await how(), [false, false, '']);
        // One that opens now was given no time, so it is shut.
        const late = await context.newPage();
        await go(late, 'https://hamsters.example/care');
        await until('a new page is shut', 20, async () => isNotOpen(late.url()) || await reads(late, 'leftajar-cover'));
        await late.close();
      } finally { await (await worker(context)).evaluate(() => { (globalThis as { testBroken?: boolean }).testBroken = false; }); }
      await playing.close();
      await page.bringToFront();
      await until('the strip is back', 40, () => reads(page, 'leftajar-strip'));
    });
  }

  if (part === 'update') {
    await check('a new version waits while a page holds half-typed words, and goes in once it does not', async () => {
      await page.locator('#t').click();
      await page.keyboard.type('Hamsters sleep all d');
      await (await worker(context)).evaluate(() => chrome.storage.session.set({ testIdle: 'idle', updateWaiting: { version: '99.0', since: Date.now() } }));
      const minute = async (): Promise<void> => { const before = await saved('lastMinute'); await minuteNow(context); await until('the minute', 30, async () => await saved('lastMinute') !== before && await (await worker(context)).evaluate(async () => ((await chrome.storage.session.get('minute')) as { minute?: { ended: boolean } }).minute?.ended === true)); await pause(4000); };
      await minute();
      equal(await saved('testReloads') ?? 0, 0);
      await page.locator('#t').fill('');
      await minute();
      await until('it restarts', 10, async () => await saved('testReloads') === 1);
    });
  }

  if (part === 'blanks') {
    await pressOurs(page, 'leftajar-strip', 'For school');
    await until('Finished', 10, async () => (await reads(page, 'leftajar-strip')).includes('Finished'));
    /** A blank tab opened by a page, as games sites offer, with a page framed in it or only a game written into it. */
    const blankFrom = async (from: Page, inside: string, how: 'put' | 'write' = 'put'): Promise<Page> => {
      const [tab] = await Promise.all([context.waitForEvent('page'), from.evaluate(([html, way]) => { const w = open('about:blank')!; if (way === 'put') w.document.body.innerHTML = html!; else { w.document.write(html!); w.document.close(); } }, [inside, how])]);
      await tab.evaluate(() => { const w = window as unknown as { lifted: number }; w.lifted = 0; new MutationObserver((all) => { for (const m of all) for (const n of m.removedNodes) if (n.nodeName === 'DIALOG') w.lifted += 1; }).observe(document.documentElement, { childList: true }); });
      return tab;
    };
    const game = '<canvas></canvas>';
    const framed = '<iframe src="https://games.example/play" style="width:90vw;height:90vh"></iframe>';
    const [doc, helper] = [await context.newPage(), await context.newPage()];
    await go(doc, 'https://docs.google.com/document/d/castles/edit');
    await go(helper, 'https://www.childline.org.uk/');
    const blanks = { written: await blankFrom(page, game), framed: await blankFrom(page, framed), fromHomework: await blankFrom(doc, framed), sheet: await blankFrom(doc, '<h1>To print</h1>'), help: await blankFrom(helper, framed), empty: await context.newPage() };
    await check('a game in a blank tab costs fun, even while "For school" runs on the page that opened it', async () => {
      const found = [];
      for (const tab of [blanks.written, blanks.framed, blanks.fromHomework]) { await tab.bringToFront(); found.push(await until('its strip in ' + tab.url(), 10, () => reads(tab, 'leftajar-strip'))); }
      await blanks.sheet.bringToFront();
      await until('the homework strip', 10, async () => (await reads(blanks.sheet, 'leftajar-strip')).startsWith('Homework'));
      for (const tab of [blanks.help, blanks.empty]) { await tab.bringToFront(); await pause(1500); equal([tab.url(), await reads(tab, 'leftajar-strip')], ['about:blank', '']); }
      if (!found.every((said) => / fun (left|closes)/.test(said))) throw new Error('found ' + JSON.stringify(found));
      return found.join(' / ');
    });
    await check('fun stopped: a listed game is left, the others are covered and stay covered; a sheet to print, a help site\'s tab and an empty one are left alone', async () => {
      await stopped();
      // A game on the parents' own list is left, as in any other tab, and our page is told which site it was.
      await until('the framed game is left', 60, () => blanks.fromHomework.url().endsWith('/not-open.html#https://games.example/play'));
      for (const tab of [blanks.written, blanks.framed]) await until('the cover', 60, () => reads(tab, 'leftajar-cover'));
      await page.bringToFront();
      const late = await blankFrom(page, game, 'write'); // opened after the stop, so our script goes in with the cover, and says hello as the page that wrote it
      await until('the late one', 10, () => reads(late, 'leftajar-cover'));
      await pause(3000);
      const all = [blanks.written, blanks.framed, late];
      equal(await Promise.all(all.map(async (tab) => [await reads(tab, 'leftajar-cover') !== '', await tab.evaluate('lifted')])), all.map(() => [true, 0]));
      equal(await Promise.all([blanks.sheet, blanks.help, blanks.empty].map(async (tab) => [tab.url(), await reads(tab, 'leftajar-cover')])), [['about:blank', ''], ['about:blank', ''], ['about:blank', '']]);
      for (const tab of [...all, ...Object.values(blanks), doc, helper]) await tab.close().catch(() => undefined);
      await alex('takeBack', { childId: 'child-1', orderId: 'stop-0' });
      await page.bringToFront();
      await until('the strip again', 45, async () => (await reads(page, 'leftajar-strip')).includes('Finished'));
    });
  }

  if (part === 'ways') {
    await check('with fun stopped, the ways into homework stay open, and Google\'s other pages do not turn into one', async () => {
      await stopped();
      await until('fun is shut', 60, async () => isNotOpen(await go(page, 'https://games.example/')));
      const found = [];
      for (const url of ['https://docs.google.com/', 'https://docs.google.com/document/u/0/', 'https://sheets.google.com/', 'https://forms.gle/abc', 'https://www.google.com/url?q=https://docs.google.com/document/d/x/edit',
        'https://www.google.com/', 'https://new.example/', 'https://www.youtube-nocookie.com/embed/abc']) found.push(isNotOpen(await go(page, url)));
      equal(found, [false, false, false, false, false, false, true, true]);
    });
  }

  if (part === 'dead') {
    await stopped();
    await until('fun is shut', 60, async () => isNotOpen(await go(page, 'https://games.example/')));
    await (await worker(context)).evaluate(() => chrome.storage.local.set({ testDead: true }));
    void (await worker(context)).evaluate(() => { for (;;); }).catch(() => undefined);
    await check('with our worker dead, homework at an odd address stays open where the whole site is homework, and nowhere else', async () => {
      const [folder, dressed] = [await context.newPage(), await context.newPage()];
      await go(folder, 'https://drive.google.com/drive/folders/a%2Fb');
      await go(dressed, 'https://www.bbc.co.uk/bitesize/..%2Fgames');
      await until('the dressed-up one shuts', 20, async () => isNotOpen(dressed.url()) || await reads(dressed, 'leftajar-cover'));
      await folder.bringToFront();
      await pause(3000);
      equal([folder.url(), await reads(folder, 'leftajar-cover')], ['https://drive.google.com/drive/folders/a%2Fb', '']);
    });
  }

  await check('nothing went wrong at home', () => { equal(home.problems.map(String), []); });
} finally {
  await context.close().catch(() => undefined);
  sites.close();
  http.closeAllConnections(); http.close();
  await home.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exit(failed === 0 ? 0 : 1);
