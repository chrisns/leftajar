import { type Grant } from '@prototype/contract';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { game, help, homework, juniper, Laptop } from './setup.ts';

let laptop: Laptop;
beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  laptop = await new Laptop().enrolled();
});
const chromeOf = () => laptop.chrome;
const time = (id: string, minutes: number): Grant => ({ id, issuedAt: laptop.server.time(), kind: 'time', localDate: '2026-12-08', minutes });

describe('setting up', () => {
  test('a typed code sets it up, once, and the token is kept from web pages', async () => {
    expect(laptop.saved('enrolment')).toMatchObject({ origin: 'https://home.example', deviceId: 'laptop' });
    expect(chromeOf().local.accessLevel).toBe('TRUSTED_CONTEXTS');
    await expect(chromeOf().ask({ kind: 'enrol', origin: 'https://evil.example', code: 'ABCDEFGH', deviceName: 'x' })).rejects.toThrow('already set up');
  });
  test('managed settings set it up with no typing, and a dead code is tried only once', async () => {
    const fresh = new Laptop();
    fresh.chrome.managed.kept = { serverUrl: 'https://home.example', enrolmentCode: 'ZZZZZZZZ' };
    fresh.boot();
    await fresh.quiet();
    await fresh.sync();
    expect(fresh.server.sent).toHaveLength(1);
    fresh.chrome.managed.kept = { serverUrl: 'https://home.example', enrolmentCode: 'ABCDEFGH' };
    await fresh.sync();
    expect(fresh.saved('enrolment')).toMatchObject({ deviceId: 'laptop' });
  });
  test('plain http is refused, and before setting up nothing is stopped', async () => {
    const fresh = new Laptop();
    fresh.boot();
    await expect(fresh.chrome.ask({ kind: 'enrol', origin: 'http://home.example', code: 'ABCDEFGH', deviceName: '' })).rejects.toThrow('https');
    const tab = await fresh.visit('https://chat.example/');
    expect(fresh.chrome.tab(tab).url).toBe('https://chat.example/');
    expect(fresh.chrome.netRules).toEqual([]);
  });
});

describe('counting time', () => {
  test('leisure is charged and homework is not', async () => {
    await laptop.visit(game);
    await laptop.pass(10);
    await laptop.visit(homework);
    await laptop.pass(20);
    expect(await laptop.left()).toBe(50 * 60);
  });
  test('nothing is lost or counted twice when the worker dies before every tick', async () => {
    await laptop.visit(game);
    await laptop.pass(10, { killEachTick: true });
    expect(await laptop.left()).toBe(50 * 60);
    expect(laptop.server.spans.reduce((sum, s) => sum + s.activeSeconds, 0) + Math.floor(laptop.saved<{ ms: number } | null>('openSpan')!.ms / 1000)).toBe(600);
  });
  test('a waking worker does not put the next tick back', async () => {
    await laptop.pass(3, { killEachTick: true });
    expect(chromeOf().alarmCreations.filter((name) => name === 'tick')).toHaveLength(1);
  });
  test('uploading does not give the time back', async () => {
    await laptop.visit(game);
    await laptop.pass(12);
    expect(laptop.server.spans.length).toBeGreaterThan(0);
    expect(laptop.saved('spans')).toEqual([]);
    expect(await laptop.left()).toBe(48 * 60);
  });
  test('sleep is not use, and nor is a night with the lid shut', async () => {
    await laptop.visit(game);
    laptop.at += 90 * 60_000;
    await laptop.sync();
    expect(await laptop.left()).toBe(59 * 60); // never more than a minute for any gap
    chromeOf().restartBrowser();
    laptop.at += 30 * 60_000;
    laptop.boot();
    await laptop.quiet();
    expect(await laptop.left()).toBe(59 * 60);
  });
  test('idle stops the clock unless something is playing; a locked screen always stops it', async () => {
    const tab = await laptop.visit(game);
    chromeOf().idleState = 'idle';
    await laptop.sync();
    await laptop.pass(5);
    expect(await laptop.left()).toBe(60 * 60);
    chromeOf().tab(tab).audible = true;
    await laptop.sync();
    await laptop.pass(5);
    expect(await laptop.left()).toBe(55 * 60);
    chromeOf().idleState = 'locked';
    await laptop.sync();
    await laptop.pass(5);
    expect(await laptop.left()).toBe(55 * 60);
  });
  test('a video beside the homework is charged, muted or not, and only once', async () => {
    const video = await laptop.visit('https://www.youtube.com/watch?v=private');
    chromeOf().tab(video).audible = true;
    chromeOf().tab(video).mutedInfo = { muted: true };
    await laptop.visit(homework);
    await laptop.pass(5);
    expect(await laptop.left()).toBe(55 * 60);
  });
  test('another app in front stops the clock', async () => {
    await laptop.visit(game);
    chromeOf().focusedWindow = null;
    await laptop.sync();
    await laptop.pass(5);
    expect(await laptop.left()).toBe(60 * 60);
  });
  test('time on another laptop counts here', async () => {
    laptop.server.elsewhereSeconds = 45 * 60;
    await laptop.visit(game);
    await laptop.pass(5);
    expect(await laptop.left()).toBe(10 * 60);
  });
  test('the day ends at midnight and its span does too', async () => {
    laptop.at = Date.parse('2026-12-08T23:55:00Z');
    await laptop.visit('https://library.example/');
    await laptop.pass(10);
    await laptop.visit(homework);
    await laptop.sync();
    const days = laptop.server.spans.filter((s) => s.tab.url.includes('library')).map((s) => s.localDate);
    expect(new Set(days)).toEqual(new Set(['2026-12-08', '2026-12-09']));
  });
  test('the server\'s clock is used, so changing the laptop\'s does not open the hours', async () => {
    laptop.server.clockAheadMs = 4 * 3_600_000; // really 21:00
    await laptop.sync();
    const tab = await laptop.visit(game);
    expect(chromeOf().tab(tab).url).toContain('blocked.html');
  });
});

describe('a clock that is moved', () => {
  test('put back while offline, it does not reopen the hours or stop the count, even across dead workers', async () => {
    laptop.server.online = false;
    const tab = await laptop.visit(game);
    await laptop.pass(10);
    laptop.moveClock(-60);
    await laptop.pass(10, { killEachTick: true });
    expect(await laptop.left()).toBe(40 * 60);
    await laptop.visit(homework); // the rest of the time is saved for after hours
    laptop.at = Date.parse('2026-12-08T18:35:00Z'); // 19:35 for everyone else
    await laptop.sync();
    chromeOf().use(tab);
    await laptop.quiet();
    expect(chromeOf().tab(tab).cover).toMatchObject({ cover: { reason: 'outside-hours' } });
    laptop.moveClock(-120);
    await laptop.sync();
    expect(chromeOf().tab(tab).cover).toMatchObject({ cover: { reason: 'outside-hours' } });
  });
  test('put back and then right again, time is ahead until the server answers, and never behind', async () => {
    laptop.server.online = false;
    await laptop.sync();
    laptop.moveClock(-60);
    await laptop.sync();
    laptop.moveClock(60); // to the laptop this looks the same as an hour asleep, which must not undo anything
    await laptop.sync();
    expect(laptop.saved('clockOffsetMs')).toBe(60 * 60_000);
    laptop.server.online = true;
    await laptop.sync();
    expect(laptop.saved('clockOffsetMs')).toBe(0);
  });
  test('put on to tomorrow and back, today\'s time is still used', async () => {
    laptop.server.online = false;
    await laptop.visit(game);
    await laptop.pass(30);
    laptop.moveClock(24 * 60);
    await laptop.sync();
    laptop.server.online = true;
    laptop.server.clockAheadMs = -24 * 3_600_000; // the server was never fooled
    await laptop.sync();
    expect(await laptop.left()).toBeLessThanOrEqual(30 * 60);
    expect(await laptop.left()).toBeGreaterThan(28 * 60);
  });
  test('a lower total from the server for the same day is an older one', async () => {
    laptop.server.elsewhereSeconds = 1200;
    await laptop.sync();
    laptop.server.elsewhereSeconds = 600;
    await laptop.sync();
    expect(await laptop.left()).toBe(40 * 60);
  });
});

describe('stopping things', () => {
  test('time running out covers the open page without closing it, and stops new visits', async () => {
    const tab = await laptop.visit(game);
    await laptop.pass(60);
    expect(chromeOf().tab(tab)).toMatchObject({ url: game, cover: { cover: { reason: 'no-time-left', ask: 'time' } } });
    const second = await laptop.visit('https://www.bbc.co.uk/news');
    expect(chromeOf().tab(second).url).toContain('blocked.html');
    expect((await laptop.why(second)).cover?.reason).toBe('no-time-left');
    expect(chromeOf().tab(await laptop.visit(homework)).url).toBe(homework);
    expect(chromeOf().notes.filter((n) => n.includes('left today'))).toEqual(['About 10 minutes of free time left today.', 'About 5 minutes of free time left today.', 'About 1 minute of free time left today.']);
  });
  test('closing hours warn first', async () => {
    laptop.at = Date.parse('2026-12-08T19:15:00Z');
    await laptop.visit(game);
    await laptop.pass(16);
    expect(chromeOf().notes.filter((n) => n.includes('closes'))).toHaveLength(3);
  });
  test('closing time covers the page and shuts the network rules; opening time undoes both', async () => {
    laptop.at = Date.parse('2026-12-08T19:28:00Z');
    const tab = await laptop.visit(game);
    expect(chromeOf().tab(tab).cover).toBeNull();
    await laptop.pass(3);
    expect(chromeOf().tab(tab).cover).toMatchObject({ cover: { reason: 'outside-hours' } });
    expect(chromeOf().network(game)).toBe('redirect');
    laptop.at = Date.parse('2026-12-09T15:58:00Z');
    await laptop.sync();
    expect(chromeOf().network(game)).toBe('redirect');
    await laptop.pass(3);
    expect(chromeOf().tab(tab).cover).toBeNull();
    expect(chromeOf().network(game)).toBe('open');
  });
  test('network rules still hold with the worker dead', async () => {
    chromeOf().killWorker();
    expect(chromeOf().network('https://chat.example/')).toBe('redirect');
    expect(chromeOf().network(homework)).toBe('open');
    expect(chromeOf().network(help)).toBe('open');
  });
  test('an encoded address and an app\'s own navigation are caught by the cover', async () => {
    const encoded = await laptop.visit('https://www.youtube.com/%73horts/abc');
    expect(chromeOf().tab(encoded).cover).toMatchObject({ cover: { reason: 'blocked' } });
    const tab = await laptop.visit('https://www.youtube.com/watch');
    expect(chromeOf().tab(tab).cover).toBeNull();
    chromeOf().slide(tab, 'https://www.youtube.com/shorts/abc');
    await laptop.quiet();
    expect(chromeOf().tab(tab).cover).toMatchObject({ cover: { reason: 'blocked' } });
    chromeOf().slide(tab, 'https://www.youtube.com/watch');
    await laptop.quiet();
    expect(chromeOf().tab(tab).cover).toBeNull();
  });
  test('a page open before the extension gets the script; one that cannot be drawn on is moved off', async () => {
    const old = chromeOf().open('https://www.youtube.com/%73horts/old', { script: false });
    const data = chromeOf().open('data:text/html,game', { script: false, canScript: false });
    await laptop.quiet();
    expect(chromeOf().tab(old).cover).not.toBeNull();
    expect(chromeOf().tab(data).url).toContain('blocked.html');
  });
  test('sound is muted under the cover and comes back after', async () => {
    const tab = await laptop.visit(game);
    chromeOf().tab(tab).audible = true;
    laptop.server.command({ type: 'lock', until: null, note: null }, 'lock');
    await laptop.sync();
    expect(chromeOf().tab(tab).mutedInfo.muted).toBe(true);
    laptop.at += 1000;
    laptop.server.command({ type: 'unlock' }, 'unlock');
    await laptop.sync();
    expect(chromeOf().tab(tab)).toMatchObject({ cover: null, mutedInfo: { muted: false } });
  });
  test('one stop is listed once, however often we look', async () => {
    const tab = await laptop.visit('https://chat.example/room?name=private');
    await laptop.why(tab);
    await laptop.why(tab, 'https://chat.example/room?name=private');
    await laptop.pass(3);
    expect(laptop.server.blocked).toMatchObject([{ reason: 'blocked', tab: { url: 'https://chat.example/room' } }]);
  });
  test('a broken engine keeps the last network rules and says so', async () => {
    chromeOf().killWorker();
    laptop.boot(() => { throw new Error('engine fault'); });
    await laptop.quiet();
    expect(chromeOf().network('https://chat.example/')).toBe('redirect');
    expect(JSON.stringify(laptop.saved('problems'))).toContain('engine fault');
  });
});

describe('commands', () => {
  test('a command runs once though the server repeats it, across a dead worker, and is acknowledged', async () => {
    laptop.server.command({ type: 'message', text: 'Tea is ready' }, 'm1');
    const repeat = [...laptop.server.commands];
    await laptop.sync();
    chromeOf().killWorker();
    laptop.server.commands = repeat;
    laptop.boot();
    await laptop.sync();
    await laptop.sync();
    expect(chromeOf().notes.filter((n) => n.includes('Tea is ready'))).toHaveLength(1);
    expect(laptop.server.syncs.flatMap((s) => s.acks).filter((a) => a.commandId === 'm1').every((a) => a.status === 'done')).toBe(true);
    expect(laptop.server.commands).toEqual([]);
  });
  test('a lock stops homework, not help, survives a restart, and ends by itself', async () => {
    const tab = await laptop.visit(homework);
    laptop.server.command({ type: 'lock', until: new Date(laptop.at + 600_000).toISOString(), note: 'Dinner' }, 'l1');
    await laptop.sync();
    expect(chromeOf().tab(tab).cover).toMatchObject({ cover: { reason: 'locked', body: 'Dinner' } });
    expect(chromeOf().tab(await laptop.visit(help)).url).toBe(help);
    chromeOf().restartBrowser();
    laptop.server.online = false;
    laptop.boot();
    await laptop.quiet();
    expect(chromeOf().network(homework)).toBe('redirect');
    await laptop.pass(11);
    expect(chromeOf().network(homework)).toBe('open');
    expect(chromeOf().tab(tab).cover).toBeNull();
  });
  test('a lock holds and is acknowledged even if the notification fails', async () => {
    const tab = await laptop.visit(game);
    chromeOf().notesFail = true;
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    await laptop.sync();
    expect(chromeOf().tab(tab).cover).toMatchObject({ cover: { reason: 'locked' } });
    expect(laptop.server.syncs.flatMap((s) => s.acks)).toMatchObject([{ commandId: 'l1', status: 'done' }]);
    expect((await laptop.view()).problems.join()).toContain('notification');
  });
  test('an old lock arriving late does not undo a newer unlock', async () => {
    const early = new Date(laptop.at - 60_000).toISOString();
    laptop.server.command({ type: 'unlock' }, 'u');
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l', { issuedAt: early });
    await laptop.sync();
    expect((await laptop.view()).lock).toBeNull();
  });
  test('of a lock and an unlock from the same moment the lock wins, in either order', async () => {
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    laptop.server.command({ type: 'unlock' }, 'u1');
    await laptop.sync();
    expect((await laptop.view()).lock).not.toBeNull();
    laptop.at += 1000;
    laptop.server.command({ type: 'unlock' }, 'u2');
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l2');
    await laptop.sync();
    expect((await laptop.view()).lock).not.toBeNull();
    laptop.at += 1000;
    laptop.server.command({ type: 'unlock' }, 'u3');
    await laptop.sync();
    expect((await laptop.view()).lock).toBeNull();
  });
  test('an expired command is not started', async () => {
    laptop.server.command({ type: 'message', text: 'Too late' }, 'old', { expiresAt: new Date(laptop.at - 1).toISOString() });
    await laptop.sync();
    expect(chromeOf().notes.join()).not.toContain('Too late');
    expect(laptop.server.syncs.flatMap((s) => s.acks)).toMatchObject([{ commandId: 'old', status: 'expired' }]);
  });
  test('close-tab closes only the page that was meant', async () => {
    const tab = await laptop.visit(game + '?x=1');
    laptop.server.command({ type: 'close-tab', tabId: tab, url: homework }, 'c1');
    await laptop.sync();
    expect(chromeOf().tabsOpen).toHaveLength(1);
    laptop.server.command({ type: 'close-tab', tabId: tab, url: game }, 'c2');
    await laptop.sync();
    expect(chromeOf().tabsOpen).toHaveLength(0);
  });
  test('more time reopens the page at once, and counts once when the policy has it too', async () => {
    const tab = await laptop.visit(game);
    await laptop.pass(60);
    laptop.server.command({ type: 'grant', grant: time('g1', 15) }, 'c');
    await laptop.sync();
    expect(chromeOf().tab(tab).cover).toBeNull();
    laptop.server.change({ grants: [time('g1', 15)] });
    await laptop.sync();
    expect(await laptop.left()).toBe(15 * 60);
    expect(laptop.saved('extraGrants')).toEqual([]);
  });
  test('time a parent has taken back is gone', async () => {
    laptop.server.command({ type: 'grant', grant: time('g1', 15) }, 'c');
    await laptop.sync();
    expect(await laptop.left()).toBe(75 * 60);
    laptop.at += 1000;
    laptop.server.policy = { ...laptop.server.policy, version: laptop.server.policy.version + 1, issuedAt: laptop.server.time() };
    await laptop.sync();
    expect(await laptop.left()).toBe(60 * 60);
  });
  test('a server put back from a backup is believed again once a parent saves, and a stale copy is not', async () => {
    const rules = juniper.rules.filter((r) => r.id !== 'scratch');
    laptop.server.policy = { ...juniper, version: 9, issuedAt: laptop.server.time() };
    await laptop.sync();
    laptop.server.policy = { ...juniper, version: 3, rules };
    await laptop.sync();
    expect(laptop.saved('policy')).toMatchObject({ version: 9 });
    laptop.at += 1000;
    laptop.server.policy = { ...juniper, version: 4, rules, issuedAt: laptop.server.time() };
    await laptop.sync();
    expect(laptop.saved('policy')).toMatchObject({ version: 4 });
  });
  test('Chrome is not made to read the same rules again', async () => {
    const update = vi.spyOn(chrome.declarativeNetRequest, 'updateDynamicRules');
    await laptop.visit(game);
    await laptop.pass(5);
    expect(update).not.toHaveBeenCalled();
    laptop.server.change({ rules: juniper.rules.filter((r) => r.id !== 'scratch') });
    await laptop.sync();
    expect(update).toHaveBeenCalledTimes(1);
  });
  test('a changed policy reaches open pages', async () => {
    const tab = await laptop.visit(game);
    laptop.server.change({ rules: juniper.rules.filter((r) => r.id !== 'scratch') });
    await laptop.sync();
    expect(chromeOf().tab(tab).cover).toMatchObject({ cover: { reason: 'ask' } });
  });
});

describe('asking', () => {
  test('asking from the cover, offline, waits and is sent once; the answer comes back', async () => {
    const tab = await laptop.visit(game);
    await laptop.pass(60);
    laptop.server.online = false;
    const page = { tab, page: game };
    await chromeOf().ask({ kind: 'ask-from-cover' }, page);
    await laptop.quiet();
    await expect(chromeOf().ask({ kind: 'ask-from-cover' }, page)).rejects.toThrow('already asked');
    expect((await laptop.view()).asks).toMatchObject([{ state: 'waiting-to-send' }]);
    laptop.server.online = true;
    await laptop.sync();
    await laptop.sync();
    expect(laptop.server.asks).toHaveLength(1);
    laptop.server.command({ type: 'decision', decision: {
      requestId: laptop.server.asks[0]!.id, outcome: 'approved', note: 'Ten minutes then bed', grants: [time('g2', 10)], addRule: null, decidedAt: laptop.server.time(), decidedBy: 'Alex',
    } }, 'd');
    await laptop.sync();
    expect((await laptop.view()).asks[0]?.decision?.outcome).toBe('approved');
    expect(chromeOf().notes.join()).toContain('Alex said yes. Ten minutes then bed');
    expect(await laptop.left()).toBe(600);
  });
  test('a web page cannot use the messages meant for our own pages', async () => {
    const tab = await laptop.visit(game);
    await expect(chromeOf().ask({ kind: 'view' }, { tab, page: game })).rejects.toThrow('ignored');
    await expect(chromeOf().ask({ kind: 'enrol', origin: 'https://evil.example', code: 'ABCDEFGH', deviceName: '' }, { tab, page: game })).rejects.toThrow('ignored');
  });
});

describe('pictures', () => {
  const capture = async (id = 'p'): Promise<void> => { laptop.server.command({ type: 'capture-now' }, id); await laptop.sync(); };
  const answer = () => laptop.server.syncs.flatMap((s) => s.acks).at(-1);
  test('one is taken, sent, and the child told', async () => {
    await laptop.visit(game + '?secret=1');
    await capture();
    expect(laptop.server.pictures).toMatchObject([{ commandId: 'p', tab: { url: game } }]);
    expect(answer()).toMatchObject({ status: 'done' });
    expect(chromeOf().notes.join()).toContain('asked for a picture');
  });
  test('never-capture, help, browser pages and help frames get the same refusal', async () => {
    const answers = new Set<string>();
    for (const [i, url] of ['https://mail.google.com/mail', help, 'chrome://settings/'].entries()) {
      await laptop.visit(url);
      await capture('p' + i);
      const { status, detail } = answer()!;
      answers.add(status + detail);
    }
    const framed = await laptop.visit(game);
    chromeOf().tab(framed).frames = [help];
    await capture('framed');
    answers.add(answer()!.status + answer()!.detail);
    expect([...answers]).toEqual(['refusedThis page is not pictured.']);
    expect(chromeOf().captures).toBe(0);
  });
  test('moving to another page during the capture throws the picture away', async () => {
    const tab = await laptop.visit(game);
    chromeOf().duringCapture = () => { chromeOf().go(tab, help); };
    await capture();
    expect(chromeOf().captures).toBe(1);
    expect(laptop.saved('pictures') ?? []).toEqual([]);
    expect(laptop.server.pictures).toEqual([]);
  });
  test('regular pictures keep to their interval and stop when nobody is there', async () => {
    laptop.server.change({ screenshots: { mode: 'interval', everyMinutes: 5, neverCapture: [] } });
    await laptop.visit(game);
    await laptop.sync();
    await laptop.pass(11);
    expect(laptop.server.pictures).toHaveLength(3);
    chromeOf().idleState = 'idle';
    await laptop.pass(10);
    expect(laptop.server.pictures).toHaveLength(3);
  });
});

describe('away from home', () => {
  test('the last rules still apply, activity waits, and all of it arrives later', async () => {
    laptop.server.online = false;
    const tab = await laptop.visit(game);
    await laptop.pass(61, { killEachTick: true });
    expect(chromeOf().tab(tab).cover).not.toBeNull();
    expect(laptop.server.spans).toEqual([]);
    laptop.server.online = true;
    await laptop.sync();
    expect(laptop.server.spans.reduce((sum, s) => sum + s.activeSeconds, 0)).toBe(3600);
  });
  test('one malformed record is set aside and does not hold up the rest', async () => {
    laptop.server.online = false;
    for (const url of [game, homework, 'https://library.example/']) { await laptop.visit(url); await laptop.pass(1); }
    await laptop.visit('chrome://newtab/');
    laptop.server.online = true;
    laptop.server.refuseSpan = (span) => span.tab.url === homework;
    await laptop.sync();
    expect(laptop.server.spans.map((s) => s.tab.url)).toEqual([game, 'https://library.example/']);
    expect(laptop.saved<unknown[]>('quarantine')).toHaveLength(1);
    expect(laptop.saved('spans')).toEqual([]);
  });
  test('a token the server has forgotten keeps the rules on and offers setting up again', async () => {
    const good = laptop.server.token;
    laptop.server.token = 'another-token-'.padEnd(40, 'y');
    await laptop.sync();
    expect((await laptop.view()).tokenRefused).toBe(true);
    expect(chromeOf().network('https://chat.example/')).toBe('redirect');
    laptop.server.codes.add('HGFEDCBA');
    laptop.server.token = good;
    await chromeOf().ask({ kind: 'enrol', origin: 'https://home.example', code: 'HGFEDCBA', deviceName: 'Kitchen' });
    await laptop.quiet();
    expect((await laptop.view()).tokenRefused).toBe(false);
  });
});

test('setting up again takes the new server\'s rules, even if they look older', async () => {
  laptop.server.policy = { ...juniper, version: 9, issuedAt: laptop.server.time() };
  await laptop.sync();
  expect(laptop.saved('policy')).toMatchObject({ version: 9 });
  const good = laptop.server.token;
  laptop.server.token = 'another-token-'.padEnd(40, 'y');
  await laptop.sync();
  laptop.server.codes.add('HGFEDCBA');
  laptop.server.token = good;
  laptop.server.policy = { ...juniper, version: 3 }; // issued long before the one held
  await chromeOf().ask({ kind: 'enrol', origin: 'https://home.example', code: 'HGFEDCBA', deviceName: 'Kitchen' });
  await laptop.quiet();
  expect(laptop.saved('policy')).toMatchObject({ version: 3 });
});

describe('privacy', () => {
  test('a visit to a help site leaves no trace in anything sent or saved', async () => {
    await laptop.visit(game);
    await laptop.pass(1);
    const tab = await laptop.visit(help);
    chromeOf().tab(tab).title = 'Childline | Get support';
    laptop.server.command({ type: 'capture-now' }, 'p');
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l');
    laptop.server.command({ type: 'close-tab', tabId: tab, url: 'https://www.childline.org.uk/get-support/' }, 'c');
    await laptop.sync();
    await laptop.pass(6, { killEachTick: true });
    const view = await laptop.view();
    expect(view.page).toEqual({ counts: 'private', label: '' });
    expect(view.tabs.map((t) => t.url)).toEqual([game]);
    const { policy: _policy, ...rest } = chromeOf().local.kept;
    const saved = JSON.stringify([rest, chromeOf().local.writes.map(({ policy: _p, ...w }) => w), chromeOf().session.kept]);
    expect(laptop.server.sent.join() + saved + chromeOf().notes.join()).not.toMatch(/childline/i);
    expect(await laptop.left()).toBe(59 * 60);
  });
  test('queries never leave, not even as the title Chrome shows while loading', async () => {
    const tab = await laptop.visit(game + '?token=private-words');
    chromeOf().tab(tab).title = 'scratch.mit.edu/projects/1?token=private-words';
    await laptop.sync();
    await laptop.pass(6);
    expect(laptop.server.spans.length).toBeGreaterThan(0);
    expect(laptop.server.sent.join()).not.toContain('private-words');
  });
});
