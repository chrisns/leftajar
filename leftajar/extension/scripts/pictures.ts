// Usage: node scripts/pictures.ts --keep directory [--version 0.3.0] [--part setup|day|shut|codes|films] [--help-line none]
// About a quarter of an hour, side by side, most of it one part waiting for fun to run out.
// Takes every picture of the laptop's own screens again, for the guide and the listing, with a made-up child, made-up sites and the real family server,
// all on this computer. Double size, as a Chromebook of 1366 by 768. Not a check: a screen that never comes is said, and the rest go on.
// --help-line: `helpLine` in the household, which the child's pages name. Childline if it is left out.
// --version: what the pictures should say, when it is not yet the number in package.json.
import { createHmac } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import type { RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium, type Page } from 'playwright';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { openSites, reads } from './made-up.ts';

const { keep, version, part, 'help-line': helpLine } = parseArgs({ options: { keep: { type: 'string' }, version: { type: 'string' }, part: { type: 'string' }, 'help-line': { type: 'string' } } }).values;
const parts = ['setup', 'day', 'shut', 'codes', 'films'];
if (!keep || (part && !parts.includes(part))) throw new Error('--keep is a directory, and --part one of ' + parts.join(', '));
mkdirSync(keep, { recursive: true });
const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
async function until<T>(what: string, seconds: number, look: () => T | Promise<T>): Promise<NonNullable<T>> {
  for (const end = Date.now() + seconds * 1000; ;) {
    const found = await look();
    if (found) return found;
    if (Date.now() > end) throw new Error('Never happened: ' + what);
    await pause(200);
  }
}
/** What any authenticator shows now, or so many half minutes from now. */
function shown(secret: string, from = 0): string {
  const bits = [...secret].map((c) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5, '0')).join('');
  const count = Buffer.alloc(8);
  count.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + from));
  const mac = createHmac('sha1', Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))).update(count).digest();
  return String((mac.readUInt32BE(mac.at(-1)! & 15) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

const look = '<style>body{margin:0;font:18px/1.6 system-ui;color:#223}main{max-width:820px;margin:0 auto;padding:36px 28px}h1{font-size:34px;line-height:1.2}textarea{width:100%;font:inherit}</style>';
// Leftajar pictures a page when something on it changes, so something always does.
const moving = `<video autoplay muted width=2 height=2 style="position:absolute"></video><script>{const v=document.querySelector('video'),k=document.createElement('canvas'),d=k.getContext('2d');let n=0;setInterval(()=>{d.fillStyle=n++%2?'#000':'#111';d.fillRect(0,0,300,150)},200);v.srcObject=k.captureStream(5);v.play()}</script>`;
const words = 'The castle stood on a hill above the river. Its walls were three metres thick and the keep had four floors. The kitchens were kept apart from the hall in case of fire. ';
const race = `<style>body{margin:0;background:#17324d}canvas{display:block;width:100vw;height:100vh}</style><canvas width=1366 height=700></canvas><script>const c=document.querySelector('canvas').getContext('2d');let n=0;setInterval(()=>{n+=4;c.fillStyle='#7ec4e8';c.fillRect(0,0,1366,330);c.fillStyle='#4f9a4a';c.fillRect(0,330,1366,370);c.fillStyle='#fbe38a';c.beginPath();c.arc(1100,110,50,0,7);c.fill();c.fillStyle='#555c66';c.beginPath();c.moveTo(620,330);c.lineTo(746,330);c.lineTo(1150,700);c.lineTo(216,700);c.fill();c.fillStyle='#fff';for(let i=0;i<6;i++){const t=((i*60+n)%360)/360,y=330+370*t*t;c.fillRect(683-10*t-1,y,20*t+2,46*t+2)}c.fillStyle='#d3392f';c.fillRect(600,560,166,70);c.fillStyle='#25272b';c.fillRect(590,612,36,40);c.fillRect(740,612,36,40);c.fillStyle='#bfe3f5';c.fillRect(630,536,106,34);c.fillStyle='#fff';c.font='700 34px system-ui';c.fillText('Made-up race   Lap 2 of 3',40,60)},40)</script>`;
const made = (title: string, body: string): string => `<!doctype html><title>${title}</title>${look}${body}${moving}`;
const [game, film, doc, hamsters] = ['https://cloudgame.now.gg/game/race', 'https://www.youtube.com/watch?v=castles', 'https://docs.google.com/document/d/castles/edit', 'https://hamsters.example/'];
const answer = (host: string): string => {
  if (host.startsWith('docs.google')) return made('Castles project', `<main><h1>My castles project</h1><p>${words.repeat(3)}</p><p>${words.repeat(2)}</p><textarea id=t rows=5></textarea></main>`);
  if (host.startsWith('cloudgame')) return made('Made-up race', race);
  if (host.includes('youtube')) return made('How castles were built', '<main><div style="height:400px;border-radius:12px;background:linear-gradient(#89b6d8,#e9d7a8 60%,#6d8b4f 60%)"></div><h1>How castles were built</h1></main>');
  return made('All about hamsters', '<main><h1>All about hamsters</h1><div style="height:200px;border-radius:12px;background:radial-gradient(circle at 30% 60%,#d79a56 0 90px,transparent 92px),#f5e6c8"></div><p>Hamsters sleep in the day and run at night. They keep food in their cheeks.</p><p>Leave a comment:</p><textarea id=t rows=4></textarea></main>');
};

/** A laptop that has just joined, with its own family. Each part has a new one, so one that goes wrong spoils no other. */
async function laptop() {
  const work = mkdtempSync(path(tmpdir(), 'leftajar-pictures-'));
  const out = path(work, 'built');
  const sites = await openSites(work, answer);
  // Noon at home whenever this runs: near 04:00 the day turns, and limits would change under it.
  const timeZone = noonZone(Date.now());
  const home = await openHome(Date.now, { timeZone, ...(helpLine && { helpLine }) });
  const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: home.family.fetch });
  await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
  const alex = await home.parent();
  await buildExtension({ out, updateUrl: null, ...(version && { version }) });
  const context = await chromium.launchPersistentContext(path(work, 'profile'), {
    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
    args: ['--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--force-device-scale-factor=2', '--window-size=1366,768', `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
  });
  const worker = await until('the worker', 15, () => context.serviceWorkers()[0]);
  const base = new URL('.', worker.url()).href;
  const page = context.pages()[0]!;
  const shot = async (on: Page, name: string, fullPage = false): Promise<void> => { await pause(500); await on.screenshot({ path: path(keep!, name + '.png'), fullPage }); console.log('took  ' + name); };
  const setup = await context.newPage();
  await setup.goto(base + 'setup.html');
  await setup.getByRole('button', { name: 'We have read this' }).waitFor();
  const join = async (): Promise<void> => {
    await setup.getByLabel('Server address').fill('http://127.0.0.1:' + (http.address() as AddressInfo).port);
    await setup.getByLabel('A name for this laptop').fill('Blue laptop');
    await setup.getByLabel('Code from the parent page').fill((await alex('makePairingCode', { childId: 'child-1' })).code);
    await setup.getByRole('button', { name: 'We have read this' }).click();
    await setup.getByText('This laptop has joined').waitFor();
  };
  /** Joined, with the ordinary page in front and nothing else open. Leftajar opens a set-up page of its own, which would otherwise be in front. */
  const start = async (): Promise<void> => {
    await join();
    for (const other of context.pages()) if (other !== page) await other.close();
    await page.bringToFront();
  };
  let basedOn = 0;
  let orders = 0;
  return {
    alex, context, base, page, setup, shot, join, start, problems: home.problems,
    go: async (on: Page, url: string): Promise<void> => { await on.goto(url).catch(() => undefined); await pause(900); },
    says: (on: Page, box: 'strip' | 'note' | 'cover', has: RegExp, seconds = 70): Promise<string> => until(`${box} with ${has}`, seconds, async () => { const all = await reads(on, 'leftajar-' + box); return has.test(all) ? all : null; }),
    rules: async (funMinutes: number, { funCloses = '23:59', laptopCloses = null as string | null } = {}): Promise<void> => {
      const day = { funOpens: '04:00', laptopOpens: null, funMinutes };
      const night = { funCloses, laptopCloses };
      const sitesOf = [...exampleRules.juniper.sites, { domain: 'cloudgame.now.gg', path: null, kind: 'just-play' }];
      await alex('saveRules', { childId: 'child-1', basedOn, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone, trustMinutes: 45, unlistedAfter: 'uses-fun', sites: sitesOf, days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } as RulesDraft });
      basedOn += 1;
    },
    press: async (press: Parameters<typeof alex<'press'>>[1]['press']): Promise<string> => { const id = 'order-' + (orders += 1); await alex('press', { childId: 'child-1', id, press }); return id; },
    end: async (): Promise<void> => { await context.close().catch(() => undefined); sites.close(); http.closeAllConnections(); http.close(); await home.close(); rmSync(work, { recursive: true, force: true }); },
  };
}
type Laptop = Awaited<ReturnType<typeof laptop>>;

const jobs: Record<string, (l: Laptop) => Promise<void>> = {
  setup: async ({ setup, shot, join }) => {
    await shot(setup, 'setup');
    await setup.getByRole('heading', { name: 'Join this laptop' }).scrollIntoViewIfNeeded();
    // A real laptop has its address from Google's policy, so it is not asked for one.
    const address = setup.getByLabel('Server address');
    const hide = (hidden: boolean): Promise<void> => address.evaluate((box, h) => { (box as unknown as { parentElement: { style: { display: string } } }).parentElement.style.display = h ? 'none' : ''; }, hidden);
    await hide(true);
    await setup.mouse.wheel(0, 5000);
    await shot(setup, 'join-form');
    await hide(false);
    await join();
    await shot(setup, 'joined');
  },
  day: async ({ alex, context, base, page, shot, start, go, says, rules, press }) => {
    await start();
    await rules(60);
    await go(page, game); await says(page, 'strip', / fun left/); await shot(page, 'strip-fun');
    await go(page, doc); await says(page, 'strip', /Not using fun/); await shot(page, 'strip-homework'); await pause(125_000);
    await go(page, hamsters); await says(page, 'strip', /free left/); await shot(page, 'strip-free'); await pause(125_000);
    const mine = await context.newPage();
    await mine.goto(base + 'not-open.html');
    await mine.getByRole('heading', { name: 'My time' }).waitFor();
    await mine.getByLabel('Say why, if you like').fill('one more race');
    await shot(mine, 'my-time');
    await mine.getByRole('button', { name: 'Ask for 15 more minutes' }).click();
    await pause(2500); await shot(mine, 'ask-waiting');
    const ask = await until('the question at home', 15, async () => (await alex('control', {})).children[0]!.asks[0]?.ask);
    await alex('answerAsk', { askId: ask.id, says: 'no', note: 'Tea is ready', minutes: null, open: null });
    await mine.getByText('Tea is ready').first().waitFor({ timeout: 40_000 });
    await shot(mine, 'ask-answered'); await mine.close();
    await go(page, game); await page.bringToFront();
    await press({ kind: 'give', minutes: 15 }); await says(page, 'note', /gave you 15/); await shot(page, 'given');
    const stop = await press({ kind: 'stop-fun', inMinutes: 5, forMinutes: 30 });
    await says(page, 'note', /will stop fun/); await shot(page, 'stop-soon');
    await alex('takeBack', { childId: 'child-1', orderId: stop });
    await page.bringToFront();
    // 15 minutes were given and a few are used, so this is a few minutes from the end.
    await rules(0); await says(page, 'note', /of fun left today/, 600); await shot(page, 'running-low');
    // By now the day has pictures of all three pages.
    const day = await context.newPage();
    await day.goto(base + 'day.html');
    await day.locator('.frame img').first().waitFor({ timeout: 90_000 }); await pause(2500);
    await shot(day, 'child-day'); await shot(day, 'child-day-full', true);
    await day.locator('.frame:has(img)').first().click(); await pause(1500); await shot(day, 'child-picture');
    await day.keyboard.press('Escape');
    await day.getByRole('button', { name: /upset me/ }).first().click(); await shot(day, 'upset-ask');
    await day.getByRole('button', { name: 'Yes, tell them' }).click();
    await day.getByText('Well done for saying').waitFor(); await shot(day, 'upset-told');
    await day.close();
  },
  shut: async ({ alex, context, base, page, shot, start, go, says, rules, press }) => {
    await start();
    await rules(60);
    const typed = await context.newPage();
    await go(typed, hamsters); await typed.locator('#t').pressSequentially('Hamsters sleep all day and');
    await page.bringToFront(); await go(page, game); await says(page, 'strip', / fun left/);
    const stop = await press({ kind: 'stop-fun', inMinutes: 0, forMinutes: 30 });
    await page.getByText('A grown-up has stopped fun').waitFor({ timeout: 70_000 }); await shot(page, 'stopped');
    await typed.bringToFront(); await says(typed, 'cover', /\w/); await shot(typed, 'still-need');
    await typed.close({ runBeforeUnload: false });
    await alex('takeBack', { childId: 'child-1', orderId: stop });
    const other = await context.newPage();
    await go(other, 'https://www.youtube.com/shorts/a'); await pause(1500); await shot(other, 'shut-site');
    await other.getByRole('button', { name: /^Ask/ }).first().click(); await pause(1500); await shot(other, 'shut-site-asked'); await other.close();
    await alex('saveCallRules', { childId: 'child-1', rules: { allowed: ['meet'], weekdays: 'any', weekend: 'any' } });
    const call = await context.newPage();
    await until('no calls', 90, async () => { await call.goto('https://us02web.zoom.us/j/123').catch(() => undefined); await pause(2000); return call.url().startsWith(base + 'no-calls.html'); });
    await call.getByText('Allowed').waitFor(); await shot(call, 'no-calls'); await call.close();
    const shut = async (has: RegExp): Promise<void> => { await until('a page that says ' + has, 90, async () => { await go(page, game); return has.test(await page.locator('body').innerText().catch(() => '')); }); };
    await rules(0); await shut(/fun time is used up/); await shot(page, 'used-up');
    await rules(60, { funCloses: '11:00' }); await shut(/Fun is closed now/); await shot(page, 'fun-closed');
    const work = await context.newPage();
    await go(work, doc); await work.locator('#t').pressSequentially('The keep had four floors');
    await rules(60, { funCloses: '11:00', laptopCloses: '11:30' });
    await says(work, 'cover', /closed for the night/, 90); await shot(work, 'bedtime');
  },
  codes: async ({ alex, context, base, page, shot, start, go, says, rules }) => {
    await start();
    await rules(0);
    const device = async () => (await alex('control', {})).children[0]!.laptops[0]!;
    const { secret } = await alex('setCodes', { deviceId: (await device()).deviceId, change: { what: 'make', minutes: 60 } });
    if (!secret) throw new Error('no secret');
    await until('the codes on the laptop', 75, async () => (await device()).codes?.onLaptop);
    const mine = await context.newPage();
    await mine.goto(base + 'not-open.html');
    const box = mine.getByLabel('One-time code from a grown-up');
    await box.scrollIntoViewIfNeeded(); await shot(mine, 'code-box');
    await box.fill(shown(secret, -40)); await box.press('Enter');
    await mine.getByText('That code did not work').waitFor(); await box.fill(''); await shot(mine, 'code-wrong');
    await box.fill(shown(secret)); await box.press('Enter');
    await mine.getByText('The code gave you 1 hr of fun').first().waitFor(); await shot(mine, 'code-taken'); await mine.close();
    await go(page, film); await says(page, 'strip', /left/); await shot(page, 'code-strip');
  },
  films: async ({ context, base, page, shot, start, go, says, rules }) => {
    await start();
    await rules(60);
    // A film of the made-up race, filmed here and now.
    await go(page, game);
    const filmed = await page.evaluate<string>(`(async () => {
      const made = new MediaRecorder(document.querySelector('canvas').captureStream(25), { mimeType: 'video/webm', videoBitsPerSecond: 4e6 }), got = [];
      made.ondataavailable = (e) => got.push(e.data);
      made.start(); await new Promise((d) => setTimeout(d, 12000));
      await new Promise((d) => { made.onstop = d; made.stop(); });
      const all = new Uint8Array(await new Blob(got).arrayBuffer());
      let text = ''; for (let i = 0; i < all.length; i += 8192) text += String.fromCharCode(...all.subarray(i, i + 8192));
      return btoa(text);
    })()`);
    await go(page, doc);
    const player = await context.newPage();
    await player.goto(base + 'film.html'); await shot(player, 'films-empty');
    await player.locator('input[type=file]').setInputFiles({ name: 'The made-up race.webm', mimeType: 'video/webm', buffer: Buffer.from(filmed, 'base64') });
    await until('the film to move', 15, () => player.locator('video').evaluate((v) => (v as unknown as { currentTime: number }).currentTime > 1));
    await says(player, 'strip', /fun left/); await shot(player, 'films-playing');
    await player.getByRole('button', { name: 'Keep this film' }).click();
    await player.getByText('is kept in Leftajar').waitFor({ timeout: 15_000 }); await shot(player, 'films-kept');
  },
};

let missed = 0;
await Promise.all((part ? [part] : parts).map(async (name) => {
  const l = await laptop();
  try { await jobs[name]!(l); } catch (error) {
    missed += 1;
    console.log(`MISSED in ${name}: ${String(error).split('\n').slice(0, 3).join(' ')}`);
    for (const [i, p] of l.context.pages().entries()) await p.screenshot({ path: path(keep, `missed-${name}-${i}.png`), timeout: 5000 }).catch(() => undefined);
  }
  for (const problem of l.problems) console.log(`      ${name}: ${String(problem)}`);
  await l.end();
}));
process.exit(missed > 0 ? 1 : 0);
