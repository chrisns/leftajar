// One made-up evening, from start to finish: npm run evening     About twelve minutes, because the minutes are real ones.
// Not between 22:30 and 04:00: fun is shut then in any rules.
// The family server is the built program, killed outright part way. The laptop is Playwright's Chromium with the built extension,
// and the parent is a second browser the size of a phone, which only ever taps the page.
// Stood in for: every site, a streamed game (a moving picture through WebRTC), "somebody is there", and Google Docs, drawn with Google's own
// names for its comments. So it shows that the parts join up. It does not show that a real document, streamed game or Chromebook is the same.
// --keep directory   leaves pictures of what a parent and a child saw
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { loadavg, tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import type { DayNotes, DayView, Output } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { buildExtension } from '@leftajar/extension/build';
import { cloudgamePage, openSites, pressOurs, reads } from '@leftajar/extension/made-up';
import { join, pause, until, worker } from '@leftajar/extension/rig';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { buildServers, freePort, pretendFamily, Program } from './servers.ts';

const { keep } = parseArgs({ options: { keep: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
const hour = Number(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', timeZone: 'Europe/London' }).slice(0, 2));
if (hour >= 23 || hour < 4 || (hour === 22 && new Date().getMinutes() >= 30)) throw new Error('Run this between 04:00 and 22:30. Fun is shut at night in any rules.');
const work = mkdtempSync(path(tmpdir(), 'leftajar-evening-'));
const [built, releases] = [path(work, 'extension'), path(work, 'releases')];
mkdirSync(releases);
const began = Date.now();
/** Each step needs the one before, so the first failure ends it. */
async function step(what: string, job: () => unknown): Promise<void> {
  try {
    const found = await job();
    console.log(`ok    ${new Date().toLocaleTimeString('en-GB')}  ${what}${typeof found === 'string' ? ': ' + found : ''}`);
  } catch (error) { console.log('FAIL  ' + what); throw error; }
}

const [cloudgame, doc, story, volcano, childline] = ['https://cloudgame.example/game/race', 'https://docs.google.com/document/d/rivers/edit', 'https://stories.example/mine', 'https://volcanoes.example/inside', 'https://www.childline.org.uk/'];
const typing = '<h2>My work</h2><textarea id=t rows=5 cols=60></textarea>';
const sites = await openSites(work, (host) => (host.startsWith('cloudgame.') ? cloudgamePage : host === 'docs.google.com' ? '<h1>Rivers project</h1><p>The river starts in the hills and runs to the sea.</p>' + typing
  : host === 'volcanoes.example' ? '<h1>Inside a volcano</h1><p>Magma gathers under the ground until the pressure is too great.</p>' : typing));

console.log('Building the servers, the pages and the extension');
buildServers();
await buildExtension({ out: built, updateUrl: null });
// Nobody is at this computer, and Chrome would say so.
writeFileSync(path(built, 'worker.js'), 'chrome.idle.queryState = async () => "active";\n' + readFileSync(path(built, 'worker.js'), 'utf8'));
const { settings, passphrase } = pretendFamily(work);
const port = await freePort();
const origin = 'http://127.0.0.1:' + port;
const family = new Program('family', {
  ...settings, LEFTAJAR_ORIGIN: origin, LEFTAJAR_PORT: String(port), LEFTAJAR_DATA_DIR: path(work, 'data'), LEFTAJAR_RELEASE_DIR: releases,
  LEFTAJAR_PARENT_DIR: new URL('../../parent/dist', import.meta.url).pathname, LEFTAJAR_SEARCH: 'on',
});
const phones = await chromium.launch();
let laptop: BrowserContext | null = null;
try {
  await family.start();
  const phone = await (await phones.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: 'en-GB', reducedMotion: 'reduce' })).newPage();
  phone.setDefaultTimeout(15_000);
  const faults: string[] = [];
  phone.on('pageerror', (e) => { faults.push(e.message); });
  /** Only to look, and once to set limits that do not depend on the time of day. Everything else is tapped. */
  const asParent = <T>(name: string, input: object): Promise<T> => phone.evaluate(async ([to, body]) =>
    (await fetch(to!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: body! })).json(), ['/api/' + name, JSON.stringify(input)]) as Promise<T>;
  const today = (): Promise<DayView> => asParent('day', { childId: 'pretend', localDate: null });
  const notes = (): Promise<DayNotes> => asParent('notes', { childId: 'pretend', localDate: null });
  const control = async (): Promise<Output<'control'>['children'][number]> => (await asParent<Output<'control'>>('control', {})).children[0]!;
  const shot = async (page: Page, name: string): Promise<void> => { if (keep) await page.screenshot({ path: path(keep, name + '.png') }); };
  /** The page asks again each minute, and whenever it comes to the front. */
  const lookAgain = async (page: Page): Promise<void> => { await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); };
  const seen = async (page: Page, what: string, seconds: number, there: () => Promise<boolean>): Promise<void> => {
    let last = 0;
    await until(what, seconds, async () => { if (Date.now() - last > 3000) { last = Date.now(); await lookAgain(page); } return there(); });
  };

  laptop = await chromium.launchPersistentContext(path(work, 'profile'), {
    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
    args: ['--disable-extensions-except=' + built, '--load-extension=' + built, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768',
      `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
  });
  const context = laptop;
  let leaveSite = 0;
  context.on('page', (page) => { page.on('dialog', (dialog) => { leaveSite += 1; void dialog.dismiss().catch(() => undefined); }); });
  const saved = async <T>(key: string): Promise<T> => (await worker(context)).evaluate(async (k) => (await chrome.storage.local.get(k))[k], key) as Promise<T>;
  const ourPages = new URL('.', (await worker(context)).url()).href;
  const go = async (page: Page, url: string): Promise<void> => { await page.goto(url).catch(() => undefined); await pause(700); };
  const isShut = (page: Page): boolean => page.url().includes('/not-open.html#');
  const cover = (page: Page): Promise<string> => reads(page, 'leftajar-cover');
  const words = (page: Page): Promise<string> => page.locator('#t').inputValue();
  /** Waits for the laptop's own timer. Nothing here hurries it. */
  async function nextMinute(): Promise<number> {
    const before = await saved<number | null>('lastMinute');
    return until('the next minute', 80, async () => { const last = await saved<number | null>('lastMinute'); return last !== before && await saved('unfinished') === null ? last : null; });
  }
  const waiting = async (): Promise<{ minutes: number; words: number }> => (await worker(context)).evaluate(() => new Promise<{ minutes: number; words: number }>((done, no) => {
    const open = indexedDB.open('leftajar');
    open.onerror = () => { no(open.error); };
    open.onsuccess = () => {
      const change = open.result.transaction(['waiting', 'words']);
      const [minutes, copied] = [change.objectStore('waiting').count(), change.objectStore('words').count()];
      change.oncomplete = () => { open.result.close(); done({ minutes: minutes.result, words: copied.result }); };
    };
  }));

  // ---- Before tea ----
  await step('a parent signs in, sets two minutes of fun, and the laptop joins', async () => {
    await phone.goto(origin);
    await phone.getByLabel('Your name').fill('Alex');
    await phone.getByLabel('Passphrase').fill(passphrase);
    await phone.getByRole('button', { name: 'Sign in' }).click();
    await phone.getByRole('button', { name: 'Join a laptop' }).waitFor();
    const { childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...draft } = exampleRules.juniper;
    const day = { funOpens: '04:00', laptopOpens: null, funMinutes: 2 };
    const night = { funCloses: '23:59', laptopCloses: null };
    const rules = await asParent<{ version?: number }>('saveRules', { childId: 'pretend', basedOn: 0, from: 'today', draft: { ...draft, days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } });
    assert.equal(rules.version, 1);
    await phone.getByRole('button', { name: 'Join a laptop' }).click();
    await join(context, { origin }, await phone.locator('.code').innerText());
    await phone.getByRole('button', { name: 'Done' }).click();
  });
  await step('the parent takes our list of words to point out', async () => {
    await phone.getByRole('button', { name: 'See and change the words' }).click();
    await phone.getByRole('button', { name: /Start with our list/ }).click();
    await phone.getByRole('button', { name: 'Remove go away' }).waitFor();
    await phone.getByRole('button', { name: 'Close' }).click();
  });

  const joined = Date.now();
  const homework = context.pages()[0]!;
  for (const extra of context.pages()) if (extra !== homework) await extra.close(); // the setup page, which opened by itself
  await homework.bringToFront();
  await step('homework: words are typed and left half done, and a minute of it is pictured', async () => {
    await go(homework, doc);
    await homework.locator('#t').click();
    await homework.keyboard.type('The Severn is the longest river in Bri');
    await nextMinute();
    await until('it arrives', 30, async () => (await today()).laptops.some((l) => l.minutes.length > 0));
    assert.equal(await reads(homework, 'leftajar-strip'), '', 'homework says nothing of fun');
  });
  let homeworkTo = 0;
  await step('the unkind comment on that page is at the top of the parent\'s list, whole, with its name', async () => {
    const look = phone.getByRole('region', { name: 'To look at' });
    await seen(phone, 'the comment', 60, () => look.getByText('your part is rubbish, go away', { exact: true }).isVisible());
    assert.match(await look.locator('li').first().innerText(), /^Messages[^]*Linden Example/);
    await look.getByText(/On the family's list: .*go away/).waitFor();
    assert.ok(!(await phone.content()).includes('NOT POSTED YET'));
    await look.scrollIntoViewIfNeeded();
    await shot(phone, 'comment');
  });
  await step('the words in the picture are read here too, by a program on this computer', async () => {
    if (!(await notes()).reading.on) return 'NOT SHOWN, because tesseract is not installed here';
    await until('it is read', 60, async () => (await notes()).reading.notReadYet === 0);
    return (await notes()).reading.couldNotRead + ' could not be read';
  });

  await step('homework is counted as homework, and not a second of it as fun', async () => {
    const inside = async (): Promise<DayNotes['counted']> => (await notes()).counted.filter((c) => Date.parse(c.at) + 60_000 <= homeworkTo);
    await until('a whole minute of it is home', 100, async () => { homeworkTo = Date.now(); return (await inside()).some((c) => c.as === 'school' && c.seconds >= 30); });
    assert.deepEqual((await inside()).filter((c) => c.as !== 'school'), []);
    assert.equal((await control()).used.funSeconds, 0);
  });

  const page = await context.newPage();
  let interest = { from: 0, to: 0 };
  await step('the child follows an interest and says so: Just finding out', async () => {
    await go(page, volcano);
    await until('the buttons', 15, async () => (await reads(page, 'leftajar-strip')).includes('Just finding out'));
    await pressOurs(page, 'leftajar-strip', 'Just finding out');
    interest.from = Date.now();
    await until('Finished', 10, async () => (await reads(page, 'leftajar-strip')).includes('Finished'));
    await nextMinute();
    await nextMinute();
    await pressOurs(page, 'leftajar-strip', 'Finished');
    interest.to = Date.now();
    await until('home has it', 90, async () => (await notes()).claims.some((c) => c.button === 'finding-out' && c.finishedAt !== null));
  });

  // ---- The game ----
  const writing = await context.newPage();
  await go(writing, story);
  await writing.locator('#t').click();
  await writing.keyboard.type('Once there was a fox who');
  await page.bringToFront();
  await go(page, cloudgame);
  await step('a game plays, through WebRTC like Cloudgame', async () => {
    await page.waitForFunction('v.readyState > 2 && v.videoWidth === 640 && !v.paused', null, { timeout: 15_000 });
    return until('the strip', 15, async () => { const said = await reads(page, 'leftajar-strip'); return said.includes('fun left') && said; });
  });
  await step('its time runs out: it shuts by itself, with no "Leave site?"', async () => {
    await until('it shuts', 150, () => isShut(page));
    assert.equal(leaveSite, 0);
    await shot(page, 'game-shut');
  });
  await step('half-typed words: the homework is open and as it was, the story is covered and kept', async () => {
    await writing.bringToFront();
    assert.match(await until('the cover', 15, () => cover(writing)), /Your words are safe/);
    assert.equal(await words(writing), 'Once there was a fox who');
    await shot(writing, 'story-covered');
    await homework.bringToFront();
    assert.equal(await cover(homework), '');
    await homework.locator('#t').press('End');
    await homework.keyboard.type('tain');
    assert.equal(await words(homework), 'The Severn is the longest river in Britain');
  });
  await step('a help site opens all the same and stays, and its minute says only "Not pictured"', async () => {
    const help = await context.newPage();
    await go(help, childline);
    assert.equal(help.url(), childline);
    const at = await nextMinute();
    await pause(3000);
    assert.equal(help.url(), childline);
    const over = (g: { from: string; to: string }): boolean => Date.parse(g.from) <= at + 5000 && at + 5000 < Date.parse(g.to);
    await until('home hears of the minute', 30, async () => (await today()).laptops[0]!.gaps.some((g) => g.reason === 'not-pictured' && over(g)));
    const [only] = (await today()).laptops;
    assert.deepEqual([only!.gaps.filter(over).map((g) => g.reason), only!.minutes.filter((m) => Math.abs(Date.parse(m.at) - at) < 5000)], [['not-pictured'], []]);
    assert.ok(!(await notes()).counted.some((c) => Date.parse(c.at) === Math.ceil(at / 60_000) * 60_000 && Date.parse(c.at) + 60_000 <= Date.now()), 'a count beside it would give it away');
    await help.close();
  });
  await step('one tap on the phone gives 15 minutes, and the game and the story come back', async () => {
    await page.bringToFront();
    await lookAgain(phone);
    assert.ok(isShut(page), 'it was shut until now');
    const from = Date.now();
    await phone.getByRole('region', { name: 'Juniper now' }).getByRole('button', { name: 'Give Juniper 15 min' }).click();
    await until('the game', 60, () => page.url() === cloudgame);
    const took = ((Date.now() - from) / 1000).toFixed(0) + ' s';
    await until('the cover lifts', 45, async () => await cover(writing) === '');
    assert.equal(await words(writing), 'Once there was a fox who');
    await seen(phone, 'the laptop has it', 30, () => phone.getByRole('region', { name: 'Changed today' }).getByText('on the laptop').first().isVisible());
    return took;
  });

  const ask = async (length: string, why: string): Promise<Page> => {
    const mine = await context.newPage();
    await mine.goto(ourPages + 'day.html');
    await mine.getByRole('button', { name: 'Ask for more time' }).click();
    await mine.getByRole('button', { name: length, exact: true }).click();
    await mine.getByLabel(/Why/).fill(why);
    await mine.getByRole('button', { name: 'Ask for ' + length }).click();
    await mine.getByText('You asked for ' + length + ' more').waitFor({ timeout: 15_000 });
    return mine;
  };
  await step('the child asks for more, the parent says yes on the phone, and the child reads who did', async () => {
    const mine = await ask('10 min', 'one more race');
    const asked = phone.getByRole('region', { name: 'Asked for' });
    await seen(phone, 'the ask', 60, () => asked.getByText('one more race').isVisible());
    await shot(phone, 'ask');
    await asked.getByRole('button', { name: 'Give 10 min' }).click();
    // Fifteen were given a moment ago, so the page says so and asks.
    const sure = phone.locator('dialog.sheet');
    await sure.getByText('Alex gave 15 min').waitFor();
    await sure.getByRole('button', { name: 'Give 10 min' }).click();
    await sure.waitFor({ state: 'hidden' });
    await seen(mine, 'the answer', 60, () => mine.getByText('Alex said yes.').first().isVisible());
    await mine.close();
    await page.bringToFront();
  });

  // ---- The power goes at home ----
  let stops = 0;
  await step('the parent stops fun in five minutes, the laptop hears, and then the server is killed', async () => {
    await phone.getByRole('region', { name: 'Juniper now' }).getByRole('button', { name: 'Stop fun for Juniper' }).click();
    await phone.getByRole('button', { name: 'Stop fun in 5 min' }).click();
    const order = await until('the laptop has it', 60, async () => (await control()).orders.find((o) => o.order.what?.kind === 'stop-fun' && o.laptops.every((l) => l.arrival === 'done'))?.order.what)
      .catch(async (error: unknown) => { console.log('Orders at home: ' + JSON.stringify((await control()).orders)); await shot(phone, 'stop-not-heard'); throw error; });
    assert.ok(order?.kind === 'stop-fun');
    stops = Date.parse(order.from);
    await family.stop('SIGKILL');
    await assert.rejects(fetch(origin + '/health'));
    assert.equal(page.url(), cloudgame);
    return ((stops - Date.now()) / 1000).toFixed(0) + ' s before fun shuts';
  });
  await step('with the server dead, homework opens and can be added to, and an ask waits on the laptop', async () => {
    await homework.bringToFront();
    await homework.locator('#t').press('End');
    await homework.keyboard.type('. It starts in Wales and');
    const more = await context.newPage();
    await go(more, 'https://docs.google.com/document/d/castles/edit');
    assert.equal(more.url(), 'https://docs.google.com/document/d/castles/edit');
    await more.close();
    const mine = await ask('5 min', 'nearly at the finish');
    await mine.getByText(/Not sent yet/).waitFor();
    await mine.close();
    await page.bringToFront();
  });
  await step('the game shuts by its deadline with nobody at home to say so', async () => {
    await until('it shuts', (stops - Date.now()) / 1000 + 45, () => isShut(page));
    const late = Math.round((Date.now() - stops) / 1000);
    assert.ok(late > -5, 'it shut ' + -late + ' s early');
    return late + ' s after the moment set';
  });
  let held = 0;
  await step('and still no half-typed word is lost', async () => {
    assert.equal(await words(homework), 'The Severn is the longest river in Britain. It starts in Wales and');
    assert.equal(await cover(homework), '');
    await until('the cover', 45, () => cover(writing));
    assert.equal(await words(writing), 'Once there was a fox who');
    held = (await waiting()).minutes;
    assert.ok(held >= 3, 'only ' + held + ' pictures waiting');
    return held + ' minutes of pictures wait on the laptop';
  });

  // ---- It comes back ----
  await homework.bringToFront();
  await family.start();
  await step('the server starts again: the pictures, the copied words and the ask all arrive', async () => {
    await until('nothing waits', 150, async () => { const left = await waiting(); return left.minutes === 0 && left.words === 0; });
    await seen(phone, 'the ask', 90, () => phone.getByRole('region', { name: 'Asked for' }).getByText('nearly at the finish').isVisible());
    await phone.getByRole('button', { name: 'Say no to Juniper' }).click();
    await phone.locator('dialog.sheet').getByRole('button', { name: /^(Say no|No)/ }).last().click();
    await phone.locator('dialog.sheet').waitFor({ state: 'hidden' });
  });
  await step('no minute is missing, and none is counted twice', async () => {
    type Kept = { as: string; seconds: number }[];
    await until('every minute counted is home', 120, async () => ((await saved<Kept | undefined>('enforce.unsent')) ?? []).length === 0);
    const { counted } = await notes();
    const each = Map.groupBy(counted, (c) => c.at);
    for (const [at, all] of each) assert.ok(all.reduce((s, c) => s + c.seconds, 0) <= 61, at + ' has more than a minute in it');
    const fun = counted.filter((c) => c.as === 'fun').reduce((s, c) => s + c.seconds, 0);
    assert.equal((await control()).used.funSeconds, fun);
    assert.equal((await saved<{ funSeconds: number }[]>('enforce.used')).at(-1)!.funSeconds, fun);
    const [only] = (await today()).laptops;
    assert.equal(new Set(only!.minutes.map((m) => m.id)).size, only!.minutes.length);
    // Somebody was there all evening and nothing broke, so the only minutes with no picture are of pages never pictured.
    const gaps = only!.gaps.filter((g) => Date.parse(g.from) > joined && Date.parse(g.to) < Date.now() - 90_000);
    assert.deepEqual(gaps.filter((g) => g.reason !== 'not-pictured'), []);
    const inside = only!.minutes.map((m) => Date.parse(m.at)).filter((at) => at > joined).sort((a, b) => a - b);
    inside.push(Date.now());
    const holes = inside.flatMap((at, i) => { const next = inside[i + 1]; return next && next - at > 100_000 && !gaps.some((g) => Date.parse(g.from) < next && at < Date.parse(g.to)) ? [new Date(at).toISOString() + ' to ' + new Date(next).toISOString()] : []; });
    assert.deepEqual(holes, [], 'time with neither a picture nor a reason');
    const reasons = gaps.reduce((s, g) => s + Date.parse(g.to) - Date.parse(g.from), 0);
    const wanted = Math.floor((Date.now() - joined - reasons) / 60_000) - 3;
    assert.ok(inside.length - 1 >= wanted, `${inside.length - 1} minutes pictured, wanted at least ${wanted}`);
    return `${Math.round(fun / 6) / 10} minutes of fun, the same on the laptop, at home and added up here; ${only!.minutes.length} minutes pictured`;
  });

  // ---- After bedtime ----
  await step('every picture was read, and what the child typed can be found in one', async () => {
    const { reading } = await notes();
    if (!reading.on) return 'NOT SHOWN, because tesseract is not installed here';
    await until('all are read', 180, async () => (await notes()).reading.notReadYet === 0);
    assert.equal((await notes()).reading.couldNotRead, 0);
    const { found } = await asParent<Output<'search'>>('search', { childId: 'pretend', words: 'Severn' });
    const lines = found.filter((f) => f.foundIn === 'picture').map((f) => f.line);
    assert.ok(lines.some((l) => /longest river/i.test(l)), 'found: ' + JSON.stringify(found));
    return `“${lines[0]}”`;
  });
  await step('the parent looks at what the child marked, and says it was their own interest. No minutes move', async () => {
    const before = (await control()).used;
    await lookAgain(phone);
    await phone.getByText(/Juniper said: just finding out/).first().waitFor();
    await phone.getByRole('button', { name: /Say what this was/ }).last().click();
    const sheet = phone.locator('dialog.sheet');
    await sheet.getByRole('button', { name: /What was marked/ }).click();
    await sheet.getByRole('button', { name: 'Own interest', exact: true }).click();
    await shot(phone, 'own-interest');
    await sheet.getByRole('button', { name: 'It was own interest' }).click();
    await sheet.waitFor({ state: 'hidden' });
    const [answer] = (await notes()).answers;
    assert.deepEqual([answer?.says, answer?.by], ['own-interest', 'Alex']);
    assert.ok(Math.abs(Date.parse(answer!.from) - interest.from) < 90_000 && Math.abs(Date.parse(answer!.to) - interest.to) < 90_000, 'the wrong stretch');
    assert.equal((await control()).used.funSeconds, before.funSeconds);
  });
  await step('the parent searches, and is told that the child will see it', async () => {
    await phone.getByRole('button', { name: "Search Juniper's days" }).click();
    const sheet = phone.locator('dialog.sheet');
    await sheet.getByText('Juniper will see that you looked, and for what.').waitFor();
    await sheet.getByLabel('Look for').fill('rubbish');
    await sheet.getByRole('button', { name: 'Search', exact: true }).click();
    await sheet.getByText('Linden Example: your part is rubbish, go away').first().waitFor();
    await sheet.getByRole('button', { name: 'Close' }).click();
  });
  await step('the child sees all of it: the comment, the search, who said what', async () => {
    const mine = await context.newPage();
    await mine.goto(ourPages + 'day.html');
    for (const text of ['your part is rubbish, go away', /Alex searched for “rubbish”/, /Alex said own interest/, 'Alex said no.']) await mine.getByText(text, { exact: typeof text === 'string' && !text.startsWith('Alex') }).first().waitFor();
    await shot(mine, 'child-day');
    await mine.close();
  });
  await step('nothing anywhere names the help site, and nothing went wrong', async () => {
    const places = { 'the parent page': await phone.locator('main').innerText(), 'the server, unsealed': JSON.stringify([await today(), await notes(), await control()]), 'the server output': family.output,
      'the laptop': JSON.stringify(await (await worker(context)).evaluate(async () => [await chrome.storage.local.get(null), await chrome.storage.session.get(null)])) };
    for (const [where, text] of Object.entries(places)) assert.doesNotMatch(text, /childline/i, where);
    assert.deepEqual(faults, []);
    assert.doesNotMatch(family.output, /Internal error|NOT all deleted/);
    await family.stop('SIGTERM');
    return 'notes for a grown-up: ' + ((await saved<{ what: string }[]>('problems')).map((p) => p.what).join(' | ') || 'none');
  });
  console.log(`The whole evening passed in ${Math.round((Date.now() - began) / 60_000)} minutes`);
} catch (error) {
  console.log('How busy this computer is, for the last 1, 5 and 15 minutes: ' + loadavg().map((n) => n.toFixed(0)).join(', '));
  const left = await laptop?.serviceWorkers().at(-1)?.evaluate(async () => { const all = await chrome.storage.local.get(null); return JSON.stringify(Object.fromEntries(['problems', 'lastMinute', 'unfinished', 'openGap', 'enforce.orders', 'enforce.toAnswer', 'enforce.trouble'].map((k) => [k, all[k]]))); }).catch(String);
  console.log('On the laptop: ' + String(left));
  console.log(String(error instanceof Error ? error.stack : error) + '\nThe family server said:\n' + family.output);
  process.exitCode = 1;
} finally {
  await laptop?.close().catch(() => undefined);
  await phones.close();
  await family.stop('SIGKILL');
  sites.close();
  rmSync(work, { recursive: true, force: true });
}
