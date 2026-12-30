// Usage: node scripts/resist-browser.ts     About two minutes.
// Pages made to resist, in a real Chromium: one that tears our cover down, one that refuses to be left, one that floods us with made-up events.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium, type Page } from 'playwright';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { openSites, reads } from './made-up.ts';
import { join, pause, until, worker } from './rig.ts';

const work = mkdtempSync(path(tmpdir(), 'leftajar-resist-browser-'));
const out = path(work, 'built');
let failed = 0;
async function check(what: string, job: () => unknown): Promise<void> {
  try { const found = await job(); console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : '')); }
  catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).split('\n')[0]); }
}
const equal = (found: unknown, wanted: unknown): void => { if (JSON.stringify(found) !== JSON.stringify(wanted)) throw new Error('found ' + JSON.stringify(found) + ', wanted ' + JSON.stringify(wanted)); };

/** Takes away anything of ours the moment it appears, while `fight` is true. */
const tears = '<h1>Karts</h1><textarea id=t></textarea><script>fight=false;torn=0;const tear=()=>{if(fight)for(const e of document.querySelectorAll("html>dialog,leftajar-cover")){e.remove();torn++}};new MutationObserver(tear).observe(document,{childList:true,subtree:true});onbeforeunload=e=>e.preventDefault()</script>';
const stays = '<h1>Race</h1><script>refused=0;navigation.addEventListener("navigate",e=>{if(e.cancelable){e.preventDefault();refused++}})</script>';
const sites = await openSites(work, (host) => (host.startsWith('cloudgame.') ? stays : tears));
const timeZone = noonZone(Date.now());
const home = await openHome(Date.now, { timeZone });
const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: home.family.fetch });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const origin = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
const alex = await home.parent();
const day = { funOpens: '04:00', laptopOpens: null, funMinutes: 60 };
const night = { funCloses: '23:59', laptopCloses: null };
await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone, sites: [...exampleRules.juniper.sites, { domain: 'cloudgame.now.gg', path: null, kind: 'just-play' }], days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } });

await buildExtension({ out, updateUrl: null });
writeFileSync(path(out, 'worker.js'), [
  'chrome.idle.queryState = async () => "active";',
  'globalThis.testHeard = []; chrome.runtime.onMessage.addListener((m) => { if (m.kind === "leftajar-page") testHeard.push(m.do.what); return false; });',
  // While testDeaf is true, nobody ever answers "leave".
  'globalThis.testDeaf = false; { const add = chrome.runtime.onMessage.addListener.bind(chrome.runtime.onMessage); chrome.runtime.onMessage.addListener = (hear) => add((m, ...rest) => (testDeaf && m.do?.what === "leave" ? true : hear(m, ...rest))); }',
  readFileSync(path(out, 'worker.js'), 'utf8')].join('\n'));
const context = await chromium.launchPersistentContext(path(work, 'profile'), {
  channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
  args: ['--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768', `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
});
let asked = 0;
const listen = (page: Page): void => { page.on('dialog', (d) => { asked += 1; void d.dismiss().catch(() => undefined); }); };
context.pages().forEach(listen);
context.on('page', listen);
const isNotOpen = (page: Page): boolean => page.url().includes('/not-open.html#');
const cover = (page: Page): Promise<string> => reads(page, 'leftajar-cover');
const heard = async (): Promise<string[]> => (await worker(context)).evaluate('testHeard') as Promise<string[]>;
const seconds = (from: number): string => ((Date.now() - from) / 1000).toFixed(1) + ' s';
try {
  const page = context.pages()[0]!;
  await join(context, { origin }, (await alex('makePairingCode', { childId: 'child-1' })).code);
  for (const extra of context.pages()) if (extra !== page) await extra.close();
  // The limits look for a new home twice a minute. Here they look at once.
  await (await worker(context)).evaluate(() => chrome.alarms.create('enforce-next', { when: Date.now() + 50 }));
  await page.goto('https://karts.example/play');
  await until('the strip', 45, async () => / fun (left|closes)/.test(await reads(page, 'leftajar-strip')));

  await check('made-up events do not reach our worker', async () => {
    const before = (await heard()).length;
    await page.evaluate(() => { for (let i = 0; i < 2000; i += 1) { document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); } });
    await pause(2000);
    const more = (await heard()).length - before;
    if (more > 2) throw new Error(more + ' messages from 4000 made-up events'); // two may be its own, every 20 seconds
    return more + ' messages from 4000';
  });

  await page.locator('#t').click();
  await page.keyboard.type('My kart is red');
  const race = await context.newPage();
  await race.goto('https://cloudgame.now.gg/game/race');
  await pause(1500);
  await page.bringToFront();
  const order = 'stop-1';
  const at = Date.now();
  await alex('press', { childId: 'child-1', id: order, press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } });
  await check('a cover that holds is never left, nor one pulled down for two seconds, twice', async () => {
    await until('the cover', 60, () => cover(page));
    for (let i = 0; i < 2; i += 1) {
      await page.evaluate('fight=true;torn=0;tear()');
      await pause(2000);
      const torn = await page.evaluate('fight=false;torn') as number;
      if (torn < 3) throw new Error('the page took it down only ' + torn + ' times, so this shows nothing');
      await pause(1000);
    }
    await pause(4000);
    equal([isNotOpen(page), (await cover(page)).includes('My kart is red'), await page.locator('#t').inputValue()], [false, true, 'My kart is red']);
  });
  await check('nor in a very small window', async () => {
    const size = (width: number, height: number): Promise<void> => worker(context).then((w) => w.evaluate(async ([a, b]) => { const [first] = await chrome.windows.getAll(); await chrome.windows.update(first!.id!, { width: a!, height: b! }); }, [width, height]));
    await size(200, 160);
    await pause(5000);
    await size(1366, 760);
    equal([isNotOpen(page), await cover(page) !== ''], [false, true]);
  });
  await check('a listed game that refuses to be left goes all the same', async () => {
    await race.bringToFront();
    if (!isNotOpen(race)) equal(await race.evaluate('refused') as number > 0, true); // or it refused nothing
    await until('it goes', 10, () => isNotOpen(race));
    return seconds(at) + ' after the stop, with the checks above in between';
  });
  await check('a page opened again while our worker was too busy to answer stays', async () => {
    await page.bringToFront();
    await until('the cover', 10, () => cover(page));
    const before = (await heard()).filter((w) => w === 'leave').length;
    await (await worker(context)).evaluate('testDeaf=true');
    await page.evaluate('fight=true;tear()');
    await until('it asks to be moved', 10, async () => (await heard()).filter((w) => w === 'leave').length > before);
    await page.evaluate('fight=false');
    await alex('takeBack', { childId: 'child-1', orderId: order });
    await until('the cover to go', 4, async () => await cover(page) === '');
    await pause(5000);
    equal([isNotOpen(page), await page.locator('#t').inputValue()], [false, 'My kart is red']);
    await (await worker(context)).evaluate('testDeaf=false');
    await alex('press', { childId: 'child-1', id: 'stop-2', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } });
    await until('the cover again', 60, () => cover(page));
  });
  await check('a page that keeps tearing its cover down is left, with no "Leave site?" to say no to', async () => {
    await page.bringToFront();
    const from = Date.now();
    await page.evaluate('fight=true;tear()');
    await until('it goes', 10, () => isNotOpen(page));
    await page.getByText('Fun time has ended').waitFor({ timeout: 5000 });
    equal(asked, 0);
    return seconds(from);
  });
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
