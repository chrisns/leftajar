import type { Decision, Grant } from '@prototype/contract';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { whatTheySee } from '../src/words.ts';
import { game, homework, juniper, Laptop } from './setup.ts';

// Found by reading the code a second time, against a pretend Chrome that is no kinder than the real one.

let laptop: Laptop;
beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  laptop = await new Laptop().enrolled();
});
const cover = (tab: number) => { const shown = laptop.chrome.tab(tab).cover; return shown?.kind === 'cover' ? shown.cover : null; };
const day = '2026-12-08';
const setHours = (hours: { homeworkWindows?: { from: string; to: string }[]; leisureMinutes?: number }): void => {
  const { plans } = laptop.server.policy;
  laptop.server.change({ plans: { ...plans, school: { ...plans['school']!, ...hours } } });
};

describe('a page that keeps changing its name', () => {
  const recorded = (): number => laptop.server.spans.reduce((sum, s) => sum + s.activeSeconds, 0) + (laptop.saved<{ ms: number } | null>('openSpan')?.ms ?? 0) / 1000;
  /** Changes the title so often for so long. Now and then the regular alarm rings as well. */
  async function flicker(tab: number, everyMs: number, minutes: number): Promise<void> {
    for (const end = laptop.at + minutes * 60_000; laptop.at < end;) {
      await laptop.pass(everyMs / 60_000);
      laptop.chrome.tab(tab).title = 'Score ' + laptop.at;
      laptop.chrome.events.onUpdated.emit(tab, { title: laptop.chrome.tab(tab).title });
      await laptop.worker.settled();
    }
    await laptop.sync();
  }
  test.each([[500, 5], [900, 10], [1500, 10]])('every %i ms: what is recorded is what was used', async (everyMs, minutes) => {
    await flicker(await laptop.visit(game), everyMs, minutes);
    const charged = 3600 - await laptop.left();
    expect(charged).toBeGreaterThan(minutes * 60 - 5);
    expect(Math.abs(recorded() - charged)).toBeLessThan(10);
    expect(laptop.server.spans.length).toBeLessThan(minutes * 2); // and as a list somebody can read
  }, 60_000);
  test('homework too', async () => {
    await flicker(await laptop.visit(homework), 500, 5);
    expect(Math.abs(recorded() - 300)).toBeLessThan(10);
  }, 60_000);
  test('and one that keeps changing its address', async () => {
    const tab = await laptop.visit(game);
    for (let i = 0; i < 400; i += 1) {
      await laptop.pass(700 / 60_000);
      laptop.chrome.slide(tab, 'https://scratch.mit.edu/projects/' + (i % 2));
      await laptop.worker.settled();
    }
    await laptop.sync();
    expect(Math.abs(recorded() - 280)).toBeLessThan(10);
  }, 60_000);
  test('but one video after another, at the one address, is still two visits', async () => {
    const tab = await laptop.visit('https://www.youtube.com/watch?v=a');
    const name = async (title: string): Promise<void> => { laptop.chrome.tab(tab).title = title; laptop.chrome.events.onUpdated.emit(tab, { title }); await laptop.quiet(); };
    await name('Dragons');
    await laptop.pass(2);
    await name('Loading');
    await laptop.pass(2 / 60);
    await name('Trains');
    await laptop.pass(2);
    await laptop.visit('chrome://newtab/');
    await laptop.sync();
    expect(laptop.server.spans.map((s) => [s.tab.title, s.activeSeconds])).toEqual([['Dragons', 120], ['Trains', 122]]);
  });
});

test('closed homework does not offer free time, which would not open it', async () => {
  setHours({ homeworkWindows: [{ from: '07:00', to: '17:01' }] });
  const tab = await laptop.visit(homework);
  await laptop.pass(3);
  expect(cover(tab)).toMatchObject({ reason: 'outside-hours', ask: null });
  await laptop.chrome.ask({ kind: 'ask-from-cover' }, { tab, page: homework });
  await laptop.quiet();
  expect(laptop.server.asks).toEqual([]);
  expect(cover(tab)!.body).toContain('go and ask a parent'); // the engine's own words take the place of ours, but not of this
  const leisure = await laptop.visit(game);
  setHours({ leisureMinutes: 0 });
  await laptop.sync();
  expect(cover(leisure)).toMatchObject({ reason: 'no-time-left', ask: 'time' });
});

describe('the clock is put back, and Chrome stops ringing alarms until it catches up', () => {
  test('offline: free time still runs out on time', async () => {
    const tab = await laptop.visit(game);
    laptop.server.online = false;
    await laptop.pass(10);
    laptop.moveClock(-120);
    await laptop.pass(49);
    expect(cover(tab)).toBeNull();
    await laptop.pass(2);
    expect(cover(tab)).toMatchObject({ reason: 'no-time-left' });
  });
  test('it starts itself again once, which is what gets the alarms going, and loses nothing by it', async () => {
    await laptop.visit(game);
    laptop.server.online = false;
    await laptop.pass(10);
    laptop.moveClock(-120);
    await laptop.pass(5);
    expect(laptop.chrome.reloads).toBe(1);
    expect(laptop.chrome.stalled).toBe(false);
    await laptop.pass(20);
    expect(laptop.chrome.reloads).toBe(1);
    expect(3600 - await laptop.left()).toBeGreaterThan(34 * 60);
    laptop.moveClock(-120);
    await laptop.pass(5);
    expect(laptop.chrome.reloads).toBe(2);
  });
  test('if that does not help, it does not do it for ever, and goes on without the alarms', async () => {
    const tab = await laptop.visit(game);
    laptop.server.online = false;
    await laptop.pass(5);
    laptop.chrome.alarmsDead = true; // the worker's own timers go on
    await laptop.pass(56);
    expect(laptop.chrome.reloads).toBe(1);
    expect(cover(tab)).toMatchObject({ reason: 'no-time-left' });
  });
  test('not while something is unsaved', async () => {
    await laptop.visit(game);
    await laptop.pass(5);
    const { local } = laptop.chrome;
    const write = local.set;
    local.set = async () => { throw new Error('No space left'); };
    laptop.moveClock(-120);
    await laptop.pass(3);
    expect(laptop.chrome.reloads).toBe(0);
    local.set = write;
    await laptop.pass(3);
    expect(laptop.chrome.reloads).toBe(1);
  });
  test('waking from sleep is not that', async () => {
    await laptop.visit(game);
    await laptop.pass(5);
    laptop.at += 8 * 3_600_000;
    laptop.movedMs += 8 * 3_600_000; // the steady clock stood still
    await laptop.pass(5);
    laptop.at += 8 * 3_600_000;
    await laptop.pass(5);
    expect(laptop.chrome.reloads).toBe(0);
  });
  test('online: the held line is not dropped, so a pause arrives', async () => {
    const tab = await laptop.visit(game);
    // Holds each sync for 25 seconds, as the real one does, by the clock nobody can change.
    let held: { until: number; go: () => void }[] = [];
    const answer = laptop.server.fetch;
    Object.defineProperty(laptop.server, 'fetch', { value: async (r: Request) => {
      if (r.url.endsWith('sync')) await new Promise<void>((go) => { held.push({ until: laptop.steady() + 25_000, go }); });
      return answer(r);
    } });
    const live = async (minutes: number): Promise<void> => {
      for (let i = 0; i < minutes * 12; i += 1) {
        await laptop.pass(5 / 60);
        const due = held.filter((h) => h.until <= laptop.steady());
        held = held.filter((h) => !due.includes(h));
        due.forEach((h) => { h.go(); });
        await laptop.quiet();
      }
    };
    await live(3);
    laptop.chrome.api.runtime.reload = () => undefined; // the line must hold by itself
    laptop.moveClock(-120);
    laptop.server.clockAheadMs = 120 * 60_000;
    await live(1);
    laptop.server.command({ type: 'lock', until: null, note: null }, 'l1');
    await live(1);
    expect(cover(tab)).toMatchObject({ reason: 'locked' });
  });
});

test('before Chrome 153 an alarm cannot be set for the last few seconds, and the page still closes on time', async () => {
  await laptop.pass(1 / 6);
  const tab = await laptop.visit(game);
  await laptop.pass(59.9);
  expect(cover(tab)).toBeNull();
  await laptop.pass(0.1 + 1 / 60);
  expect(cover(tab)).toMatchObject({ reason: 'no-time-left' });
});

test('one failed read at the start does not leave it deaf to everything but the regular alarm', async () => {
  const tab = await laptop.visit('https://www.youtube.com/watch');
  laptop.chrome.killWorker();
  const { local } = laptop.chrome;
  const read = local.get;
  local.get = async () => { local.get = read; throw new Error('IO error'); };
  laptop.boot();
  await laptop.quiet();
  await laptop.pass(1);
  laptop.chrome.slide(tab, 'https://www.youtube.com/shorts/abc');
  await laptop.quiet();
  expect(cover(tab)).toMatchObject({ reason: 'blocked' });
});

describe('starting again closes our own pages in Chrome', () => {
  const update = async (): Promise<void> => { laptop.chrome.events.onUpdateAvailable.emit({ version: '0.0.2' }); await laptop.quiet(); };
  const ours = (): string[] => laptop.chrome.tabsOpen.map((t) => t.url).filter((url) => url.startsWith('chrome-extension://'));
  test('so the block pages are put back, with what was typed in them, where they were', async () => {
    const other = await laptop.visit(homework);
    const stopped = await laptop.visit('https://chat.example/');
    const address = 'chrome-extension://fake/blocked.html#' + encodeURIComponent('https://chat.example/') + '&' + encodeURIComponent('For my project & more');
    laptop.chrome.tab(stopped).url = address; // the page writes this itself
    laptop.chrome.use(other);
    await update();
    expect(laptop.chrome.reloads).toBe(1);
    expect(ours()).toEqual([address]);
    expect(laptop.chrome.tabsOpen.find((t) => t.active)?.id).toBe(other);
    laptop.chrome.killWorker();
    laptop.boot();
    await laptop.quiet();
    expect(ours()).toHaveLength(1);
    expect(laptop.saved('reopen')).toEqual([]);
  });
  test('even when one was the only page there was', async () => {
    await laptop.visit('https://chat.example/');
    await update();
    expect(ours()).toHaveLength(1);
  });
});

describe('setting up again after the server lost its records', () => {
  const again = async (code: string, elsewhereSeconds: number): Promise<void> => {
    laptop.server.token = ('new-' + code).padEnd(40, 'z');
    await laptop.sync();
    laptop.server.elsewhereSeconds = elsewhereSeconds;
    laptop.server.codes.add(code);
    await laptop.chrome.ask({ kind: 'enrol', origin: 'https://home.example', code, deviceName: 'Kitchen' });
    await laptop.quiet();
    await laptop.sync();
  };
  const told = () => laptop.server.syncs.at(-1)!.leisureHere;
  test('the time used here is told to it again', async () => {
    await laptop.visit(game);
    await laptop.pass(61);
    await again('HGFEDCBA', 0);
    expect(told()).toEqual({ localDate: day, seconds: 3600 });
    expect(await laptop.left()).toBe(0);
  });
  test('but not time it knows about, nor time that was another laptop\'s to tell', async () => {
    laptop.server.elsewhereSeconds = 10 * 60;
    await laptop.visit(game);
    await laptop.pass(20);
    await again('HGFEDCBA', 15 * 60); // it still has 15 of the 30 minutes
    expect(told().seconds).toBe(15 * 60);
    expect(await laptop.left()).toBe(30 * 60);
    await again('ABCDEFGH', 0);
    expect(told().seconds).toBe(15 * 60);
    expect(await laptop.left()).toBe(30 * 60);
  });
});

describe('answers', () => {
  const answer = (more: Partial<Decision>): Decision => ({
    requestId: laptop.server.asks[0]!.id, outcome: 'approved', note: null, grants: [], addRule: null, decidedAt: laptop.server.time(), decidedBy: 'Alex', ...more,
  });
  const time = (localDate: string): Grant => ({ id: 'g1', issuedAt: laptop.server.time(), kind: 'time', localDate, minutes: 15 });
  const hear = async (decision: Decision): Promise<string> => { laptop.server.command({ type: 'decision', decision }, 'd1'); await laptop.sync(); return laptop.chrome.notes.at(-1)!; };
  beforeEach(async () => { await laptop.chrome.ask({ kind: 'ask-time', minutes: 15, reason: null }); await laptop.quiet(); });
  test('a yes for a day that is over is not announced as a yes', async () => {
    expect(await hear(answer({ grants: [time('2026-12-07')], note: 'Enjoy' }))).toBe('Alex said yes, but this laptop was away too long to hear it. You can ask again. Enjoy');
  });
  test('one that still gives something is', async () => {
    expect(await hear(answer({ grants: [time('2026-12-07'), { ...time(day), id: 'g2' }] }))).toBe('Alex said yes.');
  });
  test('and so is a lasting one', async () => {
    expect(await hear(answer({ addRule: juniper.rules[0]! }))).toBe('Alex said yes.');
  });
});

describe('a question the server no longer has', () => {
  test('is asked again after a while, under the same number', async () => {
    await laptop.chrome.ask({ kind: 'ask-time', minutes: 15, reason: null });
    await laptop.quiet();
    const [first] = laptop.server.asks.splice(0); // put back from a backup made before
    await laptop.pass(5);
    expect(laptop.server.asks).toEqual([]);
    await laptop.pass(60);
    expect(laptop.server.asks).toEqual([first]);
  });
  test('asked with the clock two months ahead, it goes out with the right time on it and does not wait for ever', async () => {
    laptop.server.online = false;
    laptop.moveClock(60 * 1440);
    await laptop.chrome.ask({ kind: 'ask-time', minutes: 15, reason: null });
    laptop.moveClock(-60 * 1440);
    laptop.server.online = true;
    await laptop.sync();
    await laptop.sync();
    expect(laptop.server.asks.map((a) => a.createdAt <= laptop.server.time())).toEqual([true]);
    laptop.at += 8 * 86_400_000;
    await laptop.sync();
    await laptop.sync();
    expect((await laptop.view()).asks).toEqual([]);
    await laptop.chrome.ask({ kind: 'ask-time', minutes: 15, reason: null });
  });
});

test('the child can look at every day a parent can', async () => {
  expect(await laptop.chrome.ask({ kind: 'my-day', daysAgo: 0 })).toMatchObject({ localDate: day });
  expect(await laptop.chrome.ask({ kind: 'my-day', daysAgo: 7 })).toMatchObject({ localDate: '2026-12-01' });
});

test('the popup does not promise that nothing typed is seen: a search is in the title of its page, and titles are sent', async () => {
  await laptop.visit('https://www.google.com/search?q=how+do+volcanoes+work');
  const tab = laptop.chrome.tabsOpen[0]!;
  tab.title = 'how do volcanoes work - Google Search';
  laptop.chrome.events.onUpdated.emit(tab.id, { title: tab.title });
  await laptop.quiet();
  await laptop.pass(6);
  expect(laptop.server.spans[0]!.tab.title).toContain('how do volcanoes work');
  const words = whatTheySee({ mode: 'off', everyMinutes: null, neverCapture: [] }, 7, '').join(' ');
  expect(words).toContain('A title can include what I searched for');
  expect(words).not.toMatch(/Not what I type\./);
});

test('a blocked page is stopped however its address is spelt', async () => {
  laptop.server.change({ rules: [...juniper.rules, { id: 'b1', match: { domain: 'youtube.com', path: '/@BadChannel' }, category: 'blocked' }, { id: 'b2', match: { domain: 'youtube.com', path: '/café' }, category: 'blocked' }] });
  await laptop.sync();
  expect(laptop.saved('problems') ?? []).toEqual([]);
  for (const path of ['/@BadChannel', '/%40BadChannel/videos', '/caf%C3%A9', '/caf%c3%a9']) {
    const tab = await laptop.visit('https://www.youtube.com' + path);
    expect(laptop.chrome.tab(tab).url.includes('blocked.html') || cover(tab)?.reason === 'blocked', path).toBe(true);
  }
  expect(laptop.chrome.netRules.every((r) => /^[ -~]*$/.test(r.condition.urlFilter ?? ''))).toBe(true); // Chrome refuses the whole set otherwise
});
