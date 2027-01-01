// Usage: node scripts/films-browser.ts [--part chrome|vlc|hung] [--keep directory] [--films directory]     About a minute, at any hour.
// A film saved on the laptop, in Leftajar's own player, in Playwright's Chromium with the real family server. The film is a test picture and a tone.
// --part vlc: the same with an .avi, which Chrome cannot play and VLC's engine can, behind its wall.
// --part hung: VLC's page is made to hang while it plays, and fun time must still shut.
// --films: also says of every film in there whether it plays, with a picture and with sound. That is this Chromium, and a Chromebook may differ.
import { createHmac } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium, type BrowserContext, type Frame, type Page } from 'playwright';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { openSites, pressOurs, reads } from './made-up.ts';

const { keep, films, part } = parseArgs({ options: { keep: { type: 'string' }, films: { type: 'string' }, part: { type: 'string', default: 'chrome' } } }).values;
const parts = ['chrome', 'vlc', 'hung'];
if (!parts.includes(part)) throw new Error('--part is one of ' + parts.join(', '));
const vlc = part !== 'chrome';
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
const film = path(import.meta.dirname, vlc ? '../test/film.avi' : '../test/film.webm');
const words = path(work, 'film.srt');
writeFileSync(words, '1\n00:00:01,000 --> 00:01:30,000\nThis is a tone.\n\n2\n00:01:30,000 --> 00:03:00,000\nThis is still a tone.\n');
const cover = (page: Page): Promise<string> => reads(page, 'leftajar-cover');
const box = 'One-time code from a grown-up';
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
    // Muted, no tab ever counts as sounding. So this one sounds, into no loudspeaker.
    ...(part === 'hung' && { ignoreDefaultArgs: ['--mute-audio'] }),
    // The real Chromebook gave VLC's page no sound until somebody pressed inside it, and VLC waits for its sound. This Chromium does so only when told.
    args: [...(part === 'hung' ? ['--disable-audio-output'] : []), ...(part === 'vlc' ? ['--autoplay-policy=user-gesture-required'] : []), '--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768', `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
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
  // Behind the wall the page for films cannot be asked, so that page is.
  const walled = (): Frame | undefined => page.frames().find((f) => f.url().endsWith('/vlc.html'));
  const none = { at: 0, moving: false, sound: false, words: 0 };
  const inVlc = async (): Promise<typeof none> => await walled()?.evaluate<typeof none>(`({ at: player.currentTime, moving: !player.paused && !player.ended, sound: (player.player?.audioLevel.peak ?? 0) > 0.01, words: player.player?.tracks.filter((t) => t.type === 'text').length ?? 0 })`).catch(() => none) ?? none;
  const inChrome = (): Promise<typeof none> => page.locator('video').evaluate((v) => {
    const it = v as unknown as Playing;
    return { at: it.currentTime, moving: !it.paused, sound: it.webkitAudioDecodedByteCount > 0, words: it.textTracks[0]?.mode === 'showing' ? it.textTracks[0].cues?.length ?? 0 : 0 };
  });
  const now = (): Promise<typeof none> => vlc ? inVlc() : inChrome();
  const play = async (): Promise<void> => { if (vlc) await walled()?.evaluate('void player.play()').catch(() => undefined); else await page.locator('video').evaluate((v) => { void (v as unknown as Playing).play().catch(() => undefined); }); };
  const pick = (...file: string[]): Promise<void> => page.locator('input[type=file]').setInputFiles(file);
  const press = 'Press the picture to start the film.';
  /** In VLC the film waits for one real press. Nothing may be asked of VLC's page before that: asking counts as a press there. */
  const start = async (): Promise<void> => {
    if (part !== 'vlc') return;
    await page.getByText(press).waitFor({ timeout: 20_000 });
    await page.locator('iframe').click();
    await page.getByText(press).waitFor({ state: 'hidden', timeout: 10_000 });
  };

  await check('a film plays, and its strip says that it uses fun', async () => {
    await page.goto(base + 'film.html');
    await page.bringToFront();
    await pick(film, words);
    if (part === 'vlc') {
      await page.getByText(press).waitFor({ timeout: 20_000 });
      await pause(4000);
      const asked = await worker.evaluate(async (url) => { const { tabs } = (globalThis as unknown as { chrome: { tabs: { query: (q: object) => Promise<{ id: number }[]>; sendMessage: (id: number, m: object) => Promise<{ playing: boolean }> } } }).chrome; return tabs.sendMessage((await tabs.query({ url }))[0]!.id, { kind: 'leftajar-film' }); }, base + 'film.html');
      if (asked.playing) throw new Error('It takes fun time while it waits for a press');
      await shot(page, 'film-waits');
    }
    await start();
    await until('the film to move', 10, async () => { const { at, moving, sound } = await now(); return moving && sound && at > 1; });
    const said = await until('the strip', 15, async () => { const all = await reads(page, 'leftajar-strip'); return all.includes('fun left') && all; });
    await shot(page, 'film');
    return said;
  });
  // Any answer from the page for films, or none within two seconds. A page that is stuck itself never gives one.
  const soon = <T>(ask: Promise<T>): Promise<T | null> => Promise.race([ask.catch(() => null), pause(2000).then(() => null)]);
  const sounding = (): Promise<number> => worker.evaluate(async () => (await (globalThis as unknown as { chrome: { tabs: { query: (q: object) => Promise<object[]> } } }).chrome.tabs.query({ audible: true })).length);
  if (part === 'hung') await check('with VLC stuck for good while it plays, "Stop fun" still covers it, takes its page away and ends the sound', async () => {
    await until('the sound sign on the tab', 10, async () => await sounding() === 1);
    await walled()!.evaluate('setTimeout(() => { for (;;); }, 0)');
    await pause(500);
    if (await soon(walled()!.evaluate('1')) !== null) throw new Error('VLC is not stuck, so this shows nothing');
    if (await soon(page.evaluate('1')) !== 1) throw new Error('The page for films is stuck with it');
    const still = await sounding();
    await alex('press', { childId: 'child-1', id: 'stop-1', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
    await until('the cover', 40, async () => (await soon(cover(page)))?.includes('Use a code'));
    if (await page.locator('iframe').count() > 0) throw new Error('The page VLC is in was not taken away');
    const from = Date.now();
    await until('the sound to end', 15, async () => await sounding() === 0);
    return `it ${still ? 'was still sounding' : 'was silent'} while stuck, and silent ${Math.ceil((Date.now() - from) / 1000)} s after the cover`;
  });
  else {
    await check('kept in Leftajar, it is listed and plays with no file picked, and its subtitles with it', async () => {
      await page.getByRole('button', { name: 'Keep this film' }).click();
      await page.getByText('is kept in Leftajar').waitFor({ timeout: 15_000 });
      await page.reload();
      await page.getByRole('button', { name: 'film', exact: true }).click();
      await start();
      await until('it to move', 10, async () => { const { moving, sound, words: shown } = await now(); return moving && sound && shown === (vlc ? 1 : 2); });
      await shot(page, 'film-kept');
    });
    // Seen on a laptop: a press on VLC's picture was taken for typing in a frame, and a paused film held an update back.
    if (part === 'vlc') await check('a press on the picture is not taken for typing, so a paused film holds no update back', async () => {
      await page.locator('iframe').click();
      await pause(500);
      const holds = await worker.evaluate(async (url) => { const { tabs } = (globalThis as unknown as { chrome: { tabs: { query: (q: object) => Promise<{ id: number }[]>; sendMessage: (id: number, m: object, to: object) => Promise<boolean> } } }).chrome; return tabs.sendMessage((await tabs.query({ url }))[0]!.id, { kind: 'leftajar-typed' }, { frameId: 0 }); }, base + 'film.html');
      await page.locator('iframe').click();
      if (holds !== false) throw new Error('The page says that it holds words: ' + holds);
    });
    if (vlc) await check('VLC has none of our powers and no storage, and the ways we know of to the internet are shut', async () => {
      const found = await walled()!.evaluate<string[]>(`(async () => {
        const got = [];
        for (const name of ['storage', 'tabs', 'scripting', 'windows', 'management']) if (globalThis.chrome?.[name]) got.push('chrome.' + name);
        if (globalThis.chrome?.runtime?.id) got.push('chrome.runtime');
        const tries = {
          localStorage: () => localStorage.length, files: () => navigator.storage.getDirectory(), 'our page': () => parent.document.title,
          'a site': () => fetch('https://game.example/', { mode: 'no-cors' }), 'the server': () => fetch('http://127.0.0.1:${port}/', { mode: 'no-cors' }),
          'a picture': () => new Promise((yes, no) => { Object.assign(new Image(), { onload: yes, onerror: no, src: 'https://game.example/a.png' }); }),
          'a socket': () => new Promise((yes, no) => { Object.assign(new WebSocket('ws://127.0.0.1:${port}/'), { onopen: yes, onerror: no }); }),
        };
        if ('RTCPeerConnection' in globalThis || 'webkitRTCPeerConnection' in globalThis) got.push('calls');
        for (const [name, go] of Object.entries(tries)) { try { await go(); got.push(name); } catch { /* as it should be */ } }
        return got;
      })()`);
      if (found.length > 0) throw new Error('It has ' + found.join(', '));
      let left = false;
      http.on('request', ({ url }) => { if (url === '/leaving') left = true; });
      await walled()!.evaluate(`location.href = 'http://127.0.0.1:${port}/leaving'`).catch(() => undefined);
      await pause(1500);
      if (left) throw new Error('It can send itself to a site');
    });
    if (!vlc) await check('neither menu offers to save a kept film back into Files', async () => {
      if ((await page.locator('video').getAttribute('controlslist'))?.includes('nodownload') !== true) throw new Error('The menu of the player has Download in it');
      await page.evaluate(() => { const all = globalThis as unknown as { menus: boolean[]; addEventListener: (type: string, heard: (event: { defaultPrevented: boolean }) => void) => void }; all.menus = []; all.addEventListener('contextmenu', (event) => { all.menus.push(event.defaultPrevented); }); });
      await page.locator('video').click({ button: 'right' });
      await page.getByRole('heading').first().click({ button: 'right' });
      const menus = await page.evaluate(() => (globalThis as unknown as { menus: boolean[] }).menus);
      if (menus.length !== 2 || menus.includes(false)) throw new Error('A right click opens a menu: ' + JSON.stringify(menus));
      await play();
      await shot(page, 'film-menus');
    });
    if (vlc) await check('one in 4K that this laptop is too slow for says so at once, and a faster laptop tries it', async () => {
      const laptop = (cores: number): Promise<void> => page.evaluate((n) => {
        Object.defineProperty(navigator, 'hardwareConcurrency', { value: n, configurable: true });
        (globalThis as unknown as { VideoDecoder: { isConfigSupported: () => Promise<{ supported: boolean }> } }).VideoDecoder.isConfigSupported = () => Promise.resolve({ supported: false });
        // Whatever this computer's own Chrome can play, the film goes to VLC, as on a Chromebook.
        const video = (globalThis as unknown as { document: { querySelector: (what: string) => { canPlayType: unknown } } }).document.querySelector('video');
        Object.defineProperty(video, 'videoWidth', { value: 0, configurable: true });
      }, cores);
      const big = path(import.meta.dirname, '../test/film-4k.mkv');
      await laptop(8);
      await pick(big);
      await until('VLC to have it', 15, walled);
      await start();
      await pause(3000);
      if ((await page.getByRole('status').innerText()).includes('4K')) throw new Error('It is refused on a laptop with eight cores');
      await laptop(2);
      await pick(big);
      await until('VLC to have it', 15, walled);
      await start().catch(() => undefined);
      await page.getByText('This film is in 4K').waitFor({ timeout: 20_000 });
      if (walled()) throw new Error("VLC's page is still there");
      if (await page.getByRole('button', { name: 'Keep this film' }).isVisible()) throw new Error('It offers to keep it');
      await shot(page, 'film-4k');
    });
    await check('one that neither can play says so, and is not offered to keep', async () => {
      const broken = path(work, 'broken.avi');
      writeFileSync(broken, 'This is not a film. '.repeat(500));
      await pick(broken);
      await start();
      await page.getByText('This laptop cannot play this film').waitFor({ timeout: 20_000 });
      if (await page.getByRole('button', { name: 'Keep this film' }).isVisible()) throw new Error('It offers to keep it');
      await page.getByRole('button', { name: 'film', exact: true }).click();
      await start();
      await until('the other to play again', 15, async () => (await now()).moving && (await page.getByRole('status').innerText()) === '');
    });
    await check('home counts it as fun', async () => {
      const seconds = await until('fun time used', 150, async () => { const used = (await alex('control', {})).children[0]!.used; return used && used.funSeconds >= 30 && used.funSeconds; });
      return `${seconds} s`;
    });
    let left = 0;
    await check('"Stop fun" covers it and stops it, and it cannot be started again', async () => {
      await alex('press', { childId: 'child-1', id: 'stop-1', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
      await until('the cover', 40, async () => (await cover(page)).includes('Use a code'));
      left = vlc ? (JSON.parse(await page.evaluate<string>("localStorage.getItem('films')")) as { name: string; at: number }[]).find((f) => f.name.startsWith('film'))!.at : (await now()).at;
      if (vlc && await page.locator('iframe').count() > 0) throw new Error('The page VLC is in was not taken away');
      for (let i = 0; i < 4; i += 1) { await play(); await page.keyboard.press('Space'); await pause(1000); }
      await pause(500);
      const { at, moving } = await now();
      if (moving || (!vlc && at > left + 2) || await page.locator('iframe').count() > 0) throw new Error(`It went on from ${left} to ${at}${moving ? ', and moves' : ''}`);
      await shot(page, 'film-shut');
    });
    // Chrome gives what one of our pages says to every other page of ours as well, not only to the worker.
    if (!vlc) await check('a press on the cover of one film leaves the cover of another film alone', async () => {
      const other = await browser.newPage();
      await other.goto(page.url());
      await until('its cover', 15, async () => (await cover(other)).includes('Use a code'));
      let lifted = false;
      const looking = setInterval(() => { void cover(other).then((c) => { lifted ||= c === ''; }); }, 100);
      const before = await cover(page);
      await page.bringToFront();
      await pressOurs(page, 'leftajar-cover', box);
      await page.keyboard.type('000000', { delay: 30 });
      await page.keyboard.press('Enter');
      await until('the answer', 10, async () => (await cover(page)) !== before);
      await pause(2000);
      clearInterval(looking);
      const said = await cover(page);
      await other.close();
      if (lifted) throw new Error('The other cover was lifted');
      if (said.includes('is not iterable') || said.includes('undefined')) throw new Error('It said: ' + said);
      return said.split('\n').at(-1);
    });
    http.closeAllConnections();
    await new Promise((done) => { http.close(done); });
    await check('opened anew it is covered as well, and no part of it plays', async () => {
      await page.reload();
      await pick(film).catch((error: unknown) => { throw new Error(`${page.url()}: ${String(error)}`); });
      await until('the cover', 15, async () => (await cover(page)).includes('Use a code'));
      await pause(2000);
      if ((await now()).moving || await page.locator('iframe').count() > 0) throw new Error('It plays under the cover');
    });
    await check('with home gone, a code opens it, and it goes on from where it was', async () => {
      await pressOurs(page, 'leftajar-cover', 'One-time code from a grown-up');
      await page.keyboard.type(shown(secret), { delay: 30 });
      await page.keyboard.press('Enter');
      await until('the cover to go', 10, async () => (await cover(page)) === '');
      // One press, not one for the sound and one more to play.
      if (vlc) { await start(); await until('it to move', 10, async () => { const { at, moving } = await now(); return moving && at > left - 2; }); } else await play();
      await pause(1500);
      const { at, moving } = await now();
      if (!moving || at < left - 11) throw new Error(`It was at ${left} and is at ${at}`);
      return `left at ${Math.round(left)} s, now at ${Math.round(at)} s`;
    });
    for (const name of films ? readdirSync(films).filter((n) => !n.startsWith('.')) : []) {
      await pick(path(films!, name));
      await pause(5000);
      const inIt = walled() !== undefined;
      if (inIt) await start();
      await pause(5000);
      const { at, sound } = await (inIt ? inVlc() : inChrome());
      console.log(`      ${name}: ${at > 3 ? 'plays' : 'does not play'} in ${inIt ? 'VLC' : 'Chrome'}, sound ${sound ? 'yes' : 'no'}. "${await page.getByRole('status').innerText()}"`);
    }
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
