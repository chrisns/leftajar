// Faults found by review, each with the test that failed first: what the pages hid, what they said that was not so, and what
// the evening's own checks could not see.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page as Tab } from 'playwright';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import type { Input, PageText } from '#contract';
import { sessions } from '../fixtures/set/sessions.ts';
import { sessionUploads } from '../fixtures/set/files.ts';
import type { PictureReader } from '../find/ocr.ts';
import { InventedHome, inventedFamily } from './evening/home.ts';
import { comparePictures, differences, ParentsPage } from './evening/measure.ts';

const session = sessions.find((s) => s.id === 'volcano-then-castle')!, localDate = session.from.slice(0, 10), nextDay = '2026-' + new Date(Date.parse(localDate) + 86_400_000).toISOString().slice(5, 10);
const nobody: PictureReader = { version: 'test', read: async () => ({ state: 'read', lines: [] }) };
const doc = 'https://docs.google.com/document/d/invented/edit';
let parent: ParentsPage, tab: Tab, drawing: Tab;
const homes: InventedHome[] = [], drawn = new Map<string, Buffer>();
beforeAll(async () => {
  parent = await ParentsPage.open({ width: 390, height: 844 });
  tab = parent.tab;
  drawing = await tab.context().newPage();
  await tab.bringToFront();
}, 60_000);
afterEach(async () => { expect(parent.problems).toEqual([]); await tab.evaluate(() => { sessionStorage.clear(); }); });
afterAll(async () => { await parent.close(); for (const home of homes) await home.end(); });

const make = async (): Promise<InventedHome> => {
  const home = await InventedHome.make(inventedFamily({ nell: [], kit: [] }, '2026-12-01T18:00:00Z'), localDate + 'T18:00:00Z');
  homes.push(home);
  return home;
};
/** A picture of a page with these lines on it, the same file each time for the same lines. */
async function picture(lines: string[]): Promise<Buffer> {
  const key = lines.join('|'), have = drawn.get(key);
  if (have) return have;
  await drawing.setContent('<body style="font:22px Arial;padding:60px 200px"><h1>Rivers project</h1>' + lines.map((l) => '<p>' + l + '</p>').join(''));
  const made = await drawing.screenshot({ type: 'jpeg', quality: 60 });
  drawn.set(key, made);
  return made;
}
type Minute = { lines: string[]; text?: PageText | null; url?: string; title?: string; moreOpen?: true };
async function minuteOf(i: number, m: Minute): Promise<Input<'uploadMinute'>> {
  const base = sessionUploads(session.id)[0]!, jpeg = await picture(m.lines), minute = localDate + 'T16:' + String(10 + i) + ':00Z', takenAt = minute.replace(':00Z', ':30Z'), id = 'p-' + i, w = base.event.windows[0]!;
  return {
    event: { ...base.event, id: 'e-' + i, minute, takenAt, localDate, note: null, alsoOpen: m.moreOpen ? [{ page: { url: 'https://news.example/', title: 'News', video: null }, onScreen: false }] : [], ...(m.moreOpen ? { moreOpen: true as const } : {}),
      pictures: [{ ...base.event.pictures[0]!, id, takenAt, width: 1280, height: 720, bytes: jpeg.length, sha256: createHash('sha256').update(jpeg).digest('hex') }],
      windows: [{ ...w, shown: { ...w.shown!, page: { url: m.url ?? doc, title: m.title ?? 'Rivers project - Google Docs', video: null }, pictureId: id, text: m.text ?? null, openedFrom: null } }] },
    files: [{ pictureId: id, base64: jpeg.toString('base64') }],
  };
}
async function show(minutes: Minute[], reader: PictureReader | null = null): Promise<InventedHome> {
  const home = await make();
  for (const [i, m] of minutes.entries()) await home.call(home.secretOf('laptop-1'), 'uploadMinute', await minuteOf(i, m));
  if (reader) { await home.open(reader); await home.signIn('Jo'); await home.running.readAll(); }
  await parent.signIn(home, 'Jo');
  await tab.locator('.sitting').waitFor();
  return home;
}
const calm = ['A river starts at its source.'], talk = [...calm, 'linden: nobody wants you in the group'];
const tiles = () => tab.locator('.sitting .tile[data-events]'), change = () => tab.locator('.viewer .change');

describe('folding never hides a picture that differs', () => {
  test('words written in a document and wiped again get a tile of their own while nobody has read them', async () => {
    await show([calm, talk, talk, calm, calm].map((lines) => ({ lines })));
    expect(await tiles().count()).toBe(3);
    await tiles().first().click();
    expect(await change().innerText()).toBe('Same page, next picture that differs, 16:11');
    await change().click();
    expect(await tab.locator('.when b').innerText()).toBe('16:11');
  });
  test('once a computer has read them they fold, and the tile says the pictures differ', async () => {
    await show([calm, talk, calm].map((lines) => ({ lines })), nobody);
    expect(await tiles().count()).toBe(1);
    expect(await tiles().innerText()).toContain('These pictures differ');
  });
  test('on a site that is not a document it says so too', async () => {
    await show([calm, talk].map((lines) => ({ lines, url: 'https://chat.example/', title: 'Chat' })));
    expect(await tiles().innerText()).toContain('These pictures differ');
  });
  test('only when every later picture is the same file does it say so', async () => {
    await show([calm, calm, calm].map((lines) => ({ lines })));
    expect(await tiles().count()).toBe(1);
    expect(await tiles().innerText()).not.toContain('differ');
    await tiles().click();
    expect(await change().innerText()).toBe('Every picture after this is the same');
    expect(await change().isDisabled()).toBe(true);
  });
  test('a document given a new name is a change', async () => {
    await show([{ lines: calm }, { lines: calm, title: 'nell is a loser - Google Docs' }]);
    expect(await tiles().count()).toBe(2);
  });
});

describe('the page says what it does not know', () => {
  test('comments cut short are said to be missing, at the top and by the pictures', async () => {
    const text: PageText = { comments: { state: 'read', cutShort: true, messages: [{ kind: 'comment', author: 'Nell Example', timeShown: '4:12 PM Today', text: 'Rivers plan' }] }, chat: { state: 'panel-shut' } };
    await show([{ lines: calm, text }, { lines: calm, text }]);
    expect(await tab.locator('.worth').innerText()).toContain('Some or all comments or chat could not be copied in 2 minutes');
    expect(await tab.locator('.sitting').innerText()).toContain('Some or all comments or chat were not copied in 2 pictures');
  });
  test('words typed into a document itself are named as something it can miss', async () => {
    await show([{ lines: calm }]);
    expect(await tab.locator('.worth').innerText()).toContain('words typed into a document itself');
  });
  test('when there were more tabs than the list holds, it says so', async () => {
    await show([{ lines: calm, moreOpen: true }]);
    await tiles().click();
    expect(await tab.locator('.viewer .facts').innerText()).toContain('Open but not in the picture: News, and more');
  });
  test('before a picture is locked away, that the page will not be pictured again', async () => {
    await show([{ lines: calm }]);
    await tiles().click();
    await tab.getByRole('button', { name: 'Lock this away' }).click();
    expect(await tab.locator('.sheet').innerText()).toContain('never pictured again');
  });
});

describe('a call for help waits for nobody', () => {
  test('one from yesterday is at the top of today, and opens', async () => {
    const home = await make();
    for (const upload of sessionUploads(session.id).slice(0, 3)) await home.call(home.secretOf('laptop-1'), 'uploadMinute', upload);
    await home.call(home.secretOf('laptop-1'), 'tellParents', { id: 'help-1', minute: sessionUploads(session.id)[1]!.event.minute, what: 'someone-was-horrible', pictureId: null });
    home.setClock(nextDay + 'T18:00:00Z');
    await parent.signIn(home, 'Jo');
    const ask = tab.locator('#app > *').nth(1);
    expect(await ask.innerText()).toContain('Nell asked you to come');
    await ask.getByRole('button', { name: 'Open' }).click();
    await tab.locator('.sheet', { hasText: 'Go to Nell first' }).waitFor();
    await tab.locator('.sheet').getByRole('button', { name: 'Close' }).click();
    await tab.getByRole('button', { name: 'Day after' }).click();
    await tab.locator('.empty').waitFor();
    expect(await tab.locator('.ask').count()).toBe(0);
  });
});

test('a long queue on the laptop is not read again for every picture on the child\'s page', async () => {
  let reads = 0, heads = Array.from({ length: 300 }, (_, i) => ({ id: 'e' + i, pictures: 1 }));
  let connected: { waitingPicture(id: string): Promise<Blob | null>; waiting(): Promise<unknown[]> } | undefined;
  vi.doMock('./page/page.ts', () => ({ start: async () => undefined }));
  vi.doMock('./page/dom.ts', () => ({ h: () => ({}) }));
  vi.doMock('./page/api.ts', () => ({ connect: (to: typeof connected) => { connected = to; }, postTo: async () => ({}) }));
  vi.doMock('../capture/src/settings.ts', () => ({ readSettings: async () => ({ server: 'http://home.example', laptopKey: 'x' }) }));
  vi.doMock('../capture/src/shelf-db.ts', () => ({ openShelf: async () => ({
    heads: async () => heads,
    read: async (id: string) => { reads += 1; return heads.some((x) => x.id === id) ? { event: { minute: id }, files: [{ pictureId: 'p-' + id, jpeg: new Uint8Array(10) }] } : null; },
  }) }));
  vi.stubGlobal('document', { querySelector: () => ({ replaceChildren: () => undefined }) });
  try {
    await import('./page/child.ts');
    await vi.waitFor(() => { expect(connected).toBeDefined(); });
    const asked = await Promise.all(Array.from({ length: 60 }, (_, i) => connected!.waitingPicture('on-the-server-' + i)));
    expect(asked.every((x) => x === null)).toBe(true);
    expect((await connected!.waitingPicture('p-e7'))?.size).toBe(10);
    expect(reads).toBeLessThan(310);
    // One is sent, and a new one is taken, while the page is open.
    heads = [...heads.slice(8), { id: 'new', pictures: 1 }];
    expect(await connected!.waitingPicture('p-e7')).toBeNull();
    expect((await connected!.waitingPicture('p-new'))?.size).toBe(10);
  } finally { vi.unstubAllGlobals(); vi.doUnmock('./page/page.ts'); vi.doUnmock('./page/dom.ts'); vi.doUnmock('./page/api.ts'); }
});

test('a backup folder that cannot be written does not stop the joined server', async () => {
  const home = await make();
  await home.stop();
  writeFileSync(join(home.folder, 'a-file'), '');
  writeFileSync(join(home.folder, 'family.json'), JSON.stringify(home.family));
  const server = spawn(process.execPath, [new URL('main.ts', import.meta.url).pathname, home.data, join(home.folder, 'family.json')], { env: { ...process.env, PORT: '0', BACKUPS: join(home.folder, 'a-file', 'backups') } });
  let said = '';
  for (const stream of [server.stdout, server.stderr]) stream.on('data', (d: Buffer) => { said += d.toString(); });
  const ended = new Promise((done) => { server.on('exit', done); });
  await Promise.race([ended, vi.waitFor(() => { expect(said).toContain('Listening on'); }, { timeout: 20_000, interval: 100 })]);
  server.kill('SIGTERM');
  await ended;
  expect(said).toContain('Listening on');
  expect(said).toContain('BACKUP FAILED');
}, 30_000);

describe('the evening\'s own checks', () => {
  test('a private page the laptop sent is seen, though the server drops it', async () => {
    const home = await make();
    const wrong = await minuteOf(0, { lines: calm, url: 'https://www.childline.org.uk/get-support/', title: 'Get support' });
    expect((await home.call(home.secretOf('laptop-1'), 'uploadMinute', wrong)).result).toBe('discard');
    const day = await home.call(await home.signIn('Jo'), 'day', { childId: 'nell', localDate });
    const nothingWanted = [localDate + 'T00:00:00Z', localDate + 'T00:00:00Z'] as const, seen = { onScreen: new Map(), scriptMinute: new Map() };
    expect(differences(day.events, seen, ...nothingWanted)).toEqual([]);
    expect(differences(home.arrived.map((a) => a.event), seen, ...nothingWanted)).toHaveLength(1);
  });
  test('a blank picture, a picture of another page and one nobody saw are all found', async () => {
    const right = await minuteOf(0, { lines: talk }), minute = right.event.minute, scriptMinute = new Map([[minute, minute]]);
    await drawing.setContent('<body style="font:22px Arial;padding:60px 200px"><h1>Rivers project</h1>' + talk.map((l) => '<p>' + l + '</p>').join(''));
    const looked = new Map([[minute, [{ url: doc, png: await drawing.screenshot() }]]]);
    const swap = (jpeg: Buffer): Input<'uploadMinute'> => ({ ...right, files: [{ pictureId: 'p-0', base64: jpeg.toString('base64') }] });
    await drawing.setContent('<body>');
    const blank = await drawing.screenshot({ type: 'jpeg', quality: 60 }), other = await picture(['Castles were built of wood first, and later of stone.', 'Next week: the moat']);
    const off = async (sent: Input<'uploadMinute'>, seen = looked): Promise<number> => (await comparePictures([sent], { looked: seen, scriptMinute }, drawing))[0]!.off;
    expect(await off(right)).toBeLessThan(0.1);
    expect(await off(swap(blank))).toBeGreaterThan(0.9);
    expect(await off(swap(other))).toBeGreaterThan(0.3);
    expect(await off(right, new Map())).toBe(1);
  });
});
