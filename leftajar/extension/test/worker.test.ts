import { ApiError } from '@leftajar/contract';
import { expect, it, onTestFinished, vi } from 'vitest';
import { signs } from '../src/sign.ts';
import { help, homework, Laptop, moment } from './laptop.ts';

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

it.each([['is missing', {}], ['is blank', { serverUrl: '' }]])('goes on sending when the managed address %s', async (_, settings) => {
  const l = new Laptop();
  l.chrome.managed.kept = { serverUrl: 'https://home.example' };
  await l.joined();
  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  l.chrome.managed.kept = settings;
  await l.pass(2, { kill: true });
  expect(l.saved.problems).toEqual([]);
  expect(l.server.minutes).toHaveLength(before + 2);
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

it('leaves one note, at its newest time, for a fault that goes on for half an hour, and keeps the first cause', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.chrome.capture = async () => { throw new Error('No graphics'); };
  await l.pass(1);
  l.chrome.capture = async () => 'QUJD';
  Object.assign(l.server, { fetch: async () => new Response('Bad gateway', { status: 502 }) });
  await l.pass(30, { kill: true });
  expect(l.saved.problems.map((p) => p.what)).toEqual([expect.stringContaining('could not take a picture'), expect.stringContaining('502')]);
  expect(l.time - l.saved.problems[1]!.at).toBeLessThan(60_000);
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

it('leaves one note for each fault when two take turns for half an hour, at its newest time, and keeps the first cause', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.chrome.capture = async () => { throw new Error('No graphics'); };
  await l.pass(1);
  l.chrome.capture = async () => 'QUJD';
  let turn = 0;
  Object.assign(l.server, { fetch: async () => new Response('Not our server', { status: turn++ % 2 ? 502 : 503 }) });
  await l.pass(30, { kill: true });
  const notes = l.saved.problems.map((p) => p.what);
  expect(notes).toHaveLength(3);
  expect(notes[0]).toContain('could not take a picture');
  expect(notes.slice(1).map((n) => /HTTP (\d+)/.exec(n)?.[1]).toSorted()).toEqual(['502', '503']);
  expect(l.time - l.saved.problems[2]!.at).toBeLessThan(60_000);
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

it('calls no more than a day of a jump not in use, since it may be the clock put right', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(3);
  l.server.gaps.clear();
  const before = l.server.minutes.length;
  const jumped = l.now();
  l.online = false;
  l.wrongBy = 3 * 24 * 3_600_000;
  l.chrome.alarm!.scheduledTime = l.now(); // it was due long ago, so it rings at once
  await l.ring();
  await l.pass(2);
  const [gap, ...more] = [...l.shelf.kept.values()].map((kept) => kept.gap);
  expect(more).toEqual([]);
  expect(gap!.reason).toBe('not-in-use');
  expect(Math.abs(Date.parse(gap!.from) - jumped)).toBeLessThan(65_000);
  expect(Date.parse(gap!.to) - Date.parse(gap!.from)).toBe(24 * 3_600_000);
  expect(l.shelf.minutes.size).toBe(3);
  expect(l.server.minutes).toHaveLength(before);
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
    l.chrome.events.onActivated.emit({ tabId: tab.id, windowId: tab.windowId });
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
  const asked = vi.spyOn(l.chrome.api.tabs, 'captureVisibleTab');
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
  expect(asked).toHaveBeenCalledTimes(l.chrome.captures.length); // Chrome refused none, so none was asked for twice
});

it('lets the windows take turns when more than eight are on show, with the one in use in every minute', async () => {
  const l = await new Laptop().joined();
  const small = (i: number) => ({ left: (i % 10) * 130, top: Math.floor(i / 10) * 220, width: 120, height: 200 });
  for (let i = 0; i < 20; i += 1) l.chrome.open(i === 5 ? help : `https://small${i}.example/`, {}, small(i));
  l.server.sent = [];
  const before = l.server.minutes.length;
  await l.pass(3);
  const minutes = l.server.minutes.slice(before);
  const pictured = minutes.map((m) => m.windows.flatMap((w) => (w.pictured ? [w.page.url] : [])));
  expect(pictured.map((p) => p.length)).toEqual([8, 8, 8]);
  for (const m of minutes) {
    expect(m.windows).toHaveLength(20);
    expect(m.windows[0]).toMatchObject({ pictured: true, source: { front: true }, page: { url: 'https://small19.example/' } });
    // The order still says which is on top, whoever's turn it is.
    expect(m.windows.map((w) => w.source.windowId)).toEqual(minutes[0]!.windows.map((w) => w.source.windowId));
  }
  // 18 others that may be pictured, seven a minute: none has waited longer than three.
  expect(new Set(pictured.flat()).size).toBe(19);
  expect(l.server.sent.join()).not.toContain('childline');
  expect(l.saved.problems).toEqual([]);
});

it('waits and tries again when Chrome says pictures are coming too fast', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  const used = { windowId: 0, at: l.chrome.alarm!.scheduledTime };
  l.chrome.captures.push(used, used); // both of that second's pictures
  const asked = vi.spyOn(l.chrome.api.tabs, 'captureVisibleTab');
  await l.pass(1);
  expect(asked).toHaveBeenCalledTimes(2);
  expect(l.server.minutes.map((m) => m.windows.map((w) => w.pictured))).toEqual([[true]]);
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

it('puts each half of a split window in its own place, whichever is in use and whatever the other holds', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework, {}, { left: 10, top: 20, width: 1366, height: 700 });
  tab.splitViewId = 7;
  const other = { ...structuredClone(tab), id: 999, active: false, url: help };
  l.chrome.tabs.push(other);
  // An ordinary tab behind them, so the other half must be found by its split and not by being unused.
  l.chrome.behind(tab, 'https://spare.example/');
  const areas = async (used: object, unused: object): Promise<unknown> => {
    Object.assign(tab, used);
    Object.assign(other, unused);
    await l.pass(1);
    return l.server.minutes.at(-1)!.windows.map(({ pictured, source: { windowId, front, area } }) => [pictured, front, windowId === tab.windowId, area.left, area.top, area.width, area.height]);
  };
  const half = (height: number, width: number, index: number): object => ({ height, width, index });
  // Side by side, the one in use on the left and then on the right.
  expect(await areas(half(610, 600, 0), half(610, 766, 1))).toEqual([[true, true, true, 10, 20, 600, 700], [false, false, true, 610, 20, 766, 700]]);
  expect(await areas(half(610, 766, 1), half(610, 600, 0))).toEqual([[true, true, true, 610, 20, 766, 700], [false, false, true, 10, 20, 600, 700]]);
  // One above the other. Chrome's own bars, 90 high here, are above the top half and belong to it.
  expect(await areas(half(305, 1366, 0), half(305, 1366, 1))).toEqual([[true, true, true, 10, 20, 1366, 395], [false, false, true, 10, 415, 1366, 305]]);
  expect(await areas(half(305, 1366, 1), half(305, 1366, 0))).toEqual([[true, true, true, 10, 415, 1366, 305], [false, false, true, 10, 20, 1366, 395]]);
  // No sizes, or sizes that cannot be right: both get the whole window, as before.
  const whole = [[true, true, true, 10, 20, 1366, 700], [false, false, true, 10, 20, 1366, 700]];
  expect(await areas({ width: undefined, height: undefined }, half(305, 1366, 0))).toEqual(whole);
  expect(await areas(half(900, 1366, 0), half(900, 1366, 1))).toEqual(whole);
  expect(l.server.sent.join()).not.toMatch(/childline|spare/);
});

it('cannot be told apart: help site, help frame, new tab, bank, sign-in, password box and a page we cannot look inside', async () => {
  const kinds: [string, { frames?: string[]; password?: boolean; canLook?: boolean }, string?][] = [
    [help, {}], ['https://school.example/', { frames: [help] }], ['chrome://newtab/', {}], ['https://www.barclays.co.uk/', {}],
    ['https://accounts.google.com/v3/signin', {}], ['https://www.google.com/search?q=childline', {}, 'childline - Google Search'], ['https://home.example/', {}],
    ['https://www-childline-org-uk.translate.goog/', {}], ['https://school.example/#/login', {}], ['https://game.example/join', { password: true }], ['https://odd.example/', { canLook: false }],
  ];
  const everything: string[] = [];
  for (const [url, page, title] of kinds) {
    const l = await new Laptop().joined();
    l.server.sent = [];
    l.server.gaps.clear();
    const start = l.time;
    l.chrome.open(url, page).title = title ?? 'A page';
    await l.pass(5);
    const text = traces(l);
    everything.push(text);
    expect(text, url).not.toMatch(/childline|barclays|google|game\.example|odd\.example|school|newtab/);
    expect(l.gaps, url).toEqual(['not-pictured 5']);
    expect(l.server.minutes).toEqual([]);
    expect(l.chrome.captures).toEqual([]);
    expect(l.server.heartbeats.some((h) => h.picturesFailing)).toBe(false);
    expect(l.time - start).toBe(5 * 60_000);
    l.chrome.open(homework); // An ordinary page is pictured straight after, or no picture above would prove nothing.
    await l.pass(2);
    expect(l.server.minutes.length, url).toBeGreaterThan(0);
  }
  expect(new Set(everything).size).toBe(1);
});

/**
 * All that was sent or is held on the laptop, with the parts that differ by chance taken out. The one number left out counts
 * minutes that Chrome refused us an ordinary page. It is of no page in particular, and stays on the laptop.
 */
const traces = (l: Laptop): string => JSON.stringify([l.server.sent, { ...l.chrome.local.kept, blindMinutes: null }, l.chrome.session.kept, [...l.shelf.kept.values()], [...l.shelf.minutes.values()]])
  .replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, 'id').replace(/(id){2}/g, 'token');

it('says nothing about a help window beside an ordinary one, sent or waiting to be', async () => {
  const seen = [];
  for (const beside of [help, 'chrome://newtab/', 'https://www.barclays.co.uk/']) {
    const l = await new Laptop().joined();
    l.server.sent = [];
    l.chrome.open(homework, {}, { width: 683 });
    l.chrome.open(beside, {}, { left: 683, width: 683 });
    await l.pass(2);
    expect(l.server.minutes.at(-1)!.windows).toMatchObject([{ pictured: false, source: { front: true } }, { pictured: true }]);
    l.online = false;
    await l.pass(3);
    expect(l.shelf.minutes.size).toBe(3);
    seen.push(traces(l));
  }
  expect(seen[0]).not.toMatch(/childline|barclays/);
  expect(new Set(seen).size).toBe(1);
});

it('throws a picture away if the page changed while it was taken', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  let moves = 0;
  for (const change of [() => { tab.url = help; }, () => { tab.page.password = true; }, () => { tab.page.frames = [help]; }, () => { tab.pendingUrl = help; }]) {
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

  // Between two ordinary pages it tries once more, and if the page is still moving it lets it go. That is no fault: see promises.test.ts.
  Object.assign(tab, { url: homework });
  delete tab.pendingUrl;
  l.chrome.capture = async () => { if ((moves += 1) === 1) tab.url = homework + '?tab=2'; return 'QUJD'; };
  l.server.gaps.clear();
  const before = l.server.minutes.length;
  await l.pass(1);
  expect([moves, l.server.minutes.length - before]).toEqual([2, 1]);
  l.chrome.capture = async () => { tab.url = homework + '#' + (moves += 1); return 'QUJD'; };
  await l.pass(10);
  expect(l.gaps).toEqual(['not-pictured 10']);
  await l.pass(1);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(false);
});

it('loses only the window whose page never stops changing its address, and tells of it as of a help site', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework, {}, { width: 683 });
  const restless = l.chrome.open('https://restless.example/', {}, { left: 683, width: 683 });
  let n = 0;
  l.chrome.capture = async (tab) => { if (tab.id === restless.id) restless.url = 'https://restless.example/' + (n += 1); return 'QUJD'; };
  await l.pass(3);
  const moving = l.server.minutes.slice(-3).map((m) => m.windows);
  expect(moving.map((windows) => windows.map((w) => w.pictured))).toEqual(Array(3).fill([false, true]));
  restless.url = help;
  await l.pass(1);
  expect(moving.map(([w]) => w)).toEqual(Array(3).fill(l.server.minutes.at(-1)!.windows[0]));
  expect(traces(l)).not.toMatch(/restless|childline/);
});

it('leaves out an ordinary page with a password box on show in a frame from another site', async () => {
  const l = await new Laptop().joined();
  const frame = 'https://accounts.google.com/box';
  const tab = l.chrome.open('https://club.example/', { frames: [frame] });
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(1); // the frame alone does not stop it: Google Docs has one, with no box on show
  l.server.gaps.clear();
  tab.page.inFrames = { [frame]: { password: true } };
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(1);
  expect(l.gaps).toEqual(['not-pictured 1']);
});

it('leaves out an ordinary page with a bank on show inside it, but not for one out of sight', async () => {
  const l = await new Laptop().joined();
  const frame = 'https://www.barclays.co.uk/x';
  const tab = l.chrome.open('https://shop.example/', { frames: ['about:blank', frame] });
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(1);
  l.server.gaps.clear();
  tab.page.inFrames = { [frame]: { onShow: true } };
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(1);
  expect(l.gaps).toEqual(['not-pictured 1']);
  expect(l.server.sent.join()).not.toContain('barclays');
  expect(l.saved.blindMinutes).toBe(0);
});

it('sends every window when one of them has a very long address', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework, {}, { width: 683 });
  const start = 'https://a.example/';
  l.chrome.open(start + 'a'.repeat(1997 - start.length) + '/..x', {}, { left: 683, width: 683 });
  l.server.gaps.clear();
  await l.pass(5);
  expect(l.gaps).toEqual([]);
  expect(l.server.minutes.slice(-5).map((m) => m.windows.filter((w) => w.pictured).length)).toEqual([2, 2, 2, 2, 2]);
  expect(l.saved.problems).toEqual([]);
});

it('leaves a page that never settles as not pictured, and never calls it a failure', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework, { ready: false });
  l.server.gaps.clear();
  await l.pass(12);
  expect(l.gaps).toEqual(['not-pictured 12']);
  expect(l.chrome.captures).toEqual([]);
  expect(l.server.heartbeats.some((h) => h.picturesFailing)).toBe(false);
  expect([l.chrome.badge, l.saved.problems]).toEqual(['', []]);
});

it('leaves out a page behind a full size new tab', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework, { hidden: true });
  l.chrome.open('chrome://newtab/');
  l.server.gaps.clear();
  l.server.sent = [];
  await l.pass(3);
  expect(l.server.minutes).toEqual([]);
  expect(l.chrome.captures).toEqual([]);
  expect(l.gaps).toEqual(['not-pictured 3']);
  expect(l.server.sent.join()).not.toContain('docs.google');
});

it('waits once for a page that has only just appeared', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  l.time = l.chrome.alarm!.scheduledTime;
  l.chrome.events.onCommitted.emit({ tabId: tab.id, frameId: 0, url: homework });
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
  // The child may be the only one who sees it. An offer, not a duty: the fault is ours.
  expect(l.chrome.title).toMatch(/not your fault\. You can tell a grown-up\.$/);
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

it('tells somebody when Chrome has let it look inside no ordinary page for half an hour, and one picture clears it', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework, { canLook: false });
  const told = (): unknown => [l.chrome.badge, l.chrome.title, l.server.heartbeats.at(-1)!.picturesFailing];
  await l.pass(29);
  expect(told()).toEqual(['', signs.on, false]);
  await l.pass(1, { kill: true });
  expect(told()).toEqual(['!', signs.bad, true]);
  // Still the one reason, and nothing that says why.
  expect(l.gaps).toContain('not-pictured 30');
  expect(l.server.sent.join()).not.toMatch(/blind|docs\.google/);
  expect(l.saved.problems).toEqual([]);
  tab.page.canLook = true;
  await l.pass(1);
  expect(told()).toEqual(['', signs.on, false]);
});

it('says so too when Chrome will not list the frames of a page', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.chrome.api.webNavigation.getAllFrames = async () => { throw new Error('Not allowed'); };
  await l.pass(30);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
});

it('never raises that alarm for a page it leaves out, whether or not Chrome lets it look', async () => {
  for (const canLook of [true, false]) {
    for (const [url, page, title, pendingUrl] of [
      [help, {}], ['https://school.example/', { frames: [help] }], ['chrome://newtab/', {}], ['https://www.barclays.co.uk/', {}], ['https://accounts.google.com/v3/signin', {}],
      ['https://home.example/', {}], ['https://www.google.com/search?q=xyz', {}, 'childline - Google Search'], [homework, {}, 'A page', help],
      ['https://meet.google.com/abc-defg-hij', {}], ['https://www.iwf.org.uk/', {}], ['https://www.bing.com/search?q=childline', {}],
    ] as [string, object, string?, string?][]) {
      const l = await new Laptop().joined();
      Object.assign(l.chrome.open(url, { ...page, canLook }), { title: title ?? 'A page', ...(pendingUrl && { pendingUrl }) });
      await l.pass(125);
      expect([l.chrome.badge, l.server.heartbeats.some((h) => h.picturesFailing), l.server.minutes.length, l.saved.blindMinutes], url).toEqual(['', false, 0, 0]);
    }
  }
});

it('counts a password box for nothing, and a help frame that only the look inside found', async () => {
  const l = await new Laptop().joined();
  l.chrome.open('https://game.example/join', { password: true });
  l.chrome.api.webNavigation.getAllFrames = async () => { throw new Error('Not allowed'); };
  await l.pass(35);
  expect(l.saved.blindMinutes).toBe(0);
  l.chrome.tabs[0]!.page.password = false;
  const look = l.chrome.api.scripting.executeScript;
  l.chrome.api.scripting.executeScript = async (wanted) => {
    const [main] = await look(wanted);
    return [main!, { frameId: 1, result: { ...main!.result as object, url: help } }];
  };
  await l.pass(35);
  expect(l.saved.blindMinutes).toBe(0);
});

it('neither adds an hour on a help site to those minutes nor lets it clear them', async () => {
  const l = await new Laptop().joined();
  const failing = (): boolean => l.server.heartbeats.at(-1)!.picturesFailing;
  const tab = l.chrome.open(homework, { canLook: false });
  await l.pass(20);
  tab.url = help;
  await l.pass(60);
  tab.url = homework;
  await l.pass(9);
  expect(failing()).toBe(false);
  await l.pass(1);
  expect(failing()).toBe(true);
});

it('goes on with pictures, heartbeats and updates when Chrome refuses to draw the sign, or never answers', async () => {
  const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  onTestFinished(() => { warned.mockRestore(); });
  for (const broken of [async () => { throw new Error('Not allowed'); }, () => new Promise<never>(() => undefined)]) {
    const l = await new Laptop().joined();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    onTestFinished(() => { vi.useRealTimers(); });
    l.chrome.open(homework);
    l.chrome.api.action.setTitle = broken;
    l.server.heartbeats = [];
    l.server.newestVersion = '0.1.1';
    const five = l.pass(5, { kill: true });
    await vi.advanceTimersByTimeAsync(60_000);
    await five;
    expect([l.server.minutes.length, l.server.heartbeats.length, l.chrome.updateChecks.length]).toEqual([5, 5, 1]);
    vi.useRealTimers();
  }
});

it('says which Chrome it runs, and only the first number', async () => {
  onTestFinished(() => { vi.unstubAllGlobals(); });
  const l = await new Laptop().joined();
  vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36' });
  await l.pass(1);
  expect(l.server.heartbeats.at(-1)!.chrome).toBe('158');
  vi.stubGlobal('navigator', { userAgent: 'something new' });
  await l.pass(1);
  expect(l.server.heartbeats.at(-1)).not.toHaveProperty('chrome');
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

it('comes home after a fortnight away still joined, and sends the last week at its true times', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.online = false;
  l.server.minutes = [];
  const left = l.time;
  for (let day = 0; day < 14; day += 1) { await l.pass(120, { kill: day % 7 === 3 }); await l.sleep(22 * 60); }
  const back = l.time;
  l.online = true;
  await l.pass(2);
  const week = 7 * 86_400_000;
  const old = at(l).filter((t) => t < back);
  expect(old.length).toBeGreaterThanOrEqual(840);
  expect(old.length).toBeLessThan(860);
  expect(old[0]! - left).toBeGreaterThanOrEqual(week - 60_000);
  expect(old).toEqual(old.toSorted((a, b) => a - b));
  expect(new Set(old.map((t) => new Date(t).getUTCDate())).size).toBe(7);
  expect(l.shelf.minutes.size).toBeLessThanOrEqual(1);
  expect(l.server.heartbeats.at(-1)!.waiting).toBeLessThanOrEqual(1);
  expect([l.chrome.badge, l.saved.refused]).toEqual(['', false]);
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

it('keeps what the server refuses, and is not held up by it', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(4);
  l.online = true;
  const [first, second] = [...l.shelf.minutes.keys()];
  l.server.refuse = (m) => (m.id === first ? new ApiError('bad-request', 'No') : m.id === second ? new ApiError('internal', 'Broke') : null);
  await l.pass(20);
  expect([...l.shelf.minutes.keys()]).toEqual([first, second]);
  expect(l.server.minutes).toHaveLength(22);
  expect(l.saved.problems.length).toBeLessThan(3);
  l.server.refuse = () => null;
  await l.pass(1);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.server.minutes).toHaveLength(25);
  expect(l.gaps.filter((g) => g.startsWith('failed'))).toEqual([]);
  expect(JSON.stringify(l.saved.problems)).not.toContain('docs.google');
});

it('loses nothing to a bad server, even what has waited three days', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(5);
  const taken = [...l.shelf.minutes.keys()];
  await l.sleep(3 * 1440);
  l.online = true;
  l.server.refuse = () => new ApiError('bad-request', 'No');
  await l.pass(10);
  expect(l.server.minutes).toEqual([]);
  l.server.refuse = () => null;
  await l.pass(2);
  expect(l.server.minutes.map((m) => m.id)).toEqual(expect.arrayContaining(taken));
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(taken.length + 10);
  expect(l.gaps.filter((g) => g.startsWith('failed'))).toEqual([]);
  expect(l.shelf.minutes.size).toBe(0);
});

it('keeps its pictures while home has had too many for one day, and loses none when there is room again', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(2);
  const before = l.server.minutes.length;
  l.server.gaps.clear();
  l.server.refuse = () => new ApiError('too-many', 'Too many minutes today');
  await l.pass(60);
  expect(l.server.minutes).toHaveLength(before);
  expect(l.shelf.minutes.size).toBe(60);
  l.server.refuse = () => null;
  await l.pass(2);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.server.minutes).toHaveLength(before + 62);
  expect(l.gaps).toEqual([]);
});

it('is not held up by a minute that breaks the connection every time', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(4);
  l.online = true;
  const [first] = [...l.shelf.minutes.keys()];
  const answers = l.server.fetch;
  Object.assign(l.server, { fetch: async (request: Request) => {
    if (request.url.endsWith('/api/sendMinute') && (await request.clone().text()).includes(first!)) throw new TypeError('Failed to fetch');
    return answers(request);
  } });
  await l.pass(2);
  expect([...l.shelf.minutes.keys()]).toEqual([first]);
  Object.assign(l.server, { fetch: answers });
  await l.pass(1);
  expect(l.shelf.minutes.size).toBe(0);
});

it('is not held up by a minute during which Chrome stops the worker every time', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(4);
  l.online = true;
  const [first] = [...l.shelf.minutes.keys()];
  const answers = l.server.fetch;
  Object.assign(l.server, { fetch: async (request: Request) => {
    if (request.url.endsWith('/api/sendMinute') && (await request.clone().text()).includes(first!)) return new Promise(() => undefined);
    return answers(request);
  } });
  for (let i = 0; i < 3; i += 1) {
    await l.ringOn();
    l.chrome.killWorker();
    l.boot();
  }
  expect([...l.shelf.minutes.keys()]).toEqual([first]);
});

it('still sends when the disk is too full to count the try, or never answers', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(2);
  l.online = true;
  l.shelf.putBack = async () => { throw new Error('QuotaExceededError'); };
  await l.pass(1);
  expect(l.shelf.minutes.size).toBe(0);
  l.shelf.putBack = () => new Promise(() => undefined);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  onTestFinished(() => { vi.useRealTimers(); });
  const before = l.server.minutes.length;
  const minute = l.pass(1);
  await vi.advanceTimersByTimeAsync(10_000);
  expect(l.server.minutes).toHaveLength(before + 1);
  expect(l.shelf.minutes.size).toBe(0);
  await minute;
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

const hour = 3_600_000;
/** How late each minute was stamped, in seconds, as it was first sent. Below nothing is a time that had not come. */
function lateness(l: Laptop): number[] {
  const late: number[] = [];
  l.server.refuse = (m) => { late.push(Math.round((l.time - Date.parse(m.at)) / 1000)); return null; };
  return late;
}

it.each([-7, 5])('corrects a clock that is %s hours out when joining, from the first minute', async (hours) => {
  const l = new Laptop();
  const late = lateness(l);
  l.wrongBy = hours * hour;
  l.chrome.open(homework);
  await l.joined();
  await l.pass(3);
  expect(late).toEqual([0, 0, 0, 0]);
});

it.each([
  ['3 hours on', 3, 'awake'], ['3 hours on', 3, 'stopped'], ['8 days on', 8 * 24, 'awake'], ['3 hours back', -3, 'restarted'],
] as const)('files every minute at its true time when the clock goes %s (%i), with the worker %s', async (_words, hours, worker) => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(3);
  l.server.gaps.clear(); // from joining, before any page was open
  const late = lateness(l);
  l.wrongBy = hours * hour;
  if (worker === 'awake') l.chrome.alarm!.scheduledTime = l.now(); // overdue, so Chrome rings it once and starts afresh
  if (worker === 'stopped') { l.chrome.killWorker(); l.boot(); l.chrome.alarm!.scheduledTime = l.now(); }
  if (worker === 'restarted') { l.chrome.restartBrowser(); l.chrome.alarm = null; l.boot(); l.chrome.events.onStartup.emit(); await l.worker.settled(); }
  l.time += 30_000; // or the next minute comes too soon after the last
  await l.pass(3);
  expect(late.length).toBeGreaterThanOrEqual(3);
  expect(late).toEqual(late.map(() => 0));
  expect(l.shelf.minutes.size).toBe(0);
  // The jump was the clock and not sleep. Nothing says "not in use", or waits to.
  expect(l.gaps).toEqual([]);
  expect(l.shelf.kept.size).toBe(0);
  expect(l.saved.problems).toEqual([]);
});

it('keeps what was waiting when home is back in reach and the clock has gone 8 days on', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(3);
  const waiting = [...l.shelf.minutes.keys()];
  expect(waiting).toHaveLength(3);
  l.online = true;
  l.wrongBy = 8 * 24 * hour;
  l.chrome.alarm!.scheduledTime = l.now();
  await l.pass(1);
  expect(l.server.minutes.map((m) => m.id)).toEqual(expect.arrayContaining(waiting));
  expect(l.saved.problems).toEqual([]);
});

it('waits five seconds and no more for home to say the time', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  onTestFinished(() => { vi.useRealTimers(); });
  Object.assign(l.server, { fetch: () => new Promise(() => undefined) });
  void l.sleep(45);
  await vi.advanceTimersByTimeAsync(4900);
  expect(l.shelf.minutes.size).toBe(0);
  await vi.advanceTimersByTimeAsync(200);
  expect(l.shelf.minutes.size).toBe(1);
});

it('keeps pictures when the server forgets it, and sends them after joining again', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  l.server.places[0]!.token = 'gone';
  await l.pass(3);
  // They are still taken and kept, so the sign must not say that they are not working.
  expect(l.chrome.title).toBe('Pictures are on, but home has forgotten this laptop. A grown-up can click here.');
  expect(l.chrome.badge).toBe('!');
  l.server.codes.set('NEWC2345', 'juniper');
  expect(await l.chrome.join({ code: 'NEWC2345' })).toEqual({ ok: true });
  await l.worker.settled();
  await l.pass(1);
  expect(l.server.places).toHaveLength(1);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 4);
});

it('says pictures are failing first, even when the server has forgotten it too', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.server.places[0]!.token = 'gone';
  await l.pass(1);
  l.chrome.capture = async () => { throw new Error('no'); };
  await l.pass(10);
  expect(l.saved.refused).toBe(true);
  expect(l.chrome.title).toBe(signs.bad);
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

it.each(['works', 'fails'])('keeps nothing of a minute under way when the laptop joins as another child, if its picture %s', async (ending) => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.server.places[0]!.installId = 'somebody-else';
  l.server.places[0]!.token = 'removed';
  await l.pass(1); // finds out that a parent removed it
  l.server.minutes = [];
  l.server.gaps.clear();
  const usual = l.chrome.capture;
  const broken = async (): Promise<never> => { throw new Error('image readback failed'); };
  let finish = (): void => undefined;
  l.chrome.capture = async (tab) => { await new Promise<void>((done) => { finish = done; }); return ending === 'works' ? usual(tab) : broken(); };
  await l.ringOn();
  l.chrome.capture = ending === 'works' ? usual : broken;
  l.time += 10_000;
  const joinedAt = l.time;
  expect(await l.chrome.join({ code: 'WXYZ6789' })).toEqual({ ok: true });
  await moment();
  finish();
  await l.worker.settled();
  expect([...l.shelf.minutes.values()].map((m) => m.waiting.deviceId)).toEqual([]);
  await l.pass(3);
  const times = [...l.server.minutes.map((m) => m.at), ...[...l.server.gaps.values()].map((g) => g.from)].map((t) => Date.parse(t));
  expect(times.length).toBeGreaterThan(0);
  expect(Math.min(...times)).toBe(joinedAt); // nothing from before, and the new child's first minute at once
});

it('refuses to join badly, twice, or for a web page', async () => {
  const l = new Laptop();
  l.boot();
  const said = async (message: object, from?: string): Promise<string> => { const r = await l.chrome.join(message, from); return r === 'ignored' ? r : r.ok ? 'ok' : r.message; };
  expect(await said({}, 'https://game.example/')).toBe('ignored');
  expect(await said({ address: 'http://home.example' })).toContain('https');
  expect(await said({ code: 'short' })).toContain('8 letters');
  // The other parent may have made a newer code, which ended this one. Or it was only too old, and there is no newer one.
  expect(await said({ code: 'BADC2345' })).toBe('That code did not work. If somebody has made a newer one, use that. If not, make a new one on the parent page.');
  l.online = false;
  expect(await said({})).toContain('did not answer');
  l.online = true;
  expect(l.chrome.title).toBe(signs.new);
  expect(await said({})).toBe('ok');
  expect(await said({ code: 'WXYZ6789' })).toContain('already joined');
});

// A mistyped address can answer 200 with a web page. A parent must not be shown the parser's own words.
it('says so plainly when a web page answers in place of our server', async () => {
  const l = new Laptop();
  l.boot();
  Object.assign(l.server, { fetch: async () => new Response('<h1>Somebody else</h1>') });
  const reply = await l.chrome.join();
  expect(reply).toEqual({ ok: false, message: 'Something answered, but it does not look like our server.' });
});

it('opens the right page when the sign is clicked, and goes back to one already open', async () => {
  const l = new Laptop();
  l.boot();
  const setup = 'chrome-extension://fake/setup.html';
  const day = 'chrome-extension://fake/day.html';
  /** The page in front of the child after a click, and all our own pages that are open. */
  const click = async (): Promise<{ front: string | undefined; ours: string[] }> => {
    l.chrome.events.onClicked.emit();
    await l.worker.settled();
    const window = l.chrome.windows.find((w) => w.focused);
    const { tabs } = l.chrome;
    return { front: tabs.find((t) => t.windowId === window?.id && t.active)?.url, ours: tabs.map((t) => t.url).filter((url) => url.startsWith('chrome-extension:')) };
  };
  const first = l.chrome.open(homework);
  expect(await click()).toEqual({ front: setup, ours: [setup] });
  l.chrome.turnTo(first);
  l.chrome.open(homework); // another window, now in front
  expect(await click()).toEqual({ front: setup, ours: [setup] });

  expect(await l.chrome.join()).toEqual({ ok: true });
  expect(await click()).toEqual({ front: day, ours: [setup, day] });
  l.chrome.turnTo(first);
  l.chrome.open(homework);
  l.chrome.killWorker(); // a click is often what wakes it
  l.boot();
  expect(await click()).toEqual({ front: day, ours: [setup, day] });

  l.chrome.tabs = l.chrome.tabs.filter((t) => t.url !== setup);
  l.server.places[0]!.token = 'gone';
  await l.pass(2);
  expect(l.saved.refused).toBe(true);
  expect(await click()).toEqual({ front: setup, ours: [day, setup] });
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
  for (const [url, sign] of [[homework, 'on'], [help, 'off'], ['chrome://settings/', 'off'], ['https://monzo.com/', 'off'], ['https://odd.example/', 'off']] as const) {
    const tab = l.chrome.open(url, { canLook: url !== 'https://odd.example/' });
    l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
    await l.worker.settled();
    expect(l.chrome.tabSigns.get(tab.id), url).toBe(sign);
  }
});

it('turns the sign on before it pictures a page that was left out, though nothing told it the page had changed', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open('https://game.example/join', { password: true });
  const sign = (): unknown => [l.chrome.tabSigns.get(tab.id), l.chrome.tabTitles.get(tab.id)];
  l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
  await l.worker.settled();
  expect(sign()).toEqual(['off', signs.off]);
  tab.page.password = false; // signed in, at the same address
  let during: unknown;
  l.chrome.capture = async () => { during = sign(); return 'QUJD'; };
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(1);
  expect(during).toEqual(['on', signs.on]);

  // A sign that cannot be drawn costs no picture, and is no fault worth a note.
  l.chrome.api.action.setIcon = async () => { throw new Error('No tab with id'); };
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(2);
  expect(l.saved.problems).toEqual([]);
});

it('says on the page itself what the sign says for the whole browser, and changes it there too', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  const bank = l.chrome.open('https://monzo.com/', {}, { left: 683, width: 683 });
  for (const t of [tab, bank]) l.chrome.events.onUpdated.emit(t.id, { status: 'complete' });
  await l.pass(1);
  expect([l.chrome.shown(tab), l.chrome.shown(bank)]).toEqual([signs.on, signs.off]);
  l.chrome.capture = async () => { throw new Error('No graphics'); };
  await l.pass(11);
  expect([l.chrome.badge, l.chrome.shown(tab), l.chrome.shown(bank)]).toEqual(['!', signs.bad, signs.off]);
  l.chrome.capture = async () => 'QUJD';
  await l.pass(1);
  expect([l.chrome.badge, l.chrome.shown(tab)]).toEqual(['', signs.on]);
  l.server.places[0]!.token = 'gone';
  await l.pass(2);
  expect(l.chrome.shown(tab)).toBe(signs.forgotten);
});

it('says on its own setup page that it is not set up yet, and stops when it is', async () => {
  const l = new Laptop();
  l.boot();
  l.chrome.events.onInstalled.emit({ reason: 'install' });
  await l.worker.settled();
  const [setup] = l.chrome.tabs;
  l.chrome.events.onUpdated.emit(setup!.id, { status: 'complete' });
  await l.worker.settled();
  expect([l.chrome.badge, l.chrome.shown(setup!)]).toEqual(['!', signs.new]);
  expect(await l.chrome.join()).toEqual({ ok: true });
  await l.worker.settled();
  expect([l.chrome.badge, l.chrome.shown(setup!)]).toEqual(['', signs.off]);
});

it('leaves the sign on when a page is too slow to look inside, unless its address alone keeps it out', async () => {
  const l = await new Laptop().joined();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  onTestFinished(() => { vi.useRealTimers(); });
  l.chrome.api.scripting.executeScript = () => new Promise<never>(() => undefined);
  for (const [url, sign] of [['https://game.example/', 'on'], [help, 'off'], ['https://monzo.com/', 'off']] as const) {
    const tab = l.chrome.open(url);
    l.chrome.tabSigns.set(tab.id, 'off');
    l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
    await vi.advanceTimersByTimeAsync(5000);
    await l.worker.settled();
    expect(l.chrome.tabSigns.get(tab.id), url).toBe(sign);
  }
  // The camera still takes it as a no.
  l.chrome.tabs = l.chrome.tabs.filter((t) => t.url === 'https://game.example/');
  l.time = l.chrome.alarm!.scheduledTime;
  const ringing = l.ring();
  await vi.advanceTimersByTimeAsync(20_000);
  await ringing;
  expect(l.chrome.captures).toEqual([]);
  expect(l.server.minutes).toEqual([]);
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
  expect(l.chrome.tabs).toEqual([]); // Chrome closed it, and an update is not an installation
});

// ---------- When the alarms stop ----------

function ticking(): void {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  onTestFinished(() => { vi.useRealTimers(); });
}
/** What Chrome does when we ask it to restart us. It keeps the saved alarm, still due at the old time. */
async function restarted(l: Laptop): Promise<void> {
  const { alarm } = l.chrome;
  l.chrome.restartExtension();
  l.chrome.alarm = alarm;
  l.boot();
  await l.worker.settled();
}

it.each([false, true])('restarts once when the clock is put back, and files every picture at the right time (worker stopped first: %s)', async (stopped) => {
  ticking();
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  await l.pass(3);
  l.wrongBy = -2 * 3_600_000;
  if (stopped) {
    l.chrome.killWorker();
    l.boot();
    l.chrome.turnTo(tab);
    await l.worker.settled();
  }
  const before = l.server.minutes.length;
  await l.pass(3);
  expect(l.server.minutes, 'nothing rings, even with a new alarm').toHaveLength(before);
  await vi.advanceTimersByTimeAsync(180_000);
  expect(l.chrome.reloads).toBe(0);
  await vi.advanceTimersByTimeAsync(20_000);
  await l.worker.settled();
  expect(l.chrome.reloads).toBe(1);
  l.server.gaps.clear(); // from joining, before any page was open
  await restarted(l);
  await l.pass(2);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 2);
  expect(at(l)).toEqual(at(l).toSorted((a, b) => a - b)); // one filed two hours early would be out of order
  expect(Math.abs(at(l).at(-1)! - l.time)).toBeLessThan(65_000);
  expect(l.gaps).toEqual([]); // not "not in use": the server shows "no word"
  for (let i = 0; i < 10; i += 1) { await vi.advanceTimersByTimeAsync(60_000); await l.pass(1); }
  expect(l.chrome.reloads).toBe(1);
});

it('restarts though home does not answer', async () => {
  ticking();
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.online = false;
  l.wrongBy = -2 * 3_600_000;
  await vi.advanceTimersByTimeAsync(200_000);
  await l.worker.settled();
  expect(l.chrome.reloads).toBe(1);
});

it('restarts when it hangs while starting, since a worker kept awake would hang for ever', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'] });
  onTestFinished(() => { vi.useRealTimers(); });
  const l = new Laptop();
  l.chrome.local.get = () => new Promise<never>(() => undefined);
  l.boot();
  await vi.advanceTimersByTimeAsync(230_000);
  expect(l.chrome.reloads).toBe(1);
});

it('restarts when every picture hangs, though the alarms still ring', async () => {
  ticking();
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.chrome.api.windows.getAll = () => new Promise<never>(() => undefined);
  for (let i = 0; i < 4; i += 1) { await l.ringOn(); await vi.advanceTimersByTimeAsync(60_000); }
  await vi.waitFor(() => { expect(l.chrome.reloads).toBe(1); }); // settled() would wait for the hung job
});

it('keeps itself awake only while the laptop is in use', async () => {
  ticking();
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.chrome.idle = 'locked';
  await l.pass(1);
  const asked = vi.spyOn(l.chrome.api.runtime, 'getPlatformInfo');
  await vi.advanceTimersByTimeAsync(100_000);
  expect(asked).not.toHaveBeenCalled();
  l.chrome.idle = 'active';
  await l.pass(1);
  await vi.advanceTimersByTimeAsync(40_000);
  expect(asked).toHaveBeenCalledTimes(2);
});
