// Does each job of the parent page in a real browser, with the pretend household. No port. Pictures go to app/shots/.
// node app/test/parent/browser.ts
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
import { buildParentPage } from '../../src/parent/build.ts';
import type { Fake } from '../../src/parent/fake.ts';

declare const practice: Fake & { refresh: () => Promise<void> };
const shots = import.meta.dirname + '/../../shots/';
mkdirSync(shots, { recursive: true });
const pageSource = await buildParentPage('demo');
const phone = { width: 390, height: 844 };
const small = { width: 320, height: 640 };
const desktop = { width: 1280, height: 900 };

const browser = await chromium.launch();
let failures = 0;
async function check(name: string, setUp: { size?: typeof phone; dark?: boolean; at?: string; bigText?: boolean }, work: (page: Page) => Promise<void>): Promise<void> {
  const context = await browser.newContext({ viewport: setUp.size ?? phone, colorScheme: setUp.dark ? 'dark' : 'light', deviceScaleFactor: 2, reducedMotion: 'reduce', hasTouch: true, locale: 'en-GB' });
  const faults: string[] = [];
  await context.route('**/*', (route) => (route.request().url() === 'https://parent.invalid/' ? route.fulfill({ contentType: 'text/html', body: pageSource }) : route.abort()));
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => { faults.push(e.message); });
  page.on('console', (m) => { if (/Content Security|Refused/i.test(m.text())) faults.push(m.text()); });
  try {
    await page.goto('https://parent.invalid/' + (setUp.at ? '#at=' + setUp.at : ''));
    await page.getByRole('heading', { name: 'Juniper', level: 2 }).waitFor();
    if (setUp.bigText) await page.addStyleTag({ content: 'html { font-size: 32px !important }' });
    await work(page);
    assert.deepEqual(faults, []);
    console.log('ok    ' + name);
  } catch (error) {
    failures++;
    console.log('FAIL  ' + name + '\n      ' + (error as Error).message.split('\n').slice(0, 8).join('\n      '));
    await page.screenshot({ path: shots + 'failed.png' });
  }
  await context.close();
}
const card = (page: Page, child: string) => page.getByRole('region', { name: child, exact: true });
const sheet = (page: Page) => page.getByRole('dialog');
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const pick = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).check();
const says = (page: Page, text: string | RegExp) => page.getByText(text).first().waitFor();
/** The page ignores taps for a moment after things move. */
const settled = (page: Page) => page.waitForTimeout(450);
const shot = (page: Page, name: string, fullPage = false) => page.screenshot({ path: shots + name + '.png', fullPage });

/** Contrast, target size, names and sideways scrolling, on whatever is showing. */
async function audit(page: Page): Promise<void> {
  const problems = await page.evaluate(() => {
    const out: string[] = [];
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (css: string): number[] => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = css; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
    const light = (c: number[]): number => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i]!, 0);
    const behind = (el: Element | null): number[] => { for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3]! > 250) return c; } return [255, 255, 255, 255]; };
    const scope = document.querySelector('dialog[open]') ?? document.body;
    for (const el of scope.querySelectorAll('*')) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim());
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height || el.closest('noscript,.hidden')) continue;
      const style = getComputedStyle(el);
      if (own && !el.closest(':disabled, .stale')) {
        const [a, b] = [light(rgba(style.color)), light(behind(el))].sort((x, y) => y - x) as [number, number];
        const ratio = (a + .05) / (b + .05);
        if (ratio < 4.5) out.push('contrast ' + ratio.toFixed(2) + ': ' + el.textContent!.trim().slice(0, 40));
      }
      if (el.matches('button, input, a') && !el.matches('.tick input')) {
        if (box.height < 43.5 || box.width < 40) out.push('small target ' + Math.round(box.width) + 'x' + Math.round(box.height) + ': ' + (el.getAttribute('aria-label') ?? el.textContent));
      }
    }
    // Words cut off sideways. Bars in the day are too thin for words, and the full list has them.
    for (const el of scope.querySelectorAll('p, b, span, small, h2, h3, button')) {
      if (!el.closest('.spine, .hidden') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push('cut off: ' + el.textContent!.trim().slice(0, 40));
    }
    if (document.documentElement.scrollWidth > innerWidth) out.push('scrolls sideways: ' + document.documentElement.scrollWidth);
    for (const el of document.querySelectorAll('.body')) if (el.scrollWidth > el.clientWidth) out.push('sheet scrolls sideways');
    return out;
  });
  assert.deepEqual(problems, []);
}

for (const [name, size, dark] of [['phone', phone, false], ['phone-dark', phone, true], ['desktop', desktop, false], ['desktop-dark', desktop, true], ['small-phone', small, false]] as const) {
  await check('home, ' + name, { size, dark }, async (page) => {
    await shot(page, 'home-' + name);
    await shot(page, 'home-' + name + '-full', true);
    await audit(page);
  });
}
await check('give time, in hours', {}, async (page) => {
  await button(page, 'Give Rowan time').tap();
  await pick(page, '30 min');
  await says(page, /Rowan will have 4[56] min left today, inside hours that close at 18:00/);
  await shot(page, 'give-time-phone'); await audit(page);
  await button(page, 'Give 30 min').tap();
  await says(page, 'Rowan has 30 more minutes.');
  await card(page, 'Rowan').getByText(/^4[56] min$/).waitFor();
});
await check('give time, after hours, and a failure cannot give it twice', { at: '2026-12-22T18:20:00Z' }, async (page) => {
  await shot(page, 'home-after-hours-phone');
  await button(page, 'Give Rowan time').tap();
  await says(page, /Free time stays open until 18:3\d, past the plan/);
  await page.evaluate(() => practice.loseReply('sendCommand'));
  await button(page, 'Give 15 min').tap();
  await sheet(page).getByRole('alert').waitFor();
  await shot(page, 'failed-send-phone'); await audit(page);
  await button(page, 'Give 15 min').tap();
  await says(page, 'Rowan has 15 more minutes.');
  await card(page, 'Rowan').getByText(/Free time until 18:3/).waitFor();
  await card(page, 'Rowan').getByText('free time left of 1 h 45 min').waitFor();
});
await check('approve a site as homework in one tap', {}, async (page) => {
  await button(page, 'Homework today').tap();
  await says(page, 'museum.example is allowed for Rowan today.');
  await page.getByRole('region', { name: /asking for/ }).waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H1');
});
await check('a yes that will not open the site today says so, before and after', { at: '2026-12-22T21:40:00Z' }, async (page) => {
  await page.getByRole('region', { name: /asking for/ }).getByText(/Free time closed for today/).waitFor();
  await shot(page, 'ask-after-hours-phone'); await audit(page);
  await button(page, 'Free time today').tap();
  await says(page, /museum.example is allowed for Rowan today. But free time is closed for the rest of today, so it will not open./);
  await audit(page);
});
await check('hours after "just today" say when they start', {}, async (page) => {
  await button(page, 'Rowan, hours and time').tap();
  await page.getByRole('radio', { name: 'Just today' }).check();
  await button(page, '15 minutes more').tap();
  await button(page, 'Save for today').tap();
  await says(page, "Rowan's hours are saved.");
  await button(page, 'Rowan, hours and time').tap();
  await page.getByRole('radio', { name: /^Holiday/ }).check();
  await says(page, 'Today has its own hours. What you change here applies after that.');
  await audit(page);
});
await check('refuse, with a reason', {}, async (page) => {
  await button(page, 'Say no').tap();
  await page.getByLabel(/Tell them why/).fill('Dinner first, then we can look together');
  await shot(page, 'refuse-phone'); await audit(page);
  await button(page, 'Say not this time').tap();
  await says(page, 'Told Rowan not this time.');
});
await check('refuse with a ready-made reason', {}, async (page) => {
  await button(page, 'Say no').tap();
  await button(page, 'Dinner is nearly ready').tap();
  assert.equal(await page.getByLabel(/Tell them why/).inputValue(), 'Dinner is nearly ready');
  await button(page, 'Say not this time').tap();
  await says(page, 'Told Rowan not this time.');
});
await check('add hours, then take them away', {}, async (page) => {
  const starts = sheet(page).getByLabel(/^free time hours \d, from$/);
  await button(page, 'Rowan, hours and time').tap();
  const before = await starts.count();
  await button(page, 'Add hours').first().tap();
  await page.getByLabel(`free time hours ${before + 1}, from`).fill('18:30');
  await page.getByLabel(`free time hours ${before + 1}, to`).fill('19:15');
  await audit(page);
  await button(page, /^Save for/).tap();
  await says(page, "Rowan's hours are saved.");
  await button(page, 'Rowan, hours and time').tap();
  assert.equal(await starts.count(), before + 1);
  assert.equal(await starts.last().inputValue(), '18:30');
  await button(page, 'Remove these free time hours').last().tap();
  await button(page, /^Save for/).tap();
  await says(page, "Rowan's hours are saved.");
  await button(page, 'Rowan, hours and time').tap();
  assert.equal(await starts.count(), before);
});
await check('choose how to approve', {}, async (page) => {
  await button(page, 'Choose').tap();
  await pick(page, 'From now on');
  await pick(page, 'Only museum.example/volcanoes/inside');
  await shot(page, 'approve-phone'); await audit(page);
  await button(page, 'Allow it').tap();
  await says(page, 'museum.example/volcanoes/inside is allowed for Rowan from now on.');
});
await check('a time request arrives while watching, and is granted', {}, async (page) => {
  await page.evaluate(async () => { practice.ask('child-juniper', { id: 'soon', kind: 'time', createdAt: practice.now(), minutes: 20, reason: 'Nearly finished my level' }); await practice.refresh(); });
  await shot(page, 'home-two-requests-phone'); await audit(page);
  await settled(page);
  await button(page, 'Give 20 min').tap();
  await card(page, 'Juniper').getByText('1 h 20 min').waitFor();
});
await check('pause both, see it arrive, unpause one', {}, async (page) => {
  await button(page, 'Pause all').tap();
  await shot(page, 'pause-phone'); await audit(page);
  await button(page, 'Pause Juniper and Rowan').tap();
  await says(page, 'Pause sent to Juniper and Rowan.');
  await card(page, 'Juniper').getByText('Waiting for the laptop').waitFor();
  await page.waitForTimeout(2700); await page.evaluate(() => practice.refresh());
  await card(page, 'Juniper').getByText('Only help sites open').waitFor();
  await shot(page, 'paused-phone'); await audit(page);
  await settled(page);
  await button(page, 'Unpause Juniper').tap();
  await page.waitForTimeout(2700); await page.evaluate(() => practice.refresh());
  await card(page, 'Juniper').getByText('docs.google.com').waitFor();
  await card(page, 'Rowan').getByText('Only help sites open').waitFor();
});
await check('look back over today, and turn a site into homework', {}, async (page) => {
  await button(page, 'Rowan, today so far').tap();
  await says(page, /2 tries/);
  await shot(page, 'today-phone'); await audit(page);
  await button(page, 'Make scratch.mit.edu homework').first().tap();
  await says(page, /Rowan: changes from "free time" to homework/);
  await button(page, 'Add site').tap();
  await says(page, 'scratch.mit.edu now counts as homework for Rowan.');
});
await check('look back, desktop', { size: desktop, dark: true }, async (page) => {
  await button(page, 'Juniper, today so far').click();
  await says(page, /can see this list too/);
  await shot(page, 'today-desktop-dark'); await audit(page);
});
await check('add a homework site for both, then take it from one', {}, async (page) => {
  await button(page, 'Homework sites').tap();
  await page.getByLabel('Add a site').fill('https://www.childline.org.uk/toolbox/');
  await says(page, /This is a help site/);
  await page.getByLabel('Add a site').fill('youtube.com');
  await says(page, /Every video would count as homework/);
  await says(page, /youtube.com\/shorts stays as it is: blocked/);
  await page.getByLabel('Add a site').fill('https://www.bbc.co.uk/teach?ref=mail');
  await shot(page, 'sites-phone'); await audit(page);
  await button(page, 'Add site').tap();
  await says(page, 'bbc.co.uk/teach now counts as homework for Juniper and Rowan.');
  await button(page, 'Remove bbc.co.uk/teach').tap();
  await says(page, /Afterwards it will be: /);
  await audit(page);
  await button(page, 'Remove bbc.co.uk/teach for Juniper').tap();
  await says(page, 'bbc.co.uk/teach no longer counts as homework for Juniper.');
  await sheet(page).getByRole('listitem').filter({ hasText: 'bbc.co.uk/teach' }).getByText('Only Rowan').waitFor();
});
await check('hours: opens the plan in force, just today, with another parent saving first', {}, async (page) => {
  await button(page, 'Rowan, hours and time').tap();
  assert.equal(await page.getByRole('radio', { name: /^Holiday/ }).isChecked(), true);
  await shot(page, 'hours-phone'); await audit(page);
  await page.getByRole('radio', { name: 'Just today' }).check();
  await button(page, '15 minutes more').tap();
  await page.getByLabel('free time hours 1, to').fill('18:30');
  await page.evaluate(() => practice.otherParentSaves('child-rowan', (d) => ({ ...d, plans: { ...d.plans, holiday: { ...d.plans['holiday']!, leisureMinutes: 20 } } })));
  await button(page, 'Save for today').tap();
  await says(page, /Someone else changed this while you were editing, to 20 min of free time/);
  await shot(page, 'hours-clash-phone');
  await button(page, 'Save for today').tap();
  await says(page, "Rowan's hours are saved.");
  await card(page, 'Rowan').getByText(/Free time until 18:30/).waitFor();
  await button(page, 'Rowan, hours and time').tap();
  assert.equal(await page.getByRole('radio', { name: 'Just today' }).isChecked(), true);
  await page.getByRole('radio', { name: /^Holiday/ }).check();
  await sheet(page).getByText('20 min').first().waitFor();
});
await check('only Fridays, moving a day, and midnight', { size: desktop }, async (page) => {
  await button(page, 'Juniper, hours and time').click();
  await page.getByRole('radio', { name: 'One day of the week' }).check();
  await page.getByRole('radio', { name: 'Only Fridays' }).check();
  await page.getByLabel('free time hours 1, to').fill('00:00');
  await says(page, /What you change here applies after that/);
  await shot(page, 'fridays-desktop'); await audit(page);
  await page.getByRole('radio', { name: /^Weekend/ }).click();
  await says(page, /Save this before looking at other days/);
  await button(page, 'Save for Fridays').click();
  await says(page, "Juniper's hours are saved.");
  await button(page, 'Juniper, hours and time').click();
  await page.getByRole('radio', { name: 'School (Mon to Thu)' }).check();
  await page.getByLabel('Saturday').check({ force: true });
  await button(page, 'Save for School (Mon to Thu)').click();
  await says(page, "Juniper's hours are saved.");
});
await check('YouTube is never homework in one tap', {}, async (page) => {
  await page.evaluate(async () => { practice.ask('child-juniper', { id: 'yt', kind: 'site', createdAt: practice.now(), url: 'https://m.youtube.com/', reason: 'For science' }); await practice.refresh(); });
  await settled(page);
  const asked = page.getByRole('region', { name: 'Juniper is asking for m.youtube.com' });
  assert.equal(await asked.getByRole('button', { name: 'Homework today' }).count(), 0);
  await asked.getByRole('button', { name: 'Allow', exact: true }).tap();
  assert.equal(await page.getByRole('radio', { name: '1 hour' }).isChecked(), true);
  await says(page, /an hour at a time is safer/);
  await shot(page, 'youtube-phone'); await audit(page);
  await button(page, 'Allow it').tap();
  await says(page, 'm.youtube.com is allowed for Juniper for an hour.');
});
await check('allow a stopped site nobody asked about, and look at another day', {}, async (page) => {
  await button(page, 'Rowan, today so far').tap();
  await button(page, 'Allow museum.example').tap();
  await button(page, 'Allow it').tap();
  await says(page, 'museum.example is allowed for Rowan today.');
  await button(page, 'Rowan, today so far').tap();
  await says(page, /You have allowed it since/);
  await button(page, 'Day before').tap();
  await says(page, 'Nothing recorded.');
  await says(page, 'Rowan, yesterday');
  await shot(page, 'yesterday-phone'); await audit(page);
  await button(page, 'Day after').tap();
  await says(page, 'Rowan, today so far');
});
await check('a tap already on its way does not land on a question that has just arrived', {}, async (page) => {
  const target = await button(page, 'Give Rowan time').boundingBox();
  await page.evaluate(async () => { practice.ask('child-juniper', { id: 'soon', kind: 'time', createdAt: practice.now(), minutes: 20, reason: null }); await practice.refresh(); });
  await page.touchscreen.tap(target!.x + 20, target!.y + 20);
  await page.waitForTimeout(100);
  assert.equal(await sheet(page).isVisible(), false);
  await settled(page);
  await button(page, 'Give Rowan time').tap();
  await sheet(page).waitFor();
});
await check('text at twice the size', { bigText: true }, async (page) => {
  await shot(page, 'home-big-text-full', true); await audit(page);
  await button(page, 'Rowan, today so far').tap();
  await shot(page, 'today-big-text'); await audit(page);
  await button(page, 'Close').tap();
  await button(page, 'Homework sites').tap();
  await shot(page, 'sites-big-text'); await audit(page);
});
await check('server lost, then found', {}, async (page) => {
  await page.evaluate(async () => { practice.offline(true); await practice.refresh(); });
  await says(page, /Cannot reach the home server/);
  await shot(page, 'server-lost-phone');
  await page.evaluate(async () => { practice.offline(false); await practice.refresh(); });
  await page.getByText(/Cannot reach/).waitFor({ state: 'detached' });
});
await check('keyboard only, and focus stays put through a refresh', { size: desktop }, async (page) => {
  await button(page, 'Give Juniper time').focus();
  await page.evaluate(() => practice.refresh());
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Give Juniper time');
  await page.keyboard.press('Enter');
  await sheet(page).waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'sheet-title');
  await page.keyboard.press('Escape');
  await sheet(page).waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Give Juniper time');
});
await check('widest sheets on the smallest phone, dark', { size: small, dark: true }, async (page) => {
  await button(page, 'Rowan, hours and time').tap();
  await shot(page, 'hours-small-phone-dark'); await audit(page);
  await button(page, 'Close').tap();
  await button(page, 'Choose').tap();
  await audit(page);
});
await check('a laptop that has gone quiet, and a pause waiting for it', {}, async (page) => {
  await page.evaluate(() => { practice.silence('child-rowan', true); });
  await page.clock.install(); // Only the page's own timers and clock: the fake follows it.
  await page.clock.fastForward(120_000);
  await page.evaluate(() => practice.refresh());
  await card(page, 'Rowan').getByText('Not connected').waitFor();
  await settled(page);
  await button(page, 'Pause Rowan').tap();
  await button(page, 'Pause Rowan').last().tap();
  await card(page, 'Rowan').getByText(/if it comes back before \d\d:\d\d/).waitFor();
  await shot(page, 'silent-phone'); await audit(page);
});
await check('days of silence are said out loud', {}, async (page) => {
  await page.evaluate(() => { practice.silence('child-rowan', true); });
  await page.clock.install();
  await page.clock.fastForward(4 * 86_400_000);
  await page.evaluate(() => practice.refresh());
  await says(page, /has not been in touch since Tuesday 22 December/);
  await shot(page, 'lost-phone'); await audit(page);
});
await browser.close();
if (failures) { console.log(failures + ' failed'); process.exit(1); }
