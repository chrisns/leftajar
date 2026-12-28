import { ApiError } from '@leftajar/contract';
import { expect, it, onTestFinished, vi } from 'vitest';
import { signs } from '../src/sign.ts';
import { help, homework, Laptop } from './laptop.ts';

const at = (l: Laptop): number[] => l.server.minutes.map((m) => Date.parse(m.at));
const spaces = (l: Laptop): number[] => at(l).slice(1).map((t, i) => (t - at(l)[i]!) / 1000);

it('goes on sending when Chrome stops answering about the managed settings', async () => {
  const l = new Laptop();
  l.chrome.managed.kept = { serverUrl: 'https://home.example' };
  await l.joined();
  l.chrome.open(homework);
  await l.pass(1);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  onTestFinished(() => { vi.useRealTimers(); });
  l.chrome.managed.get = () => new Promise(() => undefined);
  const minutes = l.pass(3, { kill: true });
  await vi.advanceTimersByTimeAsync(60_000);
  await minutes;
  expect(l.server.minutes).toHaveLength(4);
  expect(l.saved.problems).toEqual([]);
});

it('writes no note when home does not answer, and loses nothing', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  const answers = l.server.fetch;
  Object.assign(l.server, { fetch: async () => { throw new DOMException('signal timed out', 'TimeoutError'); } });
  await l.pass(4);
  expect(l.saved.problems).toEqual([]);
  expect(l.shelf.minutes.size).toBe(4);
  Object.assign(l.server, { fetch: answers });
  await l.pass(1);
  expect(l.shelf.minutes.size).toBe(0);
});

it('joins with a typed code, takes a picture at once and then one a minute', async () => {
  const l = new Laptop();
  l.chrome.open(homework);
  await l.joined();
  await l.pass(10);
  expect(l.server.pairs).toEqual([{ code: 'ABCD2345', installId: l.saved.installId, laptopName: 'Blue laptop', version: '0.1.0' }]);
  expect(l.server.minutes).toHaveLength(11);
  expect(spaces(l).every((s) => Math.abs(s - 60) < 5)).toBe(true);
  expect(l.server.minutes[0]).toMatchObject({ otherAppInFront: false, windows: [{ pictured: true, source: { front: true }, page: { url: homework, title: 'A page' } }] });
  expect(l.gaps).toEqual([]);
  expect(l.chrome.local.accessLevel).toBe('TRUSTED_CONTEXTS');
});

it('keeps time when Chrome kills the worker between every picture', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(30, { kill: true });
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(29);
  expect(spaces(l).every((s) => Math.abs(s - 60) < 5)).toBe(true);
});

it('says asleep and locked are not in use, and starts again within a minute, with no burst', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(3);
  l.server.gaps.clear();
  const before = l.server.minutes.length;
  l.chrome.idle = 'locked';
  await l.sleep(45);
  await l.pass(5);
  expect(l.server.minutes).toHaveLength(before);
  expect(l.gaps).toHaveLength(1);
  const asleep = [...l.server.gaps.values()][0]!;
  expect(asleep.reason).toBe('not-in-use');
  expect(Date.parse(asleep.from)).toBeCloseTo(at(l).at(-1)! + 60_000, -4);
  l.chrome.idle = 'active';
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(before + 1);
});

it('does not explain time when the browser was shut, and carries on after a restart', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(2);
  l.server.gaps.clear();
  const before = l.server.minutes.length;
  l.chrome.restartBrowser();
  l.time += 3 * 3_600_000;
  l.chrome.alarm = null; // Chrome may keep it or not
  l.boot();
  l.chrome.events.onStartup.emit();
  await l.worker.settled();
  await l.pass(2);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 2);
  expect(l.gaps).toEqual([]);
});

it('puts back a timer that was lost or left hours away, and does not call that time sleep', async () => {
  for (const breakIt of [(l: Laptop) => { l.chrome.alarm = null; }, (l: Laptop) => { l.chrome.alarm!.scheduledTime += 5 * 3_600_000; }]) {
    const l = await new Laptop().joined();
    const tab = l.chrome.open(homework);
    await l.pass(2);
    l.server.gaps.clear();
    const before = l.server.minutes.length;
    breakIt(l);
    l.time += 20 * 60_000;
    l.chrome.killWorker();
    l.boot();
    l.chrome.events.onActivated.emit({ tabId: tab.id });
    await l.worker.settled();
    await l.pass(1);
    expect(l.server.minutes.length).toBeGreaterThan(before);
    expect(l.gaps).toEqual([]);
  }
});

it('admits it when the worker is stopped halfway through a minute', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.server.gaps.clear();
  l.chrome.capture = () => new Promise(() => undefined);
  l.time = l.chrome.alarm!.scheduledTime;
  l.chrome.alarm!.scheduledTime += 60_000;
  l.chrome.events.onAlarm.emit({ name: 'minute' });
  await new Promise((done) => { setTimeout(done, 50); });
  l.chrome.killWorker();
  l.chrome.capture = async () => 'QUJD';
  l.boot();
  await l.pass(1.5);
  expect(l.gaps).toEqual(['failed 1']);
});

it('keeps picturing a film nobody touches, and stops when nothing is happening', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open('https://video.example/film', { playing: true });
  l.chrome.idle = 'idle';
  await l.pass(5);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(5);
  tab.page.playing = false;
  tab.audible = true;
  const before = l.server.minutes.length;
  await l.pass(3);
  expect(l.server.minutes).toHaveLength(before + 3);
  tab.audible = false;
  l.server.gaps.clear();
  await l.pass(20);
  expect(l.server.minutes).toHaveLength(before + 3);
  expect(l.gaps).toEqual(['not-in-use 20']);
});

it('pictures every window on show, front first, inside the limit of two a second', async () => {
  const l = await new Laptop().joined();
  l.chrome.open('https://covered.example/');
  l.chrome.open('https://left.example/', {}, { width: 683 });
  l.chrome.open('https://right.example/', {}, { left: 683, width: 683 });
  l.chrome.open('https://minimised.example/', {}, { state: 'minimized' });
  l.chrome.open('https://otherdesk.example/', { hidden: true });
  l.chrome.focus(l.chrome.windows[1]!.id);
  await l.pass(1);
  const last = l.server.minutes.at(-1)!;
  expect(last.windows.map((w) => (w.pictured ? [w.page.url, w.source.front] : null))).toEqual([['https://left.example/', true], ['https://right.example/', false]]);
  expect(l.saved.problems).toEqual([]);

  for (let i = 0; i < 10; i += 1) l.chrome.open(`https://small${i}.example/`, {}, { left: i * 130, width: 120, height: 200 });
  await l.pass(1);
  const busy = l.server.minutes.at(-1)!;
  expect(busy.windows.filter((w) => w.pictured)).toHaveLength(8);
  expect(busy.windows.length).toBeGreaterThanOrEqual(12);
  expect(l.saved.problems).toEqual([]);
});

it('lists the unseen half of a split window, whatever it holds', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  tab.splitViewId = 7;
  l.chrome.tabs.push({ ...structuredClone(tab), id: 999, active: false, url: help });
  await l.pass(1);
  expect(l.server.minutes.at(-1)!.windows.map((w) => w.pictured)).toEqual([true, false]);
  expect(l.server.sent.join()).not.toContain('childline');
});

it('cannot be told apart: help site, help frame, new tab, bank, sign-in, password box and a page we cannot look inside', async () => {
  const kinds: [string, { frames?: string[]; password?: boolean; canLook?: boolean }][] = [
    [help, {}], ['https://school.example/', { frames: [help] }], ['chrome://newtab/', {}], ['https://www.barclays.co.uk/', {}],
    ['https://accounts.google.com/v3/signin', {}], ['https://game.example/join', { password: true }], ['https://odd.example/', { canLook: false }],
  ];
  const everything: string[] = [];
  for (const [url, page] of kinds) {
    const l = await new Laptop().joined();
    l.server.sent = [];
    l.server.gaps.clear();
    const start = l.time;
    l.chrome.open(url, page);
    await l.pass(5);
    // Everything sent and everything saved, with the parts that differ by chance taken out.
    const text = JSON.stringify([l.server.sent, l.chrome.local.kept, l.chrome.session.kept, [...l.shelf.kept.values()]])
      .replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, 'id').replace(/(id){2}/g, 'token');
    everything.push(text);
    expect(text, url).not.toMatch(/childline|barclays|google|game\.example|odd\.example|newtab/);
    expect(l.gaps, url).toEqual(['not-pictured 5']);
    expect(l.server.minutes).toEqual([]);
    expect(l.chrome.captures).toEqual([]);
    expect(l.server.heartbeats.some((h) => h.picturesFailing)).toBe(false);
    expect(l.time - start).toBe(5 * 60_000);
  }
  expect(new Set(everything).size).toBe(1);
});

it('says nothing about a help window beside an ordinary one', async () => {
  const seen = [];
  for (const beside of [help, 'chrome://newtab/']) {
    const l = await new Laptop().joined();
    l.chrome.open(homework, {}, { width: 683 });
    l.chrome.open(beside, {}, { left: 683, width: 683 });
    await l.pass(1);
    seen.push(l.server.minutes.at(-1)!.windows.map(({ pictured, source }) => ({ pictured, source })));
  }
  expect(seen[0]).toEqual(seen[1]);
  expect(seen[0]).toMatchObject([{ pictured: false, source: { front: true } }, { pictured: true }]);
});

it('throws a picture away if the page changed while it was taken', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  for (const change of [() => { tab.url = help; }, () => { tab.page.password = true; }, () => { tab.page.frames = [help]; }, () => { tab.pendingUrl = help; }, () => { tab.url = homework + '?tab=2'; }]) {
    Object.assign(tab, { url: homework });
    delete tab.pendingUrl;
    Object.assign(tab.page, { password: false, frames: [] });
    const before = l.server.minutes.length;
    l.chrome.capture = async () => { change(); return 'QUJD'; };
    await l.pass(1);
    expect(l.server.minutes).toHaveLength(before);
  }
  expect(l.server.sent.join()).not.toContain('childline');
  expect(l.saved.problems).toEqual([]);
});

it('waits once for a page that has only just appeared', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  l.time = l.chrome.alarm!.scheduledTime;
  l.chrome.events.onCommitted.emit({ tabId: tab.id, frameId: 0 });
  await l.ring();
  expect(Date.parse(l.server.minutes.at(-1)!.windows.map((w) => (w.pictured ? w.picture.takenAt : ''))[0]!) - at(l).at(-1)!).toBe(3000);
  tab.page.ready = false;
  const before = l.server.minutes.length;
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(before);
});

it('notes when only an Android app was in use, or was in front', async () => {
  const l = await new Laptop().joined();
  await l.pass(2);
  expect(l.gaps).toEqual(['other-app 3']); // one gap, grown each minute
  l.chrome.open(homework);
  l.chrome.focus(null);
  await l.pass(1);
  expect(l.server.minutes.at(-1)).toMatchObject({ otherAppInFront: true, windows: [{ source: { front: false } }] });
});

it('reports failure on ordinary pages after ten minutes, and gives up on a stuck picture', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.server.gaps.clear();
  l.chrome.capture = async () => { throw new Error('Taking screenshots of ' + homework + ' has been disabled'); };
  await l.pass(10);
  expect(l.gaps).toEqual(['failed 10']);
  expect(l.chrome.badge).toBe('!');
  expect(l.chrome.title).toBe(signs.bad);
  await l.pass(1);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
  expect(JSON.stringify(l.saved.problems)).not.toContain('docs.google');
  l.chrome.capture = () => new Promise(() => undefined);
  await l.pass(1); // takes a real five seconds
  l.chrome.capture = async () => 'QUJD';
  await l.pass(2);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(false);
  expect(l.chrome.badge).toBe('');
});

it('still reports in, says pictures are failing and hears of updates when its database is broken', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.shelf = new Proxy(l.shelf, { get: () => async () => { throw new Error('The database would not open'); } });
  l.chrome.killWorker();
  l.boot();
  l.server.heartbeats = [];
  l.server.newestVersion = '0.1.1';
  await l.pass(12);
  expect(l.server.heartbeats.length).toBeGreaterThanOrEqual(11);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
  expect(l.chrome.badge).toBe('!');
  expect(l.chrome.updateChecks).toHaveLength(1);
});

it('keeps everything while offline and sends it later with its true times, oldest first', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.online = false;
  const before = l.server.minutes.length;
  await l.pass(120, { kill: true });
  expect(l.server.minutes).toHaveLength(before);
  l.online = true;
  await l.pass(2);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 121);
  expect(spaces(l).every((s) => Math.abs(s - 60) < 5)).toBe(true);
  expect(l.server.heartbeats.some((h) => h.waiting >= 119)).toBe(true);
  expect(l.saved.problems).toEqual([]);
});

it('drops the oldest when full and says so', async () => {
  const l = await new Laptop().joined();
  l.shelf.limits = { ...l.shelf.limits, pictures: 5 };
  l.chrome.open(homework);
  l.online = false;
  await l.pass(8);
  l.online = true;
  l.server.gaps.clear();
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(5);
  expect(l.gaps.filter((g) => g === 'no-room 1')).toHaveLength(4);
  l.shelf.full = true;
  await l.pass(1);
  expect(l.gaps.filter((g) => g.startsWith('no-room'))).toHaveLength(5);
});

it('drops one the server can never take, and is not held up by one that keeps failing', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(4);
  l.online = true;
  const [first, second] = [...l.shelf.minutes.keys()];
  l.server.refuse = (m) => (m.id === first ? new ApiError('bad-request', 'No') : m.id === second ? new ApiError('internal', 'Broke') : null);
  await l.pass(2);
  expect(l.gaps).toContain('failed 1');
  expect([...l.shelf.minutes.keys()]).toEqual([second]);
  l.server.refuse = () => null;
  await l.pass(1);
  expect(l.shelf.minutes.size).toBe(0);
  expect(JSON.stringify(l.saved.problems)).not.toContain('docs.google');
});

it('drops a saved minute this version cannot read', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(2);
  Object.assign([...l.shelf.minutes.values()][0]!.minute, { windows: 'from another age' });
  l.online = true;
  await l.pass(2); // the gap it leaves goes a minute later
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.gaps).toContain('failed 1');
});

it('corrects a wrong clock', async () => {
  const l = new Laptop();
  l.wrongBy = -7 * 3_600_000;
  l.chrome.open(homework);
  await l.joined();
  await l.pass(3);
  expect(Math.abs(at(l).at(-1)! - l.time)).toBeLessThan(65_000);
});

it('keeps pictures when the server forgets it, and sends them after joining again', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  l.server.places[0]!.token = 'gone';
  await l.pass(3);
  expect(l.chrome.title).toBe(signs.bad);
  l.server.codes.set('NEWC2345', 'juniper');
  expect(await l.chrome.join({ code: 'NEWC2345' })).toEqual({ ok: true });
  await l.worker.settled();
  await l.pass(1);
  expect(l.server.places).toHaveLength(1);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 4);
});

it("never sends one child's pictures as another's", async () => {
  const l = await new Laptop().joined();
  l.chrome.open('https://juniper-only.example/');
  l.online = false;
  await l.pass(3);
  l.online = true;
  l.server.places[0]!.token = 'gone';
  await l.pass(1);
  expect(await l.chrome.join({ code: 'WXYZ6789' })).toEqual({ ok: true });
  l.chrome.tabs[0]!.url = 'https://rowan-only.example/';
  await l.worker.settled();
  await l.pass(2);
  const rowans = l.server.minutes.filter((m) => m.deviceId === 'laptop-2');
  expect(rowans.length).toBeGreaterThan(0);
  expect(JSON.stringify(rowans)).not.toContain('juniper-only');
});

it('refuses to join badly, twice, or for a web page', async () => {
  const l = new Laptop();
  l.boot();
  const said = async (message: object, from?: string): Promise<string> => { const r = await l.chrome.join(message, from); return r === 'ignored' ? r : r.ok ? 'ok' : r.message; };
  expect(await said({}, 'https://game.example/')).toBe('ignored');
  expect(await said({ address: 'http://home.example' })).toContain('https');
  expect(await said({ code: 'short' })).toContain('8 letters');
  expect(await said({ code: 'BADC2345' })).toContain('did not work');
  l.online = false;
  expect(await said({})).toContain('did not answer');
  l.online = true;
  expect(l.chrome.title).toBe(signs.new);
  expect(await said({})).toBe('ok');
  expect(await said({ code: 'WXYZ6789' })).toContain('already joined');
});

it('uses the managed address over a typed one, at once if it moves', async () => {
  const l = new Laptop();
  l.chrome.managed.kept = { serverUrl: 'https://managed.example/' };
  const origins = new Set<string>();
  const { fetch } = l.server;
  Object.assign(l.server, { fetch: (r: Request) => { origins.add(new URL(r.url).origin); return fetch(r); } });
  l.boot();
  expect(await l.chrome.join({ address: 'https://typed.example' })).toEqual({ ok: true });
  await l.worker.settled();
  expect([...origins]).toEqual(['https://managed.example']);
  l.chrome.managed.kept = { serverUrl: 'https://moved.example' };
  await l.pass(1);
  expect([...origins]).toEqual(['https://managed.example', 'https://moved.example']);
});

it('shows the same sign for every page left out', async () => {
  const l = await new Laptop().joined();
  for (const [url, sign] of [[homework, 'on'], [help, 'off'], ['chrome://settings/', 'off'], ['https://monzo.com/', 'off']] as const) {
    const tab = l.chrome.open(url);
    l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
    await l.worker.settled();
    expect(l.chrome.tabSigns.get(tab.id), url).toBe(sign);
  }
});

it('opens the setup page once when installed, even with no window', async () => {
  const l = new Laptop();
  l.boot();
  l.chrome.events.onInstalled.emit({ reason: 'install' });
  await l.worker.settled();
  expect(l.chrome.tabs.map((t) => t.url)).toEqual(['chrome-extension://fake/setup.html']);
  l.chrome.restartExtension('0.1.1');
  l.boot();
  l.chrome.events.onInstalled.emit({ reason: 'update' });
  await l.worker.settled();
  expect(l.chrome.tabs).toHaveLength(1);
});
