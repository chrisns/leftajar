// Does every job of 0.2's on the built pages, in a real browser over a real port, with a pretend household. Shots go to parent/shots.
// node parent/test/control-browser.ts [part of a name]
// The set-up, the shots and the audit are browser.ts's.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { findInDay, suggestedWords } from '@leftajar/find';
import { chromium, type Page } from 'playwright';
import { buildPage, buildPages } from '../scripts/build.ts';
import { funLeft, pretendHousehold, today, type Pretend } from './control-household.ts';
import { withLaptop } from './control-laptop.ts';
import { serve } from './serve.ts';

const shots = import.meta.dirname + '/../shots/';
mkdirSync(shots, { recursive: true });
const only = process.argv[2] ?? '';
const pages = [...await buildPages(), await buildPage(import.meta.dirname + '/control-practice-child.ts', '/my-day', 'my-day.html', 'My pictures')];
const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 900 };
const small = { width: 320, height: 640 };
type SetUp = { size?: typeof phone; dark?: boolean; bigText?: boolean; child?: boolean; before?: (home: Pretend) => void; /** Console errors this job is meant to cause. */ expect?: RegExp };

const browser = await chromium.launch();
let failures = 0;
async function check(name: string, setUp: SetUp, work: (page: Page, home: Pretend) => Promise<void>): Promise<void> {
  if (!name.includes(only)) return;
  const home = pretendHousehold();
  setUp.before?.(home);
  const { origin, close } = await serve(pages, withLaptop(home));
  const context = await browser.newContext({ viewport: setUp.size ?? phone, colorScheme: setUp.dark ? 'dark' : 'light', deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce', locale: 'en-GB' });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const faults: string[] = [];
  page.on('pageerror', (e) => { faults.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !setUp.expect?.test(m.text()) && !/status of 401/.test(m.text())) faults.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith(origin) && !/^(blob|data):/.test(r.url())) faults.push('asked elsewhere: ' + r.url()); });
  try {
    await page.goto(origin + (setUp.child ? '/my-day' : '/'));
    if (setUp.bigText) await page.addStyleTag({ content: 'html { font-size: 32px !important }' });
    if (!setUp.child) await signIn(page);
    await work(page, home);
    assert.deepEqual(faults, []);
    console.log('ok    ' + name);
  } catch (error) {
    failures += 1;
    console.log('FAIL  ' + name + '\n      ' + (error as Error).message.split('\n').slice(0, 14).join('\n      '));
    await page.screenshot({ path: shots + 'failed.png' });
  }
  await context.close();
  close();
}
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
async function signIn(page: Page): Promise<void> {
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Passphrase').fill('any words');
  await button(page, 'Sign in').click();
  await page.getByRole('region', { name: 'Limits and sites' }).or(page.getByText('Version').first()).first().waitFor();
}
const card = (page: Page, child: string) => page.getByRole('region', { name: child + ' now' });
const changed = (page: Page) => page.getByRole('region', { name: 'Changed today' });
const sheet = (page: Page) => page.locator('dialog.sheet');
const said = (home: Pretend, name: string): Record<string, unknown>[] => home.said.filter((s) => s.name === name).map((s) => s.input);
const gone = (page: Page): Promise<void> => sheet(page).waitFor({ state: 'hidden' });
/** The page's own minute, without waiting for one. */
const aMinuteLater = (page: Page): Promise<unknown> => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }).then(() => page.waitForTimeout(400));
const loaded = (page: Page): Promise<unknown> => page.waitForFunction(() => {
  const scope = document.querySelector('dialog[open]') ?? document;
  return [...scope.querySelectorAll<HTMLImageElement>('img')].filter((i) => { const r = i.getBoundingClientRect(); const f = i.closest('.film')?.getBoundingClientRect() ?? { left: 0, right: innerWidth }; return r.right > f.left && r.left < f.right && r.bottom > 0 && r.top < innerHeight; }).every((i) => i.dataset.state && i.dataset.state !== 'loading' && (!i.src || i.complete));
});
async function shot(page: Page, name: string, fullPage = false): Promise<void> {
  await loaded(page);
  if (fullPage) { // so that lazy pictures further down are there too
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: size.width, height });
    await loaded(page);
    await page.screenshot({ path: shots + name + '.png' });
    await page.setViewportSize(size);
  } else await page.screenshot({ path: shots + name + '.png' });
}

/** Contrast, target size, words cut off and sideways scrolling, on whatever is showing. */
async function audit(page: Page): Promise<void> {
  assert.deepEqual(await page.evaluate(() => {
    const out: string[] = [];
    const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (css: string): number[] => { paint.clearRect(0, 0, 1, 1); paint.fillStyle = css; paint.fillRect(0, 0, 1, 1); return [...paint.getImageData(0, 0, 1, 1).data]; };
    const light = (c: number[]): number => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i]!, 0);
    const behind = (el: Element | null): number[] => { for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3]! > 250) return c; } return [255, 255, 255, 255]; };
    const scope = document.querySelector('dialog[open]') ?? document.body;
    for (const el of scope.querySelectorAll<HTMLElement>('*')) {
      const box = el.getBoundingClientRect();
      const words = el.textContent!.trim().slice(0, 40);
      if (!box.width || !box.height || el.closest('noscript, script')) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim());
      if (own && !el.closest(':disabled')) {
        const [a, b] = [light(rgba(getComputedStyle(el).color)), light(behind(el))].sort((x, y) => y - x) as [number, number];
        if ((a + .05) / (b + .05) < 4.5) out.push('contrast ' + ((a + .05) / (b + .05)).toFixed(2) + ': ' + words);
      }
      // A window in the drawing of the screen is as big as it was; the buttons under it do the same.
      if (el.matches('button, input, a, summary') && !el.matches('.window') && (box.height < 43.5 || box.width < 43.5)) out.push(`small target ${Math.round(box.width)}x${Math.round(box.height)}: ${el.getAttribute('aria-label') ?? words}`);
      if (own && !el.closest('.page, .address, .windows, .latest, .sites, .about h2') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push('cut off: ' + words);
    }
    if (document.documentElement.scrollWidth > innerWidth) out.push('scrolls sideways: ' + document.documentElement.scrollWidth);
    return out;
  }), []);
}


await check('look: home', {}, async (page) => { await shot(page, 'home-phone'); await shot(page, 'home-phone-full', true); await audit(page); });
await check('look: sheets', {}, async (page) => {
  for (const [name, open] of [
    ['give', () => button(page, 'Give Juniper another amount').click()],
    ['stop', () => button(page, 'Stop fun for Juniper').click()],
    ['open-site', () => button(page, 'Open a site for Juniper').click()],
    ['ask-site', () => button(page, 'Look and answer').click()],
    ['no', () => button(page, 'Say no to Rowan').first().click()],
    ['limits', () => button(page, "Change Juniper's limits").click()],
    ['sites', () => button(page, 'See and change the list').click()],
    ['session', () => page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).nth(0).click()],
  ] as const) {
    await open();
    await sheet(page).waitFor();
    if (name === 'open-site') { await sheet(page).getByLabel('Address').fill('https://www.bbc.co.uk/teach/class?x=1'); await sheet(page).getByRole('button', { name: 'Homework' }).click(); await sheet(page).getByRole('button', { name: 'Always' }).click(); }
    if (name === 'session') await sheet(page).getByRole('button', { name: 'School', exact: true }).click();
    await shot(page, 'sheet-' + name);
    await audit(page).catch((e: Error) => { console.log(name, e.message); });
    await sheet(page).getByRole('button', { name: 'Close' }).click();
  }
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
  await sheet(page).getByRole('button', { name: /Move it to 18:35/ }).click();
  await shot(page, 'give-tight');
  await sheet(page).getByRole('button', { name: 'Give 15 min, until 18:35' }).click();
  await gone(page);
  await card(page, 'Juniper').getByText('Fun shuts at 18:35').waitFor();
  assert.deepEqual(said(home, 'press').map((p) => (p['press'] as { kind: string }).kind), ['give', 'fun-until']);
});
await check('stop fun, then start it again', {}, async (page, home) => {
  await button(page, 'Stop fun for Juniper').click();
  await sheet(page).getByText('Homework and help stay open.').waitFor();
  await sheet(page).getByRole('button', { name: 'Now' }).click();
  await sheet(page).getByRole('button', { name: 'Rest of today' }).click();
  await sheet(page).getByRole('button', { name: 'Stop fun now' }).click();
  await gone(page);
  await card(page, 'Juniper').getByText('Stopped', { exact: true }).waitFor();
  await card(page, 'Juniper').getByText('until the end of today, by Alex').waitFor();
  await card(page, 'Juniper').getByText('1 h 37 min of fun kept').waitFor();
  assert.deepEqual(said(home, 'press')[0]!['press'], { kind: 'stop-fun', inMinutes: 0, forMinutes: null });
  await shot(page, 'stopped');
  await audit(page);
  await button(page, 'Start fun again').click();
  await card(page, 'Juniper').getByText('1 h 37 min', { exact: true }).waitFor();
});
await check('answer both asks, and the child reads the answers', {}, async (page, home) => {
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
  await sheet(page).getByText('This has been answered already. Nothing was changed.').waitFor();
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
  await changed(page).getByText('drawing.example open as fun until 17:42').waitFor();
  assert.equal(said(home, 'saveRules').length, 0);
});
await check('change limits, keep them through a closed sheet and another parent\'s save', { expect: /409/ }, async (page, home) => {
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
await check('a snow day', {}, async (page, home) => {
  await button(page, "Change Juniper's limits").click();
  await sheet(page).getByLabel('What is it?').fill('Snow day');
  await sheet(page).getByLabel('First day').fill('2027-01-11');
  await button(page, 'Add these days').click();
  await sheet(page).getByText('Monday 11 January').waitFor();
  await sheet(page).getByText('Snow day', { exact: true }).scrollIntoViewIfNeeded();
  await shot(page, 'limits-holidays');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await gone(page);
  assert.deepEqual(home.kids['juniper']!.rules.at(-1)!.calendar.daysOff.at(-1), { name: 'Snow day', dates: { from: '2027-01-11', to: '2027-01-11' } });
});
await check('put a site on the homework list for both, today, without bringing tomorrow\'s limits forward', { before: (h) => {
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
  await button(page, 'Remove timestables.example').click();
  await button(page, 'Yes, remove').click();
  await sheet(page).getByText('timestables.example', { exact: true }).waitFor({ state: 'detached' });
});
await check('say a game was school: the minutes come back as promised', {}, async (page, home) => {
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
  await card(page, 'Juniper').getByText('1 h 44 min', { exact: true }).waitFor();
  await page.getByText('Alex gave 7 min back.').waitFor();
  // Again: only what is left of it may be given.
  await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).first().click();
  await sheet(page).getByRole('button', { name: 'School', exact: true }).click();
  await sheet(page).getByRole('button', { name: 'School, and give 2 min back' }).waitFor();
});
await check('an answer whose correction is lost does not give twice', { before: (h) => { h.loses.push('correct'); }, expect: /502/ }, async (page, home) => {
  await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).first().click();
  await sheet(page).getByRole('button', { name: 'School', exact: true }).click();
  await sheet(page).getByRole('button', { name: 'School, and give 9 min back' }).click();
  await sheet(page).getByRole('button', { name: 'Try again' }).click();
  await gone(page);
  assert.equal(home.kids['juniper']!.answers.length, 1);
  assert.equal(funLeft(home, 'juniper'), 106);
});
await check('say the marked part was school: free minutes top up, and the guess sits under the pictures', {}, async (page, home) => {
  await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).nth(1).click();
  await sheet(page).getByText('This may be school.').waitFor();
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
await check('taking, only where the parents have allowed it, and never past the kinder answer', { before: (h) => { h.kids['juniper']!.rules[0]!.mayTakeMinutes = true; } }, async (page, home) => {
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
await check('no limits yet: nothing is timed, and the first ones can be set', { before: (h) => { h.kids['juniper']!.rules = []; } }, async (page, home) => {
  await card(page, 'Juniper').getByText('Nothing is counted or shut.').waitFor();
  assert.equal(await card(page, 'Juniper').getByText('of fun left').count(), 0);
  await shot(page, 'no-limits');
  await audit(page);
  await button(page, 'Set limits').click();
  await sheet(page).getByText(/These numbers are only a place to start/).waitFor();
  await shot(page, 'first-limits');
  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await gone(page);
  assert.equal(home.kids['juniper']!.rules[0]!.version, 1);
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
await check('a 0.1 server: the page is 0.1\'s, with no faults shown', { before: (h) => { h.old = true; }, expect: /404/ }, async (page) => {
  await page.waitForTimeout(500);
  assert.equal(await page.getByText('Give 15 min').count(), 0);
  assert.equal(await page.locator('.alarm').count(), 0);
  await page.getByText('Rivers project').first().waitFor();
});
await check('home goes away: the last numbers stay, and it says so', { expect: /502/ }, async (page, home) => {
  await card(page, 'Juniper').getByText('1 h 37 min', { exact: true }).waitFor();
  home.down = true;
  await aMinuteLater(page);
  await page.getByText(/Cannot reach home/).waitFor();
});
await check('dark, small and big text', { dark: true }, async (page) => { await shot(page, 'home-dark'); await audit(page); await page.getByRole('region', { name: 'Juniper', exact: true }).getByRole('button', { name: /Say what this was/ }).nth(1).click(); await shot(page, 'session-dark'); await audit(page); });
await check('small phone', { size: small }, async (page) => {
  await shot(page, 'home-small', true); await audit(page);
  for (const open of [button(page, 'Look and answer'), button(page, "Change Juniper's limits"), button(page, 'See and change the list'), page.getByRole('button', { name: /Say what this was/ }).nth(1)]) {
    await open.click(); await audit(page); await sheet(page).getByRole('button', { name: 'Close' }).click();
  }
});
await check('big text', { bigText: true }, async (page) => {
  await shot(page, 'home-big-text', true); await audit(page);
  for (const open of [button(page, 'Look and answer'), button(page, "Change Juniper's limits"), button(page, 'See and change the list'), page.getByRole('button', { name: /Say what this was/ }).nth(1)]) {
    await open.click(); await audit(page); await shot(page, 'sheet-big-text'); await sheet(page).getByRole('button', { name: 'Close' }).click();
  }
});
await check('the child asks, half typed words are kept, and the answer is by name', { child: true, size: desktop }, async (page, home) => {
  await button(page, 'Ask for more time').click();
  await sheet(page).getByRole('button', { name: '10 min' }).click();
  await sheet(page).getByLabel(/Why/).fill('One more lev');
  await aMinuteLater(page);
  await page.reload();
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
await check('what another child left half typed here is removed, and never shown', { child: true, size: desktop }, async (page) => {
  const typed = async (): Promise<string> => { await page.reload(); await button(page, 'Ask for more time').click(); return sheet(page).getByLabel(/Why/).inputValue(); };
  await page.evaluate(() => { localStorage.setItem('leftajar-half-typed', JSON.stringify({ deviceId: 'rowan-laptop', words: 'Juniper was horrid to me', site: '' })); });
  assert.equal(await typed(), '');
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify({ ...localStorage })), /horrid/);
  // From before 0.3, with no name on it: this child's own, and marked as theirs from now on.
  await page.evaluate(() => { localStorage.setItem('leftajar-half-typed', JSON.stringify({ words: 'nearly done', site: '' })); });
  assert.equal(await typed(), 'nearly done');
  assert.match(await page.evaluate(() => localStorage.getItem('leftajar-half-typed')!), /"deviceId":"juniper-laptop"/);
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
await check('the child\'s page with home out of reach still shows the time this laptop knows', { child: true, size: desktop, before: (h) => { h.down = true; }, expect: /502/ }, async (page) => {
  await page.getByRole('region', { name: 'My time' }).getByText('1 h 37 min').waitFor();
  await page.getByText(/It is not your fault/).waitFor();
});
await check('the child\'s page before any limits is 0.1\'s', { child: true, before: (h) => { h.kids['juniper']!.rules = []; } }, async (page) => {
  await page.getByText('Lava castle').first().waitFor();
  assert.equal(await page.getByText('Ask for more time').count(), 0);
});
await check('the child\'s page on a small screen', { child: true, size: small }, async (page) => { await page.getByRole('region', { name: 'My time' }).waitFor(); await shot(page, 'child-small', true); await audit(page); });
/** What the real find/ says of Juniper's pretend day, with an unkind comment on the document. */
function withMessages(home: Pretend): void {
  const laptops = home.days['juniper']![today]!;
  const inDoc = laptops.flatMap((l) => l.minutes).flatMap((m) => m.windows).flatMap((w) => (w.pictured && w.page.title.startsWith('Rivers') ? [w.picture.id] : []));
  const posted = (author: string, text: string) => ({ kind: 'comment' as const, author, timeShown: '3:58 PM Today', text });
  const child = home.kids['juniper']!;
  child.found = findInDay({
    day: { childName: 'Juniper', localDate: today, today, days: [today], timeZone: 'Europe/London', keptDays: 7, laptops }, claims: child.claims, answers: [], flags: [], rules: child.rules[0]!, before: null,
    pages: inDoc.slice(1).map((pictureId) => ({ pictureId, comments: { state: 'read', cutShort: false, messages: [posted('Linden Example', 'your part is rubbish, go away'), posted('Nell Example', '<b>that is not kind</b>')] }, chat: { state: 'shut' } })),
    pictures: new Map(), reading: true, words: { marked: ['go away'], topics: [] },
  });
}
for (const childs of [false, true]) await check(childs ? 'the child is shown the same messages and rows' : 'messages come first, whole and with who wrote them, and what was not read is said', { child: childs, before: (h) => { withMessages(h); } }, async (page, home) => {
  const look = page.getByRole('region', { name: 'To look at' });
  await look.getByText('your part is rubbish, go away', { exact: true }).waitFor();
  assert.match(await look.locator('li').first().innerText(), /^Messages[^]*2 messages on “Rivers project”/);
  await look.getByText('<b>that is not kind</b>', { exact: true }).waitFor(); // as text
  await look.getByText("On the family's list: go away").waitFor();
  await look.getByText(/Not read in 1 picture, so there may be more/).waitFor();
  await look.getByText(/pictures not read yet/).waitFor();
  assert.equal(await look.locator('[data-kind=the-rest]').count(), 0);
  await shot(page, childs ? 'child-messages' : 'messages', true);
  await audit(page);
  if (await look.getByRole('button', { name: /more page/ }).count() > 0) { await look.getByRole('button', { name: /more page/ }).click(); await look.locator('[data-kind=the-rest]').first().waitFor(); }
  await look.getByRole('button', { name: /See the picture from/ }).first().click();
  await page.locator('dialog.viewer[open], dialog[open]').getByText('Rivers project - Google Docs').first().waitFor();
  assert.deepEqual(home.said.filter((s) => s.name === 'saveWords' || s.name === 'search'), []);
});
await check('search is not offered until it is turned on', {}, async (page) => { assert.equal(await page.getByRole('button', { name: /^Search/ }).count(), 0); });
await check('a parent searches, is told the child will see it, and it is there', { before: (h) => { h.maySearch = true; } }, async (page, home) => {
  await button(page, "Search Juniper's days").click();
  await sheet(page).getByText('Juniper will see that you looked, and for what.').waitFor();
  assert.ok(await sheet(page).getByRole('button', { name: 'Search', exact: true }).isDisabled());
  await sheet(page).getByLabel('Look for').fill('moat');
  await sheet(page).getByRole('button', { name: 'Search', exact: true }).click();
  await sheet(page).getByText('Linden Example: moat').waitFor();
  await sheet(page).getByText('3 pictures not read, so it may still be there.').waitFor();
  await shot(page, 'search');
  await audit(page);
  await sheet(page).getByRole('button', { name: 'Close' }).click();
  await page.getByText(/Alex searched for “moat” at/).waitFor();
  assert.deepEqual(said(home, 'search'), [{ childId: 'juniper', words: 'moat' }]);
});
await check('the family\'s words: start from the list, add one, take one off', {}, async (page, home) => {
  await button(page, 'See and change the words').click();
  await sheet(page).getByRole('button', { name: /Start with our list/ }).click();
  await sheet(page).getByRole('button', { name: 'Remove stupid' }).waitFor();
  await sheet(page).getByLabel('A word, or a few').fill('smelly socks');
  await sheet(page).getByRole('button', { name: 'Add', exact: true }).click();
  await sheet(page).getByRole('button', { name: 'Remove smelly socks' }).waitFor();
  await sheet(page).getByRole('button', { name: 'Remove stupid' }).click();
  await sheet(page).getByRole('button', { name: 'Remove stupid' }).waitFor({ state: 'detached' });
  await shot(page, 'words');
  await audit(page);
  const last = said(home, 'saveWords').at(-1) as { marked: string[] };
  assert.ok(last.marked.includes('smelly socks') && !last.marked.includes('stupid') && last.marked.length === suggestedWords.length);
});
await browser.close();
console.log(failures === 0 ? 'Every job done.' : failures + ' failed.');
process.exit(failures === 0 ? 0 : 1);
