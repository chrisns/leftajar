// Run from screens/: node review-b/shots.ts [folder]. Opens the invented days in Chromium at phone and desktop size and saves pictures of the pages.
import { mkdirSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { chromium, type Page } from 'playwright';
import { bundle, serve } from './serve.ts';

const out = (process.argv[2] ?? new URL('./shots', import.meta.url).pathname) + '/';
mkdirSync(out, { recursive: true });
const server = await serve(0, await bundle());
const base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
const browser = await chromium.launch();
const settled = (page: Page): Promise<unknown> => page.waitForFunction(() => [...document.images].every((i) => {
  const r = i.getBoundingClientRect();
  return r.bottom < 0 || r.top > innerHeight || r.width === 0 || (!i.classList.contains('arriving') && i.complete);
}));
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const desk = { viewport: { width: 1280, height: 860 } };

async function open(who: string, size: object): Promise<{ page: Page; shot: (name: string, full?: boolean) => Promise<void> }> {
  const page = await (await browser.newContext({ colorScheme: 'light', ...size })).newPage();
  page.on('pageerror', (e) => { throw e; });
  page.on('console', (m) => { if (m.type() === 'error') throw new Error(m.text()); });
  await page.goto(base + who);
  await page.locator('.sitting').first().waitFor();
  return { page, async shot(name, fullPage = false) {
    if (fullPage) for (const down of [1, 2, 3, 4, 5, 6, 0]) { await page.evaluate((n) => scrollTo(0, n * innerHeight * 0.8), down); await settled(page); await page.waitForTimeout(150); }
    await settled(page); await page.waitForTimeout(100); await page.screenshot({ path: out + name + '.png', fullPage }); console.log(name); } };
}
async function scrub(page: Page, lane: number, across: number): Promise<void> {
  const box = (await page.locator('.scrub .lane .track').nth(lane).boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * across, box.y + 12, { steps: 12 });
}

try {
  {
    const { page, shot } = await open('/parent/Jo/', phone);
    await shot('phone-1-today');
    await shot('phone-2-today-whole', true);
    await page.getByRole('button', { name: 'Open' }).nth(1).click(); await shot('phone-3-child-asked'); await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Day before' }).click(); await page.getByText('viking longships').first().waitFor();
    await scrub(page, 0, 0.62); await shot('phone-4-scrubbing'); await page.mouse.up();
    await page.getByRole('button', { name: /its better when/ }).click(); await shot('phone-5-picture');
    await page.locator('.stage .screen').click({ position: { x: 330, y: 60 } }); await shot('phone-6-zoomed'); await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Nobody has said' }).click(); await page.evaluate(() => scrollTo(0, 0)); await shot('phone-7-filter');
    await page.locator('.answer.personal').last().click(); await shot('phone-8-one-tap');
  }
  {
    const { page, shot } = await open('/child/nell/', phone);
    await shot('phone-child-nell', true);
    await page.getByRole('button', { name: /Someone was horrible/ }).click(); await shot('phone-child-tell');
  }
  await (await open('/child/kit/', phone)).shot('phone-child-kit');
  {
    const { page, shot } = await open('/parent/Mal/', desk);
    await shot('desktop-1-today');
    await page.getByRole('button', { name: 'Day before' }).click(); await page.getByText('viking longships').first().waitFor();
    await shot('desktop-2-monday', true);
    await page.getByRole('button', { name: /its better when/ }).click(); await shot('desktop-3-picture');
  }
  await (await open('/child/nell/', desk)).shot('desktop-child-nell');
  await (await open('/parent/Jo/', { ...phone, colorScheme: 'dark' })).shot('phone-dark');
} finally {
  await browser.close();
  server.close();
}
