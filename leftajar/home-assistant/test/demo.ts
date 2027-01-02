// Gives the demo by itself: npm run demo-check -w @leftajar/home-assistant     About nine minutes, because fun time really runs out in it.
// Each step is the one with the same number in docs-site/pages/demo.md, pressed where the page says to press. It carries on after a failure.
// --keep directory   leaves pictures of what a parent and a child saw
// --quick            with 2 minutes of fun and not 5, for GitHub: six minutes in all
// --steps 1,14       only these, while mending one. Most need 1, and 8 to 11 need those before them
// --windows          with the two windows that a person giving it has
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import type { Page } from 'playwright';
import { reads } from '../../extension/scripts/made-up.ts';
import { pause, until } from '../../extension/scripts/rig.ts';
import { places } from '../scripts/demo-sites.ts';
import { limits, startDemo } from '../scripts/demo.ts';

const { keep, quick, steps, windows } = parseArgs({ options: { keep: { type: 'string' }, quick: { type: 'boolean', default: false }, steps: { type: 'string' }, windows: { type: 'boolean', default: false } } }).values;
const wanted = steps?.split(',').map(Number);
if (keep) mkdirSync(keep, { recursive: true });
const began = Date.now();
const clock = (): string => { const s = Math.round((Date.now() - began) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const [fun, warnAt] = quick ? [2, 1] : [limits.fun, limits.warnAt];
const demo = await startDemo({ windows, fun, warnAt, say: (words) => { console.log(words); } });
const { laptop, setup, phone, tabs, ours } = demo;
const page = phone.locator('leftajar-page');
phone.setDefaultTimeout(20_000);
laptop.setDefaultTimeout(20_000);
// Playwright shuts its browsers at these and carries on, and the rest would then fail one by one.
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => { void demo.end().finally(() => { process.exit(1); }); });
let failed = 0;
const shot = async (of: Page, as: string): Promise<void> => { if (!keep) return; await pause(700); await of.screenshot({ path: join(keep, as + '.png') }).catch(() => undefined); };
async function step(number: number, what: string, job: () => Promise<unknown>): Promise<void> {
  if (wanted && !wanted.includes(number)) return;
  try { const found = await job(); console.log(`ok    ${clock()}  ${number}. ${what}${typeof found === 'string' ? ': ' + found : ''}`); } catch (error) {
    failed += 1;
    console.log(`FAIL  ${clock()}  ${number}. ${what}: ${String(error).split('\n').slice(0, 3).join(' ')}`);
    await shot(phone, `failed-${number}-phone`);
    for (const [i, p] of laptop.pages().entries()) await shot(p, `failed-${number}-laptop-${i}`);
  }
}
const tab = (name: string): Promise<void> => page.getByRole('navigation', { name: 'Leftajar' }).getByRole('link', { name, exact: true }).click();
const press = (name: string | RegExp): Promise<void> => page.getByRole('button', { name }).first().click();
const strip = (of: Page, has: RegExp): Promise<string> => until(`the sign to say ${has}`, 30, async () => { const all = await reads(of, 'leftajar-strip'); return has.test(all) ? all : null; });
const says = (of: Page, has: RegExp, seconds = 20): Promise<string> => until(`the page to say ${has}`, seconds, async () => { const all = await of.locator('body').innerText().catch(() => ''); return has.test(all) ? has.exec(all)![0] : null; });
const phoneSays = (has: RegExp, seconds = 20): Promise<unknown> => until(`the phone to say ${has}`, seconds, async () => has.test(await page.locator('main').innerText().catch(() => '')));
const isShut = (of: Page): boolean => of.url().startsWith(ours('not-open.html'));
const isRace = (of: Page): boolean => of.url() === places.race;

try {
  await step(1, 'the child is told, and the laptop joins', async () => {
    await setup.getByText('What this laptop does').waitFor();
    await tab('Laptops');
    await press('Join a laptop'); // Juniper's. Rowan has one, and there it says "Join another laptop".
    const code = await page.locator('.code').innerText();
    await shot(phone, '1-code');
    await setup.getByLabel('Code from the parent page').fill(code);
    await setup.getByRole('button', { name: 'We have read this' }).click();
    const said = await says(setup, /It belongs to \w+/);
    assert.equal(said, 'It belongs to Juniper');
    await demo.joined;
    await press('Done');
    return said;
  });
  const [castles, hamsters, race] = [tabs.castles!, tabs.hamsters!, tabs.race!];
  await step(2, 'homework uses no fun time', async () => {
    await castles.bringToFront();
    await castles.locator('#t').pressSequentially('The keep had four fl');
    const said = await strip(castles, /^Homework/);
    await shot(castles, '2-homework');
    return said;
  });
  await step(3, 'a site on no list has free minutes', async () => { await hamsters.bringToFront(); const said = await strip(hamsters, /free/); await shot(hamsters, '3-free'); return said; });
  await step(4, 'a game uses fun time, and a warning comes', async () => {
    await race.bringToFront();
    const said = await strip(race, /of fun left/);
    await shot(race, '4-fun');
    const note = await until('the warning', 200, async () => { const all = await reads(race, 'leftajar-note'); return all.includes('of fun left today') ? all : null; });
    await shot(race, '4-warning');
    return said + ' ... ' + note;
  });
  await step(5, 'the parent sees the pictures, and another child\'s day', async () => {
    await tab('Now');
    await phoneSays(/Juniper/);
    await shot(phone, '5-now');
    await tab('Pictures');
    await page.getByRole('link', { name: 'Juniper', exact: true }).click();
    await until('a picture of Juniper\'s', 75, () => page.locator('main img').first().isVisible());
    await shot(phone, '5-juniper');
    await page.getByRole('link', { name: 'Rowan', exact: true }).click();
    await phoneSays(/Not pictured/);
    await shot(phone, '5-rowan');
  });
  await step(6, 'the child sees the same pictures', async () => {
    const mine = await laptop.newPage();
    await mine.goto(ours('day.html')); // What a press of the Leftajar sign opens. Playwright cannot press Chromium's own buttons.
    await mine.locator('.frame img').first().waitFor({ timeout: 60_000 });
    await shot(mine, '6-mine');
    await mine.close();
  });
  await step(7, 'fun runs out, the game shuts, and homework is as it was', async () => {
    await race.bringToFront();
    await until('the game to shut', fun * 60 + 30, () => isShut(race));
    await says(race, /Today's fun time is used up/);
    await shot(race, '7-used-up');
    await castles.bringToFront();
    await castles.locator('#t').pressSequentially('oors');
    assert.equal(await castles.locator('#t').inputValue(), 'The keep had four floors');
  });
  await step(8, 'the child asks for more, and a tap gives it', async () => {
    await race.bringToFront();
    await race.getByLabel('Say why, if you like').fill('one more race');
    await race.getByRole('button', { name: 'Ask for 15 more minutes' }).click();
    await tab('Now');
    const asked = page.getByRole('region', { name: 'Asked for' });
    await asked.getByText('one more race').waitFor();
    await shot(phone, '8-asked');
    await asked.getByRole('button', { name: 'Give 15 min' }).click();
    await until('the game to open', 30, () => isRace(race));
    return strip(race, /of fun left/);
  });
  await step(9, 'a film plays in Leftajar, and uses fun time', async () => {
    const mine = await laptop.newPage();
    await mine.goto(ours('not-open.html'));
    await mine.getByRole('link', { name: 'Watch a film' }).click();
    await mine.locator('input[type=file]').setInputFiles(demo.filmAt);
    const at = (): Promise<number> => mine.locator('video').evaluate((v) => { const it = v as unknown as { currentTime: number; paused: boolean }; return it.paused ? 0 : it.currentTime; });
    // Past the three seconds after which a film with a fault goes to VLC.
    await until('the film to play', 20, async () => await at() > 5);
    const said = await strip(mine, /of fun left/);
    await shot(mine, '9-film');
    await mine.getByRole('button', { name: 'Keep this film' }).click();
    await mine.getByText('is kept in Leftajar').waitFor();
    await mine.close();
    return said;
  });
  await step(10, 'the parent stops fun, and only fun', async () => {
    await race.bringToFront();
    await press('Stop fun for Juniper');
    await page.getByRole('button', { name: 'Now', exact: true }).click();
    await shot(phone, '10-stop');
    await press('Stop fun now');
    await until('the game to shut', 30, () => isShut(race));
    await says(race, /A grown-up has stopped fun for now/);
    await shot(race, '10-stopped');
    await castles.bringToFront();
    await strip(castles, /^Homework/);
    assert.equal(await castles.locator('#t').inputValue(), 'The keep had four floors');
  });
  await step(11, 'with home out of reach, a code opens fun', async () => {
    await until('the laptop to have its codes', 30, async () => (await demo.control()).laptops[0]?.codes?.onLaptop);
    assert.equal(demo.away(), false);
    try {
      await race.bringToFront();
      await race.getByLabel('One-time code from a grown-up').fill(await demo.code());
      await shot(race, '11-code');
      await race.getByRole('button', { name: 'Use a code' }).click();
      await until('the game to open', 30, async () => { if (isRace(race)) return true; await race.getByRole('button', { name: 'Open it' }).click({ timeout: 300 }).catch(() => undefined); return false; });
      const said = await strip(race, /until fun closes/);
      await shot(race, '11-opened');
      return said;
    } finally { demo.away(); }
  });
  await step(12, 'a help site is not pictured, and not named', async () => {
    await until('home to hear of the code', 90, async () => (await demo.control()).laptops[0]?.codes?.used.length === 1);
    const from = new Date().toISOString();
    const help = await laptop.newPage();
    await help.goto(places.help);
    const today = async () => demo.parent('day', { childId: demo.childId('Juniper'), localDate: (await demo.control()).day });
    const waited = Date.now();
    await until('a gap for it', 150, async () => (await today()).laptops.some((l) => l.gaps.some((g) => g.reason === 'not-pictured' && g.to > from)));
    const seconds = Math.round((Date.now() - waited) / 1000);
    assert.equal(help.url(), places.help);
    await shot(help, '12-help');
    await tab('Pictures');
    await page.getByRole('link', { name: 'Juniper', exact: true }).click();
    await phoneSays(/Not pictured/);
    await shot(phone, '12-gap');
    assert.doesNotMatch(await page.locator('main').innerText() + JSON.stringify(await today()), /childline/i);
    await help.close();
    return `after ${seconds} seconds`;
  });
  await step(13, 'limits for every child at once', async () => {
    await tab('Limits');
    await shot(phone, '13-limits');
    await press("Change everyone's limits");
    await page.getByText('School days').first().waitFor();
    await shot(phone, '13-everyone');
    await press(/^(Close|Cancel)$/);
  });
  await step(14, 'the same from Home Assistant', async () => {
    await press('Show or hide the list of pages');
    await phone.locator('ha-list-item-button', { hasText: 'Laptops' }).click();
    await phone.getByText('Juniper', { exact: true }).first().click();
    await phone.waitForURL(/leftajar-laptops\/juniper/);
    const row = phone.locator('hui-button-entity-row', { hasText: 'Give 15 more minutes' });
    await row.waitFor({ timeout: 40_000 });
    await shot(phone, '14-dashboard');
    const before = (await demo.control()).orders.length;
    await row.locator('ha-button').click();
    await until('the minutes to be given', 20, async () => (await demo.control()).orders.length > before);
  });
} finally { await demo.end(); }
console.log(failed === 0 ? `The demo works, ${wanted ? 'steps ' + steps : 'all 14 steps'}, in ${clock()}` : `${failed} did not work`);
if (failed > 0) process.exitCode = 1;
