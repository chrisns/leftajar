// Usage: node scripts/codes-browser.ts [--keep directory]     About two minutes, at any hour.
// One-time codes in Playwright's Chromium, with the real family server and made-up sites, all on this computer. The server is shut off before
// a code is typed, and nothing is told to the laptop by hand. The codes are worked out here by node:crypto, not by our own sums.
import { createHmac } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { cloudgamePage, openSites, pressOurs, reads } from './made-up.ts';

const { keep } = parseArgs({ options: { keep: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
const work = mkdtempSync(path(tmpdir(), 'leftajar-codes-browser-'));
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
/** What any authenticator shows now, or so many half minutes from now. */
function shown(secret: string, from = 0): string {
  const bits = [...secret].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('');
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const count = Buffer.alloc(8);
  count.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + from));
  const mac = createHmac('sha1', key).update(count).digest();
  return String((mac.readUInt32BE(mac.at(-1)! & 15) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}
const [game, film, doc] = ['https://cloudgame.now.gg/game/race', 'https://www.youtube.com/watch?v=castles', 'https://docs.google.com/document/d/castles/edit'];
const sites = await openSites(work, (host) => (host.startsWith('cloudgame.') ? cloudgamePage : '<h1>My work</h1><textarea id=t rows=6 cols=60></textarea>'));
// Noon at home whenever this runs: near 04:00 the day turns, and limits would change under the check.
const timeZone = noonZone(Date.now());
const home = await openHome(Date.now, { timeZone });
const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: home.family.fetch });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const port = (http.address() as AddressInfo).port;
const alex = await home.parent();
const device = async () => (await alex('control', {})).children[0]!.laptops[0]!;
await buildExtension({ out, updateUrl: null });
let context: BrowserContext | undefined;
const shot = async (page: Page, name: string): Promise<void> => { if (keep) await page.screenshot({ path: path(keep, name + '.png') }); };
const cover = (page: Page): Promise<string> => reads(page, 'leftajar-cover');
const box = 'One-time code from a grown-up';
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
    args: ['--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768', `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
  });
  const browser = context;
  const worker = await until('the worker', 15, () => browser.serviceWorkers()[0]);
  const base = new URL('.', worker.url()).href;
  const page = browser.pages()[0]!;
  const setup = await browser.newPage();
  await setup.goto(base + 'setup.html');
  await setup.getByLabel('Server address').fill('http://127.0.0.1:' + port);
  await setup.getByLabel('A name for this laptop').fill('Blue laptop');
  await setup.getByLabel('Code from the parent page').fill((await alex('makePairingCode', { childId: 'child-1' })).code);
  await setup.getByRole('button', { name: 'We have read this' }).click();
  await setup.getByText('This laptop has joined').waitFor();
  await setup.close();
  // Open before there are limits. A page with words typed in it is covered where it is, and a game is sent to our own page.
  await page.goto(film);
  await page.locator('#t').pressSequentially('A comment half typed');
  const playing = await browser.newPage();
  await playing.goto(game);
  await page.bringToFront();
  const none = { funMinutes: 0, funOpens: '04:00', laptopOpens: null };
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone, sites: [...exampleRules.juniper.sites, { domain: 'cloudgame.now.gg', path: null, kind: 'just-play' }], days: { school: none, weekend: none, holiday: none } } });
  const { secret } = await alex('setCodes', { deviceId: (await device()).deviceId, change: { what: 'make', minutes: 60 } });
  if (!secret) throw new Error('no secret');

  await check('the laptop fetches its secret, and home says that it has', async () => { await until('it on the laptop', 75, async () => (await device()).codes?.onLaptop); });
  http.closeAllConnections();
  await new Promise((done) => { http.close(done); });

  await check('with home gone, the cover on a page has a box for a code', async () => {
    const said = await until('the box', 20, async () => { const all = await cover(page); return all.includes('Use a code') && all; });
    await shot(page, 'cover');
    return said;
  });
  await check('a wrong code is refused, in words', async () => {
    await pressOurs(page, 'leftajar-cover', box);
    await page.keyboard.type(shown(secret, -40), { delay: 30 });
    await page.keyboard.press('Enter');
    await until('the refusal', 10, async () => (await cover(page)).includes('That code did not work'));
    await shot(page, 'cover-wrong');
  });
  const code = shown(secret);
  await check('the right one, typed by hand, opens the page and says how much it gave', async () => {
    await pressOurs(page, 'leftajar-cover', box);
    await page.keyboard.type(code.slice(0, 3) + ' ' + code.slice(3), { delay: 30 });
    await pressOurs(page, 'leftajar-cover', 'Use a code');
    await until('the cover to go', 10, async () => (await cover(page)) === '');
    await shot(page, 'opened');
    return until('the news', 10, async () => { const said = await reads(page, 'leftajar-note'); return said.includes('1 hr') && said; });
  });
  await check('the game that was sent away can be opened again, and its strip counts the hour', async () => {
    const other = playing;
    await other.bringToFront();
    await until('it to be open', 40, async () => { if (other.url() === game) return true; await other.getByRole('button', { name: 'Open it' }).click({ timeout: 500 }).catch(() => undefined); return false; });
    const said = await until('the strip', 15, async () => { const all = await reads(other, 'leftajar-strip'); return all.includes('fun') && all; });
    await shot(other, 'strip');
    await other.close();
    return said;
  });
  await check('the same code again is refused on My time, and the next one adds an hour', async () => {
    const mine = await browser.newPage();
    await mine.goto(base + 'not-open.html');
    const input = mine.getByLabel(box);
    await input.fill(code);
    await mine.getByRole('button', { name: 'Use a code' }).click();
    await mine.getByText('That code has been used').waitFor();
    await shot(mine, 'my-time');
    await input.fill(shown(secret, 1));
    await input.press('Enter');
    await mine.getByText('The code gave you 1 hr of fun').first().waitFor();
    await shot(mine, 'my-time-again');
    await mine.close();
  });
  await check('three wrong codes make it wait, and after the minute it said, a right one is taken', async () => {
    const mine = await browser.newPage();
    await mine.goto(base + 'not-open.html');
    const input = mine.getByLabel(box);
    const type = async (typed: string, said: string): Promise<void> => { await input.fill(typed); await input.press('Enter'); await mine.getByText(said).last().waitFor({ timeout: 5000 }); };
    for (const back of [-40, -41, -42]) { await type(shown(secret, back), 'That code did not work'); await pause(500); }
    await type(shown(secret, 2), 'You can try again in 1 min');
    await pause(65_000);
    await type(shown(secret), 'open until');
    await until('three hours', 10, async () => /Fun left today: [23] hr/.test(await mine.locator('body').innerText()));
    await mine.close();
  });
  await check('homework is open too, and no page ever holds the secret', async () => {
    await page.goto(doc);
    await until('an open page', 10, async () => (await cover(page)) === '');
    if ((await page.content()).includes(secret)) throw new Error('it is there');
  });
  await check('a page opened from the web cannot read our storage', async () => {
    const found = await page.evaluate(() => typeof (globalThis as { chrome?: { storage?: unknown } }).chrome?.storage);
    if (found !== 'undefined') throw new Error(found);
  });
  await check('home is back: it hears of all three, once', async () => {
    await new Promise<void>((done) => { http.listen(port, '127.0.0.1', done); });
    await until('all three', 150, async () => (await device()).codes!.used.length === 3);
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
