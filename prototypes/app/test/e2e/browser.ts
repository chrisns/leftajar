// The whole system in real Chromium: the built extension, the page the server gives out, and the real server behind both.
// No port: every request to home.test is answered in this process. Takes about three minutes, two of them play. node app/test/e2e/browser.ts
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exampleHousehold, Policy } from '@prototype/contract';
import { createServer, developmentSignIn } from '@prototype/server';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { buildExtension, pretendSomeoneIsThere } from '../../../extension/scripts/build.ts';
import { withParentPage } from '../../src/home.ts';
import { buildParentPage } from '../../src/parent/build.ts';

const origin = 'https://home.test';
const shots = import.meta.dirname + '/../../shots/';
const work = mkdtempSync(join(tmpdir(), 'leftajar-whole-'));
const secret = randomBytes(32).toString('base64url');
// Open all day every day, so the result does not depend on when this is run.
const allDay = [{ from: '00:00', to: '24:00' as const }];
const policies = exampleHousehold.policies.map((policy) => Policy.parse({
  ...policy, plans: Object.fromEntries(Object.keys(policy.plans).map((name) => [name, { leisureMinutes: 62, leisureWindows: allDay, homeworkWindows: allDay }])),
}));
const faults: string[] = [];
const start = () => createServer({
  dataDir: join(work, 'data'), household: { ...exampleHousehold, policies }, signIn: developmentSignIn({ secret, nodeEnv: 'test' }), notifier: null,
  onInternalError: (error) => { faults.push('server: ' + String(error)); },
});
const parentPage = await buildParentPage('live');
let server: ReturnType<typeof start> | null = start();

/** Stands in for the network. With no server, requests fail as they would. */
async function connect(context: BrowserContext): Promise<void> {
  await context.route(/^https?:/, async (route) => {
    const request = route.request();
    if (!request.url().startsWith(origin + '/')) {
      return route.fulfill({ contentType: 'text/html', body: '<title>' + new URL(request.url()).hostname + '</title><textarea id="work"></textarea>' });
    }
    if (!server) return route.abort();
    const body = request.postData();
    const answer = await withParentPage(server.fetch, parentPage)(new Request(request.url(), { method: request.method(), headers: request.headers(), ...(body === null ? {} : { body }) }));
    await route.fulfill({ status: answer.status, headers: Object.fromEntries(answer.headers), body: await answer.text() }).catch(() => undefined); // the asker may have gone
  });
}

let failures = 0;
async function step(name: string, ready: () => Promise<unknown>, seconds = 20): Promise<void> {
  const until = Date.now() + seconds * 1000;
  let last: unknown;
  while (Date.now() < until) {
    try { last = await ready(); if (last) { console.log('ok    ' + name); return; } } catch (error) { last = error; }
    await new Promise((r) => { setTimeout(r, 100); });
  }
  failures += 1;
  console.log('FAIL  ' + name + ' (' + String(last).split('\n')[0] + ')');
  await explain().then((seen) => { console.log('      The laptop: ' + JSON.stringify(seen)); }, () => undefined);
}
/** What the extension believes, for working out a failure. */
let explain: () => Promise<unknown> = async () => null;

const built = await buildExtension(new URL('../../src/engine/index.ts', import.meta.url).pathname, join(work, 'extension'));
pretendSomeoneIsThere(built);
const laptop = await chromium.launchPersistentContext(join(work, 'profile'), { channel: 'chromium', headless: true, args: ['--disable-extensions-except=' + built, '--load-extension=' + built] });
const phoneBrowser = await chromium.launch();
try {
  await connect(laptop);
  const phone = await phoneBrowser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });
  phone.setDefaultTimeout(10_000);
  laptop.setDefaultTimeout(10_000);
  await connect(phone);
  const parent = await phone.newPage();
  const watch = (page: Page, who: string): void => {
    page.on('pageerror', (e) => { faults.push(who + ': ' + e.message); });
    page.on('console', (m) => { if (/Content Security|Refused to/i.test(m.text())) faults.push(who + ': ' + m.text()); });
  };
  watch(parent, 'parent page');
  const tap = async (name: string | RegExp): Promise<void> => {
    await parent.waitForTimeout(450); // the page ignores taps for a moment after things move
    await parent.getByRole('button', { name, exact: typeof name === 'string' }).last().tap();
  };
  const says = (text: string | RegExp) => () => parent.getByText(text).first().isVisible();

  await parent.goto(origin + '/');
  await parent.getByLabel('Your name').fill('Alex');
  await parent.getByLabel('Development secret').fill('not the secret');
  await parent.getByRole('button', { name: 'Sign in' }).tap();
  await step('a wrong secret is refused', says('That name or secret is wrong.'));
  await parent.getByLabel('Development secret').fill(secret);
  await parent.getByRole('button', { name: 'Sign in' }).tap();
  await step('the parent signs in and sees both children', async () => await parent.getByRole('heading', { name: 'Juniper', level: 2 }).isVisible() && await parent.getByRole('heading', { name: 'Rowan', level: 2 }).isVisible());
  await tap('Add a laptop for Juniper');
  await tap('Get a code');
  const code = await parent.locator('.code').innerText();
  await parent.screenshot({ path: shots + 'whole-code.png' });
  await tap('Close');

  const worker = laptop.serviceWorkers()[0] ?? await laptop.waitForEvent('serviceworker', { timeout: 10_000 });
  const popup = await laptop.newPage();
  watch(popup, 'popup');
  await popup.goto(worker.url().replace('background.js', 'popup.html'));
  await popup.getByLabel('Server address').fill('home.test');
  await popup.getByLabel('Code from the parent page').fill(code);
  await popup.getByRole('button', { name: 'Set up' }).click();
  await step('the laptop is set up with the code from the page', () => popup.getByText('free time left today').isVisible());

  explain = () => popup.evaluate(async () => ({
    idle: await chrome.idle.queryState(120), front: (await chrome.windows.getLastFocused()).focused,
    tabs: (await chrome.tabs.query({})).map((t) => [t.id, t.url?.slice(0, 60), t.active, t.status]),
    saved: await chrome.storage.local.get(['problems', 'covered', 'sample', 'ledger', 'unsettledMs', 'lastSyncAt', 'rules']), now: new Date().toISOString(),
  }));
  const covered = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('leftajar-cover')?.matches(':popover-open') ?? false);
  const game = await laptop.newPage();
  await game.goto('https://scratch.mit.edu/projects/1');
  await game.locator('#work').fill('my level');
  await step('the parent sees the game, once the laptop next speaks', says('On a free time site'), 40); // a held sync is 25 seconds

  await tap('Juniper, hours and time');
  await parent.getByRole('radio', { name: 'Just today' }).check();
  for (let i = 0; i < 4; i += 1) await parent.getByRole('button', { name: '15 minutes less' }).tap();
  await tap('Save for today');
  // Two minutes, and nothing but playing uses them up.
  const kept = <T>(key: string): Promise<T> => popup.evaluate(async (k) => (await chrome.storage.local.get(k))[k], key) as Promise<T>;
  await step('two minutes are left and the game is still open', async () => (await kept<{ version: number }>('policy')).version > 1 && !(await covered(game)));
  await step('time runs out and the open game is covered', () => covered(game), 100);
  await step('because two minutes were played', async () => { const played = Object.values(await kept<Record<string, number>>('ledger')).reduce((a, b) => a + b, 0); return played >= 120_000 && played < 150_000; }, 1);
  const essay = await laptop.newPage();
  await essay.goto('https://docs.google.com/document/d/1/edit');
  await step('homework stays open', async () => !(await covered(essay)) && essay.url().includes('/document/'));
  const second = await laptop.newPage();
  await second.goto('https://scratch.mit.edu/projects/2');
  await second.getByLabel('Why you are asking').fill('Nearly finished');
  await second.getByRole('button', { name: 'Ask for 15 more minutes' }).click();
  await step('the parent sees the question', says('Nearly finished'));
  await parent.screenshot({ path: shots + 'whole-question.png' });
  await tap('Give 15 min');
  await step('the page the child asked from opens by itself', async () => second.url() === 'https://scratch.mit.edu/projects/2');
  await game.bringToFront();
  await step('the game opens with the work still in it', async () => !(await covered(game)) && (await game.locator('#work').inputValue()) === 'my level');

  await tap('Pause Juniper');
  await parent.getByRole('radio', { name: 'Until I unpause' }).check();
  await tap('Pause Juniper');
  await essay.bringToFront();
  await step('a pause covers homework too', () => covered(essay));
  await parent.reload(); // which signs out, on purpose
  await parent.getByLabel('Your name').fill('Alex');
  await parent.getByLabel('Development secret').fill(secret);
  await parent.getByRole('button', { name: 'Sign in' }).tap();
  await step('a reloaded page still knows about the pause', () => parent.getByRole('button', { name: 'Unpause Juniper' }).isVisible());
  await essay.goto('https://www.childline.org.uk/get-support/');
  await step('a help site opens during a pause', async () => (await essay.title()) === 'www.childline.org.uk' && !(await covered(essay)));
  await essay.goto('https://docs.google.com/document/d/1/edit').catch(() => undefined); // stopped, so it never arrives

  const old = server;
  server = null;
  await old.close();
  await step('the parent page says the server is gone', says(/Cannot reach the home server/));
  server = start();
  await step('and carries on when it is back, still signed in', async () => !(await parent.getByText(/Cannot reach the home server/).isVisible()));
  await tap('Unpause Juniper');
  await step('the laptop comes back by itself and obeys', async () => essay.url().includes('/document/') && !(await covered(essay)), 90);
  // The page moves when it hears, and ignores a tap that was already on its way.
  await step('the parent page hears that it did', async () => !(await parent.getByText(/Unpause sent/).isVisible()), 40);
  await tap('Juniper, today so far');
  await step('the day shows the stop and the visits', async () => await says(/Free time had run out/)() && await says('scratch.mit.edu')());
  await step('and nothing of the help site', async () => !/childline/i.test(await parent.locator('#app').innerHTML()), 1);
  await parent.screenshot({ path: shots + 'whole-day.png' });
  await step('no faults' + (faults.length ? ': ' + faults.join(' | ') : ''), async () => faults.length === 0, 1);
} catch (error) {
  failures += 1;
  console.log('FAIL  stopped early: ' + String(error).split('\n').slice(0, 4).join(' '));
} finally {
  await laptop.close();
  await phoneBrowser.close();
  await server?.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failures === 0 ? 'All passed' : failures + ' failed');
process.exit(failures === 0 ? 0 : 1);
