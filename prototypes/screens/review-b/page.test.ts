// The built page in headless Chromium, talking to the placeholder server on this machine.
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest';
import type { Day } from '#contract';
import { bundle, serve } from './serve.ts';

let browser: Browser, script: string;
const servers: Server[] = [];
let problems: string[] = [];
beforeAll(async () => { [browser, script] = await Promise.all([chromium.launch(), bundle()]); }, 60_000);
afterAll(async () => { await browser.close(); for (const s of servers) { s.closeAllConnections(); s.close(); } });
afterEach(() => { expect(problems).toEqual([]); problems = []; });

type Open = { delay?: number; maySearch?: boolean; size?: { width: number; height: number }; before?: (page: Page) => Promise<unknown>; base?: string };
async function open(who: string, o: Open = {}): Promise<{ page: Page; asked: { name: string; body: Record<string, unknown> }[]; base: string }> {
  let base = o.base;
  if (!base) {
    const server = await serve(0, script, { ...(o.delay ? { delay: o.delay } : {}), ...(o.maySearch ? { maySearch: true } : {}) });
    servers.push(server);
    base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  }
  const page = await browser.newPage({ viewport: o.size ?? { width: 390, height: 844 } });
  const asked: { name: string; body: Record<string, unknown> }[] = [];
  page.on('request', (r) => { if (r.method() === 'POST') asked.push({ name: r.url().split('/').at(-1)!, body: r.postDataJSON() as Record<string, unknown> }); });
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) problems.push(m.text()); });
  await o.before?.(page);
  await page.goto(base + who);
  await page.locator('.sitting').first().waitFor();
  return { page, asked, base };
}
const yesterday = async (page: Page): Promise<void> => { await page.getByRole('button', { name: 'Day before' }).click(); await page.getByText('viking longships').first().waitFor(); };
const track = async (page: Page, lane = 0) => (await page.locator('.scrub .lane .track').nth(lane).boundingBox())!;

test('nothing is wider than the phone, on any page', async () => {
  for (const who of ['/parent/Jo/', '/child/nell/', '/child/kit/']) for (const width of [320, 390]) {
    const { page } = await open(who, { size: { width, height: 700 } });
    expect([who, width, await page.evaluate(() => document.documentElement.scrollWidth)]).toEqual([who, width, width]);
    await page.close();
  }
});

test('dragging along a child\'s strip shows that minute, and letting go moves the page there', async () => {
  const { page } = await open('/parent/Jo/');
  await yesterday(page);
  const box = await track(page);
  await page.mouse.move(box.x + 4, box.y + 10);
  await page.mouse.down();
  const seen = new Set<string>();
  for (let i = 1; i <= 30; i++) { await page.mouse.move(box.x + (box.width * i) / 31, box.y + 10); seen.add((await page.locator('.preview b').textContent())!); }
  expect(seen.size).toBeGreaterThan(20);
  await page.mouse.move(box.x + (box.width * 59.5) / 90, box.y + 10);
  expect(await page.locator('.preview').textContent()).toBe('17:29NellTudor town');
  await page.mouse.up();
  expect(await page.locator('.preview').isHidden()).toBe(true);
  expect(await page.locator('.found').getAttribute('aria-label')).toContain('17:27');
  expect(await page.locator('.found').evaluate((el) => { const r = el.getBoundingClientRect(); return r.top > document.querySelector('.scrub')!.getBoundingClientRect().bottom && r.bottom < innerHeight; })).toBe(true);
  await page.close();
});

test('on a slow link a scrub never shows an old picture under a new time, and the last one asked for comes first', async () => {
  const { page, asked } = await open('/parent/Jo/', { delay: 250 });
  await yesterday(page);
  await page.waitForTimeout(1500);
  const box = await track(page);
  const before = asked.length;
  await page.mouse.move(box.x + 4, box.y + 10);
  await page.mouse.down();
  for (let i = 1; i <= 40; i++) {
    await page.mouse.move(box.x + (box.width * i) / 46, box.y + 10);
    const ok = await page.evaluate(() => { const img = document.querySelector<HTMLImageElement>('.preview img')!; return img.classList.contains('arriving') === !img.hasAttribute('src'); });
    expect(ok).toBe(true);
  }
  const started = Date.now();
  await page.locator('.preview img:not(.arriving)').waitFor();
  expect(asked.length - before).toBeGreaterThan(6);
  expect(Date.now() - started).toBeLessThan(1000);
  await page.mouse.up();
  await page.close();
});

test('a covered picture stays covered while scrubbing and in the viewer, until someone chooses to look', async () => {
  const { page, asked } = await open('/child/nell/');
  await page.waitForTimeout(500);
  expect(await page.locator('.sitting').first().innerText()).not.toContain('rubbish');
  const box = await track(page);
  await page.mouse.move(box.x + (box.width * 4.5) / 45, box.y + 10);
  await page.locator('.preview .cover').waitFor();
  await page.getByRole('button', { name: /^16:04, / }).click();
  await page.locator('.viewer .cover').waitFor();
  expect(await page.locator('.viewer').innerText()).not.toContain('rubbish');
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(300);
  expect(asked.filter((a) => a.body['pictureId'] === 'p-1604').length).toBe(0);
  await page.getByRole('button', { name: 'Look', exact: true }).click();
  await page.locator('.viewer img:not(.arriving)').waitFor();
  expect(await page.locator('.viewer').innerText()).toContain('rubbish');
  await page.close();
});

test('one tap marks a sitting, says no time moved, and undo puts it back', async () => {
  const { page, asked, base } = await open('/parent/Jo/');
  const card = page.locator('.sitting[data-child="kit"]').first();
  expect(await card.locator('[aria-pressed=true]').count()).toBe(0);
  await card.getByRole('button', { name: 'Homework' }).click();
  await card.getByText('You said homework').waitFor();
  expect(await page.locator('.toast').innerText()).toContain('No play time has moved');
  const sent = asked.filter((a) => a.name === 'label');
  expect(sent.length).toBe(1);
  expect(sent[0]!.body).toMatchObject({ childId: 'kit', label: 'homework', span: { from: '2026-12-15T16:10:00Z', to: '2026-12-15T16:24:00Z' } });
  expect(asked.some((a) => a.name === 'correctMinutes')).toBe(false);
  const kit = await open('/child/kit/', { base });
  await kit.page.getByText('Jo said it was for school').waitFor();
  await kit.page.close();
  await page.getByRole('button', { name: 'Undo' }).click();
  await card.getByText('Nobody has said').waitFor();
  await page.close();
});

test('marking under "Nobody has said" leaves the card in view, and it goes when the filter is next used', async () => {
  const { page } = await open('/parent/Jo/');
  const chip = page.getByRole('button', { name: 'Nobody has said' });
  await chip.click();
  const card = page.locator('.sitting[data-child="kit"]').first();
  await card.getByRole('button', { name: 'Personal' }).click();
  await card.getByText('You said personal').waitFor();
  await chip.click(); await chip.click();
  expect(await page.locator('main').innerText()).not.toContain('Times tables');
  await page.close();
});

test('a child\'s claim is shown but never fills in the parent\'s answer', async () => {
  const { page } = await open('/parent/Mal/');
  await yesterday(page);
  const card = page.locator('.sitting[data-child="nell"]').first();
  expect(await card.innerText()).toContain('Nell said homework: “viking longships”');
  expect(await card.locator('[aria-pressed=true]').count()).toBe(0);
  await card.getByRole('button', { name: 'Split the sitting at 17:05' }).click();
  expect(await card.locator('.stretch').count()).toBe(2);
  expect(await card.locator('[aria-pressed=true]').count()).toBe(0);
  await page.close();
});

test('filters work together, and typing never searches what people wrote', async () => {
  const { page, asked } = await open('/parent/Jo/');
  await page.getByLabel('Find a page or site').pressSequentially('rubbish');
  expect(await page.locator('.result').innerText()).toContain('No picture matches');
  expect(await page.locator('.finder').innerText()).toContain('turned off');
  await page.getByRole('button', { name: 'Show everything' }).click();
  await page.getByLabel('Site', { exact: true }).selectOption('volcanofacts.example');
  await page.getByRole('button', { name: 'Homework', exact: true }).first().click();
  expect(await page.locator('.result').innerText()).toContain('5 pictures match');
  expect(asked.some((a) => a.name === 'search')).toBe(false);
  await page.close();
});

test('when turned on, a word search is a separate press and is recorded', async () => {
  const { page, asked, base } = await open('/parent/Jo/', { maySearch: true });
  await yesterday(page);
  await page.getByLabel('Find a page or site').fill('better when');
  expect(asked.some((a) => a.name === 'search')).toBe(false);
  await page.getByRole('button', { name: /Search what people wrote/ }).click();
  await page.getByText('8 pictures match').waitFor();
  const child = await open('/child/nell/', { base });
  await child.page.getByRole('button', { name: 'Day before' }).click();
  await child.page.getByText('were searched by Jo').waitFor();
  await child.page.close();
  await page.close();
});

test('only the day on show is asked for', async () => {
  const { page, asked } = await open('/parent/Jo/');
  await page.waitForTimeout(300);
  expect(asked.filter((a) => a.name === 'day').map((a) => a.body)).toEqual([{ childId: 'nell', localDate: '2026-12-15' }, { childId: 'kit', localDate: '2026-12-15' }]);
  await page.close();
});

test('arrow keys go through every minute, gaps included, with no reason given', async () => {
  const { page } = await open('/parent/Jo/');
  await page.getByRole('button', { name: /^16:06/ }).click();
  await page.keyboard.press('ArrowRight');
  await page.locator('.when b', { hasText: '16:07' }).waitFor();
  const help = (await page.locator('.viewer').innerText()).replace('16:07', '');
  await page.keyboard.press('ArrowRight');
  await page.locator('.when b', { hasText: '16:08' }).waitFor();
  const failed = (await page.locator('.viewer').innerText()).replace('16:08', '');
  expect(help).toBe(failed);
  expect(help).toContain('No picture this minute');
  await page.close();
});

test('a parent opening a child\'s call is told what to do first, and the child sees it was opened', async () => {
  const { page, base } = await open('/parent/Mal/');
  await page.locator('.ask').first().getByRole('button', { name: 'Open' }).click();
  await page.getByText('Go to Kit first').waitFor();
  await page.getByRole('button', { name: 'Show me the pictures' }).click();
  await page.locator('.viewer .cover').waitFor();
  const kit = await open('/child/kit/', { base });
  await kit.page.getByText('Mal has seen this').waitFor();
  await kit.page.close();
  await page.close();
});

test('telling sends nothing until yes, and never claims it was sent when it was not', async () => {
  const { page, asked } = await open('/child/nell/');
  const tell = async (last: string): Promise<void> => {
    await page.getByRole('button', { name: /Someone was horrible to me Or/ }).click();
    await page.getByRole('button', { name: 'Something else', exact: true }).click();
    await page.getByRole('button', { name: 'No, or I am not sure' }).click();
    await page.getByRole('button', { name: last }).click();
  };
  await tell('Not now');
  expect(asked.some((a) => a.name === 'tellParents')).toBe(false);
  await page.route('**/api/tellParents', (r) => r.abort(), { times: 1 });
  await tell('Yes, tell them');
  await page.getByRole('heading', { name: 'That did not send' }).waitFor();
  expect(await page.getByText('We told').count()).toBe(0);
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.getByRole('heading', { name: 'We told Mum or Dad' }).waitFor();
  const ids = asked.filter((a) => a.name === 'tellParents').map((a) => a.body['id']);
  expect(ids.length).toBe(2);
  expect(new Set(ids).size).toBe(1);
  await page.close();
});

test('locking away shuts the picture, removes the page from the day and says what to do', async () => {
  const { page } = await open('/parent/Jo/');
  await page.getByRole('button', { name: /^16:06/ }).click();
  await page.getByRole('button', { name: 'Lock this away' }).click();
  await page.getByRole('button', { name: 'Lock it away' }).click();
  await page.getByText('Call the police today').waitFor();
  expect(await page.locator('.viewer').count()).toBe(0);
  await page.getByRole('button', { name: 'Done' }).click();
  expect(await page.locator('main').innerText()).not.toContain('Rivers project');
  await page.close();
});

test('keeping a picture is shown to the child with the note', async () => {
  const { page, base } = await open('/parent/Jo/');
  await page.getByRole('button', { name: /^16:39/ }).click();
  await page.getByRole('button', { name: 'Keep', exact: true }).click();
  await page.getByLabel('What happened').fill('School told at 17:00');
  await page.locator('.sheet').getByRole('button', { name: 'Keep' }).click();
  await page.locator('.toast', { hasText: 'Kept' }).waitFor();
  const child = await open('/child/nell/', { base });
  await child.page.getByText('Jo kept the pictures from 16:29 to 16:44: School told at 17:00').waitFor();
  await child.page.close();
  await page.close();
});

test('a page title is only ever text', async () => {
  const { page } = await open('/parent/Jo/', { before: (p) => p.route('**/api/day', async (r) => {
    const answer = await r.fetch();
    const day = await answer.json() as Day;
    for (const e of day.events) for (const w of e.windows) if (w.shown) w.shown.page.title = '<img src=x onerror="document.title=1">';
    await r.fulfill({ response: answer, json: day });
  }) });
  await page.getByRole('button', { name: /^16:02/ }).click();
  expect(await page.locator('.facts h2').textContent()).toContain('<img src=x');
  expect(await page.locator('img[src=x]').count()).toBe(0);
  await page.close();
});
