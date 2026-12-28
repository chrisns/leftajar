// The joined server and the parents' page. The laptop's side is tested by the evening: npm run evening.
import { request } from 'node:http';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest';
import type { Page as Tab } from 'playwright';
import { sessions } from '../fixtures/set/sessions.ts';
import { sessionUploads } from '../fixtures/set/files.ts';
import type { PictureReader } from '../find/ocr.ts';
import type { PictureWords } from '../find/text.ts';
import { DATABASE } from '../store/backup.ts';
import { openDatabase } from '../store/db.ts';
import { allBytes } from '../store/testing.ts';
import { InventedHome, inventedFamily } from './evening/home.ts';
import { alike, ParentsPage, shownToParent, tally } from './evening/measure.ts';
import { seenBefore } from './find.ts';
import { openHome } from './server.ts';

const session = sessions.find((s) => s.id === 'volcano-then-castle')!, localDate = session.from.slice(0, 10);
/** Says the same for every picture, so a test does not need the reading program. */
const saying = (...texts: string[]): PictureReader => ({ version: 'test', read: async (): Promise<PictureWords> => ({ state: 'read', lines: texts.map((text, i) => ({ text, x: 10, y: 20 * i, width: 100, height: 10 })) }) });
const askAsWritten = (server: string, path: string): Promise<{ status: number | undefined; body: string }> => new Promise((done, fail) => {
  const { hostname, port } = new URL(server);
  request({ hostname, port, path }, (answer) => { let body = ''; answer.on('data', (part: Buffer) => { body += part.toString(); }).on('end', () => { done({ status: answer.statusCode, body }); }); }).on('error', fail).end();
});
const homes: InventedHome[] = [];
async function make(change: (family: ReturnType<typeof inventedFamily>) => void = () => undefined, count = 6): Promise<InventedHome> {
  const family = inventedFamily({ nell: ['volcanoes'], kit: [] }, '2026-12-01T18:00:00Z');
  change(family);
  const home = await InventedHome.make(family, localDate + 'T18:00:00Z');
  homes.push(home);
  for (const upload of sessionUploads(session.id).slice(0, count)) {
    await home.call(home.secretOf('laptop-1'), 'uploadMinute', { ...upload, event: { ...upload.event, windows: upload.event.windows.map((w) => ({ ...w, shown: w.shown && { ...w.shown, text: null } })) } });
  }
  return home;
}
afterAll(async () => { for (const home of homes) await home.end(); });

describe('the joined server', () => {
  test('serves the page with a strict policy, and nothing else', async () => {
    const home = await make(undefined, 0);
    const page = await fetch(home.url + '/');
    expect(page.headers.get('content-security-policy')).toContain("default-src 'none'");
    expect(page.headers.get('cache-control')).toBe('no-store');
    expect((await fetch(home.url + '/key.age')).status).toBe(404);
    // fetch tidies "/../data" to "/data" before it is sent, so these go out as written.
    for (const path of ['/../data/' + DATABASE, '/%2e%2e/data/' + DATABASE, '/..%2fdata%2f' + DATABASE, '/page/../../data/key.age']) expect(await askAsWritten(home.url, path), path).toEqual({ status: 404, body: 'Not here' });
    expect((await askAsWritten(home.url, '/style.css')).status).toBe(200);
  });
  test('says who is asking from the sign-in, and a laptop learns only its own child', async () => {
    const home = await make(undefined, 0);
    const token = await home.signIn('Jo');
    expect(await home.call(token, 'home', {})).toMatchObject({ me: { role: 'parent', name: 'Jo' }, children: [{ id: 'nell' }, { id: 'kit' }], clock: false });
    expect(await home.call(home.secretOf('laptop-2'), 'myHome', {})).toMatchObject({ me: { role: 'child', childId: 'kit' }, children: [{ id: 'kit' }] });
    await expect(home.call(home.secretOf('laptop-2'), 'home', {})).rejects.toThrow('not-allowed');
    await expect(home.call(token, 'myHome', {})).rejects.toThrow('not-allowed');
  });
  test('will not start if reading is asked for and there is no reader', async () => {
    const home = await make(undefined, 0);
    await expect(openHome({ dataDir: home.data, family: { ...home.family, readPictures: true }, reader: null, onFault: () => undefined })).rejects.toThrow('there is no reader');
  });
  test('with no text copied and nothing read, a document is listed as not read', async () => {
    const home = await make();
    const day = await home.call(await home.signIn('Jo'), 'day', { childId: 'nell', localDate });
    expect(day.messages).toMatchObject([{ rows: [], unreadableMinutes: 2 }]);
    expect(day.reading).toEqual({ turnedOn: false, notReadYet: 6, couldNotRead: 0 });
  });
  test('words read from pictures are sealed, used, and go when the picture is locked away', async () => {
    const home = await make();
    await home.open(saying('Linden Example', '4:31 PM Today', 'zebra crossing words'));
    expect(await home.running.readAll()).toBe(0); // still locked
    const token = await home.signIn('Jo');
    expect(await home.running.readAll()).toBe(6);
    const day = await home.call(token, 'day', { childId: 'nell', localDate });
    expect(day.messages.flatMap((m) => m.rows)).toContainEqual(expect.objectContaining({ from: 'picture', line: 'zebra crossing words' }));
    expect(day.reading).toEqual({ turnedOn: true, notReadYet: 0, couldNotRead: 0 });
    expect(allBytes(home.data).includes('zebra')).toBe(false);
    for (const url of new Set(day.events.map((e) => e.windows[0]!.shown!.page.url))) {
      await home.call(token, 'lockAway', { id: 'lock-' + url.length, childId: 'nell', pictureId: day.events.find((e) => e.windows[0]!.shown!.page.url === url)!.pictures[0]!.id });
    }
    const after = await home.call(token, 'day', { childId: 'nell', localDate });
    expect(after.messages).toEqual([]);
    expect(await home.running.readAll()).toBe(0); // a locked picture is never opened to be read
    // The day would hide the words of a locked picture even if they were still kept, so look at what is kept.
    await home.stop();
    const db = openDatabase(join(home.data, DATABASE));
    const rows = db.prepare('SELECT lock_id, words FROM pictures').all();
    db.close();
    expect(rows).toHaveLength(6);
    for (const row of rows) expect(row).toEqual({ lock_id: expect.any(String), words: null });
  });
  test('new pictures are read as they come, and one that fails is counted', async () => {
    const home = await make();
    let n = 0;
    await home.open({ version: 'test', read: async () => (n++ === 0 ? { state: 'could-not-read' } : { state: 'read', lines: [] }) });
    home.running.keepReading();
    const token = await home.signIn('Jo');
    await expect.poll(async () => (await home.call(token, 'day', { childId: 'nell', localDate })).reading, { timeout: 5000 }).toEqual({ turnedOn: true, notReadYet: 0, couldNotRead: 1 });
  });
  test('search is refused unless the family turned it on, then finds words in pictures and tells the child', async () => {
    const asked = { childId: 'nell', words: 'zebra', from: localDate, to: localDate };
    const off = await make();
    await expect(off.call(await off.signIn('Jo'), 'search', asked)).rejects.toThrow('turned off');
    const on = await make((family) => { family.household.choices.maySearch = true; });
    await on.open(saying('a zebra'));
    const token = await on.signIn('Jo');
    await on.running.readAll();
    expect((await on.call(token, 'search', asked))[0]).toMatchObject({ foundIn: 'picture', line: 'a zebra' });
    const mine = await on.call(on.secretOf('laptop-1'), 'myDay', { localDate });
    expect(mine.looks.filter((l) => l.what === 'searched').map((l) => l.by)).toEqual(['Jo']);
  });
  test('nothing is called new without an earlier day to compare', async () => {
    expect(seenBefore([])).toBeNull();
    const home = await make();
    const day = await home.call(await home.signIn('Jo'), 'day', { childId: 'nell', localDate });
    expect([...seenBefore(day.events)!.sites].sort()).toEqual(['docs.google.com', 'volcanofacts.example']);
  });
});

describe('the parents\' page', () => {
  let parent: ParentsPage, tab: Tab;
  beforeAll(async () => { parent = await ParentsPage.open({ width: 390, height: 844 }); tab = parent.tab; }, 60_000);
  afterAll(() => parent.close());
  afterEach(async () => { expect(parent.problems).toEqual([]); await tab.evaluate(() => { sessionStorage.clear(); }); });

  test('asks for the secret, then the passphrase, and says when either is wrong', async () => {
    const home = await make();
    await tab.goto(home.url);
    await tab.locator('input[name=secret]').fill('not the secret');
    await tab.getByRole('button', { name: 'Go on' }).click();
    await tab.getByText('Sign-in failed').waitFor();
    await tab.locator('input[name=secret]').fill(home.secretOf('Jo'));
    await tab.getByRole('button', { name: 'Go on' }).click();
    await tab.locator('input[name=passphrase]').fill('not it either');
    await tab.getByRole('button', { name: 'Go on' }).click();
    await tab.getByText('did not work').waitFor();
    await tab.locator('input[name=passphrase]').fill(home.passphrase);
    await tab.getByRole('button', { name: 'Go on' }).click();
    await tab.locator('.sitting').waitFor();
    expect(await tab.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(await tab.locator('.worth').innerText()).toMatch(/No messages could be read here. There may be some[\s\S]*No computer has read the words/);
  });
  test('under a filter too, a document with no text copied never reads as "no messages"', async () => {
    const home = await make();
    await parent.signIn(home, 'Jo');
    await tab.getByLabel('Site', { exact: true }).selectOption('docs.google.com');
    expect(await tab.locator('.worth').count()).toBe(0);
    expect(await tab.locator('.sitting').innerText()).toContain('Some or all comments or chat were not copied in 2 pictures, so a message may be missing here.');
  });
  test('after a quiet quarter of an hour it asks who you are again', async () => {
    const home = await make();
    await parent.signIn(home, 'Jo');
    await tab.locator('.sitting').waitFor();
    home.setClock(localDate + 'T18:20:00Z');
    // A picture still on its way may be refused first. Then the page asks at once, and there is nothing left to press.
    const secret = tab.locator('input[name=secret]');
    await Promise.race([tab.locator('.sitting').getByRole('button', { name: 'Personal' }).click().catch(() => undefined), secret.waitFor()]);
    await secret.waitFor();
    expect(await tab.locator('.sitting').count()).toBe(0);
  });
  test('a kept picture can be kept longer or let go', async () => {
    const home = await make();
    const token = await home.signIn('Sam'), day = await home.call(token, 'day', { childId: 'nell', localDate });
    await home.call(token, 'keep', { id: 'keep-1', childId: 'nell', deviceId: 'laptop-1', minute: day.events[0]!.minute, note: 'Told school', reviewOn: '2026-12-15' });
    await parent.signIn(home, 'Jo');
    await tab.locator('.kept').getByRole('button', { name: 'Change' }).click();
    await tab.getByRole('button', { name: /^Keep until/ }).click();
    await tab.locator('.kept', { hasText: '5 January' }).waitFor();
    await tab.locator('.kept').getByRole('button', { name: 'Change' }).click();
    await tab.getByRole('button', { name: /^Let them go/ }).click();
    await expect.poll(() => tab.locator('.kept .flagline').count()).toBe(0);
  });
  test('messages from pictures say so, and the count reads the page itself', async () => {
    const home = await make();
    await home.open(saying('4:31 PM Today', 'you smel'));
    await home.signIn('Jo');
    await home.running.readAll();
    await parent.signIn(home, 'Jo');
    const lines = await shownToParent(tab);
    expect(lines[0]).toEqual({ who: 'Read from the picture', said: 'you smel', marked: false });
    const said = (id: string, text: string, worry: 'mild' | null) => ({ id, kind: 'comment' as const, author: 'x', time: '', text, worry, byChild: false, tricks: [] });
    expect(tally([lines[0]!, { who: '', said: 'crater', marked: true }], new Map([['a', 2]]), [said('a', 'you smell', 'mild'), said('b', 'hello', null)])).toEqual({
      unkind: [{ id: 'a', text: 'you smell', worry: 'mild', minutesPictured: 2, shown: 'garbled', marked: false }], strayLines: ['crater'], markedWrongly: ['crater'], repeats: 0, ordinaryListed: 0,
    });
    expect(alike('', '')).toBe(1);
  });
});
