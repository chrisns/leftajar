import { afterEach, describe, expect, test, vi } from 'vitest';
import { CaptureEvent, UploadMinute } from '#contract';
import { SkipReason } from '#contract/laptop-only';
import { tinyJpeg, type FakeTab } from './fake-chrome.ts';
import { goodRules, Rig, saved } from './rig.ts';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
const ordinary = 'https://volcanofacts.example/inside?q=lava';
async function laptop(url: string | null = ordinary, more: Partial<FakeTab> = {}, settings: object = {}): Promise<{ rig: Rig; tab: FakeTab }> {
  const rig = new Rig('2026-12-15T16:02:05Z', settings);
  rig.chrome.local.kept = { rules: goodRules };
  const tab = rig.chrome.open(url ?? 'chrome://newtab/', more);
  await rig.wake();
  return { rig, tab };
}

describe('one picture a minute', () => {
  test('ten minutes give ten pictures, one in each clock minute, even if Chrome stops us every time', async () => {
    const { rig } = await laptop();
    for (let i = 0; i < 10; i += 1) { await rig.minute(); rig.sleepWorker(); await rig.wake(); }
    expect(rig.uploads.map((u) => u.event.minute)).toEqual(Array.from({ length: 10 }, (_, i) => `2026-12-15T16:${String(i + 2).padStart(2, '0')}:00Z`));
    for (const u of rig.uploads) expect(UploadMinute.safeParse(u).success).toBe(true);
    expect(rig.shelf.minutes.size).toBe(0);
  });
  test('the timer keeps near the middle of the minute, and goes back there after a sleep shifts it', async () => {
    const { rig } = await laptop();
    const middling = () => { const s = (rig.chrome.alarm!.scheduledTime / 1000) % 60; return s >= 15 && s <= 45; };
    expect(middling()).toBe(true);
    rig.chrome.alarm!.scheduledTime = Date.parse('2026-12-15T18:40:58Z'); // the lid opened, and Chrome counts from there
    await rig.minute();
    expect(middling()).toBe(true);
  });
  test('a lost timer comes back at the next start', async () => {
    const { rig } = await laptop();
    rig.sleepWorker(); rig.chrome.alarm = null;
    await rig.wake();
    expect(rig.chrome.alarm).not.toBeNull();
  });
  test('two alarms in one minute give one picture', async () => {
    const { rig } = await laptop();
    await rig.minute();
    rig.chrome.on.alarm.emit({ name: 'picture' });
    await rig.settle(12_000);
    expect(rig.uploads).toHaveLength(1);
  });
  test('stopped half way through a picture, the next minute still comes', async () => {
    const { rig } = await laptop();
    rig.chrome.picture = () => { rig.sleepWorker(); return new Promise(() => undefined); };
    await rig.minute();
    rig.chrome.picture = () => tinyJpeg(2);
    await rig.wake();
    await rig.minute();
    expect(rig.uploads.at(-1)?.event.minute).toBe('2026-12-15T16:03:00Z');
  });
});

describe('in use', () => {
  test.each([
    ['typing', 'active', {}, 1], ['nobody there', 'idle', {}, 0], ['a film with sound', 'idle', { audible: true }, 1],
    ['a silent film', 'idle', { video: true }, 1], ['locked, with music on', 'locked', { audible: true }, 0],
  ] as const)('%s', async (_name, idle, tab, pictures) => {
    const { rig } = await laptop(ordinary, tab);
    rig.chrome.idle = idle;
    await rig.minute();
    expect(rig.uploads).toHaveLength(pictures);
  });
});

describe('never pictured, and the gap says nothing', () => {
  type Setup = (rig: Rig, tab: FakeTab) => void;
  const cases: [string, SkipReason, Setup][] = [
    ['a help site', 'help-site', (rig, tab) => { rig.chrome.go(tab, 'https://www.childline.org.uk/get-support/'); }],
    ['a help site the parents added', 'help-site', (rig, tab) => { rig.chrome.go(tab, 'https://morehelp.example/'); }],
    ['a help site in a frame nobody can see', 'help-site', (rig, tab) => { tab.frames = [rig.chrome.frame('https://www.childline.org.uk/chat', { outOfSight: true })]; }],
    ['a bank', 'never-pictured', (rig, tab) => { rig.chrome.go(tab, 'https://online.monzo.com/'); }],
    ['a page the parents listed', 'never-pictured', (rig, tab) => { rig.chrome.go(tab, 'https://parentslist.example/x'); }],
    ['a bank in a frame on show', 'never-pictured', (rig, tab) => { tab.frames = [rig.chrome.frame('https://pay.monzo.com/')]; }],
    ['a password box', 'password-box', (rig) => { rig.chrome.main = { secretBox: true }; }],
    ['a password box in a frame', 'password-box', (rig, tab) => { tab.frames = [rig.chrome.frame('https://signin.example/', { secretBox: true })]; }],
    ['a page that was locked away', 'refused-page', (rig, tab) => { rig.chrome.go(tab, 'https://lockedaway.example/page?again=1'); }],
    ['a new tab', 'browser-page', (rig, tab) => { rig.chrome.go(tab, 'chrome://newtab/'); }],
    ['our own server', 'our-own-page', (rig, tab) => { rig.chrome.go(tab, 'http://home.example/day'); }],
    ['a frame that will not answer', 'cannot-check', (rig, tab) => { tab.frames = [rig.chrome.frame('https://odd.example/', null)]; }],
    ['a page not drawn yet', 'still-loading', (rig) => { rig.chrome.main = { painted: false }; }],
    ['on the way to a help site', 'help-site', (_rig, tab) => { tab.pendingUrl = 'https://www.childline.org.uk/'; }],
  ];
  test('every kind leaves exactly what a locked laptop leaves: nothing', async () => {
    const left = new Map<string, string>();
    for (const [name, why, setup] of [['locked', 'locked', (rig) => { rig.chrome.idle = 'locked'; }] as [string, SkipReason, Setup], ...cases]) {
      const { rig, tab } = await laptop();
      setup(rig, tab);
      await rig.minutes(2);
      expect([name, rig.why()]).toEqual([name, why]);
      expect([name, rig.chrome.captures.length, rig.uploads.length]).toEqual([name, 0, 0]);
      left.set(name, rig.traces());
    }
    expect(new Set(left.values()).size).toBe(1);
  }, 60_000);
  test('a failed picture leaves only a count of failures, and no minute', async () => {
    const { rig } = await laptop();
    rig.chrome.picture = () => { throw new Error('no'); };
    await rig.minute();
    expect([rig.why(), rig.uploads.length, rig.chrome.session.kept['failures']]).toEqual(['capture-failed', 0, 1]);
  });
  test('a hidden sign-in or bank frame does not stop the picture, as in Google Docs', async () => {
    const { rig, tab } = await laptop();
    tab.frames = [rig.chrome.frame('https://pay.monzo.com/', { outOfSight: true, secretBox: true }), rig.chrome.frame('about:blank', null, { errorOccurred: true })];
    await rig.minute();
    expect(rig.uploads).toHaveLength(1);
    // Hidden by the page around it, which only that page can see.
    tab.frames = [rig.chrome.frame('https://pay.monzo.com/', null)];
    rig.chrome.main = { framesShowing: 0 };
    await rig.minute();
    expect(rig.uploads).toHaveLength(2);
  });
  test.each([
    ['moved to a help site', (rig: Rig, tab: FakeTab) => { rig.chrome.go(tab, 'https://www.childline.org.uk/'); }, 'help-site'],
    ['a password box appeared', (rig: Rig) => { rig.chrome.main = { secretBox: true }; }, 'password-box'],
    ['hopped to another tab and back', (rig: Rig, tab: FakeTab) => { const other = rig.chrome.open('https://other.example/', { active: false }); rig.chrome.use(other); rig.chrome.use(tab); }, 'page-changed'],
    ['reloaded', (rig: Rig, tab: FakeTab) => { rig.chrome.go(tab, tab.url); }, 'page-changed'],
  ])('during the picture: %s', async (_name, meanwhile, why) => {
    const { rig, tab } = await laptop();
    rig.chrome.picture = () => { meanwhile(rig, tab); return tinyJpeg(1); };
    await rig.minute();
    expect([rig.why(), rig.uploads.length, rig.shelf.minutes.size]).toEqual([why, 0, 0]);
  });
  test('a page on the move gets one more try', async () => {
    const { rig, tab } = await laptop();
    let first = true;
    rig.chrome.picture = () => { if (first) rig.chrome.go(tab, 'https://next.example/'); first = false; return tinyJpeg(1); };
    await rig.minute();
    expect(rig.uploads[0]?.event.windows[0]?.shown?.page.url).toBe('https://next.example/');
  });
  test('a stuck picture is given up after five seconds and does not stop the next minute', async () => {
    const { rig } = await laptop();
    rig.chrome.picture = () => new Promise(() => undefined);
    await rig.minute();
    expect(rig.why()).toBe('took-too-long');
    rig.chrome.picture = () => tinyJpeg(1);
    await rig.minute();
    expect(rig.uploads).toHaveLength(1);
  });
});

describe('a minute with several windows', () => {
  test('a private window is a grey box beside the rest, and appears nowhere by name', async () => {
    const { rig, tab } = await laptop();
    rig.chrome.windows[0]!.width = 700;
    const side = rig.chrome.addWindow({ left: 700 });
    rig.chrome.open('https://www.childline.org.uk/', { windowId: side.id, title: 'Childline' });
    rig.chrome.open('https://www.childline.org.uk/', { active: false, title: 'Childline' });
    const talk = rig.chrome.open('https://behind.example/', { active: false, title: 'Behind' });
    talk.frames = [rig.chrome.frame('https://www.childline.org.uk/chat')];
    rig.chrome.open('https://rivers.example/', { active: false, title: 'Rivers' });
    rig.chrome.use(tab);
    await rig.minute();
    const event = CaptureEvent.parse(rig.uploads[0]!.event);
    expect(event.windows.map((w) => w.shown?.page.title ?? null)).toEqual(['A page', null]);
    expect(event.alsoOpen).toEqual([{ page: { url: 'https://rivers.example/', title: 'Rivers', video: null }, onScreen: false }]);
    expect(rig.traces().toLowerCase()).not.toMatch(/childline|behind/);
  });
  test('three windows keep inside Chrome\'s two pictures a second', async () => {
    const { rig } = await laptop();
    rig.chrome.windows = [];
    for (const left of [0, 450, 900]) { const w = rig.chrome.addWindow({ left, width: 450, focused: left === 0 }); rig.chrome.open('https://w' + left + '.example/', { windowId: w.id }); }
    await rig.minute();
    expect(rig.uploads[0]?.event.pictures).toHaveLength(3);
  });
  test('two windows that both claim to be in front still make a minute, with the last used one in front', async () => {
    const { rig } = await laptop();
    rig.chrome.windows[0]!.width = 700;
    const side = rig.chrome.addWindow({ left: 700, focused: true });
    rig.chrome.open('https://side.example/', { windowId: side.id });
    rig.chrome.on.focus.emit(side.id); await rig.settle(200);
    await rig.minute();
    expect(rig.uploads[0]?.event.windows.map((w) => [w.windowId, w.front])).toEqual([[side.id, true], [1, false]]);
  });
  test('covered and put-away windows are named, not pictured; an unpictured split half is on screen', async () => {
    const { rig, tab } = await laptop();
    const under = rig.chrome.addWindow({}); rig.chrome.open('https://under.example/', { windowId: under.id });
    const away = rig.chrome.addWindow({ state: 'minimized' }); rig.chrome.open('https://away.example/', { windowId: away.id });
    tab.splitViewId = 5; rig.chrome.open('https://half.example/', { active: false, splitViewId: 5 });
    await rig.minute();
    const { event } = rig.uploads[0]!;
    expect(event.windows).toHaveLength(1);
    expect(event.alsoOpen.map((o) => [o.page.url, o.onScreen])).toEqual([['https://half.example/', true], ['https://under.example/', false], ['https://away.example/', false]]);
  });
  test('something outside Chrome in front is the one labelled gap', async () => {
    const { rig } = await laptop();
    rig.chrome.windows[0]!.focused = false; rig.chrome.main = { hidden: true };
    await rig.minute();
    expect(rig.uploads[0]?.event).toMatchObject({ note: 'outside-chrome', pictures: [], windows: [], alsoOpen: [] });
  });
  test('addresses lose their search words, and a page that has not named itself does not leak them', async () => {
    const { rig } = await laptop(ordinary, { title: 'volcanofacts.example/inside?q=lava' });
    await rig.minute();
    expect(rig.uploads[0]?.event.windows[0]?.shown?.page).toEqual({ url: 'https://volcanofacts.example/inside', title: '', video: null });
  });
  test('the page whose link opened this one, unless it is private or the tab has moved on', async () => {
    const { rig, tab } = await laptop();
    const link = async (from: FakeTab, url: string): Promise<FakeTab> => { const to = rig.chrome.open(url); rig.chrome.on.target.emit({ sourceTabId: from.id, tabId: to.id, url }); await rig.settle(200); return to; };
    const opened = await link(tab, 'https://poster.example/');
    await rig.minute();
    expect(rig.uploads.at(-1)?.event.windows[0]?.shown?.openedFrom?.url).toBe('https://volcanofacts.example/inside');
    rig.chrome.go(opened, 'https://elsewhere.example/');
    await rig.minute();
    expect(rig.uploads.at(-1)?.event.windows[0]?.shown?.openedFrom).toBeNull();
    await link(rig.chrome.open('https://www.childline.org.uk/'), 'https://outside.example/');
    await rig.minute();
    expect(rig.uploads.at(-1)?.event.windows[0]?.shown).toMatchObject({ page: { url: 'https://outside.example/' }, openedFrom: null });
  });
});

describe('before any picture', () => {
  test.each([
    ['nobody told the children', { ...goodRules, toldAt: null }, 'No pictures here'], ['turned off', { ...goodRules, on: false }, 'No pictures here'],
    ['rules we cannot read', { on: true }, 'Pictures are not working'],
  ])('%s: no pictures', async (_name, rules, sign) => {
    const { rig } = await laptop();
    rig.rules = rules; rig.chrome.local.kept = { rules };
    await rig.minutes(2);
    expect([rig.chrome.captures.length, rig.chrome.title]).toEqual([0, sign]);
  });
  test('never set up: no pictures, and the sign says so', async () => {
    const { rig } = await laptop();
    rig.chrome.managed.kept = {};
    await rig.minute();
    expect([rig.chrome.captures.length, rig.chrome.title]).toEqual([0, 'Pictures are not working']);
  });
  test('a new laptop fetches its rules and starts in the same minute', async () => {
    const { rig } = await laptop();
    rig.chrome.local.kept = {};
    await rig.minute();
    expect(rig.uploads).toHaveLength(1);
  });
  test('the sign is the same for a bank, a help site and a new tab, and "on" when unsure', async () => {
    const { rig, tab } = await laptop();
    const sign = async () => { rig.chrome.on.updated.emit(tab.id, { status: 'complete' }); await rig.settle(5_000); return rig.chrome.title; };
    expect(await sign()).toBe('Pictures are on');
    for (const url of ['https://monzo.com/', 'https://www.childline.org.uk/', 'chrome://newtab/']) { rig.chrome.go(tab, url); expect(await sign()).toBe('No pictures here'); }
    rig.chrome.go(tab, 'https://odd.example/'); tab.frames = [rig.chrome.frame('https://odd.example/f', null)];
    expect(await sign()).toBe('Pictures are on');
  });
});

describe('offline, and the server\'s answers', () => {
  test('waits offline through restarts, then sends oldest first with the true times', async () => {
    const { rig } = await laptop();
    rig.online = false;
    for (let i = 0; i < 5; i += 1) { await rig.minute(); rig.sleepWorker(); await rig.wake(); }
    expect(rig.shelf.minutes.size).toBe(5);
    rig.online = true; rig.chrome.idle = 'locked';
    await rig.minute();
    expect(rig.uploads.map((u) => u.event.minute.slice(14, 16))).toEqual(['02', '03', '04', '05', '06']);
    expect(rig.shelf.minutes.size).toBe(0);
  });
  test('the copy stays until the server proves it has the picture', async () => {
    const { rig } = await laptop();
    rig.answer = (u) => ({ ...saved(u), saved: [{ pictureId: u.event.pictures[0]!.id, sha256: '0'.repeat(64) }] });
    await rig.minute();
    expect(rig.shelf.minutes.size).toBe(1);
    rig.answer = saved; rig.chrome.idle = 'locked';
    await rig.minutes(3);
    expect(rig.shelf.minutes.size).toBe(0);
    expect(rig.uploads.at(-1)?.event.id).toBe(rig.uploads[0]?.event.id);
  });
  test('one minute the server cannot take does not block the rest', async () => {
    const { rig } = await laptop();
    let bad = '';
    rig.answer = (u) => { bad ||= u.event.id; return u.event.id === bad ? 'nonsense' : saved(u); };
    await rig.minutes(4);
    expect([...rig.shelf.minutes.keys()]).toEqual([bad]);
    rig.answer = (u) => ({ eventId: u.event.id, result: 'discard' }); rig.chrome.idle = 'locked';
    await rig.minutes(10);
    expect([rig.shelf.minutes.size, rig.shelf.news.size]).toEqual([0, 0]);
  });
  test('"not now" is respected', async () => {
    const { rig } = await laptop();
    rig.answer = (u) => ({ eventId: u.event.id, result: 'retry', afterSeconds: 600 });
    await rig.minute(); rig.chrome.idle = 'locked'; await rig.minutes(5);
    expect(rig.uploads).toHaveLength(1);
  });
  test('nothing stays on the laptop past seven days, even with no server', async () => {
    const { rig } = await laptop();
    rig.online = false;
    await rig.minute();
    rig.chrome.idle = 'locked';
    await rig.minute(7 * 86_400_000 + 120_000);
    rig.chrome.alarm!.scheduledTime = Date.now() + 60_000;
    await rig.minutes(6); // Five minutes to be sure of the clock.
    expect([rig.shelf.minutes.size, rig.shelf.news.size]).toEqual([0, 0]);
  });
  test('a full disk makes room once and keeps the new minute', async () => {
    const { rig } = await laptop();
    rig.online = false;
    let n = 0; rig.chrome.picture = () => tinyJpeg(n++);
    await rig.minutes(3);
    rig.shelf.failNextKeeps = 1;
    await rig.minute();
    expect(rig.events().map((e) => e.minute.slice(14, 16))).toEqual(['03', '04', '05']);
  });
});

describe('near-identical pictures', () => {
  test('are marked, but every one is still sent', async () => {
    const { rig } = await laptop();
    rig.online = false;
    const looks = [1, 1, 1, 2, 2, 1]; let n = 0;
    rig.chrome.picture = () => tinyJpeg(looks[n++]!);
    await rig.minutes(6);
    expect((await rig.shelf.heads()).map((h) => h.nothingNew)).toEqual([false, true, true, false, true, false]);
    rig.online = true; rig.chrome.idle = 'locked';
    await rig.minute();
    expect(rig.uploads).toHaveLength(6);
    expect(JSON.stringify(rig.uploads)).not.toContain('nothingNew');
  });
  test('the same picture on another page, or an hour later, is new', async () => {
    const { rig, tab } = await laptop();
    rig.online = false;
    await rig.minute();
    rig.chrome.go(tab, 'https://other.example/');
    await rig.minute(); await rig.minute();
    await rig.minute(61 * 60_000);
    expect((await rig.shelf.heads()).map((h) => h.nothingNew)).toEqual([false, false, true, false]);
  });
});

describe('when pictures break', () => {
  test('ten failures in a row are told once, with a day and no time; gaps never count', async () => {
    const { rig, tab } = await laptop();
    rig.chrome.picture = () => { throw new Error('no'); };
    await rig.minutes(5);
    rig.chrome.go(tab, 'https://www.childline.org.uk/');
    await rig.minutes(20);
    expect(rig.otherCalls).toEqual([]);
    rig.chrome.go(tab, ordinary);
    await rig.minutes(8);
    expect(rig.otherCalls).toEqual([{ route: 'picturesBroken', body: { id: expect.any(String), localDate: '2026-12-15' } }]);
    expect(rig.chrome.title).toBe('Pictures are not working');
    rig.chrome.picture = () => tinyJpeg(1);
    await rig.minute();
    expect(rig.chrome.title).toBe('Pictures are on');
  }, 60_000);
});

describe('page text', () => {
  const doc = 'https://docs.google.com/document/d/invented/edit?tab=t.0';
  const read = { comments: { state: 'read', messages: [{ kind: 'comment', author: 'Linden Example', timeShown: '4:12 PM Today', text: 'your part is rubbish, go away' }], cutShort: false }, chat: { state: 'panel-shut' } };
  test('is off unless turned on', async () => {
    const { rig } = await laptop(doc, { docsText: read });
    await rig.minute();
    expect(rig.uploads[0]?.event.windows[0]?.shown?.text).toBeNull();
  });
  test('on: goes with the picture; nonsense is "unreadable"; other pages are null', async () => {
    const { rig, tab } = await laptop(doc, { docsText: read }, { copyPageText: true });
    const text = () => rig.uploads.at(-1)?.event.windows[0]?.shown?.text;
    await rig.minute();
    expect(text()).toEqual(read);
    tab.docsText = { comments: 'broken' };
    await rig.minute();
    expect(text()).toEqual({ comments: { state: 'unreadable' }, chat: { state: 'unreadable' } });
    rig.chrome.go(tab, ordinary);
    await rig.minute();
    expect(text()).toBeNull();
  });
  test('a new message makes an identical picture count as new', async () => {
    const { rig, tab } = await laptop(doc, { docsText: { ...read, comments: { ...read.comments, messages: [] } } }, { copyPageText: true });
    rig.online = false;
    await rig.minutes(2); tab.docsText = read; await rig.minute();
    expect((await rig.shelf.heads()).map((h) => h.nothingNew)).toEqual([false, true, false]);
  });
});

test('no reason ever leaves the laptop or stays on it', async () => {
  const { rig, tab } = await laptop();
  for (const url of ['https://www.childline.org.uk/', 'https://monzo.com/', ordinary, 'chrome://newtab/']) { rig.chrome.go(tab, url); await rig.minute(); }
  expect(rig.uploads).toHaveLength(1);
  for (const reason of SkipReason.options) expect(rig.traces()).not.toContain('"' + reason + '"');
});
