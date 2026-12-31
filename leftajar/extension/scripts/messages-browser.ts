// Usage: node scripts/messages-browser.ts [--keep directory]     Under a minute, at any hour: the half minutes between pictures are not waited for.
// Comments in Google documents, from a parent turning them on to a parent finding one, in Playwright's Chromium with the real family server.
// It proves that the child is told before anything is copied, each time they are turned on. The document is made up, with the names we know:
// it does NOT prove that a real signed-in document uses them.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleRules } from '@leftajar/contract/example';
import { findInDay } from '@leftajar/find';
import { createHttpServer } from '@leftajar/server';
import { chromium, type BrowserContext } from 'playwright';
import { docsPages, unsaid } from '../../find/test/docs-pages.ts';
import { draftOf, noonZone, openHome } from '../test/enforce/home.ts';
import { buildExtension } from './build.ts';
import { openSites, reads } from './made-up.ts';
import { minuteNow, worker } from './rig.ts';

const { keep } = parseArgs({ options: { keep: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
const work = mkdtempSync(path(tmpdir(), 'leftajar-messages-browser-'));
const [out, profile] = [path(work, 'built'), path(work, 'profile')];
const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
async function until<T>(what: string, seconds: number, look: () => T | Promise<T>): Promise<NonNullable<T>> {
  for (const end = Date.now() + seconds * 1000; ;) {
    const found = await look();
    if (found) return found;
    if (Date.now() > end) throw new Error('Never happened: ' + what);
    await pause(200);
  }
}
let failed = 0;
async function check(what: string, job: () => unknown): Promise<void> {
  try { const found = await job(); console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : '')); }
  catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).split('\n')[0]); }
}
const doc = 'https://docs.google.com/document/d/rivers/edit';
const words = 'your part is rubbish, go away';
const sites = await openSites(work, () => docsPages['comments']!);
// Noon at home whenever this runs: near 04:00 the day turns, and today's notes would be yesterday's.
const timeZone = noonZone(Date.now());
/** How far on home's clock has been put. */
const hurry = { ahead: 0 };
const home = await openHome(() => Date.now() + hurry.ahead, { timeZone, findInDay });
await home.messages(true);
/** What the laptop sent, by name and by size. The words themselves are read as a parent reads them. */
const sent: string[] = [];
const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: (request) => { sent.push(new URL(request.url).pathname.replace('/api/', '')); return home.family.fetch(request); } });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const today = new Date().toLocaleDateString('sv-SE', { timeZone });
const count = (name: string): number => sent.filter((s) => s === name).length;
const told = 'Your grown-ups can now read and search the comments in your Google documents.';
await buildExtension({ out, updateUrl: null });
// Chromium asks this computer whether anybody is there, and at night nobody is.
writeFileSync(path(out, 'worker.js'), 'chrome.idle.queryState = async () => "active";\n' + readFileSync(path(out, 'worker.js'), 'utf8'));
let context: BrowserContext | undefined;
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
    args: ['--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768', `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
  });
  const browser = context;
  const base = new URL('.', (await worker(browser)).url()).href;
  const page = browser.pages()[0]!;
  const setup = await browser.newPage();
  await setup.goto(base + 'setup.html');
  await setup.getByLabel('Server address').fill('http://127.0.0.1:' + (http.address() as AddressInfo).port);
  await setup.getByLabel('A name for this laptop').fill('Blue laptop');
  await setup.getByLabel('Code from the parent page').fill((await (await home.parent())('makePairingCode', { childId: 'child-1' })).code);
  await setup.getByRole('button', { name: 'We have read this' }).click();
  await setup.getByText('This laptop has joined').waitFor();
  await setup.close();
  await page.goto(doc);
  await page.bringToFront();
  const note = (): Promise<string> => reads(page, 'leftajar-note');
  /** The limits look now. They tell the child, and they would look within half a minute anyway. An alarm goes by the computer's clock. */
  const look = async (): Promise<void> => {
    await (await worker(browser)).evaluate(() => chrome.alarms.create('enforce-next', { when: performance.timeOrigin + performance.now() + 50 }));
    await pause(1000);
  };
  /** The next minute, once its picture is home and any words with it would have followed. */
  async function picture(): Promise<void> {
    const from = count('sendMinute');
    await minuteNow(browser, hurry);
    await until('a new picture', 60, () => count('sendMinute') > from);
    await pause(2000);
  }
  /** The line, within so many minutes. No words may have come before it. */
  async function heard(minutes: number): Promise<string> {
    const before = count('sendPageWords');
    for (let left = minutes; ; left -= 1) {
      await look();
      const said = await note();
      if (count('sendPageWords') !== before) throw new Error('words were sent before the line');
      if (said.includes(told)) return said;
      if (left === 0) throw new Error('the line never came');
      await picture();
    }
  }
  const wordsCome = async (): Promise<void> => {
    const before = count('sendPageWords');
    for (let left = 2; count('sendPageWords') === before; left -= 1) {
      if (left === 0) throw new Error('no words came');
      await picture();
    }
  };

  await check('messages are on but the child has no limits, so nobody can be told: pictures come and no words', async () => {
    for (const _ of [1, 2]) { await picture(); await look(); }
    if (count('sendPageWords') > 0 || await note() !== '') throw new Error('words were sent, or a line was shown');
  });
  await check('once there are limits, the child is told over the document in front of them', async () => {
    await (await home.parent())('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone } });
    const said = await heard(2);
    if (keep) await page.screenshot({ path: path(keep, 'told.png') });
    return said;
  });
  await check('then the comments are copied, and half-typed words are not', async () => {
    await wordsCome();
    const notes = await (await home.parent())('notes', { childId: 'child-1', localDate: today });
    const all = JSON.stringify(notes.messages);
    if (!all.includes(words) || all.includes(unsaid)) throw new Error(all.slice(0, 300));
  });
  await check('a parent finds one by a word in it, and the search is written down for the child to see', async () => {
    const { found } = await (await home.parent())('search', { childId: 'child-1', words: 'rubbish' });
    if (found[0]?.foundIn !== 'message' || !found[0].line.includes('rubbish')) throw new Error(JSON.stringify(found));
    const notes = await (await home.parent())('notes', { childId: 'child-1', localDate: today });
    if (!JSON.stringify(notes.searches).includes('rubbish')) throw new Error('the search was not written down');
  });
  await check('turned off, no more are copied', async () => {
    await home.messages(false);
    await picture(); // the laptop hears of it with this one
    await look();
    const before = count('sendPageWords');
    await picture();
    if (count('sendPageWords') !== before) throw new Error('more were sent');
    // The copying stops first, and then the line goes.
    await until('the line to go', 10, async () => !(await note()).includes(told));
  });
  await check('turned on again, the same page, never closed, says it again before anything is copied', async () => {
    await home.messages(true);
    await heard(2);
    await wordsCome();
  });
  await check('nothing went wrong at home', () => { if (home.problems.length > 0) throw new Error(home.problems.map(String).join()); });
} finally {
  await context?.close().catch(() => undefined);
  sites.close();
  http.closeAllConnections(); http.close();
  await home.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exit(failed === 0 ? 0 : 1);
