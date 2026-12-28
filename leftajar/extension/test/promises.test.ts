import { ApiError } from '@leftajar/contract';
import { expect, it } from 'vitest';
import { signs } from '../src/sign.ts';
import { help, homework, Laptop } from './laptop.ts';

const never = (): Promise<never> => new Promise(() => undefined);
async function ready(): Promise<Laptop> {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.server.gaps.clear();
  return l;
}
const pages = (l: Laptop): string => l.server.minutes.flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [w.page.url + ' ' + atob(w.picture.full)] : [])).join('\n');

// ---------- Moving about without loading a page ----------

it.each(['onHistoryStateUpdated', 'onReferenceFragmentUpdated'] as const)('throws a picture away if the page moved to a help search and back by itself (%s)', async (event) => {
  const l = await ready();
  const tab = l.chrome.tabs[0]!;
  const go = (url: string): void => { tab.url = url; l.chrome.events[event].emit({ tabId: tab.id, frameId: 0, url }); };
  const usual = l.chrome.capture;
  let slips = 0;
  l.chrome.capture = async (t) => {
    if ((slips += 1) > 1) return usual(t);
    go('https://www.youtube.com/results?search_query=childline');
    const shot = await usual(tab);
    go(homework);
    l.time += 1500;
    return shot;
  };
  await l.pass(1);
  expect(pages(l)).not.toContain('childline');
  expect(l.server.minutes).toHaveLength(2); // the second try in the same minute works
});

it('waits for the last page to leave the screen after such a move, but not for one inside a frame, or to the same address', async () => {
  const l = await ready();
  const tab = l.chrome.tabs[0]!;
  const waited = async (event: { frameId: number; url: string }): Promise<boolean> => {
    l.time = l.chrome.alarm!.scheduledTime;
    l.chrome.events.onHistoryStateUpdated.emit({ tabId: tab.id, ...event });
    const began = l.time;
    await l.ring();
    return l.chrome.captures.at(-1)!.at - began >= 3000;
  };
  tab.url = 'https://www.youtube.com/watch';
  expect(await waited({ frameId: 0, url: tab.url })).toBe(true);
  expect(await waited({ frameId: 0, url: tab.url })).toBe(false);
  expect(await waited({ frameId: 3, url: 'https://advert.example/' })).toBe(false);
});

it('says nothing of a fault when a page moves during both tries, since the other may be a help site', async () => {
  const l = await ready();
  const doc = l.chrome.tabs[0]!;
  const other = l.chrome.behind(doc, help);
  l.chrome.capture = async () => { l.chrome.turnTo(other); l.chrome.turnTo(doc); return 'QUJD'; };
  await l.pass(12);
  expect(l.gaps).toEqual(['not-pictured 12']);
  expect([l.saved.failedInARow, l.saved.problems, l.chrome.badge]).toEqual([0, [], '']);
});

// ---------- Never looking inside a page left out ----------

it('runs nothing inside a page it leaves out by its address, or one with a help site in a frame, and a video there changes nothing', async () => {
  for (const [url, page] of [[help, {}], ['https://school.example/', { frames: [help] }], ['https://monzo.com/', {}], ['https://home.example/', {}], ['https://www.google.com/search?q=childline', {}]] as [string, { frames?: string[] }][]) {
    const told: unknown[] = [];
    for (const playing of [true, false]) {
      const l = await new Laptop().joined();
      const tab = l.chrome.open(url, { frames: [], ...page, playing });
      l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
      l.chrome.idle = 'idle';
      l.server.gaps.clear();
      await l.pass(3);
      expect(l.chrome.looked, url).toEqual([]);
      told.push([l.gaps, l.chrome.tabSigns.get(tab.id), l.server.minutes.length]);
    }
    expect(told[0], url).toEqual(told[1]);
    expect(told[0], url).toEqual([['not-in-use 3'], 'off', 0]);
  }
});

// The price of never looking: such a window cannot say that it is on another desk. It is drawn as a plain box, like Settings.
it('takes a window it may not look inside to be on show', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(help, { hidden: true });
  l.chrome.open(homework, {}, { width: 683 });
  await l.pass(1);
  expect(l.server.minutes[0]!.windows.map((w) => w.pictured)).toEqual([true, false]);
});

it('still pictures a document with a hidden sign-in frame', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework, { frames: ['https://accounts.google.com/RotateCookiesPage?continue=https://docs.google.com', 'about:blank'] });
  await l.pass(2);
  expect(l.server.minutes).toHaveLength(2);
});

// ---------- A sign that is true ----------

it('takes no picture while the sign is stuck on "No pictures", or cannot be read, and counts it', async () => {
  const refused = async (): Promise<never> => { throw new Error('Not allowed'); };
  for (const [stuck, read] of [[refused, null], [never, null], [refused, never]] as const) {
    const l = await new Laptop().joined();
    const tab = l.chrome.open('https://game.example/join', { password: true });
    l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
    await l.worker.settled();
    expect(l.chrome.shown(tab)).toBe(signs.off);
    tab.page.password = false;
    const { setTitle, getTitle } = l.chrome.api.action;
    l.chrome.api.action.setTitle = (what) => (what.tabId === undefined ? setTitle(what) : stuck());
    if (read) l.chrome.api.action.getTitle = (what) => (what.tabId === undefined ? getTitle(what) : read());
    await l.pass(1);
    expect(l.chrome.captures).toEqual([]);
    expect([l.saved.failedInARow, l.saved.problems.map((p) => p.what), l.server.heartbeats.length > 1]).toEqual([1, ['The sign could not be put right, so no picture was taken.'], true]);
    Object.assign(l.chrome.api.action, { setTitle, getTitle });
    await l.pass(1);
    expect([l.server.minutes.length, l.saved.failedInARow, l.chrome.shown(tab)]).toEqual([1, 0, signs.on]);
  }
}, 20_000);

it('counts nothing when the sign would not change because the page went to a help site', async () => {
  const l = await ready();
  const tab = l.chrome.tabs[0]!;
  l.chrome.tabTitles.set(tab.id, signs.off);
  const { setTitle } = l.chrome.api.action;
  l.chrome.api.action.setTitle = async (what) => { if (what.tabId === undefined) return setTitle(what); tab.url = help; throw new Error('Gone'); };
  await l.pass(1);
  l.chrome.idle = 'locked';
  await l.pass(1);
  expect([l.gaps[0], l.saved.failedInARow, l.saved.problems]).toEqual(['not-pictured 1', 0, []]);
});

it('lets the draw begun last win, however late an older one ends', async () => {
  const l = await ready();
  const tab = l.chrome.tabs[0]!;
  const frames = l.chrome.api.webNavigation.getAllFrames;
  let free = (): void => undefined;
  // The first look was at a page left out, and is slow to end.
  l.chrome.api.webNavigation.getAllFrames = async () => { await new Promise<void>((go) => { free = go; }); return [{ url: help, frameId: 0 }]; };
  l.chrome.events.onUpdated.emit(tab.id, { status: 'loading' });
  await new Promise((done) => { setTimeout(done, 5); });
  l.chrome.api.webNavigation.getAllFrames = frames;
  await l.ringOn();
  expect(l.chrome.shown(tab)).toBe(signs.on);
  free();
  await l.worker.settled();
  expect([l.chrome.shown(tab), l.chrome.tabSigns.get(tab.id)]).toEqual([signs.on, 'on']);
});

it('takes the cross away before the words, and puts it on after them, since only the words can be read back', async () => {
  const l = await ready();
  const tab = l.chrome.tabs[0]!;
  const order: string[] = [];
  const { setIcon, setTitle } = l.chrome.api.action;
  l.chrome.api.action.setIcon = async (what) => { order.push('drawing'); return setIcon(what); };
  l.chrome.api.action.setTitle = async (what) => { if (what.tabId !== undefined) order.push('words'); return setTitle(what); };
  for (const url of [help, homework]) { tab.url = url; l.chrome.events.onUpdated.emit(tab.id, { url }); await l.worker.settled(); }
  expect(order).toEqual(['words', 'drawing', 'drawing', 'words']);
});

it('mends the sign each minute on a page left out, and shows no "!" beside it', async () => {
  const l = await ready();
  const tab = l.chrome.tabs[0]!;
  l.chrome.capture = async () => { throw new Error('No graphics'); };
  await l.pass(11);
  expect([l.chrome.badge, l.chrome.mark(tab)]).toEqual(['!', '!']);
  tab.url = help; // and no event says so
  await l.pass(1);
  expect([l.chrome.shown(tab), l.chrome.tabSigns.get(tab.id), l.chrome.badge, l.chrome.mark(tab)]).toEqual([signs.off, 'off', '!', '']);
  tab.url = homework;
  await l.pass(1);
  expect([l.chrome.shown(tab), l.chrome.mark(tab)]).toEqual([signs.bad, '!']);
});

// ---------- One bad thing never holds up the rest ----------

it('sends the oldest first when home has room again', async () => {
  for (const code of ['too-many', 'unauthorised'] as const) {
    const l = await ready();
    l.server.refuse = () => new ApiError(code, 'No');
    await l.pass(4);
    const waiting = [...l.shelf.minutes.values()].map((m) => m.waiting);
    expect(waiting.map((w) => w.tries), code).toEqual([0, 0, 0, 0]);
    const before = l.server.minutes.length;
    l.server.refuse = () => null;
    await l.pass(1);
    expect(l.server.minutes.slice(before, before + 4).map((m) => m.id)).toEqual(waiting.map((w) => w.id));
  }
});

it('sends the pictures though home fails on every gap, and leaves one note', async () => {
  const l = await ready();
  const answers = l.server.fetch;
  Object.assign(l.server, { fetch: async (request: Request) => (request.url.endsWith('/api/sendGaps') ? new Response('Bad gateway', { status: 502 }) : answers(request)) });
  l.chrome.idle = 'locked';
  await l.pass(2);
  l.chrome.idle = 'active';
  await l.pass(3);
  expect(l.server.minutes).toHaveLength(4);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.shelf.kept.size).toBe(1);
  expect(l.saved.problems.map((p) => p.what)).toEqual([expect.stringContaining('502')]);
});

it('tries no pictures when the gaps show that home is away, busy or does not know us', async () => {
  for (const why of ['too-many', 'unauthorised', 'away'] as const) {
    const l = await ready();
    l.chrome.idle = 'locked';
    l.online = false;
    await l.pass(1);
    l.chrome.idle = 'active';
    await l.pass(2);
    l.online = true;
    let tried = 0;
    l.server.refuse = () => { tried += 1; return null; };
    const answers = l.server.fetch;
    Object.assign(l.server, { fetch: async (request: Request) => {
      if (!request.url.endsWith('/api/sendGaps')) return answers(request);
      if (why === 'away') throw new TypeError('Failed to fetch');
      return Response.json({ error: { code: why, message: 'No' } }, { status: why === 'too-many' ? 429 : 401 });
    } });
    await l.pass(1);
    expect(tried, why).toBe(0);
    expect(l.shelf.minutes.size, why).toBe(3);
  }
});

it('goes past a listed minute with nothing behind it, and leaves a gap', async () => {
  const l = await ready();
  l.online = false;
  await l.pass(3);
  l.shelf.damaged.add([...l.shelf.minutes.keys()][0]!);
  l.online = true;
  await l.pass(2);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.server.minutes).toHaveLength(5);
  expect(l.gaps).toEqual(['failed 1']);
});

it('lets one join finish before another begins', async () => {
  const l = new Laptop();
  l.boot();
  const both = await Promise.all([l.chrome.join(), l.chrome.join({ code: 'wxyz-6789' })]);
  expect(both).toEqual([{ ok: true }, { ok: false, message: 'This laptop is joining. Wait a moment.' }]);
  expect(l.server.pairs).toHaveLength(1);
  expect(l.saved.joined?.childName).toBe('Juniper');

  // One that fails does not shut out the next.
  const again = new Laptop();
  again.boot();
  expect(await again.chrome.join({ code: 'AAAA2222' })).toMatchObject({ ok: false });
  expect(await again.chrome.join()).toEqual({ ok: true });
});
