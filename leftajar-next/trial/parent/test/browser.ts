// Does every job on the built pages in a real browser, over a real port, with a pretend household. Shots go to parent/shots.
// node parent/test/browser.ts
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
import { buildPage, buildPages } from '../scripts/build.ts';
import { gap, minutes, now, pretendHousehold, today, type Pretend } from './household.ts';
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
async function check(name: string, setUp: SetUp, work: (page: Page, home: Pretend) => Promise<void>): Promise<void> {
  const home = pretendHousehold();
  setUp.before?.(home);
  const { origin, close } = await serve(pages, home.fetch);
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

await check('sign in, with a wrong passphrase first', { signIn: false }, async (page) => {
  await audit(page);
  await shot(page, 'sign-in-phone');
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Passphrase').fill('wrong');
  await button(page, 'Sign in').click();
  await page.getByText('That name or passphrase is not right.').waitFor();
  await signIn(page);
});
await check('both children on the first screen, then the whole day', {}, async (page) => {
  for (const child of ['Juniper', 'Rowan']) {
    const box = await page.getByRole('region', { name: child + ' now' }).boundingBox();
    assert.ok(box && box.y + box.height < phone.height, child + ' is not on the first screen');
  }
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from just now').waitFor();
  await page.getByRole('region', { name: 'Rowan now' }).getByText('Last heard from 36 min ago').waitFor();
  await page.getByText('0.0.9, 0.1.0 is on its way').waitFor();
  await page.getByText('3 minutes of pictures').waitFor();
  await audit(page);
  await shot(page, 'home-phone');
  await shot(page, 'home-phone-full', true);
});
await check('home in the dark, and big', { dark: true, size: desktop }, async (page) => { await audit(page); await shot(page, 'home-desktop-dark', true); });
await check('home on a desktop', { size: desktop }, async (page) => { await audit(page); await shot(page, 'home-desktop', true); });
await check('a phone in the dark', { dark: true }, async (page) => { await audit(page); await shot(page, 'home-phone-dark'); });
await check('home on a small phone', { size: small }, async (page) => { await audit(page); await shot(page, 'home-small-phone', true); });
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
await check('every minute and gap can be stepped to', {}, async (page, home) => {
  await button(page, /^16:41, Lava castle/).first().click();
  await viewer(page).getByRole('slider').fill('0');
  const [laptop] = home.days.juniper![today]!;
  const seen = new Set<string>();
  for (let i = 0; i < 100; i += 1) {
    for (const key of await viewer(page).locator('img').evaluateAll((all) => all.map((img) => (img as HTMLElement).dataset.picture!))) seen.add(key);
    if (await button(page, 'Later').isDisabled()) break;
    await button(page, 'Later').click();
  }
  assert.equal(seen.size, laptop!.minutes.flatMap((m) => m.windows.filter((w) => w.pictured)).length);
});
await check('two windows sit where they were', {}, async (page) => {
  await button(page, /^16:12, /).click();
  await loaded(page);
  const [a, b] = await viewer(page).locator('.window').evaluateAll((all) => all.map((w) => w.getBoundingClientRect().left));
  assert.ok(Math.abs(b! - a! - 195) < 3, `windows at ${a} and ${b}`);
  await audit(page);
  await shot(page, 'two-windows-phone');
  await viewer(page).getByRole('button', { name: 'Volcano poster - Google Docs' }).last().click();
  await viewer(page).getByText('docs.google.com/document/d/invented-poster/edit').waitFor();
  await shot(page, 'one-of-two-phone');
  await button(page, 'Later').click();
  await button(page, 'Later').click();
  await viewer(page).getByText('1 other window: not pictured.').waitFor();
  await shot(page, 'window-left-out-phone');
  await button(page, 'Later').click();
  await viewer(page).getByText(/Something outside Chrome was in use/).waitFor();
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
  await viewer(page).getByText(/Nobody is told which it was/).waitFor();
  await audit(page);
  await shot(page, 'gap-phone');
  await button(page, 'Close').click();
  await page.getByText('What the gaps mean').click();
  await audit(page);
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
await check('find a site inside a strip', {}, async (page) => {
  const strip = day(page, 'Juniper').locator('.strip').nth(1);
  const at = (): Promise<number> => strip.locator('.film').evaluate((f) => f.scrollLeft);
  await strip.getByRole('button', { name: 'Find volcanofacts.example in this strip' }).click();
  const first = await at();
  assert.ok(first > 1000, 'moved to ' + first);
  await strip.getByRole('button', { name: 'Find docs.google.com in this strip' }).click();
  assert.ok(await at() > first, 'the next time docs were used is further along');
  await strip.getByRole('button', { name: 'Find docs.google.com in this strip' }).click(); // the third and last time
  await strip.getByRole('button', { name: 'Find docs.google.com in this strip' }).click();
  assert.equal(await at(), 0);
});
await check('join a laptop', {}, async (page) => {
  await button(page, 'Join another laptop').first().click();
  await page.getByText('KTRM-4827').waitFor();
  await page.getByText(/until 16:52/).waitFor();
  await audit(page);
  await shot(page, 'join-phone');
  await button(page, 'Done').click();
});
await check('a minute later: new pictures, same place', {}, async (page, home) => {
  await page.clock.install();
  await page.reload();
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
  await loaded(page);
  const film = day(page, 'Juniper').locator('.film').first();
  await film.evaluate((f) => { f.scrollLeft = 200; });
  const before = home.calls.filter((c) => c.startsWith('picture')).length;
  home.days.juniper![today]![0]!.minutes.push(...minutes('16:42', 1, ['race']));
  await page.clock.runFor(61_000);
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Kart Cup').waitFor();
  assert.equal(await film.evaluate((f) => f.scrollLeft), 200);
  await loaded(page);
  const fetched = home.calls.filter((c) => c.startsWith('picture')).length - before;
  assert.ok(fetched <= 2, fetched + ' pictures fetched again');
});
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
await check('home is out of reach from the start', { signIn: false, before: (home) => { home.down = true; }, expect: /502/ }, async (page, home) => {
  await page.getByRole('heading', { name: 'Cannot reach home' }).waitFor();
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
await check('pictures that have since gone', { before: (home) => { home.picturesGone = true; }, expect: /404/ }, async (page) => {
  await page.getByText('This picture could not be opened').first().waitFor();
  await button(page, /^16:41, /).first().click();
  await viewer(page).getByText('This picture could not be opened').waitFor();
});
const bare = (home: Pretend): void => {
  home.days = {};
  for (const child of home.overview.children) child.laptops = [];
  home.overview.children[1]!.laptops = [{ deviceId: 'new', name: 'New laptop', version: '0.1.0', lastHeardAt: null, lastPictureAt: null, waiting: 0, picturesFailing: false }];
};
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
  },
}, async (page, home) => {
  await page.getByText('Pictures are not working').waitFor();
  await page.getByRole('heading', { name: 'Second' }).waitFor();
  await loaded(page);
  assert.notEqual(await page.title(), '1');
  await audit(page);
  await shot(page, 'hostile-phone', true);
  const asked = home.calls.filter((c) => c.startsWith('picture')).length;
  assert.ok(asked < 60, asked + ' pictures fetched before anyone scrolled');
  await button(page, /^12:59, /).first().click();
  await viewer(page).getByText('First').waitFor();
  await audit(page);
});

await check("the child's page", { child: true, size: { width: 1366, height: 680 } }, async (page) => {
  await page.getByRole('heading', { name: "Juniper's pictures" }).waitFor();
  await page.getByRole('navigation', { name: 'Day' }).waitFor();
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
  await audit(page);
  home.down = false;
  await button(page, 'Try again').click();
  await page.getByRole('heading', { name: "Juniper's pictures" }).waitFor();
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

await browser.close();
console.log(failures ? failures + ' FAILED' : 'All passed');
process.exit(failures ? 1 : 0);
