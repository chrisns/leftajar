// The two evenings in section 2 of the design, in a real browser: one clock, and only what a parent does differs. evening.ts runs it.
// The minutes are real, so the numbers are small: 2 free, 4 of fun. The same evenings at their full length, with a clock that is moved, are
// extension/test/enforce/two-evenings.test.ts's, and so are the lost pictures, the second parent and the page that says it is homework.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join as path } from 'node:path';
import { within, type DayNotes, type Output } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { join, pause, until, worker } from '@leftajar/extension/rig';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { freePort, pretendFamily, Program } from './servers.ts';

type Options = { /** A directory of its own. */ work: string; built: string; sitesPort: number; phones: Browser; /** Does Alex give the races back? */ gives: boolean; shot: (page: Page, name: string) => Promise<void> };
const [doodle, races, game, quiz] = ['https://doodle.example/', 'https://tableracers.example/go', 'https://cloudgame.now.gg/game/race', 'https://quiz.example/maths'];
const [free, fun] = [2, 4];
const minute = 60_000;

/** Returns what to print. */
export async function shortEvening({ work, built, sitesPort, phones, gives, shot }: Options): Promise<string> {
  mkdirSync(work, { recursive: true });
  const { settings, passphrase } = pretendFamily(work);
  const port = await freePort();
  const origin = 'http://127.0.0.1:' + port;
  mkdirSync(path(work, 'releases'));
  const family = new Program('family', {
    ...settings, LEFTAJAR_ORIGIN: origin, LEFTAJAR_PORT: String(port), LEFTAJAR_DATA_DIR: path(work, 'data'), LEFTAJAR_RELEASE_DIR: path(work, 'releases'),
    LEFTAJAR_PARENT_DIR: new URL('../../parent/dist', import.meta.url).pathname,
  });
  const context: BrowserContext = await chromium.launchPersistentContext(path(work, 'profile'), {
    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
    args: ['--disable-extensions-except=' + built, '--load-extension=' + built, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768',
      `--host-resolver-rules=MAP *:443 127.0.0.1:${sitesPort}`],
  });
  try {
    await family.start();
    const phone = await (await phones.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: 'en-GB', reducedMotion: 'reduce' })).newPage();
    phone.setDefaultTimeout(15_000);
    const asParent = <T>(name: string, input: object): Promise<T> => phone.evaluate(async ([to, body]) =>
      (await fetch(to!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: body! })).json(), ['/api/' + name, JSON.stringify(input)]) as Promise<T>;
    const notes = (): Promise<DayNotes> => asParent('notes', { childId: 'pretend', localDate: null });
    const control = async (): Promise<Output<'control'>['children'][number]> => (await asParent<Output<'control'>>('control', {})).children[0]!;
    const saved = async <T>(key: string): Promise<T> => (await worker(context)).evaluate(async (k) => (await chrome.storage.local.get(k))[k], key) as Promise<T>;

    await phone.goto(origin);
    await phone.getByLabel('Your name').fill('Alex');
    await phone.getByLabel('Passphrase').fill(passphrase);
    await phone.getByRole('button', { name: 'Sign in' }).click();
    await phone.getByRole('button', { name: 'Join a laptop' }).waitFor();
    const { childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...draft } = exampleRules.juniper;
    const day = { funOpens: '04:00', laptopOpens: null, funMinutes: fun };
    const night = { funCloses: '23:59', laptopCloses: null };
    const rules = await asParent<{ version?: number }>('saveRules', { childId: 'pretend', basedOn: 0, from: 'today', draft: { ...draft, unlistedAfter: 'uses-fun', trustMinutes: free,
      sites: [...draft.sites, { domain: 'cloudgame.now.gg', path: null, kind: 'just-play' }], days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } });
    assert.equal(rules.version, 1);
    await phone.getByRole('button', { name: 'Join a laptop' }).click();
    await join(context, { origin }, await phone.locator('.code').innerText());
    await phone.getByRole('button', { name: 'Done' }).click();

    const page = context.pages()[0]!;
    for (const extra of context.pages()) if (extra !== page) await extra.close();
    await page.bringToFront();
    const go = async (url: string): Promise<void> => { await page.goto(url).catch(() => undefined); await pause(700); };
    const isShut = (): boolean => page.url().includes('/not-open.html#');
    await until('the laptop has the limits', 90, async () => ((await saved<{ version: number }[] | undefined>('enforce.rules')) ?? []).length > 0);
    // Whole minutes on each, so that a row on the phone is of one site.
    await go(doodle);
    await pause(free * minute + 5000);
    await go(races);
    await pause(minute + 30_000);
    await go(game);

    const looking = async (what: string, seconds: number, there: () => Promise<boolean>): Promise<void> => {
      let last = 0;
      await until(what, seconds, async () => { if (Date.now() - last > 3000) { last = Date.now(); await phone.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); } return there(); });
    };
    const row = phone.getByRole('region', { name: 'Time that counted' }).getByRole('listitem').filter({ hasText: 'tableracers.example' }).first();
    const give = row.getByRole('button', { name: /^Give \d+ back/ });
    await looking('the races, on the phone', 100, () => give.isVisible());
    await shot(phone, gives ? 'tuesday-rows' : 'thursday-rows');
    let given = 0;
    if (gives) {
      given = Number(/\d+/.exec(await give.innerText())![0]);
      await give.click();
      await row.getByText('Alex gave this back.').waitFor({ timeout: 30_000 });
      await until('the child is told', 90, async () => ((await saved<{ text: string }[] | undefined>('enforce.news')) ?? []).some((n) => /^Alex gave you \d+ minutes? back, for today\.$/.test(n.text)));
    }
    await until('the game shuts', (fun + 2) * 60, isShut);
    await until('every minute counted is home', 120, async () => ((await saved<object[] | undefined>('enforce.unsent')) ?? []).length === 0);
    const { counted, answers, corrections } = await notes();
    const seconds = (as: string): number => counted.filter((c) => c.as === as).reduce((sum, c) => sum + c.seconds, 0);
    const played = seconds('fun');
    // Fun is what the unlisted sites did not take, and what was given back they did not take. By the second: the button rounds up.
    const unlisted = counted.filter((c) => c.as === 'trust' && !answers.some((a) => a.says === 'school' && within(a, c.at))).reduce((sum, c) => sum + c.seconds, 0);
    const wanted = fun * 60 - Math.max(0, unlisted - free * 60);
    assert.equal(answers.length > 0, gives);
    assert.ok(Math.abs(played - wanted) <= 45, `${played} s played, wanted about ${wanted}`);
    if (!gives) {
      assert.deepEqual([answers, corrections], [[], []]);
      assert.deepEqual(((await saved<{ text: string }[] | undefined>('enforce.news')) ?? []).map((n) => n.text), []);
      assert.doesNotMatch(await phone.locator('main').innerText(), /not school|said no|own interest/i);
    }

    // New homework, with all the time gone: one press opens it, and it costs nothing.
    const before = (await control()).used;
    await go(quiz);
    assert.ok(isShut(), 'our page stands in its place');
    await page.getByRole('button', { name: 'I still need this page' }).click();
    await until('it opens', 30, () => page.url() === quiz);
    await pause(minute);
    await until('the minute after it is home', 100, async () => (await notes()).counted.some((c) => c.as === 'school' && c.claimId !== null));
    assert.deepEqual((await control()).used, before);
    return `${played} s of the game${gives ? `, ${given} min given back` : ', and nobody gave a no'}`;
  } catch (error) {
    console.log(String(error instanceof Error ? error.stack : error) + '\nThe family server said:\n' + family.output);
    throw error;
  } finally {
    await context.close().catch(() => undefined);
    await family.stop('SIGKILL');
  }
}
