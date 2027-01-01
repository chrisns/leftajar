// Does every job of 0.2's on the built pages, in a real browser over a real port, with a pretend household. Shots go to parent/shots.
// node parent/test/control-browser.ts [part of a name]
// The set-up, the shots and the audit are browser.ts's.
import assert from 'node:assert/strict';
import { chromium, type Page } from 'playwright';
import { appSite, appUrl, clockAt, codesFor, stepAt, type DayNotes } from '@leftajar/contract';
import { funLeft, now, pretendHousehold, today, type Pretend } from './control-household.ts';
import { minutes } from './household.ts';
import { withLaptop } from './control-laptop.ts';
import { audit, button, childsPage, desktop, drawn, parentsPage, phone, prepare, shot, shots, small, to, wake, words, type Tab } from './rig.ts';
import { serve } from './serve.ts';

const only = process.argv[2] ?? '';
const pages = [await parentsPage(), await childsPage('control-practice-child')];
type SetUp = { size?: typeof phone; dark?: boolean; bigText?: boolean; child?: boolean; /** Where a parent opens it. Now, if not said. */ tab?: Tab; before?: (home: Pretend) => void; /** Console errors this job is meant to cause. */ expect?: RegExp; /** The device's own zone, if not the Mac's. */ deviceZone?: string };

const browser = await chromium.launch();
let failures = 0;
async function check(name: string, setUp: SetUp, work: (page: Page, home: Pretend) => Promise<void>): Promise<void> {
  if (!name.includes(only)) return;
  const home = pretendHousehold();
  setUp.before?.(home);
  const { origin, close } = await serve(pages, withLaptop(home));
  const context = await browser.newContext({ viewport: setUp.size ?? phone, colorScheme: setUp.dark ? 'dark' : 'light', deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce', locale: 'en-GB', ...(setUp.deviceZone ? { timezoneId: setUp.deviceZone } : {}) });
  await prepare(context, setUp.bigText);
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const faults: string[] = [];
  page.on('pageerror', (e) => { faults.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !setUp.expect?.test(m.text()) && !/status of 401/.test(m.text()) && !(setUp.expect && /Leftajar is not running/.test(m.text()))) faults.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith(origin) && !/^(blob|data):/.test(r.url())) faults.push('asked elsewhere: ' + r.url()); });
  try {
    await page.goto(origin + (setUp.child ? '/my-day' : '/leftajar/' + (setUp.tab ?? 'Now').toLowerCase()));
    if (!setUp.child) await ready(page, setUp.tab ?? 'Now');
    await work(page, home);
    assert.deepEqual(faults, []);
    console.log('ok    ' + name);
  } catch (error) {
    failures += 1;
    console.log('FAIL  ' + name + '\n      ' + (error as Error).message.split('\n').slice(0, 14).join('\n      '));
    await page.screenshot({ path: shots + 'failed-' + name.replace(/\W+/g, '-').slice(0, 60) + '.png' });
  }
  await context.close();
  close();
}
/** The tab has what it has to say, from both of the calls that fill it. */
const ready = (page: Page, tab: Tab): Promise<void> => (tab === 'Now' ? page.getByRole('region', { name: 'Juniper now' }).locator('.time') : page.getByRole('region', { name: tab === 'Limits' ? 'Limits and sites' : tab === 'Laptops' ? 'Laptops' : 'Juniper', exact: true })).first().waitFor();
const card = (page: Page, child: string) => page.getByRole('region', { name: child + ' now' });
const changed = (page: Page) => page.getByRole('region', { name: 'Changed today' });
const sheet = (page: Page) => page.locator('dialog.sheet');
const said = (home: Pretend, name: string): Record<string, unknown>[] => home.said.filter((s) => s.name === name).map((s) => s.input);
/** Shut, and wiped. The wiping comes a moment after the shutting, and until then its words can still be found. */
const gone = (page: Page): Promise<unknown> => page.waitForFunction(() => { const it = window.ours().querySelector<HTMLDialogElement>('dialog.sheet'); return !it?.open && !it?.textContent; });
/** The page's own minute, without waiting for one. */
const aMinuteLater = (page: Page): Promise<unknown> => wake(page).then(() => page.waitForTimeout(400));
/** Opens one of the sheets that a tab other than Now has. */
const tab = async (page: Page, name: Tab): Promise<void> => { await to(page, name); await ready(page, name); };

for (const name of ['Now', 'Pictures', 'Limits', 'Laptops'] as const) await check('look: ' + name, { tab: name }, async (page) => { await shot(page, 'control-' + name.toLowerCase(), true); await audit(page); });
await check('look: sheets', {}, async (page) => {
  const bad: string[] = [];
  for (const [name, on, open] of [
    ['give', 'Now', () => button(page, 'Give Juniper another amount').click()],
    ['stop', 'Now', () => button(page, 'Stop fun for Juniper').click()],
    ['open-site', 'Now', () => button(page, 'Open a site for Juniper').click()],
    ['ask-site', 'Now', () => button(page, 'Look and answer').click()],
    ['no', 'Now', () => button(page, 'Say no to Rowan').first().click()],
    ['limits', 'Limits', () => button(page, "Change Juniper's limits").click()],
    ['sites', 'Limits', () => button(page, 'See and change the list').click()],
    ['session', 'Pictures', () => page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).nth(0).click()],
  ] as const) {
    await tab(page, on);
    await open();
    await sheet(page).waitFor();
    if (name === 'open-site') { await sheet(page).getByLabel('Address').fill('https://www.bbc.co.uk/teach/class?x=1'); await sheet(page).getByRole('button', { name: 'Homework' }).click(); await sheet(page).getByRole('button', { name: 'Always' }).click(); }
    if (name === 'session') await sheet(page).getByRole('button', { name: 'School', exact: true }).click();
    await shot(page, 'sheet-' + name);
    await audit(page).catch((e: Error) => { console.log(name, e.message); bad.push(name); }); // all eight are looked at first
    await sheet(page).getByRole('button', { name: 'Close' }).click();
  }
  assert.deepEqual(bad, [], 'faults, printed above, on: ' + bad.join(', '));
});
await check('look: child', { child: true, size: desktop }, async (page) => { await page.getByRole('region', { name: 'My time' }).waitFor(); await shot(page, 'child-laptop'); await audit(page); });
await check('give 15 is one tap, and says when the laptop has it', { before: (h) => { h.hears = false; } }, async (page, home) => {
  await button(page, 'Give Juniper 15 min').dblclick();
  await card(page, 'Juniper').getByText('1 h 52 min', { exact: true }).waitFor();
  assert.equal(said(home, 'press').length, 1, 'a double tap is one gift');
  await changed(page).getByText('waiting for the laptop').waitFor();
  assert.equal(await changed(page).getByText('on the laptop').count(), 0);
  await card(page, 'Juniper').getByText('Not on the laptop yet').waitFor();
  await shot(page, 'given-waiting');
  await audit(page);
  home.hears = true;
  await changed(page).getByText('on the laptop').waitFor(); // it looks again by itself
  await card(page, 'Juniper').getByText('Not on the laptop yet').waitFor({ state: 'detached' });
  assert.equal(funLeft(home, 'juniper'), 112);
  // The other parent, or a second thought: asks before giving on top.
  await button(page, 'Give Juniper 15 min').click();
  await sheet(page).getByText('Alex gave 15 min at 16:42. This would be on top.').waitFor();
  assert.equal(said(home, 'press').length, 1);
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await button(page, 'Take back: 15 min more fun').click();
  await card(page, 'Juniper').getByText('1 h 37 min', { exact: true }).waitFor();
});
await check('a device set to another zone still shows the clock at home', { deviceZone: 'Pacific/Auckland' }, async (page) => {
  assert.equal(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone), 'Pacific/Auckland');
  await button(page, 'Give Juniper 15 min').click();
  await card(page, 'Juniper').getByText('1 h 52 min', { exact: true }).waitFor();
  await button(page, 'Give Juniper 15 min').click();
  await sheet(page).getByText('Alex gave 15 min at 16:42. This would be on top.').waitFor(); // 05:42 tomorrow where the device thinks it is
});
await check('a gift whose reply is lost is tried again under the same id, and counts once', { before: (h) => { h.loses.push('press'); }, expect: /502/ }, async (page, home) => {
  await button(page, 'Give Juniper 15 min').click();
  await card(page, 'Juniper').getByText('This may not have got through.').waitFor();
  await shot(page, 'given-lost');
  assert.ok(await button(page, 'Give Juniper 15 min').isDisabled(), 'a second gift cannot be started while one may be lost');
  assert.ok(await button(page, 'Give Juniper another amount').isDisabled(), 'nor from the sheet');
  assert.ok(await button(page, 'Stop fun for Juniper').isEnabled(), 'stopping is another matter');
  await card(page, 'Juniper').getByRole('button', { name: 'Try again' }).click();
  await card(page, 'Juniper').getByText('This may not have got through.').waitFor({ state: 'detached' });
  const [first, second] = said(home, 'press');
  assert.equal(said(home, 'press').length, 2);
  assert.equal(first!['id'], second!['id']);
  assert.equal(funLeft(home, 'juniper'), 112);
});
/** From now on each of these calls waits for `release`, and then fails or goes through. */
function slow(home: Pretend, names: readonly string[], fails = false): () => void {
  const { fetch } = home;
  let release = (): void => undefined;
  const held = new Promise<void>((done) => { release = done; });
  home.fetch = async (request) => {
    if (!names.some((n) => request.url.endsWith('/api/' + n))) return fetch(request);
    await held;
    return fails ? new Response('<h1>Bad gateway</h1>', { status: 502 }) : fetch(request);
  };
  return release;
}
const onceGiven = async (page: Page, home: Pretend, times = 1): Promise<void> => { while (said(home, 'press').length < times) await page.waitForTimeout(20); await page.waitForTimeout(200); };
await check('a second tap while the page is read again after a gift is not a second gift', {}, async (page, home) => {
  let release = (): void => undefined;
  const { fetch } = home;
  home.fetch = async (request) => { const reply = await fetch(request); if (request.url.endsWith('/api/press')) release = slow(home, ['control', 'notes']); return reply; };
  await button(page, 'Give Juniper 15 min').click();
  await onceGiven(page, home);
  await button(page, 'Give Juniper 15 min').click();
  release();
  await sheet(page).getByText('Alex gave 15 min at 16:42. This would be on top.').waitFor();
  assert.equal(said(home, 'press').length, 1);
});
await check('a second tap when the page could not be read again after a gift asks first', { expect: /502/ }, async (page, home) => {
  const { fetch } = home;
  home.fetch = async (request) => { const reply = await fetch(request); if (request.url.endsWith('/api/press')) slow(home, ['control'], true)(); return reply; };
  await button(page, 'Give Juniper 15 min').click();
  await onceGiven(page, home);
  await button(page, 'Give Juniper 15 min').click();
  await page.waitForTimeout(500);
  assert.equal(said(home, 'press').length, 1);
  await sheet(page).getByText('Alex gave 15 min at 16:42. This would be on top.').waitFor();
});
await check('a second gift, after a yes, when the page could not be read again asks first', { expect: /502/ }, async (page, home) => {
  const { fetch } = home;
  home.fetch = async (request) => { const reply = await fetch(request); if (request.url.endsWith('/api/answerAsk')) slow(home, ['control'], true)(); return reply; };
  await page.getByRole('region', { name: 'Asked for' }).getByRole('button', { name: 'Give 15 min' }).click();
  while (said(home, 'answerAsk').length < 1) await page.waitForTimeout(20);
  await changed(page).getByText('15 min more fun').waitFor();
  assert.equal(await changed(page).getByRole('button', { name: /Take back/ }).count(), 0, 'home has another id for it');
  await button(page, 'Give Rowan 15 min').click();
  await page.waitForTimeout(500);
  assert.equal(said(home, 'press').length, 0);
  await sheet(page).getByText('Alex gave 15 min at 16:42. This would be on top.').waitFor();
});
for (const names of [['control'], ['notes']]) await check('a second tap in the sheet while ' + names[0] + ' is read again is not a second gift', {}, async (page, home) => {
  let release = (): void => undefined;
  const { fetch } = home;
  home.fetch = async (request) => { const reply = await fetch(request); if (request.url.endsWith('/api/press')) release = slow(home, names); return reply; };
  await button(page, 'Give Juniper another amount').click();
  await sheet(page).getByRole('button', { name: '30 min' }).click();
  await sheet(page).getByRole('button', { name: 'Give 30 min' }).click();
  await onceGiven(page, home);
  // The very same place on the glass, whatever is there by now.
  await page.evaluate(() => { window.ours().querySelector<HTMLButtonElement>('dialog.sheet button[type=submit]')?.click(); });
  await page.waitForTimeout(200);
  const shown = await card(page, 'Juniper').innerText();
  release();
  await page.waitForTimeout(500);
  assert.deepEqual(said(home, 'press').map((p) => (p['press'] as { minutes: number }).minutes), [30]);
  assert.match(shown, /2 h 7 min/, 'counted before home was read');
  await gone(page);
  await card(page, 'Juniper').getByText('2 h 7 min', { exact: true }).waitFor();
});
await check('what was changed today, one waiting and one done', {}, async (page, home) => {
  await button(page, 'Give Juniper 15 min').click();
  await changed(page).getByText('on the laptop').waitFor();
  home.hears = false;
  await button(page, 'Give Rowan 15 min').click();
  await changed(page).locator('li', { hasText: 'Rowan' }).getByText('waiting for the laptop').first().waitFor();
  await changed(page).locator('li', { hasText: 'Juniper' }).getByText('on the laptop').waitFor();
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await changed(page).scrollIntoViewIfNeeded();
    await changed(page).screenshot({ path: import.meta.dirname + '/../shots/changed-' + width + '.png' });
    await audit(page);
  }
});
await check('a lost reply in a sheet locks the choices until it is through', { before: (h) => { h.loses.push('press'); }, expect: /502/ }, async (page, home) => {
  await button(page, 'Give Juniper another amount').click();
  await sheet(page).getByRole('button', { name: '30 min' }).click();
  await sheet(page).getByRole('button', { name: 'Give 30 min' }).click();
  await sheet(page).getByText('This may not have got through.').waitFor();
  assert.ok(await sheet(page).getByRole('button', { name: '45 min' }).isDisabled());
  await sheet(page).getByRole('button', { name: 'Try again' }).click();
  await gone(page);
  assert.equal(funLeft(home, 'juniper'), 127);
});
await check('more fun than fits says so, and can move the closing time', { before: (h) => { const r = h.kids['juniper']!.rules[0]!; r.nights.other.funCloses = '17:00'; } }, async (page, home) => {
  await card(page, 'Juniper').getByText('Only 17 min of it fits').waitFor();
  await button(page, 'Give Juniper another amount').click();
  await sheet(page).getByText(/Only 17 min of it fits before fun shuts/).waitFor();
  await sheet(page).getByRole('button', { name: /Move it to 17:15/ }).click();
  await shot(page, 'give-tight');
  await sheet(page).getByRole('button', { name: 'Give 15 min, until 17:15' }).click();
  await gone(page);
  await card(page, 'Juniper').getByText('Fun shuts at 17:15').waitFor();
  assert.deepEqual(said(home, 'press').map((p) => (p['press'] as { kind: string }).kind), ['give', 'fun-until']);
});
// T15.1. Rowan has a question about time open.
await check('T15 minutes from the card answer the question on show', {}, async (page, home) => {
  await button(page, 'Give Rowan 15 min').click();
  await page.getByText('I am nearly at the end').waitFor({ state: 'detached' });
  assert.deepEqual([said(home, 'answerAsk').length, said(home, 'press').length], [1, 0]);
  assert.equal(home.kids['rowan']!.asks[0]!.answer?.by, 'Alex');
});
await check('T15 minutes from the sheet answer it too', {}, async (page, home) => {
  await button(page, 'Give Rowan another amount').click();
  await sheet(page).getByRole('button', { name: '30 min' }).click();
  await sheet(page).getByRole('button', { name: 'Give 30 min' }).click();
  await gone(page);
  assert.deepEqual([said(home, 'answerAsk').length, said(home, 'press').length], [1, 0]);
});
await check('T15 the other parent\'s no is on show, and on the next card', {}, async (page, home) => {
  const kid = home.kids['rowan']!;
  kid.asks[0]!.answer = { askId: 'ask-time', says: 'no', note: 'After tea', by: 'Sam', at: '2026-12-22T16:42:00Z' };
  kid.asks.push({ ask: { id: 'again', at: '2026-12-22T16:43:00Z', kind: 'time', minutes: 15, words: null }, deviceId: 'rowan-laptop', answer: null });
  await aMinuteLater(page);
  await page.getByRole('region', { name: 'Answered today' }).getByText('Sam said no').waitFor();
  await page.getByRole('region', { name: 'Asked for' }).getByText('Sam said no at 16:42.').waitFor();
  await audit(page);
});
await check('T15 a sheet that is too late says who answered', { expect: /409/ }, async (page, home) => {
  await button(page, 'Say no to Rowan').first().click();
  home.kids['rowan']!.asks[0]!.answer = { askId: 'ask-time', says: 'yes', note: null, by: 'Sam', at: '2026-12-22T16:42:00Z' };
  await sheet(page).getByRole('button', { name: 'Say no', exact: true }).click();
  await sheet(page).getByText('Sam has already said yes. Nothing was changed.').waitFor();
});
await check('T15 after fun has shut, the later time is chosen already', { before: (h) => { h.kids['juniper']!.rules[0]!.nights.other.funCloses = '16:30'; } }, async (page, home) => {
  await button(page, 'Give Juniper 15 min').click();
  await sheet(page).waitFor();
  assert.equal(said(home, 'press').length, 0);
  await sheet(page).getByRole('button', { name: 'Give 15 min, until 17:00' }).click();
  await gone(page);
  assert.deepEqual(said(home, 'press').map((p) => (p['press'] as { kind: string }).kind), ['give', 'fun-until']);
});
await check('T15 the question waits for no day and no note', { expect: /502/ }, async (page) => {
  await page.route('**/api/day', (route) => route.fulfill({ status: 502, body: '' }));
  await page.reload();
  await page.getByRole('region', { name: 'Asked for' }).getByText('I am nearly at the end').waitFor();
});
await check('T15 on waking, the question does not queue behind the pictures', {}, async (page, home) => {
  await page.route('**/api/day', () => undefined);
  home.kids['rowan']!.asks[0]!.ask.words = 'new words';
  await aMinuteLater(page);
  await page.getByText('new words').waitFor();
});
await check('stop fun, then start it again', {}, async (page, home) => {
  await button(page, 'Stop fun for Juniper').click();
  await sheet(page).getByText('Homework sites and help stay open.').waitFor();
  await sheet(page).getByRole('button', { name: 'Now' }).click();
  await sheet(page).getByText('A game that is open can close at once').waitFor();
  await sheet(page).getByText('keeps the 1 h 37 min left.').waitFor();
  await sheet(page).getByRole('button', { name: 'Rest of today' }).click();
  await sheet(page).getByText('stays off for the rest of today.').waitFor();
  assert.equal(await sheet(page).getByText('keeps the').count(), 0);
  await sheet(page).getByRole('button', { name: 'Stop fun now' }).click();
  await gone(page);
  await card(page, 'Juniper').getByText('Stopped', { exact: true }).waitFor();
  await card(page, 'Juniper').getByText('until the end of today, by Alex').waitFor();
  await card(page, 'Juniper').getByText('1 h 37 min of fun not used').waitFor();
  assert.deepEqual(said(home, 'press')[0]!['press'], { kind: 'stop-fun', inMinutes: 0, forMinutes: null });
  await shot(page, 'stopped');
  await audit(page);
  await button(page, 'Start fun again').click();
  await card(page, 'Juniper').getByText('1 h 37 min', { exact: true }).waitFor();
});
await check('answer both asks, and both answers are saved', {}, async (page, home) => {
  await page.getByRole('region', { name: 'Asked for' }).getByRole('button', { name: 'Give 15 min' }).click();
  await page.getByText('I am nearly at the end').waitFor({ state: 'detached' });
  await button(page, 'Look and answer').click();
  await sheet(page).getByRole('button', { name: 'Homework' }).click();
  await sheet(page).getByRole('button', { name: 'Always' }).click();
  await sheet(page).getByText('museum.example/learn/volcanoes opens for Rowan from now on.').waitFor();
  await sheet(page).getByRole('button', { name: 'Yes, open it' }).click();
  await gone(page);
  assert.equal(await page.getByRole('region', { name: 'Asked for' }).count(), 0);
  const [time, site] = home.kids['rowan']!.asks;
  assert.equal(time!.answer?.says, 'yes');
  assert.equal(site!.answer?.by, 'Alex');
  assert.deepEqual(home.kids['rowan']!.rules[0]!.sites.at(-1), { domain: 'museum.example', path: '/learn/volcanoes', kind: 'school' });
});
await check('say no with a word, and lose politely to the other parent', { expect: /409/ }, async (page, home) => {
  await button(page, 'Say no to Rowan').first().click();
  await sheet(page).getByRole('button', { name: 'After tea' }).click();
  home.kids['rowan']!.asks[0]!.answer = { askId: 'ask-time', says: 'yes', note: null, by: 'Sam', at: '2026-12-22T16:42:00Z' };
  await sheet(page).getByRole('button', { name: 'Say no', exact: true }).click();
  await sheet(page).getByText('Sam has already said yes. Nothing was changed.').waitFor();
  assert.equal(home.kids['rowan']!.asks[0]!.answer.by, 'Sam');
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await button(page, 'Say no to Rowan').click();
  await sheet(page).getByLabel('Or your own').fill('Ask me at the weekend');
  await aMinuteLater(page);
  assert.equal(await sheet(page).getByLabel('Or your own').inputValue(), 'Ask me at the weekend');
  await sheet(page).getByRole('button', { name: 'Say no', exact: true }).click();
  await gone(page);
  assert.equal(home.kids['rowan']!.asks[1]!.answer?.note, 'Ask me at the weekend');
});
await check('open a site for an hour, and what cannot be opened says why', {}, async (page, home) => {
  await button(page, 'Open a site for Juniper').click();
  const address = sheet(page).getByLabel('Address');
  await address.fill('childline.org.uk');
  await sheet(page).getByText(/Help sites are always open/).waitFor();
  assert.ok(await sheet(page).getByRole('button', { name: 'Open it' }).isDisabled());
  await address.fill('https://www.youtube.com/watch?v=abc');
  await sheet(page).getByText('One video cannot be chosen by itself yet. This is all of YouTube.').waitFor();
  await address.fill('docs.google.com/document');
  await sheet(page).getByRole('button', { name: 'Fun' }).click();
  await sheet(page).getByText(/This would shut or charge for homework/).waitFor();
  await address.fill('drawing.example');
  await sheet(page).getByRole('button', { name: '1 hour' }).click();
  await aMinuteLater(page); // the page redraws under a half filled sheet
  assert.equal(await address.inputValue(), 'drawing.example');
  await sheet(page).getByRole('button', { name: 'Open it' }).click();
  await gone(page);
  await changed(page).getByText('drawing.example uses fun time until 17:42').waitFor();
  assert.equal(said(home, 'saveRules').length, 0);
});
await check('change limits, keep them through a closed sheet and another parent\'s save', { tab: 'Limits', expect: /409/ }, async (page, home) => {
  await button(page, "Change Juniper's limits").click();
  await sheet(page).getByRole('button', { name: 'School days' }).click();
  await button(page, 'More: On school days, fun for').click();
  await sheet(page).getByLabel('On school days, fun opens at').fill('16:00');
  await sheet(page).getByLabel('Before a school day').fill('');
  await sheet(page).getByText(/One of the times is missing/).waitFor();
  await sheet(page).getByLabel('Before a school day').fill('18:45');
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  // Meanwhile.
  const rules = home.kids['juniper']!.rules;
  await button(page, "Change Juniper's limits").click();
  await sheet(page).getByRole('button', { name: 'School days' }).click();
  await sheet(page).getByText('1 h 15 min', { exact: true }).waitFor();
  home.kids['juniper']!.rules = [{ ...rules[0]!, version: 2, savedBy: 'Sam', trustMinutes: 45 }];
  await shot(page, 'limits-changed');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await sheet(page).getByText(/The other parent has just changed these limits/).waitFor();
  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await gone(page);
  const saved = home.kids['juniper']!.rules.at(-1)!;
  assert.deepEqual([saved.version, saved.startsOn, saved.days.school.funMinutes, saved.days.school.funOpens, saved.nights.beforeSchool.funCloses, saved.trustMinutes], [3, '2026-12-23', 75, '16:00', '18:45', 45]);
});
await check('one set of limits for everyone: said once, changed once, saved for each', { tab: 'Limits', before: (h) => {
  const { sites, calendar, childId, ...same } = structuredClone(h.kids['juniper']!.rules[0]!);
  Object.assign(h.kids['rowan']!.rules[0]!, same);
  h.kids['rowan']!.rules[0]!.sites.pop(); // their own, and no reason to call the limits different
} }, async (page, home) => {
  const limits = page.getByRole('region', { name: 'Limits and sites' });
  assert.equal(await limits.getByText('The same limits as everyone.').count(), 2);
  await shot(page, 'limits-everyone-tab', true);
  await audit(page);
  await button(page, "Change everyone's limits").click();
  await sheet(page).getByRole('heading', { name: "Everyone's limits" }).waitFor();
  assert.equal(await sheet(page).getByText(/something different/).count(), 0);
  await sheet(page).getByRole('button', { name: 'School days' }).click();
  await button(page, 'More: On school days, fun for').click();
  await shot(page, 'limits-everyone');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Save for everyone, from tomorrow' }).click();
  await gone(page);
  const [juniper, rowan] = [home.kids['juniper']!.rules.at(-1)!, home.kids['rowan']!.rules.at(-1)!];
  assert.deepEqual([juniper.days.school.funMinutes, rowan.days.school.funMinutes, juniper.sites.length - rowan.sites.length, said(home, 'saveRules').length], [75, 75, 1, 2]);
  assert.equal(await limits.getByText('The same limits as everyone.').count(), 2);
});
await check('one child has something different: it is said, it stays, and it can be made the same', { tab: 'Limits' }, async (page, home) => {
  const newest = (childId: string) => home.kids[childId]!.rules.at(-1)!;
  await page.getByText('Their limits are not all the same.').waitFor();
  await button(page, "Change everyone's limits").click();
  await sheet(page).getByText(/These are Juniper's\. Rowan has something different for: fun on school days, fun at weekends, fun in the holidays, free minutes, sites on no list\./).waitFor();
  await shot(page, 'limits-apart');
  await audit(page);
  await sheet(page).getByLabel('Before a school day').fill('18:45');
  await sheet(page).getByRole('button', { name: 'Save for everyone, from tomorrow' }).click();
  await gone(page);
  assert.deepEqual(['juniper', 'rowan'].map((c) => [newest(c).nights.beforeSchool.funCloses, newest(c).days.school.funMinutes]), [['18:45', 60], ['18:45', 30]]);
  await button(page, "Change everyone's limits").click();
  await button(page, "Give everyone Juniper's").click();
  await button(page, 'More: Free minutes a day').click();
  await sheet(page).getByRole('button', { name: 'Save for everyone, from tomorrow' }).click();
  await gone(page);
  assert.deepEqual([newest('rowan').days.school.funMinutes, newest('rowan').unlisted, newest('rowan').trustMinutes, newest('juniper').trustMinutes, newest('rowan').childId], [60, 'either', 35, 35, 'rowan']);
  await page.getByText('Their limits are not all the same today. What was saved last is the same for everyone.').waitFor();
});
await check('nobody has limits: the first ones are for everyone, from either child, and one child can be chosen', { before: (h) => { for (const kid of Object.values(h.kids)) kid.rules = []; } }, async (page, home) => {
  await button(page, 'Set limits').last().click();
  await sheet(page).getByText(/Nobody has limits yet/).waitFor();
  await button(page, 'More: Free minutes a day').click();
  await sheet(page).getByRole('button', { name: 'Rowan', exact: true }).click();
  await sheet(page).getByRole('heading', { name: "Rowan's limits" }).waitFor();
  await sheet(page).getByText('50 min', { exact: true }).waitFor(); // what was changed came along
  await sheet(page).getByRole('button', { name: 'Everyone', exact: true }).click();
  await sheet(page).getByText('50 min', { exact: true }).waitFor();
  await shot(page, 'first-limits-everyone');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Save for everyone, from tomorrow' }).click();
  await gone(page);
  assert.deepEqual(['juniper', 'rowan'].map((c) => home.kids[c]!.rules.map((r) => [r.version, r.childId, r.trustMinutes])), [[[1, 'juniper', 50]], [[1, 'rowan', 50]]]);
});
await check("a child with no limits gets the other's, and a save that stops half way goes on where it was", { tab: 'Limits', expect: /409/, before: (h) => { h.kids['rowan']!.rules = []; } }, async (page, home) => {
  await button(page, "Change everyone's limits").click();
  await sheet(page).getByText(/Rowan has no limits yet\. Saving gives that child Juniper's, with the same list of sites\./).waitFor();
  await button(page, 'More: Free minutes a day').click();
  home.kids['rowan']!.rules = [{ ...structuredClone(home.kids['juniper']!.rules[0]!), childId: 'rowan', savedBy: 'Sam', trustMinutes: 0 }];
  await sheet(page).getByRole('button', { name: 'Save for everyone, from tomorrow' }).click();
  await sheet(page).getByText(/on top of theirs\. Juniper: saved already\. Look, then save again\./).waitFor();
  await sheet(page).getByRole('button', { name: 'Save for everyone, from tomorrow' }).click();
  await gone(page);
  assert.deepEqual(['juniper', 'rowan'].map((c) => [home.kids[c]!.rules.at(-1)!.version, home.kids[c]!.rules.at(-1)!.trustMinutes]), [[2, 35], [2, 35]]);
});
await check('a save that lands late leaves the sheet opened since, and what was changed in it', { tab: 'Limits' }, async (page, home) => {
  let release = (): void => undefined;
  const held = new Promise<void>((done) => { release = done; });
  await page.route('**/api/saveRules', async (route) => { await held; await route.continue(); }, { times: 1 });
  const open = async (): Promise<void> => { await button(page, "Change Juniper's limits").click(); await sheet(page).getByRole('button', { name: 'School days' }).click(); };
  await open();
  await button(page, 'More: On school days, fun for').click();
  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await sheet(page).getByRole('button', { name: 'Sending' }).waitFor();
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await open();
  await button(page, 'More: On school days, fun for').click(); // the same thing again, further
  await sheet(page).getByLabel('On school days, fun opens at').fill('16:00');
  const askedAgain = page.waitForResponse('**/api/control');
  release();
  await askedAgain;
  await page.waitForTimeout(400);
  assert.ok(await sheet(page).isVisible(), 'the sheet opened since is still open');
  await sheet(page).getByText('1 h 30 min', { exact: true }).waitFor();
  assert.equal(await sheet(page).getByLabel('On school days, fun opens at').inputValue(), '16:00');
  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await gone(page);
  const saved = home.kids['juniper']!.rules.at(-1)!;
  assert.deepEqual([saved.days.school.funMinutes, saved.days.school.funOpens, said(home, 'saveRules').length], [90, '16:00', 2]);
  await open(); // and nothing that went is still waiting to be saved
  assert.ok(await sheet(page).getByRole('button', { name: 'Nothing changed yet' }).isDisabled());
});
await check('days with no school are shown, and come from a calendar in Home Assistant', { tab: 'Limits', before: (h) => {
  h.kids['juniper']!.rules[0]!.calendar.daysOff = [{ name: 'Over already', dates: { from: '2026-12-01', to: '2026-12-02' } }, { name: 'Snow day', dates: { from: '2027-01-11', to: '2027-01-11' } }];
} }, async (page, home) => {
  await button(page, "Change Juniper's limits").click();
  await sheet(page).getByText('Monday 11 January').waitFor();
  await sheet(page).getByText(/calendar chosen for Juniper in Home Assistant/).waitFor();
  assert.equal(await sheet(page).getByText('Over already').count(), 0);
  assert.equal(await sheet(page).locator('input[type=date]').count(), 0);
  await sheet(page).getByText('Snow day', { exact: true }).scrollIntoViewIfNeeded();
  await shot(page, 'limits-holidays');
  await audit(page);
  await button(page, 'More: Free minutes a day').click();
  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await gone(page);
  assert.deepEqual(home.kids['juniper']!.rules.at(-1)!.calendar.daysOff.at(-1), { name: 'Snow day', dates: { from: '2027-01-11', to: '2027-01-11' } });
});
await check('put a site on the homework list for both, today, without bringing tomorrow\'s limits forward', { tab: 'Limits', before: (h) => {
  const [r] = h.kids['juniper']!.rules; h.kids['juniper']!.rules.push({ ...r!, version: 2, startsOn: '2026-12-23', savedBy: 'Sam', trustMinutes: 5 });
} }, async (page, home) => {
  await button(page, 'See and change the list').click();
  await sheet(page).getByLabel('Address').fill('https://www.timestables.example/');
  await sheet(page).getByRole('button', { name: 'Homework', exact: true }).click();
  await shot(page, 'sites-add');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Save, from today' }).click();
  await sheet(page).getByText('timestables.example', { exact: true }).waitFor();
  const has = (r: { sites: { domain: string; kind: string }[] }): boolean => r.sites.some((s) => s.domain === 'timestables.example' && s.kind === 'school');
  // The pretend server keeps one for today and one for tomorrow, as the contract says.
  assert.deepEqual(home.kids['juniper']!.rules.map((r) => [r.startsOn, r.trustMinutes, has(r)]), [['2026-12-22', 30, true], ['2026-12-23', 5, true]]);
  assert.ok(has(home.kids['rowan']!.rules[0]!));
  assert.equal(said(home, 'saveRules').length, 2, 'one save for each child, never two');
  await button(page, 'Remove timestables.example').click();
  await button(page, 'Yes, remove').click();
  await sheet(page).getByText('timestables.example', { exact: true }).waitFor({ state: 'detached' });
});
await check('say a game was school: the minutes come back as promised', { tab: 'Pictures' }, async (page, home) => {
  const before = funLeft(home, 'juniper');
  await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).first().click();
  assert.ok(await sheet(page).getByRole('button', { name: 'Say what it was first' }).isDisabled(), 'nothing is filled in');
  await sheet(page).getByRole('button', { name: 'School', exact: true }).click();
  await button(page, 'From one minute later').click();
  await button(page, 'From one minute later').click();
  await sheet(page).getByText('Fun left today: 1 h 37 min now, 1 h 44 min after.').waitFor();
  await sheet(page).getByRole('button', { name: 'School, and give 7 min back' }).click();
  await gone(page);
  assert.equal(funLeft(home, 'juniper'), before + 7);
  assert.deepEqual(said(home, 'correct'), [], 'the answer alone gives them back');
  await page.getByText('7 min no longer count as fun.').waitFor();
  // Again: only what is left of it comes back.
  await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).first().click();
  await sheet(page).getByRole('button', { name: 'School', exact: true }).click();
  await sheet(page).getByRole('button', { name: 'School, and give 2 min back' }).waitFor();
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await to(page, 'Now');
  await card(page, 'Juniper').getByText('1 h 44 min', { exact: true }).waitFor();
});
await check('not looked at yet, until a parent opens a picture in that strip; an answer or a small picture does not count', { tab: 'Pictures' }, async (page, home) => {
  const strips = page.getByRole('region', { name: 'Juniper', exact: true }).locator('.strip');
  const fresh = strips.getByText('Not looked at yet.');
  await fresh.first().waitFor();
  assert.equal(await fresh.count(), await strips.count(), 'fetching small pictures counts for nothing');
  const all = await fresh.count();
  await strips.first().locator('.frame[data-stop]').first().click();
  await page.getByRole('dialog', { name: 'Pictures, one at a time' }).getByRole('button', { name: 'Close' }).click();
  await strips.first().getByText('Not looked at yet.').waitFor({ state: 'detached' });
  assert.equal(await fresh.count(), all - 1);
  assert.equal(said(home, 'openedPicture').length, 1);
  await shot(page, 'looked-at');
  await audit(page);
  await page.reload();
  await fresh.first().waitFor();
  assert.equal(await fresh.count(), all - 1, 'home remembers');
});
const url = 'https://docs.google.com/document/d/rivers/edit';
/** What find/ would give, for one document with a comment on it. */
const unkind = (off = false): Partial<DayNotes> => ({
  ...(off ? { messagesOff: true } : {}),
  messages: off ? [] : [{ page: { url, title: 'Rivers project' }, notRead: 2, messages: [{ from: 'page', deviceId: 'juniper-laptop', pictureIds: ['p1'], first: now, last: now, copies: 1, noLongerOnPage: false,
    message: { kind: 'comment', author: 'Linden Example', timeShown: '4:12 PM Today', text: 'your part is rubbish' } }] }],
  toLookAt: [{ kind: off ? 'at-random' : 'messages', deviceId: 'juniper-laptop', from: now, to: now, pictureIds: ['p1'], why: off ? 'Picked by chance, so that every page has a turn.' : '1 message on “Rivers project”.' }],
  notShown: [{ kind: 'new', rows: 3 }],
});
await check('messages: a parent sees them, searches, and is told first that the child will see it', { tab: 'Pictures', before: (h) => { h.maySearch = true; h.kids['juniper']!.found = unkind(); h.kids['rowan']!.found = unkind(true); } }, async (page, home) => {
  const juniper = page.getByRole('region', { name: 'Juniper', exact: true });
  await juniper.getByText('your part is rubbish').waitFor();
  await juniper.getByText('They are in the pictures below.').waitFor();
  await page.getByRole('region', { name: 'Rowan', exact: true }).getByText('Messages are not copied or read, as agreed.').waitFor();
  assert.equal(await button(page, "Search Rowan's days").count(), 0);
  await button(page, "Search Juniper's days").click();
  await sheet(page).getByText('Juniper will see that you looked, and for what.').waitFor();
  await sheet(page).getByLabel('Look for').fill('rubbish');
  await shot(page, 'search');
  await button(page, 'Search').click();
  await sheet(page).getByText('Linden Example: rubbish').waitFor();
  await sheet(page).getByText('3 pictures not read, so it may still be there.').waitFor();
  await shot(page, 'search-found');
  await audit(page);
  assert.deepEqual(said(home, 'search'), [{ childId: 'juniper', words: 'rubbish' }]);
});
await check('messages: the child has the same list under their pictures, shut, with a warning, and a refresh does not shut it', { child: true, size: desktop, before: (h) => { h.kids['juniper']!.found = { ...unkind(), searches: [{ by: 'Alex', at: now, words: 'rubbish' }] }; } }, async (page) => {
  const list = page.getByRole('region', { name: 'What your grown-ups look at first' });
  await list.getByText('Alex searched for “rubbish”').waitFor(); // in sight without opening anything
  assert.equal(await page.getByText('your part is rubbish').isVisible(), false);
  const [pictures, under] = await Promise.all([page.locator('.strip').last(), list].map(async (l) => (await l.boundingBox())!.y));
  assert.ok(under! > pictures!, 'under the pictures');
  await shot(page, 'child-messages-shut', true);
  await list.getByText('Messages, and what your grown-ups look at first').click();
  await list.getByText('This list can have unkind words in it. You can open it with a grown-up.').waitFor();
  await list.getByText('They are in the pictures above.').waitFor();
  await page.getByText('your part is rubbish').waitFor();
  await aMinuteLater(page);
  assert.equal(await page.getByText('your part is rubbish').isVisible(), true);
  await shot(page, 'child-messages-open', true);
  await audit(page);
});
await check('messages off: the child is not warned of a list that is not there', { child: true, size: desktop, before: (h) => { h.kids['juniper']!.found = unkind(true); } }, async (page) => {
  await page.getByText('What your grown-ups look at first', { exact: true }).click();
  await page.getByText('Messages are not copied or read, as agreed.').waitFor();
  assert.equal(await page.getByText('unkind words').count(), 0);
  await audit(page);
});
// Three minutes before fun shuts: three can still be played, and the rest waits for tomorrow.
const nearlyShut = (h: Pretend): void => {
  const rules = h.kids['juniper']!.rules[0]!;
  const used = rules.days.holiday.funMinutes - funLeft(h, 'juniper'); // all of it
  for (const day of Object.values(rules.days)) day.funMinutes = used;
  for (const night of Object.values(rules.nights)) night.funCloses = clockAt(new Date(Date.parse(now) + 4 * 60_000).toISOString(), rules.timeZone);
};
await check('too late for today: the button names both days, and a lost correction does not give twice', { tab: 'Pictures', before: (h) => { nearlyShut(h); h.loses.push('correct'); }, expect: /502/ }, async (page, home) => {
  await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).first().click();
  await sheet(page).getByRole('button', { name: 'School', exact: true }).click();
  const press = sheet(page).getByRole('button', { name: /^School, and give 9 back: \d today, \d tomorrow$/ });
  await press.waitFor();
  await shot(page, 'session-split');
  await audit(page);
  const [, today, tomorrow] = /: (\d) today, (\d)/.exec((await press.textContent())!)!.map(Number);
  assert.equal(today! + tomorrow!, 9);
  await press.click();
  await sheet(page).getByRole('button', { name: 'Try again' }).click();
  await gone(page);
  assert.equal(home.kids['juniper']!.answers.length, 1);
  assert.deepEqual(home.kids['juniper']!.corrections.map((c) => [c.day, c.minutes]), [['2026-12-23', tomorrow]]);
  await page.getByText(`Alex gave ${tomorrow} min back for the next day.`).waitFor();
});
await check('say the marked part was school: free minutes top up, and no computer says what it was', { tab: 'Pictures' }, async (page, home) => {
  await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).nth(1).click();
  await sheet(page).getByText(/volcano poster/).waitFor();
  assert.equal(await page.getByText(/guess|may be school/i).count(), 0);
  await sheet(page).getByRole('button', { name: /What was marked/ }).click();
  await sheet(page).getByRole('button', { name: 'School', exact: true }).click();
  await sheet(page).getByText('Free minutes left for the buttons: 24 min now, 30 min after.').waitFor();
  await shot(page, 'session-marked');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Own interest' }).click();
  await sheet(page).getByText('No minutes move. Following an interest is fine.').waitFor();
  assert.equal(await sheet(page).getByText('Take minutes off tomorrow?').count(), 0, 'nothing may be taken unless the rules say so');
  // A picture opens on top, and back again.
  await sheet(page).locator('.reel button').first().click();
  await page.getByRole('dialog', { name: 'Pictures, one at a time' }).getByRole('button', { name: 'Close' }).click();
  await sheet(page).getByRole('button', { name: 'It was own interest' }).click();
  await gone(page);
  assert.equal(home.kids['juniper']!.orders.length, 0);
});
const withClock = (h: Pretend): void => { Object.assign(h.kids['juniper']!.rules[0]!, { unlistedAfter: 'uses-fun', trustMinutes: 0 }); };
await check('give-back rows: one tap gives a row back, once, and the other rows know of it', { tab: 'Pictures', before: withClock }, async (page, home) => {
  const rows = page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('region', { name: 'Time that counted' });
  await rows.waitFor();
  assert.equal(await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).count(), 0);
  await shot(page, 'give-back');
  await audit(page);
  const give = rows.getByRole('button', { name: /^Give \d+ back/ });
  const [many, words] = [await give.count(), await give.first().innerText()];
  const before = funLeft(home, 'juniper');
  await give.first().click();
  await rows.getByText('Alex gave this back.').first().waitFor();
  assert.ok(home.kids['juniper']!.answers.every((a) => a.says === 'school'));
  assert.equal(funLeft(home, 'juniper') - before, Number(/\d+/.exec(words)![0]));
  assert.ok(await give.count() < many);
  // Sam gives the next one a moment before Alex taps it: nothing is sent twice.
  const next = give.first();
  const answers = home.kids['juniper']!.answers;
  answers.push({ ...answers[0]!, id: 'sam-all', from: '2026-12-22T04:00:00Z', to: '2026-12-22T17:00:00Z', by: 'Sam' });
  const sent = said(home, 'answer').length;
  await next.click();
  await rows.getByText('Nothing was given. Look at the button again.').waitFor();
  assert.equal(said(home, 'answer').length, sent);
});
await check('give-back rows: a lost reply is tried again, and only part of a stretch can go back', { tab: 'Pictures', before: withClock, expect: /./ }, async (page, home) => {
  const rows = page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('region', { name: 'Time that counted' });
  await rows.waitFor();
  home.loses.push('answer');
  await rows.getByRole('button', { name: /^Give \d+ back/ }).first().click();
  await rows.getByRole('button', { name: 'Try again' }).click();
  await rows.getByText('Alex gave this back.').first().waitFor();
  assert.equal(new Set(said(home, 'answer').map((a) => a['id'])).size, said(home, 'answer').length - 1);
  await button(page, /^Give back only part of it/).first().click();
  await sheet(page).getByRole('button', { name: 'From one minute later' }).click();
  assert.equal(await sheet(page).getByText(/school|own interest/i).count(), 0);
  await shot(page, 'give-back-part');
  await sheet(page).getByRole('button', { name: /^Give \d+ back/ }).click();
  await gone(page);
  await page.getByText('Alex gave part of this back.').first().waitFor();
});
const openMarked = (page: Page): Promise<void> => page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).nth(1).click();
const mayTake = (h: Pretend): void => { h.kids['juniper']!.rules[0]!.mayTakeMinutes = true; };
const samSaysSchool = (h: Pretend): void => { h.kids['juniper']!.answers.push({ id: 'sam-1', childId: 'juniper', deviceId: 'juniper-laptop', from: '2026-12-22T16:08:00Z', to: '2026-12-22T16:16:00Z', says: 'school', by: 'Sam', at: '2026-12-22T16:42:10Z' }); };
await check('never past the kinder answer: the other parent said school first, so no minutes are offered or taken', { tab: 'Pictures', before: (h) => { mayTake(h); samSaysSchool(h); } }, async (page, home) => {
  await openMarked(page);
  await sheet(page).getByRole('button', { name: 'Own interest' }).click();
  await sheet(page).getByText(/Sam said school, and the kinder answer stands/).waitFor();
  assert.equal(await sheet(page).getByText('Take minutes off tomorrow?').count(), 0, 'no button to take');
  await sheet(page).getByRole('button', { name: 'It was own interest' }).click();
  await gone(page);
  assert.equal(home.kids['juniper']!.answers.length, 2, 'the answer itself is kept');
  assert.deepEqual(said(home, 'correct'), [], 'nothing is asked to be taken');
});
await check('never past the kinder answer: the other parent says school after the minutes were chosen, and none are taken', { tab: 'Pictures', before: mayTake }, async (page, home) => {
  await openMarked(page);
  await sheet(page).getByRole('button', { name: 'Own interest' }).click();
  await sheet(page).getByRole('button', { name: '6 min', exact: true }).click();
  samSaysSchool(home);
  await aMinuteLater(page);
  await sheet(page).getByText(/Sam said school, and the kinder answer stands/).waitFor();
  // The button may still name the minutes. What matters is what is sent.
  await sheet(page).getByRole('button', { name: /^(Own interest, and take|It was own interest)/ }).click();
  await gone(page);
  assert.equal(home.kids['juniper']!.answers.length, 2, 'the answer itself is kept');
  assert.deepEqual(said(home, 'correct'), [], 'nothing is asked to be taken');
});
await check('taking, only where the parents have allowed it, and never past the kinder answer', { tab: 'Pictures', before: (h) => { h.kids['juniper']!.rules[0]!.mayTakeMinutes = true; } }, async (page, home) => {
  const open = () => page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).nth(1).click();
  await open();
  await sheet(page).getByRole('button', { name: 'Own interest' }).click();
  await sheet(page).getByRole('button', { name: 'It was own interest' }).waitFor(); // nothing is taken unless chosen
  await sheet(page).getByRole('button', { name: '6 min', exact: true }).click();
  await sheet(page).getByText("6 min come off Juniper's fun tomorrow.").waitFor();
  await sheet(page).getByRole('button', { name: 'Own interest, and take 6 min' }).click();
  await gone(page);
  assert.deepEqual(home.kids['juniper']!.orders[0]!.what, { kind: 'correct', day: '2026-12-23', minutes: -6, correctionId: home.kids['juniper']!.corrections[0]!.id });
  home.kids['juniper']!.answers.push({ id: 'sam-1', childId: 'juniper', deviceId: 'juniper-laptop', from: '2026-12-22T16:08:00Z', to: '2026-12-22T16:16:00Z', says: 'school', by: 'Sam', at: '2026-12-22T16:42:10Z' });
  await aMinuteLater(page);
  await open();
  await sheet(page).getByRole('button', { name: 'Own interest' }).click();
  await sheet(page).getByText(/Sam said school, and the kinder answer stands/).waitFor();
});
await check('one\'s own answer can be taken back by oneself', { tab: 'Pictures', before: (h) => {
  h.kids['juniper']!.answers.push({ id: 'alex-1', childId: 'juniper', deviceId: 'juniper-laptop', from: '2026-12-22T16:08:00Z', to: '2026-12-22T16:16:00Z', says: 'school', by: 'Alex', at: '2026-12-22T16:30:00Z' });
} }, async (page, home) => {
  const trust = (): number => home.control('juniper').used!.trustSeconds;
  assert.equal(trust(), 0);
  await openMarked(page);
  await sheet(page).getByRole('button', { name: /What was marked/ }).click();
  await sheet(page).getByRole('button', { name: 'Own interest' }).click();
  const said = await sheet(page).locator('footer').innerText();
  await sheet(page).getByRole('button', { name: 'It was own interest' }).click();
  await gone(page);
  assert.equal(trust(), 360, 'home counts the six minutes again');
  assert.match(said, /Free minutes left for the buttons: 30 min now, 24 min after\./, 'so the page must have said so');
});
await check('no limits yet: nothing is timed, and the first ones can be set', { before: (h) => { h.kids['juniper']!.rules = []; } }, async (page, home) => {
  await card(page, 'Juniper').getByText('Nothing is counted or shut.').waitFor();
  assert.equal(await card(page, 'Juniper').getByText('of fun left').count(), 0);
  await shot(page, 'no-limits');
  await audit(page);
  await button(page, 'Set limits').click();
  await sheet(page).getByText(/These numbers are only a place to start/).waitFor();
  await sheet(page).getByText(/These sites start as fun: luna\.amazon\.co\.uk,.* youtube\.com\./).waitFor();
  await shot(page, 'first-limits');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await gone(page);
  assert.equal(home.kids['juniper']!.rules[0]!.version, 1);
  assert.ok(home.kids['juniper']!.rules[0]!.sites.some((s) => s.domain === 'luna.amazon.co.uk'));
  await card(page, 'Juniper').getByText('Alex set some. They start tomorrow.').waitFor();
});
await check('a laptop too old to obey is never called waiting', { before: (h) => { h.overview.children[1]!.laptops[0]!.version = '0.1.0'; } }, async (page) => {
  await button(page, 'Give Rowan 15 min').click();
  await changed(page).getByText('not done, this laptop is too old. It must update first').waitFor();
  await card(page, 'Rowan').getByText(/too old to count or stop anything/).waitFor();
  assert.equal(await page.getByText('waiting for').count(), 0);
  await shot(page, 'too-old');
  await audit(page);
});
await check('home goes away: the last numbers stay, and it says so', { expect: /502/ }, async (page, home) => {
  await card(page, 'Juniper').getByText('1 h 37 min', { exact: true }).waitFor();
  home.down = true;
  await aMinuteLater(page);
  await page.getByText(/Leftajar is not answering/).waitFor();
  assert.equal(await card(page, 'Juniper').getByText('1 h 37 min', { exact: true }).count(), 1);
});
await check('only the time cannot be read: the last numbers stay, and it says so', { expect: /502/ }, async (page, home) => {
  await card(page, 'Juniper').getByText('1 h 37 min', { exact: true }).waitFor();
  home.loses.push('control');
  await aMinuteLater(page);
  await card(page, 'Juniper').getByText('Time left could not be read just now.').waitFor();
  assert.equal(await card(page, 'Juniper').getByText('1 h 37 min', { exact: true }).count(), 1);
  assert.equal(await page.getByText(/Leftajar is not answering/).count(), 0);
});
await check('the limits cannot be read: says so, and again when asked', { tab: 'Limits', expect: /502/ }, async (page, home) => {
  home.loses.push('control');
  await page.reload();
  await page.getByText('The limits could not be read just now.').waitFor();
  assert.equal(await page.getByText('One moment').count(), 0);
  await audit(page);
  await button(page, 'Try again').click();
  await ready(page, 'Limits');
  home.loses.push('control');
  await aMinuteLater(page);
  await page.getByText('The limits could not be read just now. These may be old.').waitFor();
  await button(page, "Change Juniper's limits").waitFor();
});
await check("a gift after the login has stopped being a parent's: none is made, and nothing stays on the screen", {}, async (page, home) => {
  home.aParent = false;
  await button(page, 'Give Juniper 15 min').click();
  await page.getByText("This login is not one of the parents'.").waitFor();
  await page.waitForTimeout(400); // long enough for a late reply to draw
  assert.doesNotMatch(await words(page), /Juniper|Rowan|Rivers|Lava/);
  assert.equal(home.kids['juniper']!.orders.length, 0, 'the gift was not made');
});
await check("a sheet open when the login stops being a parent's goes too", { tab: 'Limits' }, async (page, home) => {
  await button(page, "Change Juniper's limits").click();
  await sheet(page).waitFor();
  home.aParent = false;
  await aMinuteLater(page);
  await page.getByText("This login is not one of the parents'.").waitFor();
  assert.equal(await sheet(page).isVisible(), false);
  assert.doesNotMatch(await words(page), /Juniper/);
});
for (const [name, setUp] of [['in the dark', { dark: true }], ['on a small phone', { size: small }], ['with very big text', { bigText: true }]] as const) await check('every tab and the larger sheets ' + name, setUp, async (page) => {
  for (const [on, opens] of [['Now', [button(page, 'Look and answer')]], ['Pictures', [page.getByRole('button', { name: /Say what this was/ }).nth(1)]], ['Limits', [button(page, "Change Juniper's limits"), button(page, 'See and change the list')]], ['Laptops', []]] as const) {
    await tab(page, on);
    await shot(page, `control-${on.toLowerCase()}-${name.replaceAll(' ', '-')}`, true);
    await audit(page);
    for (const open of opens) { await open.click(); await audit(page); await sheet(page).getByRole('button', { name: 'Close' }).click(); }
  }
});
const chess = 'com.example.chess';
const withApps = (h: Pretend): void => {
  const apps = [{ app: chess, name: 'Chess' }, { app: 'com.example.sums', name: 'Sums' }, { app: 'com.android.settings', name: 'Settings' }];
  h.apps['juniper-laptop'] = { guard: 'on', version: '1', apps, used: [{ day: today, app: chess, seconds: 1500 }], at: now };
  h.apps['rowan-laptop'] = { guard: 'away', version: '1', apps, used: [], at: now };
};
await check('Android apps: one is made fun with minutes of its own, for one child, and the limits stay the same for everyone', { tab: 'Limits', before: withApps }, async (page, home) => {
  await page.getByText(/the app guard was not running/).first().waitFor();
  await button(page, 'See and change the apps').click();
  await sheet(page).getByText('Juniper 25 min today').waitFor();
  await shot(page, 'apps');
  await audit(page);
  await button(page, 'Change Chess').click();
  await sheet(page).getByRole('button', { name: 'Fun', exact: true }).click();
  await sheet(page).getByRole('button', { name: 'Yes', exact: true }).click();
  await button(page, 'More: At most, each day').click();
  await sheet(page).getByRole('button', { name: 'Rowan', exact: true }).click();
  await shot(page, 'apps-one');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Save, from today' }).click();
  await sheet(page).getByText('Juniper: Fun, 35 min a day at most. Rowan: On no list').waitFor();
  assert.deepEqual(home.kids['juniper']!.rules[0]!.apps, [{ app: chess, name: 'Chess', kind: 'just-play', minutes: 35 }]);
  assert.equal(home.kids['rowan']!.rules[0]!.apps, undefined);
  await button(page, 'Change Chess').click();
  await sheet(page).getByRole('button', { name: 'On no list' }).click();
  await sheet(page).getByRole('button', { name: 'Save, from today' }).click();
  await sheet(page).getByText('Android apps', { exact: true }).waitFor();
  assert.ok(home.kids['juniper']!.rules.every((r) => !('apps' in r)), 'nothing left for an old laptop to refuse');
  await button(page, 'Change Settings').click();
  await sheet(page).getByRole('button', { name: 'Fun', exact: true }).click();
  await sheet(page).getByText(/From here a child could stop the guard/).waitFor();
});
await check('no word of Android apps where no laptop has any', { tab: 'Limits' }, async (page) => { assert.equal(await page.getByText('Android').count(), 0); });
await check('a child asks for an app, and it is opened by its name', { before: (h) => { withApps(h); h.kids['rowan']!.asks.push({ ask: { id: 'ask-app', at: now, kind: 'site', title: 'Chess', url: appUrl(chess), words: null }, deviceId: 'rowan-laptop', answer: null }); } }, async (page, home) => {
  const asked = page.getByRole('region', { name: 'Asked for' });
  await asked.getByText('Chess', { exact: true }).waitFor();
  await asked.getByRole('button', { name: 'Look and answer' }).last().click();
  assert.equal(await sheet(page).getByText(/invalid|Look at the page|either/).count(), 0);
  await sheet(page).getByRole('button', { name: 'Fun', exact: true }).click();
  await sheet(page).getByText(/Chess opens for Rowan until the end of today/).waitFor();
  await shot(page, 'ask-app');
  await audit(page);
  await button(page, 'Yes, open it').click();
  await changed(page).getByText(/Chess uses fun time until/).waitFor();
  assert.deepEqual(said(home, 'answerAsk')[0]!['open'], { site: appSite(chess), as: 'just-play', until: (said(home, 'answerAsk')[0]!['open'] as { until: string }).until });
});
await check('the child asks, half typed words are kept, and the answer is by name', { child: true, size: desktop }, async (page, home) => {
  await button(page, 'Ask for more time').click();
  await sheet(page).getByRole('button', { name: '10 min' }).click();
  await sheet(page).getByLabel(/Why/).fill('One more lev');
  await aMinuteLater(page);
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await gone(page);
  await button(page, 'Ask for more time').click();
  assert.equal(await sheet(page).getByLabel(/Why/).inputValue(), 'One more lev');
  await sheet(page).getByLabel(/Why/).fill('One more level');
  await shot(page, 'child-ask');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Ask for 15 min' }).click();
  await gone(page);
  await page.getByText(/No answer yet\? Go and ask them/).waitFor();
  const [asked] = home.kids['juniper']!.asks;
  assert.equal(asked!.ask.words, 'One more level');
  asked!.answer = { askId: asked!.ask.id, says: 'no', note: 'After tea', by: 'Sam', at: '2026-12-22T16:42:00Z' };
  home.kids['juniper']!.orders.push({ id: 'g', by: 'Alex', at: '2026-12-22T16:20:00Z', what: { kind: 'give', day: '2026-12-22', minutes: 10 } });
  await aMinuteLater(page);
  await page.getByText('Sam said no. “After tea”').waitFor();
  await page.getByText('1 h 47 min', { exact: true }).waitFor();
  await shot(page, 'child-told');
  await audit(page);
});
await check('an ask nobody answered says so, with its day, and never says no', {
  child: true, size: desktop, before: (h) => {
    const held = h.childNow();
    const time = (id: string, at: string) => ({ id, at, kind: 'time' as const, minutes: 15, words: null });
    h.childNow = () => ({ ...held, asks: [{ ask: time('old', '2026-12-21T17:01:00Z'), sent: true, answer: null, lapsed: true }, { ask: time('away', '2026-12-21T17:02:00Z'), sent: false, answer: null, lapsed: true }, { ask: time('new', held.at), sent: true, answer: null, lapsed: false }] });
  },
}, async (page) => {
  const asks = page.getByRole('region', { name: 'My time' }).locator('.orders li');
  await asks.first().waitFor();
  const [old, away, fresh] = await asks.allInnerTexts();
  assert.match(old!, /yesterday at 17:01[^]*Nobody answered, and nobody said no\. You can ask again, or go and find them\./i);
  assert.match(away!, /It did not reach your grown-ups in time\. You can ask again, or go and find them\./);
  assert.match(fresh!, /Your grown-ups have it\. No answer yet\?/);
  await shot(page, 'child-nobody-answered');
  await audit(page);
});
await check('a code that was stopped gives its new end on the child\'s page too', {
  child: true, size: desktop, before: (h) => {
    const held = h.childNow();
    h.childNow = () => ({ ...held, orders: [
      { id: 'c', by: 'A code', at: '2026-12-22T16:00:00Z', what: { kind: 'code' as const, from: '2026-12-22T16:00:00Z', to: '2026-12-22T17:00:00Z', gives: [{ day: '2026-12-22', minutes: 60 }] } },
      { id: 's', by: 'Alex', at: '2026-12-22T16:20:00Z', what: { kind: 'stop-fun' as const, from: '2026-12-22T16:20:00Z', to: '2026-12-22T16:30:00Z' } },
    ] });
  },
}, async (page) => {
  await page.getByText('20 min more fun from a one-time code, open until 16:20').waitFor();
  assert.equal(await page.getByText('open until 17:00').count(), 0);
});
await check('what an earlier version kept half typed here is removed, and never shown', { child: true, size: desktop }, async (page) => {
  for (const deviceId of ['rowan-laptop', 'juniper-laptop', undefined]) {
    await page.evaluate((whose) => { localStorage.setItem('leftajar-half-typed', JSON.stringify({ deviceId: whose, words: 'Juniper was horrid to me', site: 'childline' })); }, deviceId);
    await page.reload();
    await button(page, 'Ask for a site').click();
    assert.equal(await sheet(page).getByLabel('Address').inputValue(), '');
    assert.equal(await sheet(page).getByLabel(/Why/).inputValue(), '');
    assert.equal(await page.evaluate(() => JSON.stringify({ ...localStorage })), '{}');
  }
});
await check('a help name typed key by key, or searched for, is never kept or shown again', { child: true, size: desktop }, async (page) => {
  const address = sheet(page).getByLabel('Address');
  const stored = (): Promise<string> => page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
  for (const typed of ['childline', 'www.childline.org', 'www.childline.org.uk', 'https://www.google.com/search?q=childline']) {
    await button(page, 'Ask for a site').click();
    if (typed.includes('?')) await address.fill(typed); // pasted
    else for (const key of typed) { await address.press(key); assert.equal(await stored(), '[{},{}]', 'kept while typing ' + typed); }
    await sheet(page).getByLabel(/Why/).fill('to talk to childline');
    assert.equal(await stored(), '[{},{}]', 'kept after ' + typed);
    await sheet(page).getByRole('button', { name: 'Close' }).click();
    await gone(page);
    await button(page, 'Ask for a site').click();
    assert.equal(await address.inputValue(), '', 'shown again: ' + typed);
    assert.equal(await sheet(page).getByLabel(/Why/).inputValue(), '', 'the reason shown again: ' + typed);
    await sheet(page).getByRole('button', { name: 'Close' }).click();
    await gone(page);
  }
});
await check('a reason typed for one ask stays out of the other, and outlives it', { child: true, size: desktop }, async (page) => {
  const why = sheet(page).getByLabel(/Why/);
  await button(page, 'Ask for more time').click();
  await why.fill('One more level');
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await button(page, 'Ask for a site').click();
  assert.equal(await why.inputValue(), '');
  await sheet(page).getByLabel('Address').fill('museum.example/learn');
  await sheet(page).getByRole('button', { name: 'Ask', exact: true }).click();
  await gone(page);
  await button(page, 'Ask for more time').click();
  assert.equal(await why.inputValue(), 'One more level');
  await sheet(page).getByRole('button', { name: 'Ask for 15 min' }).click();
  await gone(page);
  await button(page, 'Ask for more time').click();
  assert.equal(await why.inputValue(), '', 'sent, so done with');
});
await check('a new reason typed while the last ask is still going is not wiped', { child: true, size: desktop }, async (page) => {
  const why = sheet(page).getByLabel(/Why/);
  let [arrived, letGo] = [(): void => undefined, (): void => undefined];
  const asking = new Promise<void>((resolve) => { arrived = resolve; });
  const held = new Promise<void>((resolve) => { letGo = resolve; });
  await page.route('**/api/ask', async (route) => { arrived(); await held; await route.continue(); });
  await button(page, 'Ask for more time').click();
  await why.fill('One more level');
  await sheet(page).getByRole('button', { name: 'Ask for 15 min' }).click();
  await asking;
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await button(page, 'Ask for more time').click();
  await why.fill('My friend is here');
  letGo();
  await page.getByText(/No answer yet\? Go and ask them/).waitFor();
  assert.equal(await why.inputValue(), 'My friend is here');
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await button(page, 'Ask for more time').click();
  assert.equal(await why.inputValue(), 'My friend is here');
});
await check('the child asks for a site, and a help site is never asked for or kept', { child: true, size: desktop }, async (page, home) => {
  await button(page, 'Ask for a site').click();
  await sheet(page).getByLabel('Address').fill('www.childline.org.uk');
  await sheet(page).getByText(/You do not need to ask/).waitFor();
  assert.ok(await sheet(page).getByRole('button', { name: 'Ask', exact: true }).isDisabled());
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify({ ...localStorage })), /childline/);
  await sheet(page).getByLabel('Address').fill('museum.example/learn');
  await sheet(page).getByRole('button', { name: 'Ask', exact: true }).click();
  await gone(page);
  const { ask } = home.kids['juniper']!.asks[0]!;
  assert.equal(ask.kind === 'site' && ask.url, 'https://museum.example/learn');
  assert.doesNotMatch(JSON.stringify(home.said), /childline/);
});
await check('the child says a stretch was for school afterwards, and no count changes', { child: true, size: desktop }, async (page, home) => {
  const before = funLeft(home, 'juniper');
  await page.getByRole('button', { name: /Say what this was/ }).first().click();
  await button(page, 'For school').click();
  await sheet(page).getByLabel('What for?').fill('Making a castle for history');
  await shot(page, 'child-says');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Tell them' }).click();
  await gone(page);
  await page.getByText(/You said: for school, “Making a castle for history”.*said afterwards/).waitFor();
  assert.equal(funLeft(home, 'juniper'), before);
});
await check('a child with two laptops can only speak of this laptop\'s time', { child: true, size: desktop, before: (h) => { h.days['juniper']![today]!.push({ deviceId: 'juniper-old', name: 'Old laptop', minutes: minutes('07:00', 3, ['game']), gaps: [] }); } }, async (page) => {
  // The other laptop's strip says what was counted, but has no button: a claim does not say which laptop.
  await page.locator('section.strip[aria-label="From 07:00"] .told-under').waitFor();
  const laptops = await page.getByRole('button', { name: /Say what this was/ }).evaluateAll((all) => all.map((b) => b.dataset['laptop']));
  assert.deepEqual([...new Set(laptops)], ['juniper-laptop']);
});
await check('codes for a plane: made once, checked, and never shown again; then changed and stopped', { tab: 'Limits' }, async (page, home) => {
  const row = page.locator('[data-key="codes-juniper-laptop"]');
  await row.getByText('none.').waitFor();
  await row.getByRole('button', { name: 'Set up codes' }).click();
  await shot(page, 'codes-first');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Set up codes' }).click();
  const key = await sheet(page).locator('.secret').textContent() ?? '';
  assert.match(key, /^[A-Z2-7]{32}$/);
  await sheet(page).getByLabel(/type the code 1Password shows/).fill('000000');
  await button(page, 'Check it').click();
  await sheet(page).getByText('That is not the code for this laptop').waitFor();
  const [code] = await codesFor(key, [stepAt(Date.now())]);
  await sheet(page).getByLabel(/type the code 1Password shows/).fill(code!);
  await button(page, 'Check it').click();
  await sheet(page).getByText('That is right.').waitFor();
  await shot(page, 'codes-made');
  assert.ok(await sheet(page).evaluate((s) => [s, ...s.querySelectorAll('*')].every((e) => e.scrollWidth <= Math.max(e.clientWidth, 1) + 1 || getComputedStyle(e).display === 'inline')), 'the address must not push the sheet wider than the phone');
  await audit(page);
  await page.keyboard.press('Escape');
  await gone(page);
  assert.ok(!(await drawn(page)).includes(key));
  await row.getByText(/ each\. Not on the laptop yet/).waitFor();
  home.codes['juniper-laptop'] = { ...home.codes['juniper-laptop']!, onLaptop: true, used: [{ at: now, minutes: 60 }] };
  await page.reload();
  await row.getByRole('button', { name: 'See or change the codes' }).click();
  await shot(page, 'codes-later');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Stop codes' }).first().click();
  await sheet(page).getByText('No code will work').waitFor();
  await sheet(page).getByRole('button', { name: 'Stop codes' }).last().click();
  await row.getByText('stopped, but the laptop has not heard yet').waitFor();
});
await check('codes for a plane: a laptop that cannot use them yet says that it must update first', { tab: 'Limits', before: (h) => { h.codes = { 'juniper-laptop': { setting: null, canUse: false, onLaptop: true, used: [] } }; } }, async (page, home) => {
  const row = page.locator('[data-key="codes-juniper-laptop"]');
  await row.getByText('The laptop must update first').waitFor();
  assert.equal(await row.getByRole('button').count(), 0);
  await row.scrollIntoViewIfNeeded();
  await shot(page, 'codes-too-old');
  home.codes['juniper-laptop'] = { setting: { minutes: 60, by: 'Alex', at: now }, canUse: false, onLaptop: false, used: [] };
  await page.reload();
  await row.getByText('1 h each, but it cannot use them yet. The laptop must update first').waitFor();
  assert.equal(await row.getByText('Not on the laptop yet').count(), 0);
  await row.getByRole('button', { name: 'See or change the codes' }).waitFor();
});
await check('the child types a code on their own page', { child: true, size: desktop, before: (h) => { h.codes = { 'juniper-laptop': { setting: { minutes: 60, by: 'Alex', at: now }, onLaptop: true, used: [] } }; } }, async (page) => {
  await page.getByRole('button', { name: 'Use a code' }).click();
  await sheet(page).getByLabel('Code').fill('999999');
  await button(page, 'Use it').click();
  await sheet(page).getByText('That code did not work').waitFor();
  await sheet(page).getByLabel('Code').fill('123 456');
  await shot(page, 'child-code');
  await audit(page);
  await button(page, 'Use it').click();
  await sheet(page).getByText('The code gave you 1 hr of fun').waitFor();
});
await check('the child\'s page with home out of reach still shows the time this laptop knows', { child: true, size: desktop, before: (h) => { h.down = true; }, expect: /502/ }, async (page) => {
  await page.getByRole('region', { name: 'My time' }).getByText('1 h 37 min').waitFor();
  await page.getByText(/It is not your fault/).waitFor();
});
await check('the child\'s page before any limits is 0.1\'s', { child: true, before: (h) => { h.kids['juniper']!.rules = []; } }, async (page) => {
  await page.getByText('Lava castle').first().waitFor();
  assert.equal(await page.getByText('Ask for more time').count(), 0);
});
await check('the child\'s page on a small screen', { child: true, size: small }, async (page) => { await page.getByRole('region', { name: 'My time' }).waitFor(); await shot(page, 'child-small', true); await audit(page); });
await check('search is not offered until it is turned on', { tab: 'Pictures' }, async (page) => { assert.equal(await page.getByRole('button', { name: /^Search/ }).count(), 0); });
await check('limits on calls stand with that child\'s other limits, once', { tab: 'Limits', before: (h) => { for (const child of h.overview.children) child.callRules = null; } }, async (page) => {
  const limits = page.getByRole('region', { name: 'Limits and sites' });
  await limits.getByRole('heading', { name: 'Calls Juniper can make' }).waitFor();
  assert.deepEqual([await limits.getByRole('button', { name: 'Change calls' }).count(), await page.getByRole('button', { name: 'Change calls' }).count()], [2, 2]);
  await limits.scrollIntoViewIfNeeded();
  await shot(page, 'limits-and-calls');
  await audit(page);
});
await check('calls limited, and times that will not do are said', { tab: 'Limits', size: small, before: (h) => {
  Object.assign(h.overview.children[0]!, { callRules: null });
  Object.assign(h.overview.children[1]!, { callRules: { allowed: ['meet'], weekdays: { from: '16:00', to: '18:00' }, weekend: 'none' } });
} }, async (page, home) => {
  await button(page, 'Change calls').first().click();
  const form = page.locator('dialog.care');
  await form.getByLabel('Zoom').uncheck();
  const weekdays = form.getByRole('group', { name: 'Monday to Friday' });
  await weekdays.getByLabel('When').selectOption('between');
  await weekdays.getByLabel('To').fill('15:00');
  await audit(page);
  await shot(page, 'calls-form');
  await form.getByRole('button', { name: 'Save' }).click();
  await form.getByText('Those times will not do.').waitFor();
  await weekdays.getByLabel('To').fill('18:30');
  await form.getByRole('button', { name: 'Save' }).click();
  await form.getByRole('heading', { name: 'Saved' }).waitFor();
  assert.deepEqual(home.overview.children[0]!.callRules, { allowed: ['meet', 'teams', 'other'], weekdays: { from: '16:00', to: '18:30' }, weekend: 'any' });
  await form.getByRole('button', { name: 'Done' }).click();
  await page.getByText('Monday to Friday: 16:00 to 18:30.').waitFor();
});
await check('calls for everyone: said when they differ, and saved for each', { tab: 'Limits', before: (h) => {
  Object.assign(h.overview.children[0]!, { callRules: null });
  Object.assign(h.overview.children[1]!, { callRules: { allowed: ['meet'], weekdays: 'any', weekend: 'none' } });
} }, async (page, home) => {
  await button(page, 'Set calls for everyone').click();
  const form = page.locator('dialog.care');
  await form.getByText("These are Juniper's. Saving gives them to everyone.").waitFor();
  await form.getByLabel('Zoom').uncheck();
  await shot(page, 'calls-everyone');
  await audit(page);
  await form.getByRole('button', { name: 'Save for everyone' }).click();
  await form.getByRole('heading', { name: 'Saved' }).waitFor();
  for (const child of home.overview.children) assert.deepEqual(child.callRules, { allowed: ['meet', 'teams', 'other'], weekdays: 'any', weekend: 'any' });
});
await browser.close();
console.log(failures === 0 ? 'Every job done.' : failures + ' failed.');
process.exit(failures === 0 ? 0 : 1);
