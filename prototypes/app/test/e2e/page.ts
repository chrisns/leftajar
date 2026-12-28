// The page the server gives out, in real Chromium, when things go wrong: a laptop that asks nonsense, a parent who closes the
// tab, a server that takes a call and never answers. No port. About a minute. node app/test/e2e/page.ts
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '@prototype/contract';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { withParentPage } from '../../src/home.ts';
import { buildParentPage } from '../../src/parent/build.ts';
import { House, juniper } from '../support/house.ts';
import { homeOrigin as origin } from '../support/laptop.ts';

const house = new House();
const work = mkdtempSync(join(tmpdir(), 'leftajar-page-'));
const serve = withParentPage(house.fetch, await buildParentPage('live'));
/** Calls to these are taken and never answered. */
const silent = new Set<string>();
const sent: string[] = [];
let signedIn = 0;
/** The token of the last call, to try after the page has gone. */
let lastToken: string | null = null;

let failures = 0;
async function check(name: string, ready: () => Promise<unknown>, seconds = 8): Promise<void> {
  const until = Date.now() + seconds * 1000;
  let last: unknown;
  while (Date.now() < until) {
    try { last = await ready(); if (last) { console.log('ok    ' + name); return; } } catch (error) { last = error; }
    await new Promise((r) => { setTimeout(r, 100); });
  }
  failures += 1;
  console.log('FAIL  ' + name + ' (' + String(last).split('\n')[0] + ')');
}

const browser = await chromium.launch();
try {
  const connect = (to: BrowserContext): Promise<unknown> => to.route(/^https?:/, async (route) => {
    const request = route.request();
    const name = new URL(request.url()).pathname.replace('/api/', '');
    if (silent.has(name)) return;
    const body = request.postData();
    if (name === 'sendCommand') sent.push(body ?? '');
    if (name === '/auth/finish') signedIn += 1;
    if (name === 'overview') lastToken = request.headers()['authorization']?.replace('Bearer ', '') ?? null;
    const answer = await serve(new Request(request.url(), { method: request.method(), headers: request.headers(), ...(body === null ? {} : { body }) }));
    await route.fulfill({ status: answer.status, headers: Object.fromEntries(answer.headers), body: await answer.text() }).catch(() => undefined);
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  context.setDefaultTimeout(8000);
  await connect(context);
  const juniperCard = (page: Page) => page.getByRole('heading', { name: 'Juniper', level: 2 });
  const signIn = async (page: Page, clicks = 1): Promise<void> => {
    await page.getByLabel('Your name').fill('Alex');
    await page.getByLabel('Development secret').fill(house.secret);
    await page.getByRole('button', { name: 'Sign in' }).click({ clickCount: clicks });
    await juniperCard(page).waitFor();
  };
  const stillWorks = async (token: string): Promise<boolean> =>
    createClient({ origin, token, fetch: house.fetch })('overview', {}).then(() => true, () => false);

  const page = await context.newPage();
  await page.goto(origin + '/');
  await signIn(page);

  const { code } = await (await house.parent())('createEnrolmentCode', { childId: juniper });
  const { token } = await createClient({ origin, token: null, fetch: house.fetch })('enrol', { code, deviceName: 'Forged', extensionVersion: '1' });
  await createClient({ origin, token, fetch: house.fetch })('askParent', { id: 'forged', kind: 'time', createdAt: '0001-01-01T00:00:00Z', minutes: 15, reason: 'From the year 1' });
  await check('a question from the year 1 is shown, and the page goes on', () => page.getByText('From the year 1').isVisible());
  await check('with its buttons', () => page.getByRole('button', { name: 'Pause Juniper' }).isVisible());
  await page.waitForTimeout(500); // the page ignores taps for a moment after things move
  await page.getByRole('button', { name: 'Say no' }).click();
  await page.getByRole('button', { name: 'Say not this time' }).click();
  await check('and it can be answered', async () => !(await page.getByText('From the year 1').isVisible()));

  silent.add('overview');
  await check('a server that stops answering is reported', () => page.getByText(/Cannot reach the home server/).isVisible(), 25);
  silent.clear();
  await check('and the page recovers by itself', async () => !(await page.getByText(/Cannot reach the home server/).isVisible()), 25);
  silent.add('sendCommand');
  await page.waitForTimeout(500); // that moved things too
  await page.getByRole('button', { name: 'Pause Juniper' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Pause Juniper' }).last().click();
  await check('a pause nobody answers gives its button back and says so', () => page.getByText(/No answer from the home server/).isVisible(), 25);
  silent.clear();
  await page.getByRole('button', { name: 'Pause Juniper' }).last().click();
  await check('and can be sent again', () => page.getByText('Pause sent to Juniper.').isVisible());

  await page.getByRole('button', { name: 'Sign out' }).click();
  await check('signing out asks who it is', () => page.getByText('You have signed out.').isVisible());
  const first = lastToken!;
  await check('and ends the session at home', async () => !(await stillWorks(first)));
  await signIn(page);
  sent.length = 0;
  await page.getByRole('button', { name: 'Unpause Juniper' }).click();
  await page.waitForTimeout(1000);
  await check('after signing in again one press is still one press', async () => sent.length === 1, 1);

  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByText('You have signed out.').waitFor();
  signedIn = 0;
  await signIn(page, 2);
  await page.waitForTimeout(1000); // for a second session to show itself
  await check('a double click signs in once', async () => signedIn === 1, 1);
  sent.length = 0;
  await page.getByRole('button', { name: 'Give Juniper time' }).click();
  await page.getByRole('button', { name: 'Give 15 min' }).click();
  await page.waitForTimeout(1000);
  await check('and 15 minutes are given once', async () => sent.filter((s) => s.includes('"kind":"time"')).length === 1, 1);

  await check('nothing that signs a parent in is kept by the browser', () => page.evaluate(() => sessionStorage.length === 0 && localStorage.length === 0 && document.cookie === ''), 1);
  // Playwright cannot answer for a page that has gone, so this says what the event does, and Chrome's own log says it is sent.
  const second = lastToken!;
  if (!(await stillWorks(second))) throw new Error('This session should still be open, or the next check proves nothing');
  await page.evaluate(() => { dispatchEvent(new PageTransitionEvent('pagehide')); });
  await check('a page going away ends the session at home', async () => !(await stillWorks(second)));
  await check('and shows nothing any more', async () => !(await juniperCard(page).isVisible()), 1);
  await page.reload();
  await check('opening it again asks who it is', () => page.getByLabel('Development secret').isVisible());
  await signIn(page);
  await page.goto('about:blank');
  await page.goBack();
  await check('so does coming back to it', async () => await page.getByLabel('Development secret').isVisible() && !(await juniperCard(page).isVisible()));
  await context.close();
  for (const [name, heard] of [['closing the tab really sends that', true], ['(and the log would show it if it were not sent)', false]] as const) {
    const log = join(work, String(heard) + '.json');
    const logged = await chromium.launch({ args: ['--log-net-log=' + log] });
    const alone = await logged.newContext();
    await connect(alone);
    const tab = await alone.newPage();
    if (!heard) await tab.addInitScript(() => { addEventListener('pagehide', (e) => { e.stopImmediatePropagation(); }, true); });
    await tab.goto(origin + '/');
    await signIn(tab);
    await tab.close({ runBeforeUnload: true });
    await new Promise((r) => { setTimeout(r, 1000); });
    await logged.close();
    await check(name, async () => readFileSync(log, 'utf8').includes('/auth/sign-out') === heard, 1);
  }
} catch (error) {
  failures += 1;
  console.log('FAIL  stopped early: ' + String(error).split('\n').slice(0, 4).join(' '));
} finally {
  await browser.close();
  await house.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failures === 0 ? 'All passed' : failures + ' failed');
process.exit(failures === 0 ? 0 : 1);
