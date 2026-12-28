import type { Grant } from '@prototype/contract';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { game, help, homework, Laptop } from './setup.ts';

// Each of these went wrong once. The page, the disk, the clock or the server misbehaves, and the rules must still hold.

let laptop: Laptop;
beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  laptop = await new Laptop().enrolled();
});
const cover = (tab: number) => { const shown = laptop.chrome.tab(tab).cover; return shown?.kind === 'cover' ? shown.cover.reason : null; };
const noTime = () => Object.fromEntries(Object.entries(laptop.server.policy.plans).map(([name, plan]) => [name, { ...plan, leisureMinutes: 0 }]));
const news = 'https://www.bbc.co.uk/news';
const minutes = (n: number): string => new Date(laptop.at + n * 60_000).toISOString();
const acks = () => laptop.server.syncs.flatMap((s) => s.acks);
const enrolAgain = async (code: string): Promise<void> => {
  laptop.server.codes.add(code);
  await laptop.chrome.ask({ kind: 'enrol', origin: 'https://home.example', code, deviceName: 'Kitchen' });
  await laptop.quiet();
};

describe('one page does not hold up the rest', () => {
  test('a page showing alert() leaves other pages covered and the server heard, and is covered once it answers', async () => {
    const alerting = await laptop.visit(game);
    const other = await laptop.visit(news);
    laptop.chrome.tab(alerting).stuck = true;
    laptop.server.change({ plans: noTime() });
    await laptop.sync();
    expect(cover(other)).toBe('no-time-left');
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    await laptop.sync();
    await laptop.sync();
    expect(cover(other)).toBe('locked');
    expect(acks()).toMatchObject([{ commandId: 'l1', status: 'done' }]);
    laptop.chrome.release(alerting);
    await laptop.quiet();
    expect(cover(alerting)).toBe('locked');
  });
  test('what was decided before the page answered is not done to it afterwards', async () => {
    const alerting = await laptop.visit(game);
    Object.assign(laptop.chrome.tab(alerting), { stuck: true, script: false, canScript: false });
    laptop.server.change({ plans: noTime() });
    await laptop.sync();
    laptop.server.change({ plans: { ...laptop.server.policy.plans, school: { ...laptop.server.policy.plans['school']!, leisureMinutes: 60 } } });
    await laptop.sync();
    laptop.chrome.release(alerting);
    await laptop.quiet();
    expect(laptop.chrome.tab(alerting)).toMatchObject({ url: game, cover: null });
  });
  test('a tab the child refuses to leave is reported as still open, and everything else goes on', async () => {
    const tab = await laptop.visit(game);
    laptop.chrome.tab(tab).staysOpen = true;
    laptop.server.command({ type: 'close-tab', tabId: tab, url: game }, 'c1');
    await laptop.sync();
    laptop.server.change({ plans: noTime() });
    await laptop.sync();
    expect(acks()).toMatchObject([{ commandId: 'c1', status: 'failed' }]);
    expect(laptop.chrome.notes.join()).not.toContain('closed one of your tabs');
    expect(cover(tab)).toBe('no-time-left');
  });
  test('a link that has not arrived yet is not a page, so it is neither judged nor waited for', async () => {
    const open = await laptop.visit(news);
    await laptop.visit(homework);
    const waiting = laptop.chrome.open('', { stuck: true, script: false, openerTabId: open });
    laptop.server.change({ plans: noTime() });
    await laptop.sync();
    expect(cover(open)).toBe('no-time-left');
    expect(laptop.saved('covered')).toEqual([open]);
    laptop.chrome.release(waiting);
    laptop.chrome.go(waiting, homework);
    await laptop.quiet();
    expect(cover(waiting)).toBeNull();
  });
  test('an update leaves covered pages with a dead script; they still get the news that they may open', async () => {
    const tab = await laptop.visit(game);
    laptop.server.command({ type: 'lock', until: minutes(5), note: null }, 'l1');
    await laptop.sync();
    laptop.chrome.restartBrowser(); // an update clears session storage too
    laptop.chrome.tab(tab).script = false;
    laptop.at += 6 * 60_000;
    laptop.boot();
    await laptop.quiet();
    expect(laptop.chrome.tab(tab)).toMatchObject({ script: true, cover: null });
  });
});

test('videos in frames are held still while the page is covered, and only then', async () => {
  const tab = await laptop.visit(game);
  expect(laptop.chrome.tab(tab).framesHeld).toBe(false);
  laptop.server.command({ type: 'lock', until: minutes(5), note: null }, 'l1');
  await laptop.sync();
  expect(laptop.chrome.tab(tab)).toMatchObject({ framesHeld: true, cover: { kind: 'cover' } });
  await laptop.pass(6);
  expect(laptop.chrome.tab(tab)).toMatchObject({ framesHeld: false, cover: null });
});

test('a question about a site that has since been made private is forgotten here too', async () => {
  await laptop.visit('https://worries.example/me');
  await laptop.chrome.ask({ kind: 'ask-site', url: 'https://worries.example/me', reason: null });
  await laptop.quiet();
  expect((await laptop.view()).asks).toHaveLength(1);
  laptop.server.change({ confidential: [...laptop.server.policy.confidential, { domain: 'worries.example', path: null }] });
  await laptop.pass(1);
  expect((await laptop.view()).asks).toEqual([]);
});

describe('a new version is waiting', () => {
  const offer = async (): Promise<void> => { laptop.chrome.events.onUpdateAvailable.emit({ version: '0.0.2' }); await laptop.quiet(); };
  test('it is taken at once, because Chrome would wait for a rest that never comes, and no time is lost', async () => {
    await laptop.visit(game);
    await laptop.pass(1);
    laptop.at += 20_000;
    await offer();
    expect(laptop.chrome.reloads).toBe(1);
    expect(laptop.saved<Record<string, number>>('ledger')).toEqual({ '2026-12-08': 80_000 });
  });
  test('but not while what we know cannot be saved', async () => {
    const { local } = laptop.chrome;
    const write = local.set;
    local.set = async () => { throw new Error('No space left'); };
    await laptop.visit(game);
    await offer();
    expect(laptop.chrome.reloads).toBe(0);
    expect((await laptop.view()).problems.join()).toContain('A new version is waiting');
    local.set = write;
    await laptop.pass(0.5);
    expect(laptop.chrome.reloads).toBe(1);
  });
});

describe('a tab with no address of its own', () => {
  const blank = async (options: object): Promise<number> => { const id = laptop.chrome.open('about:blank', { canScript: true, ...options }); await laptop.quiet(); await laptop.sync(); return id; };
  test('is judged, charged, paused and reported by what is in it', async () => {
    const framed = await blank({ frames: ['https://chat.example/room?name=private'] });
    expect(cover(framed)).toBe('blocked');
    expect(laptop.server.blocked).toMatchObject([{ reason: 'blocked', tab: { url: 'https://chat.example/room' } }]);
    const play = await blank({ frames: [game] });
    expect(cover(play)).toBeNull();
    await laptop.pass(10);
    expect(await laptop.left()).toBe(50 * 60);
    expect(laptop.server.syncs.at(-1)!.tab).toMatchObject({ tabId: play, url: game });
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    await laptop.sync();
    expect(cover(play)).toBe('locked');
  });
  test('or by the page that opened it, which can write into it', async () => {
    const opener = await laptop.visit(game);
    await blank({ openerTabId: opener });
    await laptop.pass(10);
    expect(await laptop.left()).toBe(50 * 60);
    const essay = await laptop.visit(homework);
    const print = await blank({ openerTabId: essay });
    await laptop.pass(10);
    expect(cover(print)).toBeNull();
    expect(await laptop.left()).toBe(50 * 60);
  });
  test('an empty one is left alone, even when paused', async () => {
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    await laptop.sync();
    expect(laptop.chrome.tab(await blank({}))).toMatchObject({ url: 'about:blank', cover: null });
  });
  test('one a help site opened is as private as the site', async () => {
    const opener = await laptop.visit(help);
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    const chat = await blank({ openerTabId: opener, frames: ['https://chat.example/widget'] });
    expect(cover(chat)).toBeNull();
    expect(laptop.server.sent.join()).not.toMatch(/childline|chat\.example/);
  });
  test('its own script is told the same as the worker thinks', async () => {
    const framed = await blank({ frames: ['https://chat.example/room'] });
    expect(await laptop.chrome.ask({ kind: 'hello' }, { tab: framed, page: 'about:blank' })).toMatchObject({ reason: 'blocked' });
  });
});

describe('the disk fails', () => {
  test('one failed read as the worker starts loses nothing', async () => {
    const tab = await laptop.visit(game);
    await laptop.pass(10);
    laptop.chrome.killWorker();
    const { local } = laptop.chrome;
    const read = local.get;
    local.get = async () => { local.get = read; throw new Error('IO error'); };
    laptop.boot();
    await laptop.quiet();
    expect(laptop.saved('enrolment')).toMatchObject({ deviceId: 'laptop' });
    await laptop.pass(51);
    expect(cover(tab)).toBe('no-time-left');
    expect(JSON.stringify(laptop.saved('problems'))).toContain('IO error');
  });
  test('while nothing can be read, nothing is written', async () => {
    laptop.chrome.killWorker();
    const { local } = laptop.chrome;
    local.get = async () => { throw new Error('IO error'); };
    const writes = local.writes.length;
    laptop.boot();
    await laptop.quiet();
    await laptop.pass(2);
    expect(local.writes).toHaveLength(writes);
  });
  /** The next write that carries this key fails, once. */
  const failOnce = (key: string): void => {
    const { local } = laptop.chrome;
    const write = local.set;
    local.set = async (values) => { if (values[key]) { local.set = write; throw new Error('No space left'); } return write(values); };
  };
  test('setting up survives one failed write', async () => {
    laptop = new Laptop();
    laptop.boot();
    await laptop.quiet();
    failOnce('enrolment');
    await laptop.chrome.ask({ kind: 'enrol', origin: 'https://home.example', code: 'abcd-efgh', deviceName: 'Kitchen' });
    await laptop.quiet();
    await laptop.sync();
    laptop.chrome.killWorker();
    laptop.boot();
    await laptop.quiet();
    expect((await laptop.view()).enrolled).toBe(true);
  });
  test('a pause is acknowledged only once it is saved, and is still there after a restart', async () => {
    await laptop.visit(homework);
    failOnce('lock');
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    await laptop.sync();
    await laptop.sync();
    expect(laptop.saved('lock')).not.toBeNull();
    laptop.chrome.killWorker();
    laptop.boot();
    await laptop.quiet();
    expect((await laptop.view()).lock).not.toBeNull();
    expect(acks().filter((a) => a.status === 'done')).toHaveLength(1);
  });
  test('with no room at all it still hears from the server and obeys, but never says it is safely kept', async () => {
    const tab = await laptop.visit(homework);
    await laptop.sync();
    laptop.chrome.local.set = async () => { throw new Error('No space left'); };
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    const before = laptop.server.syncs.length;
    await laptop.pass(5);
    expect(laptop.server.syncs.length - before).toBeGreaterThanOrEqual(10);
    expect(cover(tab)).toBe('locked');
    expect(acks()).toEqual([]);
    expect(laptop.chrome.notes.filter((n) => n.includes('paused'))).toHaveLength(1);
    expect((await laptop.view()).problems.join()).toContain('No space left');
  });
});

describe('when a visit ended', () => {
  const ends = () => laptop.server.spans.map((s) => s.endedAt);
  test('shut down overnight: it ended when it was last seen', async () => {
    await laptop.visit(game);
    await laptop.pass(3);
    laptop.chrome.restartBrowser();
    laptop.chrome.tabsOpen = [];
    laptop.at += 15 * 3_600_000;
    laptop.boot();
    await laptop.quiet();
    await laptop.pass(1);
    expect(ends()).toEqual(['2026-12-08T17:03:00.000Z']);
  });
  test.each([['keeps running', false], ['stands still', true]])('asleep all afternoon, on a computer whose steady clock %s: two visits', async (_name, still) => {
    await laptop.visit(game);
    await laptop.pass(2);
    laptop.at += 5 * 3_600_000;
    if (still) laptop.movedMs += 5 * 3_600_000;
    laptop.server.change({ plans: { ...laptop.server.policy.plans, school: { leisureMinutes: 60, leisureWindows: [{ from: '00:00', to: '24:00' }], homeworkWindows: [] } } });
    await laptop.pass(4);
    await laptop.visit('chrome://newtab/');
    await laptop.pass(1);
    const lengths = laptop.server.spans.map((s) => (Date.parse(s.endedAt) - Date.parse(s.startedAt)) / 60_000);
    expect(lengths).toHaveLength(2);
    expect(Math.max(...lengths)).toBeLessThanOrEqual(4.5);
    expect(laptop.server.spans[1]!.startedAt >= '2026-12-08T22:0').toBe(true);
  });
});

describe('warnings', () => {
  const said = (): string[] => laptop.chrome.notes.filter((n) => /^(About|This|Free time closes)/.test(n));
  const museum = 'https://museum.example/volcanoes';
  test('a site opened for an hour warns before it shuts', async () => {
    const grant: Grant = { id: 'g', issuedAt: laptop.server.time(), kind: 'site', match: { domain: 'museum.example', path: null }, category: 'homework', from: minutes(0), until: minutes(60) };
    laptop.server.command({ type: 'grant', grant }, 'c');
    await laptop.sync();
    const tab = await laptop.visit(museum);
    await laptop.pass(61);
    expect(cover(tab)).toBe('ask');
    expect(said()).toEqual(['This site closes in about 10 minutes.', 'This site closes in about 5 minutes.', 'This site closes in about 1 minute.']);
  });
  test('and so does homework with closing hours', async () => {
    const { plans } = laptop.server.policy;
    laptop.server.change({ plans: { ...plans, school: { ...plans['school']!, homeworkWindows: [{ from: '07:00', to: '19:00' }] } } });
    const tab = await laptop.visit(homework);
    await laptop.pass(121);
    expect(cover(tab)).toBe('outside-hours');
    expect(said()).toHaveLength(3);
  });
  test('time used on another laptop is warned of here too', async () => {
    await laptop.visit(game);
    await laptop.pass(1);
    laptop.server.elsewhereSeconds = 54.5 * 60;
    await laptop.sync();
    expect(said()).toEqual(['About 5 minutes of free time left today.']);
  });
  test('a warning point passed while the server was answering is not missed', async () => {
    laptop.at = Date.parse('2026-12-08T19:19:58Z');
    await laptop.visit(game);
    const { fetch } = laptop.server;
    Object.defineProperty(laptop.server, 'fetch', { value: async (r: Request) => { if (r.url.endsWith('sync')) laptop.at += 4000; return fetch(r); } });
    laptop.chrome.killWorker();
    laptop.boot();
    await laptop.sync();
    expect(said()).toEqual(['Free time closes in about 10 minutes.']);
  });
});

describe('only the server\'s clock can throw things away', () => {
  test('a clock put forward and back offline loses no record and no question', async () => {
    laptop.server.online = false;
    await laptop.visit(game);
    await laptop.pass(10);
    await laptop.why(await laptop.visit('https://chat.example/'));
    await laptop.chrome.ask({ kind: 'ask-time', minutes: 15, reason: null });
    laptop.moveClock(40 * 1440);
    await laptop.pass(1);
    laptop.moveClock(-40 * 1440);
    laptop.server.online = true;
    await laptop.pass(1);
    expect(laptop.server.asks).toHaveLength(1);
    expect(laptop.server.blocked.length).toBeGreaterThan(0);
    expect(laptop.server.spans.reduce((sum, s) => sum + s.activeSeconds, 0)).toBeGreaterThanOrEqual(600);
  });
  test('what is really too old still goes', async () => {
    laptop.server.online = false;
    await laptop.visit(game);
    await laptop.pass(10);
    laptop.at += 9 * 86_400_000;
    laptop.server.online = true;
    await laptop.sync();
    await laptop.sync();
    expect(laptop.server.spans).toEqual([]);
  });
  test.each([['offline', false], ['online', true]])('a clock put forward %s does not end a timed pause for good', async (_name, online) => {
    const tab = await laptop.visit(homework);
    laptop.server.command({ type: 'lock', until: minutes(120), note: null }, 'l1');
    await laptop.sync();
    laptop.server.online = online;
    laptop.moveClock(180);
    if (online) laptop.server.clockAheadMs = -180 * 60_000;
    await laptop.sync();
    laptop.moveClock(-180);
    laptop.server.clockAheadMs = 0;
    laptop.server.online = true;
    await laptop.sync();
    await laptop.sync();
    expect(cover(tab)).toBe('locked');
    expect(laptop.server.syncs.at(-1)!.locked).toBe(true);
    await laptop.pass(121);
    expect(cover(tab)).toBeNull();
    expect(laptop.server.syncs.at(-1)!.locked).toBe(false);
    expect(laptop.saved('lock')).toBeNull();
  });
  test('stepping through a fortnight of made-up days does not forget today', async () => {
    const tab = await laptop.visit(game);
    await laptop.pass(61);
    laptop.server.online = false;
    for (let i = 0; i < 16; i += 1) { laptop.moveClock(1440); await laptop.pass(1); }
    laptop.moveClock(-16 * 1440);
    laptop.server.online = true;
    await laptop.sync();
    await laptop.sync();
    expect(await laptop.left()).toBe(0);
    expect(cover(tab)).toBe('no-time-left');
  });
});

describe('setting up', () => {
  test('a managed code is sent once, however many events arrive together', async () => {
    const fresh = new Laptop();
    fresh.chrome.managed.kept = { serverUrl: 'https://home.example', enrolmentCode: 'ABCDEFGH' };
    fresh.boot();
    fresh.chrome.events.onInstalled.emit();
    await fresh.quiet();
    expect(fresh.saved('enrolment')).toMatchObject({ deviceId: 'laptop' });
    expect(fresh.saved('problems') ?? []).toEqual([]);
    expect(fresh.server.sent.filter((body) => body.includes('ABCDEFGH'))).toHaveLength(1);
  });
  test('again, after the server lost everything: used time stays used and the question is asked again', async () => {
    await laptop.visit(game);
    await laptop.pass(61);
    await laptop.chrome.ask({ kind: 'ask-time', minutes: 15, reason: null });
    await laptop.quiet();
    laptop.server.asks = [];
    laptop.server.token = 'new-token-'.padEnd(40, 'z');
    await laptop.sync();
    await enrolAgain('HGFEDCBA');
    await laptop.sync();
    expect(await laptop.left()).toBe(0);
    expect(laptop.server.asks).toHaveLength(1);
  });
  test('again, with a server that remembers: nothing is counted twice', async () => {
    await laptop.visit(game);
    await laptop.pass(20);
    laptop.server.token = 'new-token-'.padEnd(40, 'z');
    await laptop.sync();
    laptop.server.elsewhereSeconds = 20 * 60; // the earlier set-up of this laptop, as the server now sees it
    await enrolAgain('HGFEDCBA');
    await laptop.sync();
    expect(await laptop.left()).toBe(40 * 60);
    await laptop.pass(10);
    expect(await laptop.left()).toBe(30 * 60);
  });
});
