// Pictures of the page: node parent-c/shots.mjs <folder under shots/>. Opens dist/index.html from disk, no port.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const round = process.argv[2];
if (!round) throw new Error('Say which folder, for example: final');
const page = new URL('dist/index.html', import.meta.url).href;
const out = new URL(`shots/${round}/`, import.meta.url).pathname;
await mkdir(out, { recursive: true });

const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const small = { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const desktop = { viewport: { width: 1280, height: 800 } };
const tap = (name) => (p) => p.getByRole('button', { name, exact: typeof name === 'string' }).first().click();
const key = (label, press, times = 1) => async (p) => {
  await p.getByRole('slider', { name: label }).focus();
  for (let i = 0; i < times; i++) await p.keyboard.press(press);
};
const shots = [
  ['today', phone, 'school', 'light'], ['today-dark', phone, 'school', 'dark'], ['today-small', small, 'school', 'light'],
  ['today-changed', phone, 'school', 'light', key('Rowan, play ends', 'ArrowDown', 3)],
  ['holiday', phone, 'holiday', 'light'], ['evening', phone, 'evening', 'dark', tap(/^Yes, Rowan/)],
  ['week', phone, 'school', 'light', tap('Usual hours')], ['week-changed', phone, 'school', 'dark', tap('Usual hours'), key('Juniper, play ends', 'ArrowDown', 2)],
  ['sheet-time', phone, 'school', 'light', tap('Give Juniper more time')], ['sheet-pause', phone, 'holiday', 'light', tap('Pause all')],
  ['sheet-request', phone, 'school', 'dark', tap(/^Answer: Juniper/)], ['sheet-look-back', phone, 'school', 'light', tap(/^Juniper, look back/)],
  ['sheet-hours', phone, 'school', 'light', tap("Edit Rowan's hours today")],
  ['sheet-site', phone, 'school', 'light', tap('Homework sites'), (p) => p.getByLabel('Web address').fill('https://www.youtube.com/@science')],
  ['desktop', desktop, 'school', 'light', key('Juniper, play ends', 'ArrowDown', 2)], ['desktop-week-dark', desktop, 'school', 'dark', tap('Usual hours')],
];
const browser = await chromium.launch();
for (const [name, device, scene, colorScheme, ...steps] of shots) {
  const context = await browser.newContext({ ...device, colorScheme, reducedMotion: 'reduce', locale: 'en-GB' });
  const p = await context.newPage();
  p.on('pageerror', (e) => { throw e; });
  await p.goto(`${page}?scene=${scene}`);
  await p.getByRole('heading', { name: 'Juniper' }).waitFor();
  for (const step of steps) await step(p);
  await p.waitForTimeout(250);
  await p.screenshot({ path: `${out}${name}.png` });
  await context.close();
}
await browser.close();
console.log(`${shots.length} pictures in ${out}`);
