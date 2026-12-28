// Pictures of the built page for looking at. Usage: node shots.mjs (after node build.mjs)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const here = (path) => new URL(path, import.meta.url).pathname;
mkdirSync(here('shots'), { recursive: true });
const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 900 };
const press = (name) => (page) => page.getByRole('button', { name, exact: true }).click();
const open = (name) => (page) => page.getByRole('link', { name }).click();

const scenes = [
  { name: 'phone-home', full: true },
  { name: 'phone-home-dark', dark: true, full: true },
  { name: 'phone-quiet', scenario: 'quiet' },
  { name: 'phone-evening', scenario: 'evening' },
  { name: 'phone-holiday-dark', scenario: 'holiday', dark: true },
  { name: 'phone-give-time', scenario: 'evening', act: [press('Give time to Juniper')] },
  { name: 'phone-allow-site', act: [press('Allow…')] },
  { name: 'phone-not-now-dark', dark: true, act: [(page) => page.getByRole('button', { name: 'Not now' }).last().click()] },
  { name: 'phone-pause', act: [press('Pause Rowan’s laptop')] },
  { name: 'phone-paused', act: [press('Pause Rowan’s laptop'), press('Pause'), (page) => page.getByText('Homework is stopped too').waitFor()] },
  { name: 'phone-week', full: true, act: [open(/Juniper’s week/)] },
  { name: 'phone-sites', act: [open(/Homework sites/)] },
  { name: 'phone-add-site', act: [open(/Homework sites/), press('Add a homework site'), (page) => page.getByLabel('Web address').fill('https://www.bbc.co.uk/newsround/123')] },
  { name: 'phone-youtube-warning', act: [press('Allow youtube.com for Rowan')] },
  { name: 'phone-large-text', view: { width: 320, height: 640 }, zoom: true, full: true },
  { name: 'desktop-home', view: desktop, full: true },
  { name: 'desktop-home-dark', view: desktop, dark: true },
  { name: 'desktop-week', view: desktop, act: [open(/Rowan’s week/)] },
];

// PARENT_A_BROWSER=chrome uses the installed Google Chrome with a throwaway profile, if Playwright's own browser is missing.
const browser = await chromium.launch(process.env.PARENT_A_BROWSER ? { channel: process.env.PARENT_A_BROWSER } : {});
try {
  for (const { name, scenario = 'afternoon', dark, view = phone, full = false, act = [], zoom } of scenes) {
    const page = await browser.newPage({ viewport: view, deviceScaleFactor: view === desktop ? 1 : 2, colorScheme: dark ? 'dark' : 'light', hasTouch: view !== desktop });
    page.on('pageerror', (error) => { throw error; });
    page.on('console', (message) => { if (message.type() === 'error') console.log(name + ' console: ' + message.text()); });
    await page.goto('file://' + here('dist/index.html') + '?scenario=' + scenario);
    await page.getByRole('heading', { name: 'Now' }).waitFor();
    if (zoom) await page.evaluate(() => { document.documentElement.style.fontSize = '150%'; });
    for (const step of act) await step(page);
    if (act.length) await page.waitForTimeout(150);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (wide > 0) console.log(name + ' scrolls sideways by ' + wide + 'px');
    await page.screenshot({ path: here('shots/' + name + '.png'), fullPage: full });
    await page.close();
  }
} finally { await browser.close(); }
console.log(scenes.length + ' pictures in shots/');
