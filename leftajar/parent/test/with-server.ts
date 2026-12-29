// The built parent page against the real server, in a real browser: node parent/test/with-server.ts
// Built afresh each time. Everything goes in a temporary directory and is removed.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '@leftajar/contract';
import { createHttpServer, hashPassphrase, openFamily } from '@leftajar/server';
import { chromium } from 'playwright';
import { buildPages } from '../scripts/build.ts';

const work = mkdtempSync(join(tmpdir(), 'leftajar-pages-'));
const drawing = (name: string): string => readFileSync(`${import.meta.dirname}/pictures/${name}.jpg`).toString('base64');
const built = join(work, 'pages');
mkdirSync(built);
const pages = await buildPages();
for (const { file, body } of pages) writeFileSync(join(built, file), body);
writeFileSync(join(built, 'pages.json'), JSON.stringify(pages.map(({ body: _, ...rest }) => rest)));
const passphrase = randomUUID();
const start = Date.parse('2026-12-22T16:30:00Z');
const at = (minutes: number): string => new Date(start + minutes * 60_000).toISOString();
const errors: unknown[] = [];
const family = await openFamily({
  dataDir: join(work, 'data'), releaseDir: join(work, 'release'), parentDir: built, pictureKey: randomBytes(32),
  household: { timeZone: 'Europe/London', keptDays: 7, parents: await Promise.all(['Alex', 'Sam'].map(async (name) => ({ name, passphraseHash: await hashPassphrase(passphrase) }))), children: [{ childId: 'juniper', name: 'Juniper', updates: 'trial' }] },
  now: () => start + 12 * 60_000, onInternalError: (e) => { errors.push(e); }, onProblem: (m) => { console.log('server says: ' + m); },
});
const http = createHttpServer({ fetch: family.fetch, origin: 'http://127.0.0.1', onInternalError: (e) => { errors.push(e); } });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const origin = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const faults: string[] = [];
  page.on('pageerror', (e) => { faults.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !/401/.test(m.text())) faults.push(m.text()); });
  await page.goto(origin + '/');
  await page.getByLabel('Your name').fill('Alex');
  await page.getByLabel('Passphrase').fill('not this');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByText('That name or passphrase is not right.').waitFor();
  await page.getByLabel('Passphrase').fill(passphrase);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByText('No laptop joined').waitFor();
  console.log('ok    signed in to the real server');

  await page.getByRole('button', { name: 'Join a laptop' }).click();
  const code = (await page.locator('.code').innerText()).replace('-', '');
  const anyone = { origin, fetch: (request: Request) => fetch(request) };
  const { token } = await createClient({ ...anyone, token: null })('pair', { code, installId: randomUUID(), laptopName: 'Blue laptop', version: '0.1.0' });
  const laptop = createClient({ ...anyone, token });
  const area = { left: 0, top: 0, width: 1366, height: 768 };
  for (const [i, name] of ['doc', 'doc-note', 'game', 'game'].entries()) {
    await laptop('sendMinute', { id: randomUUID(), at: at(i), screens: [area], otherAppInFront: false, windows: [{
      pictured: true, source: { kind: 'window', windowId: 1, area, front: true }, page: { url: 'https://' + name + '.example/', title: 'Page ' + name },
      picture: { id: randomUUID(), takenAt: at(i), mime: 'image/jpeg', full: drawing(name), small: drawing(name + '-small') },
    }] });
  }
  // An older laptop with a shorter list pictures a help site, once alone and once beside another window.
  const shown = (name: string, url: string, area: { left: number; top: number; width: number; height: number }, front: boolean) => ({
    pictured: true as const, source: { kind: 'window' as const, windowId: front ? 1 : 2, area, front }, page: { url, title: 'Private words' },
    picture: { id: randomUUID(), takenAt: at(4), mime: 'image/jpeg' as const, full: drawing(name), small: null },
  });
  const [left, right] = [{ ...area, width: 683 }, { ...area, left: 683, width: 683 }];
  await laptop('sendMinute', { id: randomUUID(), at: at(4), screens: [area], otherAppInFront: false, windows: [shown('doc-half', 'https://www.childline.org.uk/', area, true)] });
  await laptop('sendMinute', { id: randomUUID(), at: at(5), screens: [area], otherAppInFront: false, windows: [shown('doc-half', 'https://www.childline.org.uk/', left, true), { ...shown('volcano-half', 'https://volcanofacts.example/types', right, false), page: { url: 'https://volcanofacts.example/types', title: 'Types of volcano' } }] });
  await laptop('sendGaps', { gaps: [{ id: randomUUID(), from: at(6), to: at(12), reason: 'not-in-use' }] });
  await laptop('heartbeat', { sentAt: at(12), version: '0.1.0', waiting: 0, picturesFailing: false });
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('region', { name: 'Juniper now' }).getByText('Types of volcano').waitFor();
  await page.getByText('Last heard from just now').first().waitFor();
  await page.getByText('Not pictured').first().waitFor();
  console.log('ok    joined a laptop with the code on the page, and its pictures arrived');

  await page.getByRole('button', { name: '16:31, Page doc-note' }).click();
  await page.waitForFunction(() => document.querySelector<HTMLImageElement>('dialog[open] .stage img')?.naturalWidth === 1366);
  await page.screenshot({ path: import.meta.dirname + '/../shots/real-server-picture.png' });
  await page.goBack();
  await page.screenshot({ path: import.meta.dirname + '/../shots/real-server-home.png' });
  console.log('ok    a full picture opens at full width');

  await page.getByRole('button', { name: '16:34, Not pictured' }).waitFor();
  await page.getByRole('button', { name: '16:35, Types of volcano' }).click();
  await page.getByText('1 other window: not pictured.').waitFor();
  // Without the script, which has the list of help sites in it.
  const drawn = await page.evaluate(() => { const all = document.documentElement.cloneNode(true) as HTMLElement; all.querySelectorAll('script').forEach((s) => { s.remove(); }); return all.outerHTML; });
  assert.doesNotMatch(drawn, /childline|Private words/i);
  await page.goBack();
  console.log('ok    a help site an older laptop pictured is only "Not pictured", alone or beside another window');

  await page.getByRole('button', { name: '16:31, Page doc-note' }).click();
  await page.getByRole('button', { name: 'Keep this' }).click();
  await page.getByText('There is no second copy.').first().waitFor();
  await page.getByLabel('What happened').fill('Unkind words. School told.');
  await page.getByRole('button', { name: 'Keep', exact: true }).click();
  await page.getByRole('heading', { name: /pictures kept$/ }).waitFor();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByText('Alex has kept this.').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Keep this' }).count(), 0);
  await page.goBack();
  await page.getByText('Alex kept them on Tuesday 22 December. The note says: Unkind words. School told.').waitFor();
  assert.equal((await laptop('myDay', { localDate: null })).kept?.[0]?.note, 'Unkind words. School told.');
  console.log('ok    a picture is kept, and the child is told');

  await page.getByRole('button', { name: '16:35, Types of volcano' }).click();
  await page.getByRole('button', { name: 'Lock this away' }).click();
  await page.getByRole('heading', { name: 'Lock this away' }).waitFor();
  assert.equal(await page.locator('img').count(), 0); // off the screen before anything is asked
  await page.getByRole('button', { name: 'Lock it away' }).click();
  await page.getByRole('heading', { name: /locked away$/ }).waitFor();
  await page.getByText('999 if a child is in danger now, otherwise 101').waitFor();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByText(/locked away by Alex on Tuesday 22 December/).waitFor();
  assert.doesNotMatch(await page.content(), /Types of volcano/);
  assert.doesNotMatch(JSON.stringify(await laptop('myDay', { localDate: null })), /volcano/);
  await page.getByRole('button', { name: 'Picture it again' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Picture it again' }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByText('No pictures of volcanofacts.example/types').waitFor({ state: 'detached' });
  console.log('ok    a picture is locked away, its title is nowhere to be read, and its page can be pictured again');

  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByLabel('Your name').waitFor();
  assert.deepEqual([faults, errors], [[], []]);
  console.log('All passed');
} finally {
  await browser.close();
  http.closeAllConnections();
  http.close();
  await family.close();
  rmSync(work, { recursive: true, force: true });
}
