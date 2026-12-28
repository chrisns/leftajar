import { execFileSync } from 'node:child_process';
import type { Policy } from '@prototype/contract';
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from 'vitest';
import type { Fake } from '../src/demo/server.ts';

// Each job a parent has, done by pressing what they would press, in the built page. No port: it is opened from disk.
const here = (path: string): string => new URL(path, import.meta.url).pathname;
let browser: Browser;
let page: Page;
let errors: string[];
beforeAll(async () => {
  execFileSync(process.execPath, [here('../build.mjs')], { stdio: 'pipe' });
  const channel = process.env['PARENT_A_BROWSER']; // See README.md: only for when Playwright's own browser is missing.
  browser = await chromium.launch(channel ? { channel } : {});
}, 60_000);
afterAll(() => browser?.close());
beforeEach(async () => {
  errors = [];
  page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
});
afterEach(async () => { await page.close(); expect(errors).toEqual([]); });

const open = async (scenario: string): Promise<void> => {
  await page.goto('file://' + here('../dist/index.html') + '?scenario=' + scenario);
  await page.getByRole('heading', { name: 'Now', exact: true }).waitFor();
};
const press = (name: string | RegExp): Promise<void> => page.getByRole('button', { name, exact: typeof name === 'string' }).click();
const see = (text: string | RegExp): Promise<void> => page.getByText(text).first().waitFor();
const policy = (name: string): Promise<Policy> =>
  page.evaluate((child) => (window as unknown as { fake: Fake }).fake.world.policies.find((p) => p.childName === child)!, name);

test('see both children', async () => {
  await open('afternoon');
  await page.getByRole('heading', { name: 'Juniper is on a homework site' }).waitFor();
  await page.getByRole('heading', { name: 'Rowan is on a play site' }).waitFor();
});

test('approve time in one press, then a refused one', async () => {
  await open('afternoon');
  await press('Give 20 min');
  await see('Rowan has 20 more minutes.');
  await see('24 min of play left, until 18:00');
  expect((await policy('Rowan')).grants).toMatchObject([{ kind: 'time', minutes: 20 }]);
  await press('Not now');
  await press('Dinner is nearly ready');
  await press('Send answer');
  await page.getByRole('heading', { name: 'Nothing needs you' }).waitFor();
});

test('late time also opens the hours', async () => {
  await open('evening');
  await press('Give time to Juniper');
  await page.getByRole('radio', { name: '30 min' }).check();
  await see('Play hours will stay open until 20:35');
  await press('Give 30 min');
  await see(/42 min of play left, until 20:3\d/);
  expect((await policy('Juniper')).grants.map((g) => g.kind)).toEqual(['hours', 'time']);
});

test('approve a site for good', async () => {
  await open('afternoon');
  await press('Allow…');
  await page.getByRole('radio', { name: 'From now on' }).check();
  await press('Allow');
  await see('volcanoes.example is allowed for Juniper.');
  expect((await policy('Juniper')).rules.at(-1)).toMatchObject({ match: { domain: 'volcanoes.example', path: null }, category: 'homework' });
});

test('open a stopped page for an hour, unasked, with the YouTube warning', async () => {
  await open('quiet');
  await press('Allow youtube.com for Rowan');
  await see('Every video would count as homework');
  await press('Allow');
  await see('youtube.com/watch is allowed for Rowan.');
  const [grant] = (await policy('Rowan')).grants;
  expect(grant).toMatchObject({ kind: 'site', category: 'homework' });
});

test('pause, and end the pause', async () => {
  await open('quiet');
  await press('Pause Rowan’s laptop');
  await press('Pause');
  await see('Pausing now');
  await page.getByRole('heading', { name: /Rowan is paused until 16:5/ }).waitFor();
  await press('End pause for Rowan');
  await page.getByRole('heading', { name: 'Rowan is on a play site' }).waitFor();
});
test('pausing a laptop that is off does not claim to have worked', async () => {
  await open('evening');
  await press('Pause Rowan’s laptop');
  await press('Pause');
  await see('Will pause when the laptop is next on');
});

test('look back', async () => {
  await open('quiet');
  await press('Juniper');
  expect(await page.locator('.feed strong').allTextContents()).not.toContain('Rowan');
  await press('Day before');
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
  await see('35 min homework');
  await press('Day after');
  await page.getByRole('heading', { name: 'Today so far' }).waitFor();
});

test('change the school week', async () => {
  await open('afternoon');
  await page.getByRole('link', { name: /Rowan’s week/ }).click();
  const school = page.getByRole('group', { name: 'School day' });
  await school.getByRole('button', { name: '5 minutes more' }).click();
  await school.getByLabel('Play hours end').fill('15:00');
  await press('Save changes');
  await see('School day: play hours must end after they start.');
  await school.getByLabel('Play hours end').fill('18:30');
  await page.getByLabel('Friday').selectOption({ label: 'Weekend day' });
  await press('Save changes');
  await see('Rowan’s week is saved.');
  const saved = await policy('Rowan');
  expect(saved.plans['school']).toMatchObject({ leisureMinutes: 35, leisureWindows: [{ from: '16:00', to: '18:30' }] });
  expect(saved.week.fri).toBe('weekend');
  await page.getByRole('link', { name: /Back to today/ }).click();
  await see('9 min of play left, until 18:30');
});
test('half-made changes survive a refresh, and a clash is not overwritten', async () => {
  await open('afternoon');
  await page.getByRole('link', { name: /Rowan’s week/ }).click();
  await page.getByRole('group', { name: 'School day' }).getByLabel('Play time in minutes').fill('45');
  await page.evaluate(() => (window as unknown as { fake: Fake }).fake.saveAsSam('child-rowan', (p) => ({ ...p, week: { ...p.week, mon: 'weekend' } })));
  await page.waitForTimeout(5500);
  expect(await page.getByRole('group', { name: 'School day' }).getByLabel('Play time in minutes').inputValue()).toBe('45');
  await press('Save changes');
  await see('The other parent changed this week');
  expect((await policy('Rowan')).plans['school']?.leisureMinutes).toBe(30);
});

test('add a homework site for both, then remove it', async () => {
  await open('quiet');
  await page.getByRole('link', { name: /Homework sites/ }).click();
  await press('Add a homework site');
  await press('Add site');
  await see('Paste or type a web address.');
  await page.getByLabel('Web address').fill('https://www.purplemash.com/sch/example');
  await see('Juniper: changes from “ask first” to homework');
  await press('Add site');
  await see('purplemash.com is now homework for Juniper and Rowan.');
  for (const name of ['Juniper', 'Rowan']) expect((await policy(name)).rules.at(-1)?.match.domain).toBe('purplemash.com');
  await press('Remove purplemash.com');
  await see('Juniper: ask first');
  await press('Remove');
  await see('purplemash.com is no longer homework.');
});

test('says so when home cannot be reached, and claims nothing', async () => {
  await open('afternoon');
  await page.evaluate(() => (window as unknown as { fake: Fake }).fake.setOffline(true));
  await press('Give 20 min');
  await see('Could not reach home. Nothing is confirmed.');
  await see('Cannot reach home. This is how things were at 16:40.');
  await page.evaluate(() => (window as unknown as { fake: Fake }).fake.setOffline(false));
  await page.waitForTimeout(500); // The notice moved the page, so taps are ignored for a moment. See app.ts.
  await press('Give 20 min');
  await see('Rowan has 20 more minutes.');
  expect((await policy('Rowan')).grants).toHaveLength(1);
});

test('keyboard: focus goes into a sheet and comes back', async () => {
  await open('quiet');
  const give = page.getByRole('button', { name: 'Give time to Juniper' });
  await give.focus();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => document.activeElement?.textContent)).toBe('Give Juniper play time');
  await page.keyboard.press('Escape');
  expect(await give.evaluate((button) => button === document.activeElement)).toBe(true);
});

test('page titles from the web stay text', async () => {
  await open('quiet');
  await page.evaluate(() => {
    const { fake } = window as unknown as { fake: Fake };
    fake.world.devices[0]!.tab = { tabId: 1, url: 'https://docs.google.com/', title: '<img src=x onerror=alert(1)>' };
  });
  await see('<img src=x onerror=alert(1)>');
  expect(await page.locator('img').count()).toBe(0);
});
test.each(['light', 'dark'] as const)('text stands out enough, %s', async (colorScheme) => {
  await page.emulateMedia({ colorScheme });
  await open('afternoon');
  const poor = await page.evaluate(() => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const paint = (layers: string[]): number[] => { for (const c of layers) { canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); } return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const light = (rgb: number[]): number => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
    return [...document.querySelectorAll<HTMLElement>('body *')].flatMap((e) => {
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim());
      if (!own || !e.checkVisibility() || e.matches(':disabled')) return [];
      const behind: string[] = [];
      for (let p: HTMLElement | null = e; p; p = p.parentElement) behind.unshift(getComputedStyle(p).backgroundColor);
      const back = light(paint(behind));
      const front = light(paint([...behind, getComputedStyle(e).color]));
      const ratio = (Math.max(back, front) + 0.05) / (Math.min(back, front) + 0.05);
      return ratio < 4.5 ? [e.textContent + ' ' + ratio.toFixed(2)] : [];
    });
  });
  expect(poor).toEqual([]);
});
