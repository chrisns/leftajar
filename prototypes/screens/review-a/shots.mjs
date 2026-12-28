// Pictures of the page: node review-a/shots.mjs r1. Opens dist/index.html from disk, no port. Any page error stops it.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const round = process.argv[2];
if (!/^[a-z0-9-]+$/.test(round ?? '')) throw new Error('Say which folder, for example: r1');
const only = process.argv[3];
const page = new URL('dist/index.html', import.meta.url).href;
const out = new URL(`shots/${round}/`, import.meta.url).pathname;
await mkdir(out, { recursive: true });

const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const small = { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const desktop = { viewport: { width: 1280, height: 800 } };
const tap = (name) => (p) => p.getByRole('button', { name }).first().click();
const line = (text) => (p) => p.locator('.messages .line', { hasText: text }).click();
const full = { fullPage: true };
const shots = [
  ['home', phone, 'evening', 'light', {}], ['home-full', phone, 'evening', 'light', full], ['home-dark', phone, 'evening', 'dark', {}], ['home-small', small, 'evening', 'light', {}],
  ['claim', phone, 'evening', 'light', {}, (p) => p.locator('.claim').first().evaluate((e) => e.scrollIntoView())],
  ['claim-answered', phone, 'evening', 'light', {}, (p) => p.locator('.claim .homework').first().click(), (p) => p.locator('.claim .personal').nth(1).click(), (p) => p.locator('.claim').first().evaluate((e) => e.scrollIntoView())],
  ['flag-covered', phone, 'evening', 'light', {}, tap('See what happened')],
  ['flag-open', phone, 'evening', 'light', {}, tap('See what happened'), tap('Show the picture')],
  ['moment-dark', phone, 'evening', 'dark', {}, line('rubbish')],
  ['moment-enlarged', phone, 'evening', 'light', {}, line('rubbish'), (p) => p.locator('.stage .screen').click({ position: { x: 340, y: 60 } })],
  ['moment-small', small, 'evening', 'light', {}, line('rubbish')],
  ['moment-grey', phone, 'evening', 'light', {}, (p) => p.locator('[data-key="frame nell nell-laptop 2026-12-15T16:13:00Z"]').first().click()],
  ['moment-gap', phone, 'evening', 'light', {}, line('that is not kind'), tap('On to 16:06'), tap('On to 16:07')],
  ['keep', phone, 'evening', 'light', {}, line('rubbish'), tap('Keep this')], ['tell', phone, 'evening', 'light', {}, line('rubbish'), tap('Tell Mal')],
  ['lock', phone, 'evening', 'light', {}, line('rubbish'), tap('Lock away')],
  ['other-parent', phone, 'evening', 'light', {}, line('rubbish'), tap('Tell Mal'), (p) => p.locator('#sheet').getByRole('button', { name: 'Tell Mal' }).click(), tap('Close'), tap('As Mal')],
  ['answered', phone, 'answered', 'light', full], ['desktop', desktop, 'evening', 'light', {}], ['desktop-dark-full', desktop, 'evening', 'dark', full],
  ['desktop-moment', desktop, 'evening', 'light', {}, line('rubbish')],
].filter(([name]) => !only || name.startsWith(only));
const browser = await chromium.launch();
for (const [name, device, scene, colorScheme, options, ...steps] of shots) {
  const context = await browser.newContext({ ...device, colorScheme, reducedMotion: 'reduce', locale: 'en-GB' });
  const p = await context.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto(`${page}?scene=${scene}`);
  await p.getByRole('heading', { level: 1 }).waitFor();
  p.setDefaultTimeout(5000);
  try { for (const step of steps) await step(p); } catch (e) { errors.push(e.message); }
  if (options.fullPage) {
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } scrollTo(0, 0); });
  }
  await p.waitForTimeout(250);
  await p.screenshot({ path: `${out}${name}.png`, ...options });
  await context.close();
  if (errors.length > 0) { console.log('FAILED ' + name + ': ' + errors.join(' | ')); process.exitCode = 1; }
}
await browser.close();
console.log(`${shots.length} pictures in ${out}`);
