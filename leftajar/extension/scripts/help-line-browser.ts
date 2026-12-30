// Usage: node scripts/help-line-browser.ts [--keep directory]     Under a minute, at any hour.
// A home that wants nobody named, then one with words of its own, then Childline: every page of ours that a child can see, in Playwright's
// Chromium with the real family server. Help sites must open whichever it is.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium, type BrowserContext } from 'playwright';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { openSites, reads } from './made-up.ts';
import { minuteNow, worker } from './rig.ts';

const { keep } = parseArgs({ options: { keep: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
const work = mkdtempSync(path(tmpdir(), 'leftajar-help-line-browser-'));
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
  try { const found = await job(); console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : '')); }
  catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).split('\n')[0]); }
}
const cloudgame = 'https://cloudgame.now.gg/game/race';
const help = 'https://www.childline.org.uk/';
const sites = await openSites(work, () => '<h1>A made-up page</h1>');
const timeZone = noonZone(Date.now());
const hurry = { ahead: 0 };
const home = await openHome(() => Date.now() + hurry.ahead, { timeZone, helpLine: 'none' });
const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: (request) => home.family.fetch(request) });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const all = { funOpens: '04:00', laptopOpens: null, funMinutes: 0 };
const night = { funCloses: '23:59', laptopCloses: null };
const alex = await home.parent();
await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone, sites: [...exampleRules.juniper.sites, { domain: 'cloudgame.now.gg', path: null, kind: 'just-play' }], days: { school: all, weekend: all, holiday: all }, nights: { beforeSchool: night, other: night } } });
await buildExtension({ out, updateUrl: null });
// Chromium asks this computer whether anybody is there, and at night nobody is.
writeFileSync(path(out, 'worker.js'), 'chrome.idle.queryState = async () => "active";\n' + readFileSync(path(out, 'worker.js'), 'utf8'));
let context: BrowserContext | undefined;
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
    args: ['--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768', `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
  });
  const browser = context;
  const base = new URL('.', (await worker(browser)).url()).href;
  const page = browser.pages()[0]!;
  const setup = await browser.newPage();
  await setup.goto(base + 'setup.html');
  const first = await setup.getByText('What this laptop does').waitFor().then(() => setup.locator('body').innerText());
  await setup.getByLabel('Server address').fill('http://127.0.0.1:' + (http.address() as AddressInfo).port);
  await setup.getByLabel('A name for this laptop').fill('Blue laptop');
  await setup.getByLabel('Code from the parent page').fill((await (await home.parent())('makePairingCode', { childId: 'child-1' })).code);
  await setup.getByRole('button', { name: 'We have read this' }).click();
  await setup.getByText('This laptop has joined').waitFor();
  await setup.close();
  await page.bringToFront();
  /** The limits look at home now, and not within half a minute. An alarm goes by the computer's clock, which nobody has moved. */
  const look = async (): Promise<void> => { await (await worker(browser)).evaluate(() => chrome.alarms.create('enforce-next', { when: performance.timeOrigin + performance.now() + 50 })); await pause(1000); };
  async function text(url: string, ready: string): Promise<string> {
    await page.goto(url);
    return until(ready, 20, async () => { const words = await page.locator('body').innerText(); return words.includes(ready) ? words : null; });
  }
  /** Each of our pages in turn. A page that a child has open is drawn over; one not open yet is replaced. */
  async function everywhere(name: string): Promise<Record<string, string>> {
    const found: Record<string, string> = {};
    found['my pictures'] = await text(base + 'day.html', 'What this laptop does');
    await page.locator('[data-do="tell"]').click();
    await page.locator('[data-do="tell-yes"]').click();
    await page.getByText('Well done for saying').waitFor();
    found['telling'] = await page.locator('.tell').innerText();
    if (keep) await page.screenshot({ path: path(keep, name + '-pictures.png') });
    found['a call'] = await text(base + 'no-calls.html', 'When calls are open');
    if (keep) await page.screenshot({ path: path(keep, name + '-call.png') });
    found['not open'] = await until('the page is not open', 40, async () => {
      if (!page.url().includes('/not-open.html#')) { await look(); await page.goto(cloudgame).catch(() => undefined); return null; }
      const words = await page.locator('main').innerText().catch(() => '');
      return words.includes('What you asked for') || words.includes('Fun left today') ? words : null;
    });
    if (keep) await page.screenshot({ path: path(keep, name + '-not-open.png') });
    // A cover: the page was open, with words in it, when fun ended.
    await alex('press', { childId: 'child-1', id: 'give-' + name, press: { kind: 'give', minutes: 15 } });
    await until('fun again', 40, async () => { await look(); await page.goto('https://hamsters.example/').catch(() => undefined); await pause(1000); return !page.url().includes('not-open') && await reads(page, 'leftajar-cover') === ''; });
    await alex('press', { childId: 'child-1', id: 'stop-' + name, press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } });
    await look();
    found['a cover'] = await until('the cover', 40, () => reads(page, 'leftajar-cover'));
    if (keep) await page.screenshot({ path: path(keep, name + '-cover.png') });
    await page.goto(help);
    if (page.url() !== help) throw new Error('the help site did not open: ' + page.url());
    await alex('takeBack', { childId: 'child-1', orderId: 'stop-' + name });
    await alex('takeBack', { childId: 'child-1', orderId: 'give-' + name });
    return found;
  }
  async function heard(line: string): Promise<void> {
    await until('the laptop hears of ' + line, 60, async () => {
      if (await (await worker(browser)).evaluate(async () => (await chrome.storage.local.get('helpLine'))['helpLine']) === line) return true;
      await minuteNow(browser, hurry);
      return pause(2000).then(() => false);
    });
  }
  await check('before a laptop has joined, nobody is named', () => { if (/childline|0800/i.test(first)) throw new Error(first); });
  await heard('none');
  await check('none: no page of ours names anybody, and the help site opens with fun shut', async () => {
    for (const [where, words] of Object.entries(await everywhere('none'))) if (/childline|0800/i.test(words)) throw new Error(where + ': ' + words);
  });
  await home.helpLine('Ring Auntie Sam');
  await heard('Ring Auntie Sam');
  await check('words of our own: on every page, and Childline on none', async () => {
    for (const [where, words] of Object.entries(await everywhere('own'))) if (/childline|0800/i.test(words) || (where !== 'telling' && !words.includes('Ring Auntie Sam'))) throw new Error(where + ': ' + words);
  });
  await home.helpLine('usual');
  await heard('usual');
  await check('Childline: on every page', async () => {
    for (const [where, words] of Object.entries(await everywhere('usual'))) if (!words.includes('Childline')) throw new Error(where + ': ' + words);
  });
  await check('a box just clicked on the page that is not open is still there to type in when news draws it again', async () => {
    await until('the page is not open', 40, async () => { if (!page.url().includes('/not-open.html#')) { await look(); await page.goto(cloudgame).catch(() => undefined); } return page.url().includes('/not-open.html#'); });
    const box = page.getByLabel('Say why, if you like');
    await box.click();
    await alex('press', { childId: 'child-1', id: 'stop-later', press: { kind: 'stop-fun', inMinutes: 10, forMinutes: 30 } });
    await until('the news on the page', 60, async () => { await look(); return page.getByText('will stop fun at').isVisible(); });
    await page.keyboard.type('for school');
    if (await box.inputValue() !== 'for school') throw new Error('typed: ' + await box.inputValue());
  });
  await check('nothing went wrong at home', () => { if (home.problems.length > 0) throw new Error(home.problems.map(String).join()); });
} finally {
  await context?.close().catch(() => undefined);
  sites.close();
  http.closeAllConnections(); http.close();
  await home.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exit(failed === 0 ? 0 : 1);
