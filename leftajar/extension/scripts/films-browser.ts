// Usage: node scripts/films-browser.ts [--keep directory] [--films directory]     About a minute, at any hour.
// A film saved on the laptop, in Leftajar's own player, in Playwright's Chromium with the real family server. The film is a test picture and a tone.
// --films: also says of every film in there whether it plays, with a picture and with sound. That is this Chromium, and a Chromebook may differ.
import { createHmac } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { openSites, pressOurs, reads } from './made-up.ts';

const { keep, films } = parseArgs({ options: { keep: { type: 'string' }, films: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
const work = mkdtempSync(path(tmpdir(), 'leftajar-films-browser-'));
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
const sites = await openSites(work, () => '<h1>My work</h1>');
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
const film = path(import.meta.dirname, '../test/film.webm');
const words = path(work, 'film.srt');
writeFileSync(words, '1\n00:00:01,000 --> 00:01:30,000\nThis is a tone.\n\n2\n00:01:30,000 --> 00:03:00,000\nThis is still a tone.\n');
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
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone } });
  const { secret } = await alex('setCodes', { deviceId: (await device()).deviceId, change: { what: 'make', minutes: 60 } });
  if (!secret) throw new Error('no secret');
  await until('the codes on the laptop', 75, async () => (await device()).codes?.onLaptop);
  type Playing = { currentTime: number; paused: boolean; webkitAudioDecodedByteCount: number; play: () => Promise<void>; textTracks: { length: number; 0?: { mode: string; cues: { length: number } | null } } };
  const now = (): Promise<{ at: number; moving: boolean; sound: boolean; words: number }> => page.locator('video').evaluate((v) => {
    const it = v as unknown as Playing;
    return { at: it.currentTime, moving: !it.paused, sound: it.webkitAudioDecodedByteCount > 0, words: it.textTracks[0]?.mode === 'showing' ? it.textTracks[0].cues?.length ?? 0 : 0 };
  });
  const play = (): Promise<void> => page.locator('video').evaluate((v) => { void (v as unknown as Playing).play().catch(() => undefined); });
  const pick = (...file: string[]): Promise<void> => page.locator('input[type=file]').setInputFiles(file);

  await check('a film plays, and its strip says that it uses fun', async () => {
    await page.goto(base + 'film.html');
    await page.bringToFront();
    await pick(film, words);
    await until('the film to move', 10, async () => { const { at, moving, sound } = await now(); return moving && sound && at > 1; });
    const said = await until('the strip', 15, async () => { const all = await reads(page, 'leftajar-strip'); return all.includes('fun left') && all; });
    await shot(page, 'film');
    return said;
  });
  await check('kept in Leftajar, it is listed and plays with no file picked, and its subtitles with it', async () => {
    await page.getByRole('button', { name: 'Keep this film' }).click();
    await page.getByText('is kept in Leftajar').waitFor({ timeout: 15_000 });
    await page.reload();
    await page.getByRole('button', { name: 'film', exact: true }).click();
    await until('it to move', 10, async () => { const { moving, sound, words: shown } = await now(); return moving && sound && shown === 2; });
    await shot(page, 'film-kept');
  });
  await check('neither menu offers to save a kept film back into Files', async () => {
    if ((await page.locator('video').getAttribute('controlslist'))?.includes('nodownload') !== true) throw new Error('The menu of the player has Download in it');
    await page.evaluate(() => { const all = globalThis as unknown as { menus: boolean[]; addEventListener: (type: string, heard: (event: { defaultPrevented: boolean }) => void) => void }; all.menus = []; all.addEventListener('contextmenu', (event) => { all.menus.push(event.defaultPrevented); }); });
    await page.locator('video').click({ button: 'right' });
    await page.getByRole('heading').first().click({ button: 'right' });
    const menus = await page.evaluate(() => (globalThis as unknown as { menus: boolean[] }).menus);
    if (menus.length !== 2 || menus.includes(false)) throw new Error('A right click opens a menu: ' + JSON.stringify(menus));
    await play();
    await shot(page, 'film-menus');
  });
  await check('one that Chrome cannot play says so, and is not offered to keep', async () => {
    await pick(path(import.meta.dirname, '../test/film.avi'));
    await page.getByText('This laptop cannot play this film').waitFor({ timeout: 10_000 });
    if (await page.getByRole('button', { name: 'Keep this film' }).isVisible()) throw new Error('It offers to keep it');
    await page.getByRole('button', { name: 'film', exact: true }).click();
    await until('the other to play again', 10, async () => (await now()).moving && (await page.getByRole('status').innerText()) === '');
  });
  await check('home counts it as fun', async () => {
    const seconds = await until('fun time used', 150, async () => { const used = (await alex('control', {})).children[0]!.used; return used && used.funSeconds >= 30 && used.funSeconds; });
    return `${seconds} s`;
  });
  let left = 0;
  await check('"Stop fun" covers it and stops it, and it cannot be started again', async () => {
    await alex('press', { childId: 'child-1', id: 'stop-1', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
    await until('the cover', 40, async () => (await cover(page)).includes('Use a code'));
    left = (await now()).at;
    for (let i = 0; i < 4; i += 1) { await play(); await page.keyboard.press('Space'); await pause(1000); }
    await pause(500);
    const { at, moving } = await now();
    if (moving || at > left + 2) throw new Error(`It went on from ${left} to ${at}${moving ? ', and moves' : ''}`);
    await shot(page, 'film-shut');
  });
  http.closeAllConnections();
  await new Promise((done) => { http.close(done); });
  await check('opened anew it is covered as well, and no part of it plays', async () => {
    await page.reload();
    await pick(film).catch((error: unknown) => { throw new Error(`${page.url()}: ${String(error)}`); });
    await until('the cover', 15, async () => (await cover(page)).includes('Use a code'));
    await pause(2000);
    if ((await now()).moving) throw new Error('It plays under the cover');
  });
  await check('with home gone, a code opens it, and it goes on from where it was', async () => {
    await pressOurs(page, 'leftajar-cover', 'One-time code from a grown-up');
    await page.keyboard.type(shown(secret), { delay: 30 });
    await page.keyboard.press('Enter');
    await until('the cover to go', 10, async () => (await cover(page)) === '');
    await play();
    await pause(1500);
    const { at, moving } = await now();
    if (!moving || at < left - 11) throw new Error(`It was at ${left} and is at ${at}`);
    return `left at ${Math.round(left)} s, now at ${Math.round(at)} s`;
  });
  for (const name of films ? readdirSync(films).filter((n) => !n.startsWith('.')) : []) {
    await pick(path(films!, name));
    await pause(9000);
    const { at, sound } = await now();
    console.log(`      ${name}: ${at > 3 ? 'plays' : 'does not play'}, sound ${sound ? 'yes' : 'no'}. "${await page.getByRole('status').innerText()}"`);
  }
} finally {
  await context?.close().catch(() => undefined);
  sites.close();
  http.closeAllConnections(); http.close();
  await home.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exit(failed === 0 ? 0 : 1);
