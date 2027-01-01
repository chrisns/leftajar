// Two made-up evenings from start to finish, in a real Home Assistant: npm run evenings -w @leftajar/home-assistant     About six minutes, at any hour.
// A Tuesday and a Wednesday in term time, by a clock that this test holds: see clock.ts. An hour of play passes in two minutes, tea at once.
// Home Assistant runs in Docker with the integration in it. The laptop is Playwright's Chromium with the built extension. One parent, who does
// not look after Home Assistant, uses Leftajar's page inside it on a phone. The other presses Home Assistant's own buttons.
// Stood in for: every site, the games, "somebody is there", and a Chromebook. So it shows that the parts join up, and not that a real site or
// laptop is the same.
// --keep directory        leaves pictures of what a parent and a child saw
// --extension directory   plays with this build in place of today's, such as one that is on a laptop already. What it never had is left out
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { codesFor, stepAt, type DayView, type Output } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { buildExtension } from '../../extension/scripts/build.ts';
import { cloudgamePage, openSites, pressOurs, reads } from '../../extension/scripts/made-up.ts';
import { pause, until, worker } from '../../extension/scripts/rig.ts';
import { docker, startHomeAssistant, takeAway } from '../scripts/start.ts';
import { Clock } from './clock.ts';

const { keep, extension } = parseArgs({ options: { keep: { type: 'string' }, extension: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
/** Made-up seconds in a real one while a child plays. Faster, and a minute's picture is not finished before the next is due. */
const fast = 30;
const [tuesday, wednesday] = ['2026-12-08', '2026-12-09'];
const clock = new Clock(`${tuesday}T15:30:00Z`);
const clockNow = (): string => new Date(clock.now()).toISOString().slice(11, 19);
const name = 'leftajar-evenings-' + process.pid;
const work = mkdtempSync(path(tmpdir(), 'leftajar-evenings-'));
const [out, built, profile] = [path(work, 'home') + '/', path(work, 'extension'), path(work, 'profile')];
const began = Date.now();
/** Each step needs the one before, so the first failure ends it. */
async function step(what: string, job: () => unknown): Promise<void> {
  try { const found = await job(); console.log(`ok    ${clockNow()}  ${what}${typeof found === 'string' ? ': ' + found : ''}`); } catch (error) { console.log(`FAIL  ${clockNow()}  ${what}`); throw error; }
}
const freePort = (): Promise<number> => new Promise((done) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address() as AddressInfo; s.close(() => { done(port); }); }); });

const [game, doc, hobby, meet, childline] = ['https://cloudgame.now.gg/game/race', 'https://docs.google.com/document/d/rivers/edit', 'https://kites.example/how-to', 'https://meet.google.com/abc-defg-hij', 'https://www.childline.org.uk/'];
const typing = '<textarea id=t rows=5 cols=60></textarea>';
const sites = await openSites(work, (host) => (host.startsWith('cloudgame.') ? cloudgamePage : `<h1>${host}</h1>` + typing));
const phones = await chromium.launch();
let laptop = null as BrowserContext | null;
try {
  console.log('Starting Home Assistant');
  const home = await startHomeAssistant({ name, out, address: '127.0.0.1', port: await freePort(), owner: { name: 'Alex', username: 'alex' } });
  const integration = out + 'config/custom_components/leftajar/';
  clock.inServer(integration);
  // A limit from some later version, that no laptop of today has heard of: seven free minutes.
  const family = readFileSync(integration + 'server/family.mjs', 'utf8');
  const holdsBack = family.includes('var newLimits = [');
  writeFileSync(integration + 'server/family.mjs', family.replace('var newLimits = [', "var newLimits = [{ id: 'made-up', words: 'seven free minutes', uses: (rules) => rules.trustMinutes === 7 }, "));
  const sam = await home.addLogin('Sam', 'sam');
  const { flow_id: id } = await home.flow({ handler: 'leftajar' });
  assert.equal((await home.flow({ address: home.origin, folder: '/leftajar', parents: [home.ownerId, sam.id], children: ['Juniper'] }, id)).type, 'create_entry');

  // ---- What the parents have ----
  /** To look, to set the first limits, and to set up codes. Everything else is tapped, or pressed in Home Assistant. */
  const alex = home.parentCall(home.token);
  await home.until('the server', () => alex('overview', {}));
  const { childId } = (await alex('overview', {})).children[0]!;
  const control = async (): Promise<Output<'control'>['children'][number]> => (await alex('control', {})).children[0]!;
  const day = (localDate: string): Promise<DayView> => alex('day', { childId, localDate });
  const used = async (): Promise<number> => (await control()).used.funSeconds / 60;
  /** Home Assistant asks the server every 15 real seconds. */
  const entity = async (of: string): Promise<{ state: string; attributes: Record<string, unknown> }> => home.json(fetch(`${home.origin}/api/states/${of}`, { headers: home.bearer }));
  const shows = (of: string, state: string): Promise<unknown> => until(`${of} to be ${state}`, 40, async () => (await entity(of)).state === state);
  const act = (action: string, data: object): Promise<unknown> => home.json(home.post('/api/services/' + action.replace('.', '/'), data, home.bearer));

  const phone = await (await phones.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: 'en-GB', reducedMotion: 'reduce', ignoreHTTPSErrors: true })).newPage();
  phone.setDefaultTimeout(15_000);
  const faults: string[] = [];
  // Home Assistant's own, and only here: its certificate is made up.
  phone.on('pageerror', (e) => { if (!/^Failed to register a ServiceWorker/.test(e.message)) faults.push(e.message); });
  const shot = async (page: Page, as: string): Promise<void> => { if (keep) await page.screenshot({ path: path(keep, as + '.png') }); };
  const phonePage = phone.locator('leftajar-page');
  /** Told as it happens, so nothing here has to ask again. */
  const seenOnPhone = (what: string, there: () => Promise<boolean>): Promise<unknown> => until(what, 30, there);

  // ---- What the child has ----
  if (extension) cpSync(extension, built, { recursive: true }); else await buildExtension({ out: built, updateUrl: null });
  const { version } = JSON.parse(readFileSync(path(built, 'manifest.json'), 'utf8')) as { version: string };
  const hasCodes = readFileSync(path(built, 'worker.js'), 'utf8').includes('sendCodes');
  console.log(`Version ${version} of the extension, ${hasCodes ? 'with' : 'without'} one-time codes`);
  const openLaptop = async (): Promise<BrowserContext> => {
    clock.inExtension(built, profile);
    const context = laptop = await chromium.launchPersistentContext(profile, {
      channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
      // Set to another time zone than home's. The times must be home's all the same.
      timezoneId: 'America/Los_Angeles',
      args: ['--disable-extensions-except=' + built, '--load-extension=' + built, '--ignore-certificate-errors', '--no-proxy-server', '--screen-info={0,0 1366x768}', '--window-size=1366,768',
        `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
    });
    context.on('page', (page) => { page.on('dialog', (dialog) => { void dialog.dismiss().catch(() => undefined); }); });
    await clock.inBrowser(context, () => worker(context));
    return context;
  };
  let context = await openLaptop();
  const ours = async (file: string): Promise<Page> => { const page = await context.newPage(); await page.goto(new URL(file, (await worker(context)).url()).href); return page; };
  const go = async (page: Page, url: string): Promise<void> => { await page.bringToFront(); await page.goto(url).catch(() => undefined); };
  const isShut = (page: Page): boolean => page.url().includes('/not-open.html#');
  const strip = (page: Page): Promise<string> => reads(page, 'leftajar-strip');
  const words = (page: Page): Promise<string> => page.locator('body').innerText();
  const says = (page: Page, what: RegExp, seconds = 15): Promise<string> => until(String(what), seconds, async () => { const all = await words(page).catch(() => ''); return what.test(all) ? all : null; });
  const saved = async <T>(key: string): Promise<T> => (await worker(context)).evaluate(async (k) => (await chrome.storage.local.get(k))[k], key) as Promise<T>;
  const counted = async (): Promise<number> => ((await saved<{ day: string; funSeconds: number }[] | undefined>('enforce.used')) ?? []).find((d) => d.day === tuesday)!.funSeconds / 60;
  /** Until home has all that the laptop has counted. A minute is sent when it is over. */
  const allHome = async (): Promise<void> => {
    await clock.pace(fast);
    const next = (Math.floor(clock.now() / 60_000) + 1) * 60_000 + 3000;
    await until('the minute to end', 10, () => clock.now() > next);
    await until('every minute to be home', 30, async () => ((await saved<unknown[] | undefined>('enforce.unsent')) ?? []).length === 0
      && !((await saved<{ at: string }[] | undefined>('enforce.notes')) ?? []).some((n) => Date.parse(n.at) < next - 60_000));
    await clock.pace(1);
  };
  const near = (found: number, wanted: number, by = 1.5): string => { assert.ok(Math.abs(found - wanted) <= by, `${found.toFixed(1)} minutes, wanted ${wanted}`); return found.toFixed(1) + ' min of fun used'; };
  /** Plays, homework or not, until the clock says this. */
  const playUntil = async (moment: string, day_ = tuesday): Promise<void> => {
    await clock.pace(fast);
    await until(moment, 200, () => clock.now() >= Date.parse(`${day_}T${moment}:00Z`));
    await clock.pace(1);
  };
  /** Up from the laptop. Nobody is there, the lid is as good as shut, and then somebody is back. */
  const away = async (to: string, day_ = tuesday): Promise<void> => {
    const idle = async (state: string): Promise<void> => (await worker(context)).evaluate((s) => chrome.storage.session.set({ madeUpIdle: s }), state);
    await idle('idle');
    await clock.jump(`${day_}T${to}:00Z`);
    await idle('active');
    await pause(1500);
  };

  // ==== Tuesday ====
  console.log('---- Tuesday ----');
  await step('a parent signs in and sets the first limits, and the laptop joins', async () => {
    await phone.goto(home.origin + '/leftajar/laptops');
    await phone.locator('input[name=username]').fill('sam');
    await phone.locator('input[name=password]').fill(sam.password);
    await phone.keyboard.press('Enter');
    await phonePage.getByRole('button', { name: 'Join a laptop' }).waitFor();
    const { childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...draft } = exampleRules.juniper;
    await alex('saveRules', { childId, basedOn: 0, from: 'today', draft: { ...draft, calendar: { ...draft.calendar, daysOff: [] }, // Those come from a calendar, and none is chosen here.
      sites: [...draft.sites, { domain: 'cloudgame.now.gg', path: null, kind: 'just-play' }], trustMinutes: 5, unlistedAfter: 'uses-fun',
      days: { ...draft.days, school: { funMinutes: 20, funOpens: '16:00', laptopOpens: null } }, nights: { ...draft.nights, beforeSchool: { funCloses: '19:00', laptopCloses: '20:30' } } } });
    await phonePage.getByRole('button', { name: 'Join a laptop' }).click();
    const code = await phonePage.locator('.code').innerText();
    const setup = await ours('setup.html');
    await setup.getByLabel('Server address').fill(home.origin);
    await setup.getByLabel('A name for this laptop').fill('Blue laptop');
    await setup.getByLabel('Code from the parent page').fill(code);
    await setup.getByRole('button', { name: 'We have read this' }).click();
    await setup.getByText('This laptop has joined').waitFor();
    await phonePage.getByRole('button', { name: 'Done' }).click();
    await phonePage.getByRole('link', { name: 'Now', exact: true }).click();
    // It says which limits it holds the next time it checks in, a minute later.
    await clock.pace(fast);
    await until('the limits', 20, async () => (await control()).laptops[0]?.rulesVersion === 1);
    await clock.pace(1);
  });
  const homework = context.pages()[0]!;
  for (const extra of context.pages()) if (extra !== homework) await extra.close();
  const page = await context.newPage();
  await step('homework first: it is open, and uses no fun time', async () => {
    await go(homework, doc);
    await homework.locator('#t').click();
    await homework.keyboard.type('The Severn is the longest river in Bri');
    assert.match(await until('the strip', 15, () => strip(homework)), /^Homework \| Not using fun time \(20 min left\)/);
    // Well before four: on a slow computer the minutes take a while to get home, and the clock runs fast until they have.
    await playUntil('15:35');
    await allHome();
    assert.equal(await used(), 0);
    assert.ok((await day(tuesday)).laptops[0]!.minutes.length >= 3, 'it is pictured');
  });
  await step('a game before four o\'clock is not open yet, and opens by itself at four', async () => {
    await go(page, game);
    await until('our page', 10, () => isShut(page));
    await says(page, /It opens again at 16:00/);
    await shows('sensor.juniper_fun', 'not_yet');
    await playUntil('16:01');
    await until('the game', 15, () => page.url() === game);
  });
  await step('fun time runs down, with a warning on the way', async () => {
    assert.match(await until('the strip', 15, async () => { const all = await strip(page); return all.includes('of fun left') ? all : null; }), /^Fun time \| (19|20) min of fun left/);
    const warned = until('the warning', 60, async () => { const all = await reads(page, 'leftajar-note'); return all.includes('of fun left today') ? all : null; });
    await clock.pace(fast);
    const said = await warned;
    await clock.pace(1);
    assert.match(said, /About (10|9) min of fun left today/);
    // By the laptop's own count. The clock runs fast while that gets home, so on a slow computer the rest of the fun can go meanwhile.
    near(await counted(), 10, 2.5);
    await allHome();
    near(await used(), await counted());
    return said;
  });
  await step('and out: the game shuts, and homework is open and as it was', async () => {
    await clock.pace(fast);
    await until('it shuts', 60, () => isShut(page));
    await clock.pace(1);
    await says(page, /Today's fun time is used up/);
    await shot(page, '1-used-up');
    await homework.bringToFront();
    await homework.locator('#t').press('End');
    await homework.keyboard.type('tain');
    assert.equal(await homework.locator('#t').inputValue(), 'The Severn is the longest river in Britain');
    assert.equal(await reads(homework, 'leftajar-cover'), '');
    await allHome();
    await shows('sensor.juniper_fun', 'used_up');
    assert.equal((await entity('sensor.juniper_fun_time_left')).state, '0');
    return near(await used(), 20);
  });
  await step('the child asks for more. It waits for a grown-up, and nothing opens meanwhile', async () => {
    await page.bringToFront();
    await page.getByLabel('Say why, if you like').fill('one more race');
    await page.getByRole('button', { name: 'Ask for 15 more minutes' }).click();
    await says(page, /Saved for your grown-ups/);
    await seenOnPhone('the ask', () => phonePage.getByRole('region', { name: 'Asked for' }).getByText('one more race').isVisible());
    await shows('sensor.juniper_questions_waiting', '1');
    await shot(phone, '2-asked');
    assert.ok(isShut(page));
  });
  await step('the parent says yes, the game comes back, and the fifteen minutes run out too', async () => {
    await phonePage.getByRole('region', { name: 'Asked for' }).getByRole('button', { name: 'Give 15 min' }).click();
    await until('the game', 30, () => page.url() === game);
    assert.match(await until('the strip', 15, async () => { const all = await strip(page); return all.includes('of fun left') ? all : null; }), /^Fun time \| (14|15) min of fun left/);
    await clock.pace(fast);
    await until('it shuts', 60, () => isShut(page));
    await clock.pace(1);
    await allHome();
    await shows('sensor.juniper_questions_waiting', '0');
    return near(await used(), 35);
  });
  await step('after tea, thirty more minutes from a button in Home Assistant', async () => {
    await away('18:45');
    await act('button.press', { entity_id: 'button.juniper_give_30_more_minutes' });
    await page.bringToFront();
    await until('the game', 30, () => page.url() === game);
    const mine = await ours('day.html');
    assert.match(await says(mine, /30 min more fun\s+Alex, 18:45/), /Fun shuts at 19:00\s+Only 1[45] min of it fits/);
    await shot(mine, '3-more');
    await mine.close();
    await page.bringToFront();
    return near(await used(), 35);
  });
  await step('fun shuts at seven all the same, with minutes left', async () => {
    await clock.pace(fast);
    await until('it shuts', 60, () => isShut(page));
    await clock.pace(1);
    assert.match(clockNow(), /^(18:59:[345]|19:0[01])/);
    await says(page, /Fun is closed now/);
    await allHome();
    await shows('sensor.juniper_fun', 'shut');
    return near(await used(), 50, 2);
  });
  await step('the parent sets fifteen minutes for school days, in Home Assistant. It starts tomorrow', async () => {
    await act('number.set_value', { entity_id: 'number.juniper_fun_on_a_school_day', value: 15 });
    await until('the laptop to have both', 30, async () => (await saved<{ version: number }[]>('enforce.rules')).length === 2);
    const { rules } = await control();
    assert.deepEqual(rules.map((r) => [r.startsOn, r.days.school.funMinutes]), [[tuesday, 20], [wednesday, 15]]);
  });
  await step('bedtime: homework says so ten minutes before, then the laptop closes, and Childline still opens', async () => {
    await homework.bringToFront();
    await away('20:21');
    await until('the strip', 15, async () => /until the laptop closes/.test(await strip(homework)));
    await clock.pace(fast);
    const cover = await until('the cover', 40, () => reads(homework, 'leftajar-cover'));
    await clock.pace(1);
    assert.match(clockNow(), /^20:(29:[345]|3[01])/);
    assert.match(cover, /The laptop is closed for the night/);
    assert.equal(await homework.locator('#t').inputValue(), 'The Severn is the longest river in Britain');
    await shot(homework, '4-bedtime');
    const help = await context.newPage();
    await go(help, childline);
    await pause(2000);
    assert.equal(help.url(), childline);
    await help.close();
  });
  let tuesdays = 0;
  await step('the laptop is put away', async () => {
    await allHome();
    tuesdays = await used();
    await context.close();
    laptop = null;
    clock.laptopShut();
    return near(tuesdays, 50, 2);
  });

  // ==== Wednesday ====
  console.log('---- Wednesday ----');
  await clock.jump(`${wednesday}T15:50:00Z`);
  context = await openLaptop();
  const [again, play] = [context.pages()[0]!, await context.newPage()];
  await step('the next day starts fresh: nothing used, nothing left over, and the new limit', async () => {
    await go(play, game);
    await until('our page', 15, () => isShut(play));
    const text = await says(play, /It opens again at 16:00/);
    assert.match(text, /Fun left today: 15 min/);
    await until('home to have it', 20, async () => (await control()).laptops[0]!.lastCheckIn!.startsWith(wednesday));
    const now = await control();
    assert.deepEqual([now.day, now.used.funSeconds, now.orders.filter((o) => o.order.what?.kind === 'give' && o.order.what.day === wednesday), now.rules.map((r) => r.days.school.funMinutes)], [wednesday, 0, [], [15]]);
    await shows('sensor.juniper_fun_time_left', '15');
    await go(again, doc);
    assert.match(await until('the strip', 15, () => strip(again)), /^Homework \| Not using fun time \(15 min left\)/, 'homework is open again');
  });
  await step('a site on no list has five free minutes, then uses fun time', async () => {
    await playUntil('16:00', wednesday);
    await go(play, hobby);
    assert.match(await until('the strip', 15, async () => { const all = await strip(play); return all.includes('free') ? all : null; }), /[45] min free left, then it uses fun time/);
    await playUntil('16:09', wednesday);
    assert.match(await until('the strip', 15, () => strip(play)), /^Fun time \| 1[012] min of fun left/);
  });
  await step('a video call: the parents hear which service, nobody pictures it, and it can be turned off', async () => {
    await go(play, meet);
    await playUntil('16:12', wednesday);
    const call = await until('the call in Home Assistant', 40, async () => { const s = await entity('event.juniper_video_call'); return s.state !== 'unknown' ? s : null; });
    assert.equal(call.attributes['service'], 'Google Meet');
    await act('switch.turn_off', { entity_id: 'switch.juniper_google_meet_calls_allowed' });
    await clock.pace(fast);
    await until('the page that says so', 30, () => play.url().includes('/no-calls.html'));
    await clock.pace(1);
    await says(play, /This call is not open now/);
  });
  await step('fun runs out a second time', async () => {
    await go(play, game);
    await until('the strip', 15, async () => (await strip(play)).includes('of fun left'));
    await clock.pace(fast);
    await until('it shuts', 60, () => isShut(play));
    await clock.pace(1);
    await allHome();
    await shows('sensor.juniper_fun', 'used_up');
  });
  if (hasCodes) {
    await step('with home out of reach, a one-time code opens fun, and home hears of it afterwards', async () => {
      const { deviceId } = (await control()).laptops[0]!;
      const { secret } = await alex('setCodes', { deviceId, change: { what: 'make', minutes: 30 } });
      const codes = async () => (await control()).laptops[0]!.codes!;
      await until('the laptop to have it', 30, async () => (await codes()).onLaptop);
      docker('pause', name);
      try {
        await play.bringToFront();
        await play.reload();
        const [code] = await codesFor(secret!, [stepAt(clock.now())]);
        await play.getByLabel('One-time code from a grown-up').fill(code!);
        await play.getByRole('button', { name: 'Use a code' }).click();
        await until('the game', 30, async () => { if (play.url() === game) return true; await play.getByRole('button', { name: 'Open it' }).click({ timeout: 300 }).catch(() => undefined); return false; });
        assert.match(await until('the strip', 15, async () => { const all = await strip(play); return all.includes('fun') ? all : null; }), /^Fun time \| (29|30) min/);
        await playUntil(new Date(clock.now() + 6 * 60_000).toISOString().slice(11, 16), wednesday);
      } finally { docker('unpause', name); }
      await until('home to hear of it', 90, async () => (await codes()).used.length === 1);
      await until('the pictures that waited', 60, async () => (await saved<unknown[] | undefined>('enforce.unsent') ?? []).length === 0);
    });
  }
  if (holdsBack) await step('limits with something in them that this laptop has never heard of are held back, and the parent reads why', async () => {
    const { childId: _c, version, startsOn: _s, savedBy: _b, savedAt: _a, ...now } = (await control()).rules.at(-1)!;
    await alex('saveRules', { childId, basedOn: version, from: 'today', draft: { ...now, trustMinutes: 7, nights: { ...now.nights, beforeSchool: { ...now.nights.beforeSchool, laptopCloses: '21:30' } } } });
    await clock.pace(fast);
    await phonePage.getByRole('link', { name: 'Limits', exact: true }).click();
    await seenOnPhone('the reason', async () => /it must update first, to know about seven free minutes/i.test(await phonePage.locator('main').innerText()));
    await clock.pace(1);
    await shot(phone, '5-held-back');
    assert.equal(Math.max(...(await saved<{ version: number }[]>('enforce.rules')).map((r) => r.version)), version);
  });
  await step('bedtime again, by the limits it has', async () => {
    await again.bringToFront();
    await away('20:28', wednesday);
    await clock.pace(fast);
    await until('the cover', 40, async () => /The laptop is closed for the night/.test(await reads(again, 'leftajar-cover')));
    await clock.pace(1);
    await allHome();
  });

  // ==== What is left of it ====
  await step('the laptop, the server and Home Assistant agree on the sums, and Tuesday\'s have not moved', async () => {
    const onLaptop = await saved<{ day: string; funSeconds: number }[]>('enforce.used');
    assert.equal(onLaptop.find((u) => u.day === wednesday)?.funSeconds, (await control()).used.funSeconds);
    const notes = await Promise.all([tuesday, wednesday].map((localDate) => alex('notes', { childId, localDate })));
    const fun = notes.map((n) => n.counted.filter((c) => c.as === 'fun').reduce((s, c) => s + c.seconds, 0) / 60);
    assert.ok(Math.abs(fun[0]! - tuesdays) < 0.05, `Tuesday was ${tuesdays}, and is ${fun[0]}`);
    for (const { counted } of notes) for (const [at, all] of Map.groupBy(counted, (c) => c.at)) assert.ok(all.reduce((s, c) => s + c.seconds, 0) <= 61, at + ' has more than a minute in it');
    // There, "used" has in it what sites on no list took after their free minutes, by the newest limits, so that used and left make the day's fun.
    const { used: { funSeconds, trustSeconds }, rules } = await control();
    const spent = Math.floor((funSeconds + Math.max(0, trustSeconds - rules.at(-1)!.trustMinutes * 60)) / 60);
    await until(`${spent} minutes in Home Assistant`, 40, async () => Number((await entity('sensor.juniper_fun_time_used')).state) === spent);
    return `${fun.map((m) => m.toFixed(1)).join(' and ')} minutes of fun`;
  });
  await step('both days have their pictures, and none is of a call or of a help site', async () => {
    const days = [await day(tuesday), await day(wednesday)];
    const urls = days.map((d) => d.laptops.flatMap((l) => l.minutes.flatMap((m) => m.windows.flatMap((w) => (w.pictured ? [w.page.url] : [])))));
    for (const all of urls) assert.ok(all.includes(game) && all.includes(doc), 'the game and the homework are there');
    for (const url of urls.flat()) assert.doesNotMatch(url, /meet\.google|childline/);
    return urls.map((all) => all.length).join(' and ');
  });
  await step('nothing names the help site, and nothing went wrong', async () => {
    const { stdout, stderr } = spawnSync('docker', ['logs', name], { encoding: 'utf8' });
    const onPage: string[] = [];
    const nowOn = async (link: string, there: string | RegExp): Promise<void> => {
      await phonePage.getByRole('link', { name: link, exact: true }).click();
      await phonePage.locator('main').getByText(there).first().waitFor();
      onPage.push(await phonePage.locator('main').innerText());
    };
    await nowOn('Limits', 'See and change the list');
    await nowOn('Laptops', 'Cut off this laptop');
    await nowOn('Now', 'Changed today');
    await nowOn('Pictures', 'Time that counted');
    await phonePage.getByRole('button', { name: 'Day before' }).click();
    await phonePage.locator('main').getByText('Yesterday').first().waitFor();
    await until('Tuesday', 30, async () => { const text = await phonePage.locator('main').innerText(); return /cloudgame/.test(text) && /Not pictured/.test(text); });
    onPage.push(await phonePage.locator('main').innerText());
    // So this is looking where the pages' names are.
    assert.match(onPage.at(-1)!, /docs\.google\.com/);
    const places = { 'the parents\' page': onPage.join('\n'), 'the server': JSON.stringify([await day(tuesday), await control(), await alex('overview', {})]), 'its log': stdout + stderr,
      'the laptop': JSON.stringify(await (await worker(context)).evaluate(async () => [await chrome.storage.local.get(null), await chrome.storage.session.get(null)])) };
    for (const [where, text] of Object.entries(places)) assert.doesNotMatch(text, /childline/i, where);
    assert.deepEqual(faults, []);
    assert.doesNotMatch(stdout + stderr, /Internal error|NOT all deleted|stopped by itself/);
    assert.equal(await saved('enforce.trouble') ?? null, null);
    return 'notes for a grown-up: ' + ((await saved<{ what: string }[]>('problems')).map((p) => p.what).join(' | ') || 'none');
  });
  console.log(`Both evenings passed with version ${version}, in ${Math.round((Date.now() - began) / 1000)} seconds`);
} catch (error) {
  const pages = laptop?.pages() ?? [];
  for (const [i, page] of pages.entries()) { console.log(`Page ${i}: ${page.url()}  ${(await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400)}`); if (keep) await page.screenshot({ path: path(keep, `failed-${i}.png`) }).catch(() => undefined); }
  const left = await laptop?.serviceWorkers().at(-1)?.evaluate(async () => { const all = await chrome.storage.local.get(null); return JSON.stringify(Object.fromEntries(['problems', 'lastMinute', 'enforce.clock', 'enforce.used', 'enforce.unsent', 'enforce.orders', 'enforce.trouble'].map((k) => [k, all[k]]))); }).catch(String);
  console.log('On the laptop: ' + String(left));
  console.log(String(error instanceof Error ? error.stack : error));
  console.log(spawnSync('docker', ['logs', '--tail', '30', name], { encoding: 'utf8' }).stderr);
  process.exitCode = 1;
} finally {
  await laptop?.close().catch(() => undefined);
  await phones.close();
  sites.close();
  // What Home Assistant wrote belongs to root where Docker keeps owners as they are, and then only root can remove it.
  spawnSync('docker', ['exec', name, 'sh', '-c', 'rm -rf /config/* /config/.[!.]*']);
  takeAway(name, out);
  rmSync(work, { recursive: true, force: true });
}
