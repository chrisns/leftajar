// Does every job on the built pages in a real browser, over a real port, with a pretend household. Shots go to parent/shots.
// node parent/test/browser.ts [--half 1 or 2]     A half is every other job, so that two can run side by side: each has a household of its own.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
import { buildPage, buildPages } from '../scripts/build.ts';
import type { DayView } from '@leftajar/contract';
import { gapWords } from '../src/words.ts';
import { busy, gap, minutes, now, pretendHousehold, today, type Pretend } from './household.ts';
import { serve } from './serve.ts';

const shots = import.meta.dirname + '/../shots/';
mkdirSync(shots, { recursive: true });
// The extension shows the child's page itself. practice-child.ts stands in for it here.
const pages = [...await buildPages(), await buildPage(import.meta.dirname + '/practice-child.ts', '/my-day', 'my-day.html', 'My pictures')];
const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 900 };
const small = { width: 320, height: 640 };
type SetUp = { size?: typeof phone; dark?: boolean; bigText?: boolean; child?: boolean; signIn?: boolean; before?: (home: Pretend) => void; /** Console errors this job is meant to cause. */ expect?: RegExp };

const browser = await chromium.launch();
let failures = 0;
const half = Number(/--half ([12])/.exec(process.argv.join(' '))?.[1] ?? 0);
let counted = 0;
async function check(name: string, setUp: SetUp, work: (page: Page, home: Pretend) => Promise<void>): Promise<void> {
  if (half !== 0 && (counted += 1) % 2 !== half - 1) return;
  const home = pretendHousehold();
  setUp.before?.(home);
  const { origin, close } = await serve(pages, (request) => home.fetch(request));
  const context = await browser.newContext({ viewport: setUp.size ?? phone, colorScheme: setUp.dark ? 'dark' : 'light', deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce', locale: 'en-GB' });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const faults: string[] = [];
  page.on('pageerror', (e) => { faults.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !setUp.expect?.test(m.text()) && !/status of 401/.test(m.text()) && !/\/api\/(control|notes)$/.test(m.location().url)) faults.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith(origin) && !/^(blob|data):/.test(r.url())) faults.push('asked elsewhere: ' + r.url()); });
  try {
    await page.goto(origin + (setUp.child ? '/my-day' : '/'));
    if (setUp.bigText) await page.addStyleTag({ content: 'html { font-size: 32px !important }' });
    if (!setUp.child && setUp.signIn !== false) await signIn(page);
    await work(page, home);
    assert.deepEqual(faults, []);
    console.log('ok    ' + name);
  } catch (error) {
    failures += 1;
    console.log('FAIL  ' + name + '\n      ' + (error as Error).message.split('\n').slice(0, 10).join('\n      '));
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
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
}
const day = (page: Page, child: string) => page.getByRole('region', { name: child, exact: true });
const viewer = (page: Page) => page.getByRole('dialog', { name: 'Pictures, one at a time' });
/** Scrolls down to a picture. Call what comes back to see that it is the same one, at the same height on the screen. */
async function keepPlace(page: Page, child = 'Juniper'): Promise<() => Promise<void>> {
  const frame = day(page, child).locator('.frame').first();
  await frame.evaluate((f) => { scrollTo(0, f.getBoundingClientRect().top + scrollY - 200); });
  const it = (await frame.elementHandle())!;
  const top = (): Promise<number> => it.evaluate((f) => (f.isConnected ? Math.round(f.getBoundingClientRect().top) : NaN));
  const before = await top();
  return async () => { assert.ok(Math.abs(await top() - before) <= 1, 'the page lost its place'); };
}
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

await check('too many tries says how long to wait', { signIn: false, expect: /429/ }, async (page) => {
  await page.route('**/api/signIn', (route) => route.fulfill({ status: 429, json: { error: { code: 'too-many', message: 'Too many wrong tries' } } }));
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Passphrase').fill('wrong');
  await button(page, 'Sign in').click();
  // Home counts over ten minutes (server/src/secrets.ts), so "a few" sends them back too soon.
  await page.getByText('Too many tries. Wait ten minutes, then try again.').waitFor({ timeout: 1000 });
});
await check('sign in, with a wrong passphrase first', { signIn: false }, async (page) => {
  await audit(page);
  await shot(page, 'sign-in-phone');
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Passphrase').fill('wrong');
  await button(page, 'Sign in').click();
  await page.getByText('That name or passphrase is not right.').waitFor();
  await signIn(page);
});
await check('Keep this, then keep for longer, then let go', { expect: /404/ }, async (page, home) => {
  await button(page, /^16:04, Rivers project/).first().click();
  await audit(page);
  await shot(page, 'care-phone');
  await button(page, 'Keep this').click();
  await audit(page);
  await shot(page, 'keep-phone');
  await page.getByLabel('What happened').fill('Unkind words. School told.');
  await button(page, 'Keep').click();
  await button(page, 'Done').click();
  await page.goBack();
  const kept = page.getByRole('region', { name: "Juniper's kept pictures" });
  await kept.getByText('Unkind words. School told.').waitFor();
  await audit(page);
  await button(page, 'Keep for longer').click();
  await page.getByLabel('Look again by').fill('2027-02-01');
  await page.getByRole('dialog').getByRole('button', { name: 'Keep for longer' }).click();
  await button(page, 'Done').click();
  await kept.getByText('Look again by Monday 1 February').waitFor();
  await button(page, 'Let go').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Let go' }).click();
  await page.getByRole('heading', { name: 'They stay for now' }).waitFor();
  await button(page, 'Done').click();
  await kept.getByText('Alex would let them go. That takes both grown-ups.').waitFor();
  await button(page, 'Let go').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Let go' }).click();
  await button(page, 'Done').click();
  await kept.waitFor({ state: 'detached' });
  // One that went while the page was open is refused in plain words, and what was typed stays.
  await button(page, /^16:04, Rivers project/).first().click();
  await button(page, 'Keep this').click();
  for (const l of home.days['juniper']![today]!) l.minutes = [];
  await page.getByLabel('What happened').fill('Too late');
  await button(page, 'Keep').click();
  await page.getByText('already been deleted, so nothing was kept').waitFor();
  assert.equal(await page.getByLabel('What happened').inputValue(), 'Too late');
});
await check('Lock this away: off the screen first, back if cancelled, and what to do if home does not answer', { size: small, expect: /502|ApiError|internal/i }, async (page, home) => {
  const open = async (): Promise<void> => { await button(page, /^16:33, Lava castle/).first().click(); await button(page, 'Lock this away').click(); await page.getByRole('heading', { name: 'Lock this away' }).waitFor(); };
  await open();
  assert.equal(await page.locator('img').count(), 0);
  await audit(page);
  await shot(page, 'lock-small-phone');
  await button(page, 'Cancel').click();
  await open();
  home.down = true;
  await button(page, 'Lock it away').click();
  await page.getByText('It may not be locked.').waitFor();
  home.down = false;
  await button(page, 'Lock it away').click();
  await page.getByRole('heading', { name: '9 pictures locked away' }).waitFor();
  await page.getByText("Rowan, Rowan's laptop, Tuesday 22 December: 7 pictures").waitFor(); // Counted, and not shown.
  assert.equal(await page.locator('img').count(), await page.locator('main img').count());
  await audit(page);
  await shot(page, 'lock-others-small-phone');
  await button(page, 'Lock those as well').click();
  await page.getByRole('heading', { name: '16 pictures locked away' }).waitFor();
  await audit(page);
  await shot(page, 'lock-steps-small-phone');
  await button(page, 'Done').click();
  await page.getByText('9 pictures from Juniper\'s laptop, locked away by Alex').waitFor();
  assert.equal(await day(page, 'Juniper').getByText('Lava castle').count(), 0);
  await audit(page);
  await shot(page, 'locked-home-small-phone');
  const refused = page.getByText('No pictures of blockgames.example/lava-castle are being kept for Juniper');
  await refused.getByRole('button', { name: 'Picture it again' }).click();
  await audit(page);
  await page.getByRole('dialog').getByRole('button', { name: 'Picture it again' }).click();
  await button(page, 'Done').click();
  await refused.waitFor({ state: 'detached' });
});
await check('Lock says so when it takes two pages, and what it cannot find. Let go is true with one parent too', { before: (home) => {
  home.kept['juniper'] = [{ keepId: 'k', by: 'Alex', extendedBy: null, letGoBy: null, keptAt: now, note: null, from: '2026-12-22T15:54:00Z', to: '2026-12-22T16:09:00Z', pictures: 10, reviewOn: '2027-01-05', goesOn: '2027-01-12' }];
} }, async (page) => {
  const dialog = page.locator('dialog.care');
  // A home may have one parent, and then one press deletes.
  await button(page, 'Let go').click();
  const letGo = await dialog.innerText();
  await audit(page);
  await button(page, 'Cancel').click();
  // Both windows are on show, and one is homework. It cannot be undone, so nobody may think that only one goes.
  await button(page, /^16:12, /).first().click();
  await button(page, 'Lock this away').click();
  const both = await dialog.innerText();
  await audit(page);
  await shot(page, 'lock-two-pages-phone');
  await button(page, 'Cancel').click();
  // One window, seen alone.
  await button(page, /^16:12, /).first().click();
  await viewer(page).getByRole('group', { name: 'What to show' }).getByRole('button', { name: 'Types of volcano' }).click();
  await button(page, 'Lock this away').click();
  const one = await dialog.innerText();
  assert.deepEqual({
    letGo: letGo.includes('If you are the only one, that is now.'),
    both: both.includes('It locks every picture of the 2 pages that were on show') && both.includes('Homework beside it is locked too.'),
    one: one.includes('It locks every picture of that page') && !one.includes('Homework'),
    notFound: [both, one].every((text) => text.includes('It cannot find the same picture at another address.')),
  }, { letGo: true, both: true, one: true, notFound: true });
});
await check('the child is told what is kept, and nothing alarming about what is locked away', { child: true, before: (home) => {
  home.kept['juniper'] = [{ keepId: 'k', by: 'Alex', extendedBy: null, letGoBy: null, keptAt: now, note: 'Unkind words. School told.', from: '2026-12-22T15:54:00Z', to: '2026-12-22T16:09:00Z', pictures: 10, reviewOn: '2027-01-05', goesOn: '2027-01-12' }];
  home.overview.lockedAway = [{ childId: 'juniper', at: now, by: 'Alex', pictures: 9, addresses: ['https://blockgames.example/lava-castle'] }];
} }, async (page) => {
  await page.getByText('A grown-up will look again by Tuesday 5 January.').waitFor();
  await page.getByText('Some pictures are put away. A grown-up will talk to you.').waitFor();
  assert.doesNotMatch(await page.locator('body').innerText(), /police|naked|sexual|locked|lava-castle/i);
  await button(page, /^16:04, Rivers project/).first().click();
  assert.equal(await button(page, /Keep this|Lock this away/).count(), 0);
  await page.goBack();
  await audit(page);
  await shot(page, 'child-kept', true);
});
const withCalls = (home: Pretend): void => {
  const [juniper, rowan] = home.overview.children;
  Object.assign(juniper!, { callRules: null, calls: [{ callId: 'c1', service: 'Google Meet', from: '2026-12-22T16:02:00Z', to: '2026-12-22T16:30:00Z', seen: null }], tells: [{ tellId: 't1', at: '2026-12-22T16:31:00Z', seen: null }] });
  Object.assign(rowan!, { callRules: { allowed: ['meet'], weekdays: { from: '16:00', to: '18:00' }, weekend: 'none' } });
};
await check('a call and a child who spoke up, seen and put away, and calls limited', { size: small, before: withCalls }, async (page, home) => {
  await page.getByText('Juniper says something on a call upset them').waitFor();
  await page.getByText('Google Meet, opened 40 min ago').waitFor();
  await audit(page);
  await shot(page, 'calls-news');
  await button(page, 'I have seen this').click();
  await page.getByText('Juniper says something on a call upset them').waitFor({ state: 'hidden' });
  await button(page, 'Seen').click();
  await page.getByText('Google Meet, opened 40 min ago').waitFor({ state: 'hidden' });
  await button(page, 'Change calls').first().click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Zoom').uncheck();
  const weekdays = form.getByRole('group', { name: 'Monday to Friday' });
  await weekdays.getByLabel('When').selectOption('between');
  await weekdays.getByLabel('To').fill('15:00');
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
await check('a child says a call upset them: asked once, told what happens, and never asked what it was', { child: true, size: small, expect: /practice: not saved/ }, async (page) => {
  await button(page, 'Something on a call upset me').click();
  await button(page, 'Not now').click();
  await button(page, 'Something on a call upset me').click();
  await audit(page);
  await shot(page, 'child-tell');
  await button(page, 'Yes, tell them').click();
  await page.getByText('That did not work.').waitFor();
  await page.evaluate(() => { (window as { practiceTell?: string }).practiceTell = 'waiting'; });
  await button(page, 'Try again').click();
  await page.getByText('your grown-ups cannot see it yet').waitFor();
  assert.equal(await page.locator('main input, main textarea').count(), 0);
  await audit(page);
  await shot(page, 'child-tell-waiting');
});
await check('both children on the first screen, then the whole day', {}, async (page) => {
  for (const child of ['Juniper', 'Rowan']) {
    const box = await page.getByRole('region', { name: child + ' now' }).boundingBox();
    assert.ok(box && box.y + box.height < phone.height, child + ' is not on the first screen');
  }
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from just now').waitFor();
  await page.getByRole('region', { name: 'Rowan now' }).getByText('Last heard from 36 min ago').waitFor();
  await page.getByText('0.0.9, not the newest (0.1.0)').waitFor();
  await page.getByText('3 minutes of pictures').waitFor();
  await page.getByText('Pictures are kept for 7 days from when they were taken, then deleted. After a trip, look at the oldest day first.').waitFor();
  await page.getByText("They show what was open on a child's account, not who was sitting there.").waitFor(); // A brother or sister may have had the laptop.
  await audit(page);
  await shot(page, 'home-phone');
  await shot(page, 'home-phone-full', true);
});
await check('home in the dark, and big', { dark: true, size: desktop }, async (page) => { await audit(page); await shot(page, 'home-desktop-dark', true); });
await check('home on a desktop', { size: desktop }, async (page) => { await audit(page); await shot(page, 'home-desktop', true); });
await check('by keyboard, one stop for each page visited, and the arrows reach the rest', { size: desktop }, async (page) => {
  const pages = page.locator('.group');
  const stops = await pages.evaluateAll((all) => all.map((g) => [...g.querySelectorAll<HTMLElement>('.frame')].filter((f) => f.tabIndex === 0).length));
  console.log('      ' + stops.reduce((a, b) => a + b, 0) + ' stops for ' + await pages.locator('.frame').count() + ' pictures in the strips');
  assert.ok(stops.length > 0 && stops.every((n) => n === 1), String(stops));
  const long = page.locator('.group:has(.frame + .frame):has(+ .group)').first();
  const at = (): Promise<string | undefined> => page.evaluate(() => (document.activeElement as HTMLElement).dataset.stop);
  await long.locator('.frame').first().focus();
  await page.keyboard.press('Tab');
  assert.equal(await at(), await page.locator('.group:has(.frame + .frame) + .group').first().locator('.frame').first().getAttribute('data-stop'));
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  const slider = viewer(page).getByRole('slider');
  const before = Number(await slider.inputValue());
  await page.keyboard.press('ArrowRight');
  assert.equal(Number(await slider.inputValue()), before + 1);
});
await check('a phone in the dark', { dark: true }, async (page) => { await audit(page); await shot(page, 'home-phone-dark'); });
await check('home on a small phone', { size: small }, async (page) => { await audit(page); await shot(page, 'home-small-phone', true); });
// The check below puts in its own size, so it cannot tell whether the browser's is heard.
await check('a larger size chosen in the browser is heard', { signIn: false }, async (page) => {
  const large = await chromium.launch({ args: ['--blink-settings=defaultFontSize=24'] });
  try {
    const other = await large.newPage();
    await other.goto(page.url());
    assert.equal(await other.evaluate(() => getComputedStyle(document.body).fontSize), '24px');
  } finally { await large.close(); }
});
await check('home with very big text', { bigText: true }, async (page) => { await audit(page); await shot(page, 'home-big-text', true); });

await check('open a picture, step, use the slider, make it bigger, go back', {}, async (page) => {
  await button(page, /^16:04, Rivers project/).click();
  await viewer(page).getByText('16:04').waitFor();
  await audit(page);
  await shot(page, 'picture-phone');
  await button(page, 'Later').click();
  await viewer(page).getByText('16:05').waitFor();
  await page.keyboard.press('ArrowLeft');
  await viewer(page).getByText('16:04').waitFor();
  await loaded(page);
  const wide = (): Promise<number> => viewer(page).locator('.stage img').evaluate((i) => i.getBoundingClientRect().width);
  assert.equal(Math.round(await wide()), 390);
  await button(page, 'Make it bigger').click({ position: { x: 350, y: 260 } });
  assert.equal(Math.round(await wide()), 1366);
  assert.ok(await viewer(page).locator('.stage').evaluate((s) => s.scrollLeft) > 600, 'did not go to the place that was tapped');
  await shot(page, 'picture-bigger-phone');
  await audit(page);
  await button(page, 'Fit the screen').click();
  await viewer(page).getByRole('slider').fill('0');
  await viewer(page).getByRole('heading', { name: 'No word' }).waitFor();
  assert.ok(await button(page, 'Earlier').isDisabled());
  await page.goBack();
  await viewer(page).waitFor({ state: 'hidden' });
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
  assert.equal(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.stop !== undefined), true, 'focus did not come back');
});
for (const [held, size, wide, high] of [['upright', phone, 1920, 960], ['sideways', { width: 844, height: 390 }, 1200, 1800]] as const) {
  await check('making it bigger goes to the place tapped, not past it: phone ' + held, { size }, async (page) => {
    // Bigger than the drawings, as from a sharper laptop. An ordinary one hardly scrolls, which hides the fault.
    const drawing = await page.context().newPage();
    await drawing.setViewportSize({ width: wide / 2, height: high / 2 });
    const body = await drawing.screenshot({ type: 'jpeg' });
    await drawing.close();
    await page.route('**/api/picture/*/full', (route) => route.fulfill({ contentType: 'image/jpeg', body }));
    await button(page, /^16:04, Rivers project/).click();
    await loaded(page);
    const stage = viewer(page).locator('.stage');
    const box = (await stage.boundingBox())!;
    const scale = Math.min(box.width / wide, box.height / high);
    const band = { x: (box.width - wide * scale) / 2, y: (box.height - high * scale) / 2 };
    assert.ok(Math.max(band.x, band.y) > 100, 'no empty bands to test');
    const missed: string[] = [];
    for (const [x, y] of [[.02, .02], [.3, .3], [.5, .5], [.7, .7], [.98, .98]] as const) {
      await page.mouse.click(box.x + band.x + x * wide * scale, box.y + band.y + y * high * scale);
      await button(page, 'Fit the screen').waitFor();
      const at = await stage.evaluate((s, [px, py]) => {
        const img = s.querySelector('img')!.getBoundingClientRect();
        const near = (place: number, room: number, whole: number): number => Math.min(Math.max(place - room / 2, 0), whole - room);
        return { is: [s.scrollLeft, s.scrollTop], want: [near(px * img.width, s.clientWidth, img.width), near(py * img.height, s.clientHeight, img.height)], size: [img.width, img.height],
          seen: px * img.width >= s.scrollLeft && px * img.width <= s.scrollLeft + s.clientWidth && py * img.height >= s.scrollTop && py * img.height <= s.scrollTop + s.clientHeight };
      }, [x, y] as const);
      assert.deepEqual(at.size, [wide, high]);
      // A click is told to the nearest dot of the screen, and each of those is several of the picture.
      if (at.is.some((is, i) => Math.abs(is - at.want[i]!) > 1 + 1 / scale)) missed.push(`tapped ${x}, ${y}: went to ${at.is.map(Math.round)}, not ${at.want.map(Math.round)}${at.seen ? '' : ', and what was tapped is out of view'}`);
      await button(page, 'Fit the screen').click();
      await button(page, 'Make it bigger').waitFor();
    }
    assert.deepEqual(missed, []);
    // A tap in an empty band goes to the nearest edge.
    for (const far of [false, true]) {
      await page.mouse.click(box.x + (far ? box.width - 5 : 5), box.y + (far ? box.height - 5 : 5));
      await button(page, 'Fit the screen').waitFor();
      const [is, most] = await stage.evaluate((s) => (s.clientHeight > s.clientWidth ? [s.scrollTop, s.scrollHeight - s.clientHeight] : [s.scrollLeft, s.scrollWidth - s.clientWidth]));
      assert.ok(Math.abs(is! - (far ? most! : 0)) < 2, `a tap in the band went to ${is} of ${most}`);
      await button(page, 'Fit the screen').click();
      await button(page, 'Make it bigger').waitFor();
    }
  });
}
await check('every minute and gap can be stepped to', {}, async (page, home) => {
  await button(page, /^16:41, Lava castle/).first().click();
  await viewer(page).getByRole('slider').fill('0');
  const [laptop] = home.days.juniper![today]!;
  const seen = new Set<string>();
  const steps: string[] = [];
  for (let i = 0; i < 100; i += 1) {
    steps.push([await viewer(page).locator('header b').innerText(), ...await viewer(page).getByRole('heading').allInnerTexts()].join(' '));
    for (const key of await viewer(page).locator('img').evaluateAll((all) => all.map((img) => (img as HTMLElement).dataset.picture!))) seen.add(key);
    if (await button(page, 'Later').isDisabled()) break;
    await button(page, 'Later').click();
  }
  assert.equal(seen.size, laptop!.minutes.flatMap((m) => m.windows.filter((w) => w.pictured)).length);
  // Each minute under its title (two windows have none until one is picked), each gap under its own words. London keeps UTC in December.
  const all = [
    ...laptop!.minutes.map((m) => m.at.slice(11, 16) + (m.windows.length === 1 && m.windows[0]!.pictured ? ' ' + m.windows[0]!.page.title : '')),
    ...laptop!.gaps.map((g) => g.from.slice(11, 16) + ' ' + gapWords(g.reason).short),
  ].sort();
  assert.equal(all.filter((stop) => !steps.includes(stop)).join(', '), '');
  assert.deepEqual(steps, all);
});
await check('a day of 700: only where the slider or a held key rests is fetched', {
  before: (home) => { home.days.juniper = { [today]: [{ deviceId: 'juniper-laptop', name: 'First', minutes: minutes('00:05', 700, ['doc', 'game', 'sums']), gaps: [] }] }; },
}, async (page, home) => {
  await loaded(page);
  const asked = (size: string): number => home.calls.filter((c) => c.startsWith('picture') && c.endsWith('/' + size)).length;
  assert.ok(asked('small') < 40, asked('small') + ' small pictures before anyone scrolled');
  await button(page, /^00:05, Rivers project/).click();
  await loaded(page);
  await page.waitForTimeout(300);
  const before = asked('full');
  await viewer(page).getByRole('slider').evaluate(async (el) => {
    const slider = el as HTMLInputElement;
    for (let i = 1; i <= 120; i += 1) {
      slider.value = String(i * 5);
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((done) => { requestAnimationFrame(done); });
    }
  });
  await page.waitForTimeout(500);
  await loaded(page);
  await viewer(page).getByText('10:05').waitFor();
  assert.equal(await viewer(page).locator('.stage img').getAttribute('data-state'), 'shown');
  const dragged = asked('full') - before;
  console.log('      full pictures for one drag: ' + dragged);
  assert.ok(dragged <= 6, dragged + ' full pictures for one drag'); // 3, and room for one stall
  for (let i = 0; i < 30; i += 1) await page.keyboard.down('ArrowRight'); // all but the first are repeats
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(500);
  await loaded(page);
  const held = asked('full') - before - dragged;
  assert.ok(held <= 8, held + ' full pictures for one held key'); // 4, and room for one stall
});
await check('stepping into a gap keeps the slider and the focus', {}, async (page) => {
  await button(page, /^16:08, Inside a volcano/).click();
  const slider = await viewer(page).getByRole('slider').elementHandle();
  await button(page, 'Earlier').click(); // 16:07, a gap
  await viewer(page).getByText(/A gap never says which it was/).waitFor();
  assert.ok(await slider!.evaluate((s) => s.isConnected), 'the slider was replaced');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Earlier');
});
await check('two windows sit where they were', {}, async (page) => {
  await button(page, /^16:12, /).click();
  await loaded(page);
  const [a, b] = await viewer(page).locator('.window').evaluateAll((all) => all.map((w) => w.getBoundingClientRect().left));
  assert.ok(Math.abs(b! - a! - 195) < 3, `windows at ${a} and ${b}`);
  await audit(page);
  // Chrome windows only, so never "Whole screen".
  assert.equal(await viewer(page).getByRole('button', { name: 'All together', exact: true }).count(), 1);
  await shot(page, 'two-windows-phone');
  await viewer(page).getByRole('button', { name: 'Volcano poster - Google Docs' }).last().click();
  await viewer(page).getByText('docs.google.com/document/d/invented-poster/edit').waitFor();
  await shot(page, 'one-of-two-phone');
  await button(page, 'Later').click();
  await button(page, 'Later').click();
  await viewer(page).getByText('1 other window: not pictured.').waitFor();
  await shot(page, 'window-left-out-phone');
  await button(page, 'Later').click();
  await viewer(page).getByText(/No Chrome window was in use/).waitFor();
});
await check('a frame says when something else was in front, and the pictures stay level', {
  size: small,
  before: (home) => {
    const at = (time: string) => home.days.juniper![today]![0]!.minutes.find((m) => m.at.includes('T' + time))!;
    for (const w of at('16:14').windows) w.source.front = !w.pictured; // the window left out is the one in use
    at('16:34').otherAppInFront = true; // one frame in the middle of a game
  },
}, async (page) => {
  for (const name of ['16:14, Types of volcano. Something else was in front', '16:15, Types of volcano. Something else was in front']) {
    const frame = button(page, name);
    await frame.scrollIntoViewIfNeeded();
    await frame.getByText(name.split('. ')[1]!, { exact: true }).waitFor();
  }
  // The strip wraps, so level is measured inside each frame: the words under one picture must not move it.
  const tops = await day(page, 'Juniper').locator('.group:has([aria-label^="16:34"]) .shot').evaluateAll((all) => all.map((i) => Math.round(i.getBoundingClientRect().top - i.closest('.frame')!.getBoundingClientRect().top)));
  assert.equal(tops.length, 9);
  assert.equal(new Set(tops).size, 1, 'pictures in a strip are not level: ' + tops);
  await day(page, 'Juniper').getByText(/^More than one page was on screen for \d+ min\. The times above count only the one in front\.$/).first().waitFor();
  await audit(page);
  await shot(page, 'in-front-small-phone');
});
await check('half of a split window is said to be half, and fits under a small picture', {
  size: small,
  before: (home) => {
    for (const m of home.days.juniper![today]![0]!.minutes.slice(-9)) {
      const [w] = m.windows;
      const half = { pictured: false as const, source: { ...w!.source, front: false } };
      m.windows = [w!, half, { pictured: false, source: { ...half.source, windowId: 99, area: { left: 683, top: 0, width: 683, height: 720 } } }];
    }
  },
}, async (page) => {
  const words = button(page, /^16:41, /).last().locator('time');
  assert.equal((await words.textContent())!.replace(/\s+/g, ' ').trim(), '16:412 windows, half seen');
  const fits = await words.evaluate((el) => {
    const boxes = [...el.childNodes].map((n) => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; });
    return { wide: el.scrollWidth <= el.clientWidth + 1, apart: el.querySelector('small')!.getBoundingClientRect().left - boxes[0]![0]!.right > 4 || el.querySelector('small')!.getBoundingClientRect().top >= boxes[0]![0]!.bottom - 1, lines: boxes.map((b) => new Set(b.map((c) => Math.round(c.top))).size) };
  });
  assert.deepEqual(fits, { wide: true, apart: true, lines: [1, 2] }); // the longest there is, on two short lines, beside the time or under it
  await audit(page);
  await shot(page, 'half-seen-strip', true);
  await button(page, /^16:41, /).last().click();
  await viewer(page).getByText('Only the half last clicked was pictured.').waitFor();
  await viewer(page).getByText('1 other window: not pictured.').waitFor();
  await audit(page);
  await shot(page, 'half-seen-phone');
});
await check('a picture on a desktop and on a phone turned sideways', { size: desktop }, async (page) => {
  await button(page, /^16:12, /).click();
  await shot(page, 'two-windows-desktop');
  await page.setViewportSize({ width: 844, height: 390 });
  await audit(page);
  await shot(page, 'two-windows-sideways');
  const box = await viewer(page).locator('.stage').boundingBox();
  assert.ok(box!.height > 150, 'only ' + box!.height + ' high');
});
await check('a gap says the same thing for every page left out', {}, async (page) => {
  await button(page, '16:07, Not pictured').click();
  await viewer(page).getByText(/A gap never says which it was/).waitFor();
  await audit(page);
  await shot(page, 'gap-phone');
  await button(page, 'Close').click();
  await page.getByText('What the gaps mean').click();
  await audit(page);
  await shot(page, 'what-the-gaps-mean-phone', true);
});
await check('a drag goes on across gaps, and the keyboard is still there', {}, async (page) => {
  await button(page, /^16:08, Inside a volcano/).click();
  const slider = viewer(page).getByRole('slider');
  const same = await slider.elementHandle();
  await button(page, 'Earlier').click(); // 16:07, a gap
  await viewer(page).getByText(/A gap never says which it was/).waitFor();
  assert.ok(await same!.evaluate((s) => s.isConnected), 'the slider was replaced');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Earlier');
  await page.keyboard.press('ArrowRight');
  await viewer(page).locator('header').getByText('16:08').waitFor();
  // One press of the mouse, to the last stop and back to the first, over every gap and two-window minute.
  const box = (await slider.boundingBox())!;
  const [at, last] = await slider.evaluate((s) => [Number((s as HTMLInputElement).value), Number((s as HTMLInputElement).max)] as const);
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 12 + (box.width - 24) * at / last, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 2, y, { steps: 60 });
  assert.equal(await slider.inputValue(), String(last), 'the drag stopped on the way');
  await page.mouse.move(box.x + 1, y, { steps: 60 });
  assert.equal(await slider.inputValue(), '0', 'the drag stopped on the way back');
  await page.mouse.up();
  assert.ok(await same!.evaluate((s) => s.isConnected), 'the slider was replaced');
});
await check('the arrow keys go on when the button that was pressed has gone', {}, async (page) => {
  await button(page, /^16:08, Inside a volcano/).click();
  await button(page, 'Make it bigger').click();
  await button(page, 'Fit the screen').click(); // the keyboard is on the picture, and a gap has none
  await page.keyboard.press('ArrowLeft');
  await viewer(page).getByText(/A gap never says which it was/).waitFor();
  await page.keyboard.press('ArrowRight');
  await viewer(page).locator('header').getByText('16:08').waitFor();
  await viewer(page).getByRole('slider').fill('1');
  await button(page, 'Earlier').click(); // the first stop, where Earlier can no longer be pressed
  assert.ok(await button(page, 'Earlier').isDisabled());
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  assert.equal(await viewer(page).getByRole('slider').inputValue(), '2');
});
await check('swipe, and leave a zoomed picture alone', {}, async (page) => {
  await button(page, /^16:04, /).click();
  const swipe = (from: number, to: number): Promise<void> => page.locator('.stage').evaluate((stage, [a, b]) => {
    const finger = (x: number) => new Touch({ identifier: 1, target: stage, clientX: x!, clientY: 300 });
    stage.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [finger(a!)] }));
    stage.dispatchEvent(new TouchEvent('touchend', { bubbles: true, changedTouches: [finger(b!)] }));
  }, [from, to]);
  await swipe(300, 100);
  await viewer(page).getByText('16:05').waitFor();
  await swipe(100, 300);
  await viewer(page).getByText('16:04').waitFor();
  await button(page, 'Make it bigger').click();
  await swipe(300, 100);
  await viewer(page).getByText('16:04').waitFor();
});
await check('days before and after', {}, async (page) => {
  await button(page, 'Day before').click();
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
  await day(page, 'Rowan').getByText('No pictures on this day.').waitFor();
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
  await audit(page);
  await button(page, 'Day before').click();
  await page.getByRole('heading', { name: 'Saturday 19 December' }).waitFor();
  assert.ok(await button(page, 'Day before').isDisabled());
  await button(page, 'Day after').click();
  await button(page, 'Day after').click();
  await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
});
await check('more strips when asked', {}, async (page) => {
  const strips = day(page, 'Rowan').locator('.strip');
  assert.equal(await strips.count(), 4);
  await button(page, /^Show \d+ earlier/).click();
  await day(page, 'Rowan').getByText('10:00 to').waitFor();
  assert.ok(await strips.count() > 4);
});
await check('every picture is on the page, three across', {}, async (page) => {
  const films = await day(page, 'Juniper').locator('.film').evaluateAll((all) => all.map((f) => ({
    hidden: f.scrollWidth - f.clientWidth, tops: [...f.querySelectorAll('.frame')].slice(0, 4).map((b) => Math.round(b.getBoundingClientRect().top)) })));
  assert.ok(films.every((f) => f.hidden <= 0), 'something is off to the side');
  assert.ok(await page.locator('.sites').evaluateAll((all) => all.every((s) => s.scrollWidth <= s.clientWidth)), 'a site name is off to the side');
  const [a, b, c, d] = films[0]!.tops as [number, number, number, number];
  assert.ok(a === b && b === c && d > c, 'tops ' + films[0]!.tops);
});
await check('a busy day, both children', { before: (home) => { busy(home, 0); } }, async (page, home) => {
  const swipes = await page.locator('.film').evaluateAll((all) => all.reduce((n, f) => n + Math.ceil(Math.max(0, f.scrollWidth - f.clientWidth) / 300), 0));
  const screens = await page.locator('.days').evaluate((d) => d.getBoundingClientRect().height / 700);
  console.log(`      ${swipes} sideways swipes, ${screens.toFixed(1)} screens of 700`);
  assert.equal(swipes, 0);
  assert.ok(screens <= 15);
  for (let y = 0; y < screens * 700 + 700; y += 500) { await page.evaluate((to) => { scrollTo(0, to); }, y); await loaded(page); }
  await page.waitForFunction(() => [...document.querySelectorAll<HTMLImageElement>('.film img')].every((i) => i.dataset.state === 'shown'));
  assert.equal(new Set(home.calls.filter((c) => /^picture\/.*\/small$/.test(c))).size, 235);
});
await check('join a laptop', {}, async (page) => {
  await button(page, 'Join another laptop').first().click();
  await page.getByText('KTRM-4827').waitFor();
  await page.getByText(/until 16:52/).waitFor();
  await page.getByText('Making another code for Juniper, on any phone, ends this one.').waitFor(); // the other parent may be making one too
  await audit(page);
  await shot(page, 'join-phone');
  await button(page, 'Done').click();
});
for (const late of ['answered', 'failed']) {
  await check('a joining code for one child, ' + late + ' late, leaves the other child\'s on screen', { expect: /502/ }, async (page) => {
    let release = (): void => undefined;
    const held = new Promise<void>((go) => { release = go; });
    await page.route('**/api/makePairingCode', async (route) => {
      if (!route.request().postData()!.includes('juniper')) { await route.continue(); return; }
      await held;
      if (late === 'failed') { await route.fulfill({ status: 502, body: 'Bad gateway' }); return; }
      const reply = await route.fetch();
      await route.fulfill({ response: reply, body: (await reply.text()).replace('KTRM4827', 'JNPR2345') });
    });
    const joining = page.locator('dialog.joining');
    const reply = page.waitForResponse((r) => !!r.request().postData()?.includes('juniper') && r.url().endsWith('/makePairingCode'));
    await button(page, 'Join another laptop').first().click();
    await joining.getByText('Making a code').waitFor();
    await button(page, 'Done').click();
    await button(page, 'Join another laptop').last().click();
    await joining.getByText('KTRM-4827').waitFor();
    const rowans = await joining.innerText();
    assert.match(rowans, /^Join a laptop for Rowan/);
    release();
    await (await reply).finished();
    await page.waitForTimeout(300); // long enough for the page to have used it
    assert.equal(await joining.innerText(), rowans);
  });
}
await check('cut off a lost or stolen laptop, only after a yes', { expect: /502/ }, async (page, home) => {
  const asked: string[] = [];
  let yes = false;
  page.on('dialog', (d) => { asked.push(d.message()); void (yes || d.type() === 'alert' ? d.accept() : d.dismiss()); });
  const calls = (): number => home.calls.filter((c) => c === 'removeLaptop').length;
  const lost = page.locator('.laptop', { hasText: "Juniper's laptop" }).getByRole('button', { name: 'Cut off this laptop' });
  await lost.click();
  assert.match(asked[0]!, /^Cut off Juniper's laptop, joined for Juniper\?/);
  assert.match(asked[0]!, /This does not lock the laptop/);
  await page.waitForTimeout(200);
  assert.equal(calls(), 0, 'cut off without a yes');
  await lost.waitFor();

  yes = true;
  home.down = true;
  await lost.click();
  await page.getByText(/Cannot reach home/).waitFor();
  assert.match(asked[2]!, /could not tell whether that worked/);
  home.down = false;
  await lost.click();
  await page.getByRole('region', { name: 'Juniper now' }).getByText('No laptop joined').waitFor();
  assert.equal(await lost.count(), 0);
  assert.equal(calls(), 2);
  assert.equal(await button(page, 'Cut off this laptop').count(), 1, 'the other laptop stays');
  await button(page, /^16:04, Rivers project/).waitFor(); // its pictures too

  home.signedIn = false;
  await button(page, 'Cut off this laptop').click();
  await page.getByText('You have been signed out. Sign in again.').waitFor();
});
await check('a minute later: new pictures, same place', {}, async (page, home) => {
  // A page fetches on past what is in sight. The first one's would be counted with the next one's, and what is still on its way when the
  // clock jumps a minute has taken too long, and is rightly asked for again.
  const quiet = async (): Promise<void> => { for (let was = -1; was !== home.calls.length; await new Promise((done) => setTimeout(done, 700))) was = home.calls.length; };
  await quiet();
  await page.clock.install();
  const before = home.calls.length;
  await page.reload();
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
  await loaded(page);
  const place = await keepPlace(page, 'Rowan'); // further down than the strip that is about to grow by a line
  const height = (): Promise<number> => day(page, 'Juniper').evaluate((d) => d.getBoundingClientRect().height);
  const short = await height();
  await quiet();
  home.days.juniper![today]![0]!.minutes.push(...minutes('16:42', 1, ['race']));
  await page.clock.runFor(61_000);
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Kart Cup').waitFor();
  await loaded(page);
  assert.ok(await height() > short + 40, 'nothing above grew, so this proves nothing');
  await place();
  const fetched = home.calls.slice(before).filter((c) => c.startsWith('picture'));
  assert.equal(new Set(fetched).size, fetched.length, 'a picture was fetched again');
});
await check('midnight passes with the page open: the evening goes to Yesterday and nothing is lost', { before: (home) => { home.overview.serverTime = '2026-12-22T23:58:00Z'; } }, async (page, home) => {
  const juniper = page.getByRole('region', { name: 'Juniper now' });
  await page.clock.install();
  await page.reload();
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
  const [laptop] = home.days.juniper![today]!;
  laptop!.minutes.push(...minutes('23:57', 1, ['race']));
  home.days.juniper!['2026-12-23'] = [{ ...laptop!, minutes: [], gaps: [] }];
  for (let i = 1; i <= 5; i += 1) { // 23:59 to 00:03, with nobody touching the page
    home.overview.serverTime = new Date(Date.parse('2026-12-22T23:58:00Z') + i * 60_000).toISOString();
    for (const child of home.overview.children) child.laptops[0]!.lastHeardAt = '2026-12-22T23:58:30Z';
    if (i < 2) laptop!.minutes.push(...minutes('23:58', 1, ['film']));
    await page.clock.runFor(60_000);
    if (i < 2) await juniper.getByText('23:58').waitFor();
    else await juniper.getByText('No pictures yet today').waitFor();
    await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
  }
  await juniper.getByText('Last heard from 4 min ago').waitFor();
  await day(page, 'Juniper').getByText('No pictures yet today.').waitFor();
  assert.equal(await day(page, 'Juniper').locator('.frame').count(), 0);
  await button(page, 'Day before').click();
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
  await day(page, 'Juniper').getByText('16:08').first().waitFor();
  const evening = await day(page, 'Juniper').locator('.frame time').allInnerTexts();
  assert.deepEqual(evening.filter((time) => time > '23').sort(), ['23:57', '23:58']);
  await audit(page);
});
for (const child of [false, true]) {
  await check('a minute later: an opened panel stays open: ' + (child ? 'child' : 'parent'), { child }, async (page, home) => {
    await page.clock.install();
    await page.reload();
    const panel = page.locator('details', { hasText: 'What the gaps mean' });
    const open = (): Promise<boolean> => panel.evaluate((d) => (d as HTMLDetailsElement).open);
    const aMinuteLater = async (time: string): Promise<void> => {
      home.days.juniper![today]![0]!.minutes.push(...minutes(time, 1, ['race']));
      await page.clock.runFor(61_000);
      await button(page, new RegExp('^' + time + ', ')).waitFor();
    };
    await panel.locator('summary').click();
    assert.equal(await open(), true);
    await aMinuteLater('16:42');
    assert.equal(await open(), true, 'it shut by itself');
    await panel.locator('summary').click();
    await aMinuteLater('16:43');
    assert.equal(await open(), false, 'it opened by itself');
  });
}
for (const child of [false, true]) {
  await check('a minute later: an open picture stays as it was: ' + (child ? 'child' : 'parent'), { child }, async (page, home) => {
    await page.clock.install();
    await page.reload();
    await button(page, /^16:12, /).click();
    await viewer(page).getByRole('button', { name: 'Volcano poster - Google Docs' }).last().click();
    await loaded(page);
    await button(page, 'Make it bigger').click();
    await viewer(page).locator('.stage').evaluate((s) => { s.scrollTo(120, 90); });
    const showing = () => viewer(page).evaluate((d) => {
      const [stage, img] = [d.querySelector('.stage')!, d.querySelector('.stage img')!];
      return { time: d.querySelector('header b')!.textContent, window: d.querySelector('.windows [aria-pressed="true"]')?.textContent, wide: Math.round(img.getBoundingClientRect().width), across: stage.scrollLeft, down: stage.scrollTop };
    });
    const before = await showing();
    assert.deepEqual(before, { time: '16:12', window: 'Volcano poster - Google Docs', wide: 683, across: 120, down: 90 });
    // A new minute, and one from before the open one that was held up on its way. That moves the open one along.
    home.days.juniper![today]![0]!.minutes.push(...minutes('15:50', 1, ['race']), ...minutes('16:42', 1, ['race']));
    await page.clock.runFor(61_000);
    await page.locator('.day [aria-label^="16:42, Kart Cup"]').waitFor({ state: 'attached' });
    assert.deepEqual(await showing(), before);
  });
}
await check('home is out of reach, then back', { expect: /502|HTTP 502/ }, async (page, home) => {
  home.down = true;
  await button(page, 'Day before').click();
  await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor();
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
  await page.evaluate(() => { scrollTo(0, 0); });
  await audit(page);
  await shot(page, 'out-of-reach-phone');
  home.down = false;
  await button(page, 'Try again').click();
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
  assert.equal(await page.getByText(/Cannot reach home/).count(), 0);
});
await check('the phone slept, and now home never answers', { expect: /TimeoutError|timed out/ }, async (page) => {
  const place = await keepPlace(page);
  await page.route('**/api/**', () => undefined); // taken, and never answered
  // Three hours pass on the phone's clock and none on performance.now(), as on a phone asleep.
  await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 3 * 3_600_000; document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(await page.getByText('just now').count(), 0);
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from at 16:42').waitFor();
  await page.getByText('Checking. This is how things were at 16:42.').waitFor();
  await audit(page);
  await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor({ timeout: 25_000 });
  await place();
});
/** Every request that matches is taken and never answered. Gives back a way to mend it: those already waiting wait for ever. */
function hang(home: Pretend, which = /^/): { waiting: () => number; mend: () => void } {
  const answer = home.fetch;
  let waiting = 0;
  home.fetch = (request) => (which.test(new URL(request.url).pathname) ? new Promise(() => { waiting += 1; }) : answer(request));
  return { waiting: () => waiting, mend: () => { home.fetch = answer; } };
}
// The page's clock drives AbortSignal.timeout() as well, so these take no real waiting.
const tooLong = /TimeoutError|timed out/;
await check('home never answers an open page, then does', { expect: tooLong }, async (page, home) => {
  await page.clock.install();
  await page.reload();
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
  await loaded(page);
  const place = await keepPlace(page);
  const { mend } = hang(home);
  await page.clock.runFor(60_000 + 21_000); // the next refresh, and its limit
  await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor();
  await page.clock.runFor(180_000);
  await page.getByRole('region', { name: 'Juniper now' }).getByText(/Last heard from [45] min ago/).waitFor();
  mend();
  await page.clock.runFor(40_000); // just past the next refresh. Any further and its limit runs out before a real answer can come
  await page.getByText(/Cannot reach home/).waitFor({ state: 'hidden' });
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from just now').waitFor();
  await place();
});
await check('home never answers from the start, nor a sign in', { signIn: false, before: (home) => { hang(home); }, expect: tooLong }, async (page, home) => {
  await page.clock.install();
  await page.reload();
  await page.getByText('One moment').waitFor();
  await page.clock.runFor(21_000);
  await page.getByRole('heading', { name: 'Cannot reach home' }).waitFor();
  await audit(page);
  home.fetch = pretendHousehold().fetch;
  await button(page, 'Try again').click();
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Passphrase').fill('any words');
  const { mend } = hang(home);
  await button(page, 'Sign in').click();
  await page.clock.runFor(21_000);
  await page.getByText('The server at home did not answer. Try again.').waitFor();
  mend();
  await signIn(page);
});
await check('pictures that never come do not keep the page from home', { signIn: false, expect: tooLong }, async (page, home) => {
  await page.clock.install();
  await page.reload();
  await page.getByLabel('Your name').waitFor();
  const { waiting, mend } = hang(home, /picture/);
  await signIn(page);
  for (let i = 0; waiting() < 6 && i < 50; i += 1) await page.waitForTimeout(100);
  assert.equal(waiting(), 6, 'a browser opens six connections, and pictures should have all of them');
  mend();
  await page.clock.runFor(62_000); // a picture's own limit, and the next refresh
  await page.getByRole('region', { name: 'Juniper now' }).locator('img[data-state=shown]').waitFor();
  assert.equal(await page.getByText(/Cannot reach home/).count(), 0);
});
await check('the card says what is wrong, above the picture', { before: (home) => {
  home.overview.children[0]!.laptops[0]!.waiting = 212;
  home.overview.children[1]!.laptops[0]!.picturesFailing = true;
} }, async (page) => {
  await page.getByRole('region', { name: 'Juniper now' }).getByText('212 minutes of pictures still to arrive').waitFor();
  const rowan = page.getByRole('region', { name: 'Rowan now' });
  const [alarm, shown] = [await rowan.getByText('Pictures are having trouble.').boundingBox(), await rowan.locator('.shot').boundingBox()];
  assert.ok(alarm!.y < shown!.y, 'the fault is under the picture');
  await audit(page);
});
await check('a long silence, and a failing laptop since replaced', { before: (home) => {
  const [juniper, rowan] = home.overview.children;
  juniper!.laptops.push({ ...juniper!.laptops[0]!, deviceId: 'old', name: 'Old laptop', picturesFailing: true, lastHeardAt: '2026-12-15T16:00:00Z' });
  rowan!.laptops[0]!.lastHeardAt = '2026-12-19T20:15:00Z';
} }, async (page) => {
  await page.getByRole('region', { name: 'Rowan now' }).getByText('If the laptop has been used at home since, something is wrong.').waitFor();
  assert.equal(await page.getByRole('region', { name: 'Juniper now' }).locator('.alarm').count(), 0);
  await page.getByText('Before you restart the laptop, open Settings').waitFor(); // still told under Laptops
  await audit(page);
});
await check('awake with no new picture gets no remark: a help site looks the same', { before: (home) => { home.overview.children[1]!.laptops[0]!.lastHeardAt = now; } }, async (page) => {
  const card = await page.getByRole('region', { name: 'Rowan now' }).innerText();
  assert.deepEqual(card.split('\n').map((l) => l.trim()).filter(Boolean), ['Rowan', 'Last heard from', 'just now', 'Taken 15:45', 'Kart Cup', 'streamgames.example']);
});
/** The server answers for one child's day, and not for the other's. */
const dayFails = (page: Page, childId: string, status = 500): Promise<unknown> => page.route('**/api/day', (route) =>
  ((route.request().postDataJSON() as { childId: string }).childId !== childId ? route.fallback()
    : route.fulfill({ status, json: { error: { code: status === 401 ? 'unauthorised' : 'internal', message: 'No' } } })));
const already = { signIn: false, before: (home: Pretend) => { home.signedIn = true; } };
async function reload(page: Page): Promise<void> {
  await page.context().addCookies([{ name: 'session', value: 'practice', url: page.url() }]);
  await page.reload();
}
await check('a day not read yet is not a day with no pictures', already, async (page) => {
  await page.route('**/api/day', () => undefined); // taken, and never answered
  await reload(page);
  await page.getByRole('region', { name: 'Rowan now' }).waitFor();
  assert.equal(await page.getByText('No pictures yet today').count(), 0, 'says there are none');
  assert.equal(await page.getByText('Pictures not loaded yet').count(), 2);
});
await check("one child's day cannot be read: says so, and shows the other's", { ...already, expect: /status of 500|ApiError: No/ }, async (page) => {
  await dayFails(page, 'juniper');
  await reload(page);
  const [juniper, rowan] = [page.getByRole('region', { name: 'Juniper now' }), page.getByRole('region', { name: 'Rowan now' })];
  await rowan.getByText('Kart Cup').waitFor();
  await day(page, 'Rowan').locator('.strip').first().waitFor();
  await juniper.getByText('Pictures could not be read.').waitFor();
  await day(page, 'Juniper').getByText('Pictures not loaded yet').waitFor();
  assert.equal(await page.getByText(/No pictures yet today/).count(), 0);
  assert.equal(await page.getByText(/Cannot reach home/).count(), 0);
  assert.equal(await rowan.locator('.alarm').count(), 0);
  await audit(page);
  await shot(page, 'one-day-unread-phone');
  await page.unroute('**/api/day');
  await juniper.getByRole('button', { name: 'Try again' }).click();
  await juniper.getByText('Lava castle').waitFor();
  await day(page, 'Juniper').locator('.strip').first().waitFor();
  assert.equal(await page.getByText('Pictures could not be read.').count(), 0);
});
await check('a day that fails later keeps what was there, but never under another date', { expect: /status of 500|ApiError: No/ }, async (page, home) => {
  await page.clock.install();
  await page.reload();
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
  const place = await keepPlace(page);
  await dayFails(page, 'juniper');
  home.days.rowan![today]![0]!.minutes.push(...minutes('16:41', 1, ['sums']));
  await page.clock.runFor(61_000);
  const juniper = page.getByRole('region', { name: 'Juniper now' });
  await page.getByRole('region', { name: 'Rowan now' }).getByText('Times tables practice').waitFor();
  await juniper.getByText('Pictures could not be read. These may be old.').waitFor();
  await juniper.getByText('Lava castle').waitFor();
  await place();
  await audit(page);
  await button(page, 'Day before').click();
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
  await day(page, 'Juniper').getByText('Pictures not loaded yet').waitFor();
  assert.equal(await day(page, 'Juniper').locator('.strip').count(), 0, "today's strips are under Yesterday");
  await juniper.getByText('Lava castle').waitFor(); // still the latest seen
});
await check('no day can be read at all', { ...already, expect: /status of 500|ApiError: No/ }, async (page) => {
  await dayFails(page, 'juniper');
  await dayFails(page, 'rowan');
  await reload(page);
  await page.getByText(/Cannot reach home/).waitFor();
  assert.equal(await page.getByText('Pictures not loaded yet').count(), 2);
});
await check('signed out between two days', already, async (page) => {
  await dayFails(page, 'rowan', 401);
  await reload(page);
  await page.getByText('You have been signed out. Sign in again.').waitFor();
});
await check('the phone slept past midnight and home is out of reach: last night is not "Today"', {
  before: (home) => { home.overview.serverTime = '2026-12-22T21:00:20Z'; for (const child of home.overview.children) child.laptops[0]!.lastHeardAt = '2026-12-22T21:00:01Z'; },
  expect: /502/,
}, async (page, home) => {
  const juniper = page.getByRole('region', { name: 'Juniper now' });
  await juniper.getByText('just now').waitFor();
  await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
  await button(page, /^16:41, Lava castle/).click(); // left open for the night
  await viewer(page).getByText('Today').waitFor();
  home.down = true;
  // To 07:30 on the phone's clock and not at all on performance.now(), as on a phone asleep.
  const words = await page.evaluate(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + 10.5 * 3_600_000;
    document.dispatchEvent(new Event('visibilitychange'));
    return document.body.innerText;
  });
  assert.deepEqual(words.match(/.*(\btoday\b|just now).*/gi), null); // even before home fails to answer
  await page.getByText('Cannot reach home. This is how things were at 21:00 (Yesterday).').waitFor();
  await viewer(page).getByText('Yesterday').waitFor();
  await button(page, 'Close').click();
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
  await juniper.getByText('Last heard from Yesterday at 21:00').waitFor();
  await juniper.getByText('16:41 (Yesterday)').waitFor();
  await page.getByRole('button', { name: "Juniper's latest picture, 16:41 (Yesterday)" }).waitFor();
  assert.deepEqual((await page.locator('body').innerText()).match(/.*(\btoday\b|just now).*/gi), null);
  await page.evaluate(() => { scrollTo(0, 0); });
  await audit(page);
  await shot(page, 'slept-phone');
  // The way to today stays open, and it works once home is back.
  home.down = false;
  await button(page, 'Day after').click();
  await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
  assert.equal(await page.getByText(/Cannot reach home/).count(), 0);
});
const bare = (home: Pretend): void => {
  home.days = {};
  for (const child of home.overview.children) child.laptops = [];
  home.overview.children[1]!.laptops = [{ deviceId: 'new', name: 'New laptop', version: '0.1.0', lastHeardAt: null, lastPictureAt: null, waiting: 0, picturesFailing: false }];
};
await check('the phone slept past midnight on a day with no pictures', { before: bare, expect: /502/ }, async (page, home) => {
  await page.getByText('No pictures yet today').first().waitFor();
  home.down = true;
  await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 15 * 3_600_000; document.dispatchEvent(new Event('visibilitychange')); });
  await page.getByText('Cannot reach home. This is how things were at 16:42 (Yesterday).').waitFor();
  assert.equal(await page.getByText('Pictures not loaded yet').count(), 2);
  assert.equal(await page.getByText('No pictures on this day.').count(), 2);
  assert.equal(await page.getByText(/yet today/).count(), 0);
});
for (const child of [false, true]) {
  const who = child ? 'child' : 'parent';
  const refresh = (page: Page): Promise<unknown> => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await check('home goes and comes back, and nothing is made anew: ' + who, { child, expect: /502/ }, async (page, home) => {
    const alarm = page.getByRole('alert');
    await page.getByRole('navigation', { name: 'Day' }).waitFor();
    await loaded(page);
    const film = page.locator('.film').nth(1);
    const place = (): Promise<number> => film.locator('.frame').nth(3).evaluate((f) => Math.round(f.getBoundingClientRect().top));
    await film.locator('.frame').nth(3).focus();
    await film.evaluate((f) => { f.scrollIntoView(); }); // the alarm is off the top, so nothing moves under the finger when it goes
    await film.locator('.frame').nth(3).hover(); // this may move the page a little
    const before = await place();
    const all = await page.evaluateHandle(() => [...document.querySelectorAll('main :is(nav, section, details, footer, h2, a, button, .film)')]);
    const same = async (when: string): Promise<void> => {
      assert.ok(Math.abs(await place() - before) <= 1, when + ': the picture moved'); // a pixel of rounding
      assert.deepEqual(await all.evaluate((them) => them.filter((e) => !e.isConnected).map((e) => e.className || e.tagName)), [], when + ': made anew');
      assert.equal(await film.locator('.frame').nth(3).evaluate((f) => f === document.activeElement), true, when + ': the focus was lost');
    };
    home.down = true;
    await refresh(page);
    await alarm.waitFor();
    if (child) await page.getByText('Your grown-ups cannot see new ones just now. If something is wrong, please tell one.').waitFor();
    await same('home gone');
    // A finger is down on a picture at the moment home comes back.
    await film.locator('.frame').nth(3).hover();
    await page.mouse.down();
    home.down = false;
    await refresh(page);
    await alarm.waitFor({ state: 'detached' });
    assert.equal(await page.getByText('Your grown-ups cannot see').count(), 0);
    await same('home back');
    await page.mouse.up();
    await viewer(page).waitFor();
  });
  await check('the day comes late, and what is under it is not made anew: ' + who, { child, signIn: false, before: (home) => { home.signedIn = true; }, expect: /502/ }, async (page) => {
    if (!child) await page.context().addCookies([{ name: 'session', value: 'practice', url: page.url() }]);
    const days = child ? '**/api/myDay' : '**/api/day';
    await page.route(days, (route) => route.fulfill({ status: 502 }));
    await page.reload();
    await page.getByRole('alert').waitFor();
    // Nothing under the child's alarm can be pressed now that Childline is above it, so ask only whether their list is the same one.
    const under = page.locator(child ? '.told' : '.laptops button').first();
    if (!child) await under.focus();
    const it = await under.elementHandle();
    await page.unroute(days);
    await refresh(page);
    await page.getByRole('navigation', { name: 'Day' }).waitFor();
    assert.equal(await it!.evaluate((e, pressable) => (pressable ? e === document.activeElement : e.isConnected), !child), true, 'made anew, or the focus was lost');
  });
}
for (const [name, setUp] of [['phone', {}], ['small phone and very big text', { size: small, bigText: true }]] as const) {
  await check('what to do if something worries them, and it stays open: ' + name, setUp, async (page, home) => {
    await page.clock.install();
    await page.reload();
    const panel = page.locator('details', { hasText: 'If something worries you' });
    assert.equal(await page.getByText('Ring 999.').isVisible(), false, 'it was open unasked');
    await panel.locator('summary').click();
    for (const words of [/Ring 999/, /under 18 undressed/, /police on 101/, /talk to your child first/, /deleted here 7 days after it was taken/, /0808 800 5000/]) await panel.getByText(words).first().waitFor();
    // Wait for something new to be drawn, or this looks before the refresh and proves nothing.
    home.days.juniper![today]![0]!.minutes.push(...minutes('16:42', 1, ['race']));
    await page.clock.runFor(61_000);
    await button(page, /^16:42, /).waitFor();
    assert.ok(await panel.getByText('Ring 999.').isVisible(), 'it shut by itself');
    await audit(page);
    await shot(page, 'worried-' + (setUp.size ? 'small-big' : 'phone'), true);
  });
}
await check('home is out of reach from the start', { signIn: false, before: (home) => { home.down = true; }, expect: /502/ }, async (page, home) => {
  await page.getByRole('heading', { name: 'Cannot reach home' }).waitFor();
  // The page opens only at home, so that is the first thing to look at.
  await page.getByText(/works only on the home Wi-Fi/).waitFor({ timeout: 1000 });
  await audit(page);
  home.down = false;
  await button(page, 'Try again').click();
  await page.getByLabel('Your name').waitFor();
});
await check('signed out elsewhere, and signed out by hand', {}, async (page, home) => {
  home.signedIn = false;
  await button(page, 'Day before').click();
  await page.getByText('You have been signed out. Sign in again.').waitFor();
  assert.equal(await page.getByText('Lava castle').count(), 0);
  await signIn(page);
  await button(page, 'Sign out').click();
  await page.getByLabel('Your name').waitFor();
  assert.equal(home.signedIn, false);
});
await check('a sign out that does not reach home hides the pictures and says so', { expect: /502|ERR_INTERNET_DISCONNECTED|Failed to fetch/ }, async (page, home) => {
  let lose = (): void => undefined;
  const lost = new Promise<void>((done) => { lose = done; });
  await page.route('**/api/signOut', async (route) => { await lost; await route.abort('internetdisconnected'); }, { times: 1 });
  await page.getByText('Lava castle').first().waitFor();
  const asked = page.waitForRequest('**/api/signOut');
  await button(page, 'Sign out').click();
  await asked;
  // Before home has answered at all.
  assert.equal(await page.locator('img').count(), 0, 'pictures still up while signing out');
  assert.equal(await page.getByText('Lava castle').count(), 0);
  lose();
  const failed = page.getByRole('heading', { name: 'You may still be signed in' });
  await failed.waitFor();
  assert.equal(await page.locator('img').count(), 0);
  assert.equal(home.signedIn, true);
  await audit(page);
  await shot(page, 'sign-out-failed-phone');
  home.down = true;
  await button(page, 'Try again').click();
  await page.getByText('One moment').waitFor({ state: 'detached' });
  await failed.waitFor();
  home.down = false;
  await button(page, 'Try again').click();
  await page.getByLabel('Your name').waitFor();
  assert.equal(home.signedIn, false);
});
await check('a failed sign out, small phone and very big text', { size: small, bigText: true, expect: /502/ }, async (page, home) => {
  home.down = true;
  await button(page, 'Sign out').click();
  await page.getByRole('heading', { name: 'You may still be signed in' }).waitFor();
  await audit(page);
  await shot(page, 'sign-out-failed-small-big', true);
});
await check('signing out when home has already ended it goes to the sign-in form', {}, async (page, home) => {
  home.signedIn = false;
  await button(page, 'Sign out').click();
  await page.getByLabel('Your name').waitFor();
  assert.equal(await page.getByText(/still be signed in|Cannot reach home/).count(), 0);
});
await check('pictures that have since gone', { before: (home) => { home.picturesGone = true; }, expect: /404/ }, async (page) => {
  await page.getByText('This picture could not be opened').first().waitFor();
  await button(page, /^16:41, /).first().click();
  await viewer(page).getByText('This picture could not be opened').waitFor();
});
for (const child of [false, true]) {
  // Three bytes that pass for a JPEG when it arrives, which no browser can open.
  let damaged = true;
  await check('a damaged picture says so, and is asked for again: ' + (child ? 'child' : 'parent'), { child, before: (home) => {
    const real = home.fetch;
    const [spoilt] = home.days.juniper![today]![0]!.minutes.filter((m) => m.at.includes('T16:04')).flatMap((m) => m.windows.flatMap((w) => (w.pictured ? [w.picture.id] : [])));
    home.fetch = async (request) => {
      const answer = await real(request);
      return damaged && request.url.includes(`/picture/${spoilt}/`) ? new Response(new Uint8Array([0xff, 0xd8, 0xff]), { headers: answer.headers }) : answer;
    };
  } }, async (page) => {
    const words = 'This picture could not be opened';
    const frame = button(page, /^16:04, Rivers project/);
    await frame.scrollIntoViewIfNeeded();
    await frame.getByText(words).waitFor();
    assert.equal(await page.locator('.film').getByText(words).filter({ visible: true }).count(), 1, 'only the damaged one');
    await frame.click();
    await viewer(page).getByText(words).waitFor();
    await audit(page);
    await shot(page, 'picture-damaged-' + (child ? 'child' : 'parent'));
    await button(page, 'Later').click();
    await loaded(page);
    assert.equal(await viewer(page).locator('.stage img').getAttribute('data-state'), 'shown', 'the next one is not damaged');
    // Past it and back while it is still opening: the good one must not be blamed.
    await page.evaluate(() => { for (const step of ['-1', '1', '-1', '1']) document.querySelector<HTMLElement>(`dialog [data-step="${step}"]`)!.click(); });
    await loaded(page);
    await page.waitForTimeout(200);
    assert.equal(await viewer(page).locator('.stage img').getAttribute('data-state'), 'shown');
    damaged = false;
    await button(page, 'Earlier').click(); // the copy fetched ahead of time is still the damaged one
    await viewer(page).getByText(words).waitFor();
    await button(page, 'Later').click();
    await button(page, 'Earlier').click();
    await page.waitForFunction(() => (document.querySelector<HTMLImageElement>('dialog[open] .stage img')?.naturalWidth ?? 0) > 1000);
    assert.equal(await viewer(page).getByText(words).isVisible(), false);
  });
}
await check('the first evening, with nothing yet', { before: bare }, async (page) => {
  await page.getByText('No laptop joined').waitFor();
  await page.getByText('Not heard from yet').waitFor();
  await audit(page);
  await shot(page, 'first-evening-phone', true);
});
for (const child of [false, true]) {
  await check('a broken page says so: ' + (child ? 'child' : 'parent'), { child, signIn: false, before: (home) => { home.timeZone = 'Nowhere/Nothing'; home.signedIn = true; }, expect: /RangeError/ }, async (page) => {
    if (!child) { await page.context().addCookies([{ name: 'session', value: 'practice', url: page.url() }]); await page.reload(); }
    await page.getByText(/This page has gone wrong/).waitFor();
    if (child) {
      await page.getByText('0800 1111').waitFor();
      await page.getByRole('link', { name: 'Go to Childline' }).waitFor();
    }
    assert.equal(await page.getByText(/No pictures/).count(), 0);
  });
}
await check('no children yet', { signIn: false, before: (home) => { home.overview.children = []; home.signedIn = true; } }, async (page) => {
  await page.context().addCookies([{ name: 'session', value: 'practice', url: page.url() }]);
  await page.reload();
  await page.getByText(/No children yet/).waitFor();
  await audit(page);
});
const nasty = '<img src=x onerror="document.title=1">' + 'Averyveryverylongwordwithnospaces'.repeat(6);
await check('hostile titles, pictures failing, no small copy, two laptops, a 300 minute day', {
  before: (home) => {
    const long = minutes('08:00', 300, ['race', 'sums', 'film', 'doc', 'game']);
    for (const m of long) for (const w of m.windows) if (w.pictured) { w.page = { ...w.page, title: nasty }; w.picture.hasSmall = false; }
    home.days.juniper = { [today]: [{ deviceId: 'juniper-laptop', name: 'First', minutes: long, gaps: [] }, { deviceId: 'second', name: 'Second', minutes: minutes('09:00', 3, ['game']), gaps: [gap('no-word', '09:03', 400)] }] };
    home.overview.children[0]!.laptops[0]!.picturesFailing = true;
    Object.assign(home.overview, { homeNearlyFull: true });
  },
}, async (page, home) => {
  await page.getByText('Pictures are having trouble. See Laptops, below.').waitFor();
  await page.getByText('The computer at home is nearly full.').waitFor();
  await page.getByRole('heading', { name: 'Second' }).waitFor();
  await loaded(page);
  assert.notEqual(await page.title(), '1');
  await audit(page);
  const asked = home.calls.filter((c) => c.startsWith('picture')).length;
  assert.ok(asked < 60, asked + ' pictures fetched before anyone scrolled');
  await shot(page, 'hostile-phone', true);
  await button(page, /^12:59, /).first().click();
  await viewer(page).getByText('First').waitFor();
  await audit(page);
});

await check("the child's page", { child: true, size: { width: 1366, height: 680 } }, async (page) => {
  await page.getByRole('heading', { name: "Juniper's pictures" }).waitFor();
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
  for (const [what, found] of [['Childline', page.getByRole('link', { name: 'Go to Childline' })], ['a picture', page.locator('.frame').first()]] as const) {
    const box = (await found.boundingBox())!;
    console.log('      ' + what + ' ends at ' + Math.round(box.y + box.height));
    assert.ok(box.y + box.height < 680, what + ' is not on the first screen');
  }
  await page.locator('.hello').getByText('what you type, and what your friends type').waitFor();
  await page.getByText('A gap does not mean you did anything wrong.').waitFor();
  await audit(page);
  await shot(page, 'child-laptop');
  await shot(page, 'child-laptop-full', true);
  await button(page, /^16:12, /).click();
  await loaded(page);
  await audit(page);
  await shot(page, 'child-picture-laptop');
  await page.keyboard.press('Escape');
  await viewer(page).waitFor({ state: 'hidden' });
  await button(page, 'Day before').click();
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
});
await check("the child's page when home is out of reach", { child: true, before: (home) => { home.down = true; }, expect: /502/ }, async (page, home) => {
  await page.getByText(/It is not your fault/).waitFor();
  // A child who is being hurt must not think that somebody has seen it.
  await page.getByText('Your grown-ups cannot see new ones just now. If something is wrong, please tell one.').waitFor();
  assert.equal(await page.locator('.hello').getByText('Your grown-ups can see the pictures.').count(), 0);
  // The way to help does not wait for home.
  const helpBox = async () => (await page.getByRole('link', { name: 'Go to Childline' }).boundingBox())!;
  await audit(page);
  await page.setViewportSize({ width: 1366, height: 680 });
  const help = await helpBox();
  assert.ok(help.y + help.height < 680, 'Childline is not on the first screen while home is away');
  home.down = false;
  await button(page, 'Try again').click();
  await page.getByRole('heading', { name: "Juniper's pictures" }).waitFor();
  await page.locator('.hello').getByText('Your grown-ups can see the pictures. So can you.').waitFor();
  assert.equal(await page.getByText('Your grown-ups cannot see').count(), 0);
  assert.equal((await helpBox()).y, help.y, 'the Childline button jumped as home came back, so a press could miss it');
});
await check('a day with nothing yet says how to get a picture', { child: true, before: (home) => {
  // Yesterday has only gaps, so it is a day that can be chosen and has no picture either.
  for (const laptop of Object.values(home.days.juniper!).flat()) laptop.minutes = [];
} }, async (page) => {
  await page.getByText('This page is never pictured. Open another page for two minutes, then come back.').waitFor();
  await button(page, 'Day before').click();
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
  await page.getByText('No pictures on this day.').waitFor();
  assert.equal(await page.getByText('Open another page for two minutes').count(), 0);
});
await check("the child's page: the laptop woke after midnight and home is out of reach", { child: true, expect: /502/ }, async (page, home) => {
  await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
  await button(page, /^16:41, Lava castle/).click(); // left open for the night
  await viewer(page).getByText('Today').waitFor();
  home.down = true;
  const words = await page.evaluate(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + 24 * 3_600_000;
    document.dispatchEvent(new Event('visibilitychange'));
    return document.body.innerText;
  });
  assert.deepEqual(words.match(/.*\btoday\b.*/gi), null); // even before home fails to answer
  await page.getByText(/It is not your fault/).first().waitFor();
  await viewer(page).getByText('Yesterday').waitFor();
  await button(page, 'Close').click();
  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
  assert.deepEqual((await page.locator('body').innerText()).match(/.*\btoday\b.*/gi), null);
  // The way to today stays open, and it works once home is back.
  home.down = false;
  await button(page, 'Day after').click();
  await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
});
await check('parent and child see one day in the same words', { size: desktop }, async (page, home) => {
  const words = (): Promise<string> => page.locator('section.day').first().locator('.rows').innerText();
  const parents = await words();
  const other = await page.context().newPage();
  await other.goto(new URL('/my-day', page.url()).href);
  await other.getByRole('navigation', { name: 'Day' }).waitFor();
  assert.equal(await other.locator('section.day .rows').innerText(), parents);
  assert.ok(home.calls.includes('myDay') && now.startsWith(today));
});

await check('when home stops answering, nothing still says just now', { expect: /502/ }, async (page, home) => {
  await page.getByText('Last heard from just now').first().waitFor();
  home.down = true;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.getByText(/Cannot reach home/).waitFor();
  assert.equal(await page.getByText('just now').count(), 0);
});
await check('signing out empties another tab at once, home away or not', { expect: /502|ApiError/ }, async (page, home) => {
  const other = await page.context().newPage();
  await other.goto(page.url());
  await other.getByRole('navigation', { name: 'Day' }).waitFor();
  home.down = true;
  await button(page, 'Sign out').click();
  await other.getByLabel('Your name').waitFor({ timeout: 2000 });
  assert.equal(await other.locator('img').count(), 0);
  assert.equal(await other.getByText('Lava castle').count(), 0);
});
const noneToday: DayView = { childName: 'Juniper', localDate: today, today, days: [today], timeZone: 'Europe/London', keptDays: 7, laptops: [{ deviceId: 'd', name: 'This laptop', minutes: [], gaps: [] }] };
await check('home away and none waiting from today: the page does not say there are none', { child: true, expect: /502/ }, async (page, home) => {
  await page.addInitScript((waiting) => { Object.assign(window, { practiceWaiting: waiting }); }, noneToday);
  home.down = true;
  await page.reload();
  await page.getByText('This laptop has none waiting from this day. Home may have some.').waitFor();
  assert.equal(await page.getByText(/No pictures|These are the newest|Open another page/).count(), 0);
});
await check('a day that cannot be got is not shown under another day without saying', { child: true, expect: /502/ }, async (page, home) => {
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
  home.down = true;
  await button(page, 'Day before').click();
  await page.getByText('We cannot get that day right now. It is not your fault. This is still today.').waitFor();
});

await browser.close();
console.log(failures ? failures + ' FAILED' : 'All passed');
process.exit(failures ? 1 : 0);
