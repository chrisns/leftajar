import type { Call, DayPlan, Policy } from '@prototype/contract';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { createActions, type Actions } from '../../src/parent/actions.ts';
import { childNow, describeGrants, timeGrants, visits } from '../../src/parent/model.ts';
import { essay, game, House, juniper, unlisted } from '../support/house.ts';
import { homeOrigin, Laptop } from '../support/laptop.ts';

// Each of these went wrong once, on the real server, worker and engine.

let house: House;
beforeEach(() => { house = new House(); });
afterEach(async () => { await house.close(); });
const today = '2026-12-08';
const now = (): string => new Date(house.now).toISOString();
const rules = (parent: Call): Promise<Policy> => parent('getPolicy', { childId: juniper });
const child = async (parent: Call) => (await parent('overview', {})).children.find((c) => c.childId === juniper)!;
const signedLeft = async (parent: Call): Promise<number> => { const c = await child(parent); return c.leisureAllowanceSeconds - c.leisureToday.seconds; };

describe('"15 more minutes" is 15 more minutes', () => {
  test('after a parent cut the day below what was already used', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    const play = await laptop.visit(game);
    await house.pass(50);
    const base = await rules(parent);
    await press.setHours(juniper, base, { kind: 'date', localDate: today }, { ...base.plans['school']!, leisureMinutes: 30 });
    await house.news();
    expect(laptop.screen(play)).toBe('no-time-left');
    const policy = await rules(parent);
    const seen = childNow(await child(parent), policy, now());
    expect(describeGrants(seen, policy, timeGrants(policy, now(), seen.left - seen.over, 15)))
      .toBe('Juniper will have 15 min left today, inside hours that close at 19:30. That is on top of 20 min already used past today\'s time.');
    await press.giveTime({}, juniper, 15);
    await house.news();
    expect(await laptop.left()).toBe(15 * 60);
    expect(laptop.screen(play)).toBe('open');
    expect(laptop.chrome.notes.at(-1)).toBe('A parent gave you more free time. You have 15 minutes left today.');
  });
  test('after two laptops each spent it all offline', async () => {
    const press = await house.actions();
    const a = await house.laptop(juniper, 'A');
    const b = await house.laptop(juniper, 'B');
    a.link = b.link = 'down';
    await a.visit(game);
    await b.visit(game);
    await house.pass(61);
    a.link = b.link = 'up';
    await house.news();
    await house.news();
    await press.giveTime({}, juniper, 30);
    await house.news();
    expect(await a.left()).toBe(30 * 60);
  });
});

describe('homework never uses free time, even after a one-off yes to free time', () => {
  const playing = async (laptop: Laptop): Promise<number> => { const before = await laptop.left(); await house.pass(10); return before - await laptop.left(); };
  const volcanoes = { domain: 'museum.example', path: '/volcanoes' };
  test.each([['the same site', { domain: 'museum.example', path: null }], ['part of it', volcanoes]])('%s', async (_name, match) => {
    const press = await house.actions();
    const laptop = await house.laptop();
    await press.allowSite({}, juniper, { url: unlisted, part: false, category: 'leisure', lasting: 'today' });
    await house.news();
    const tab = await laptop.visit(unlisted);
    expect(await playing(laptop)).toBe(600);
    await press.addHomeworkSite([juniper], match);
    await house.news();
    expect(await playing(laptop)).toBe(0);
    house.now = Date.parse('2026-12-09T17:00:00Z'); // the yes is over and the rule stands by itself
    await house.news();
    expect(laptop.screen(tab)).toBe('open');
    expect(await playing(laptop)).toBe(0);
    await press.removeHomeworkSite([juniper], match);
    await house.news();
    expect(laptop.screen(tab)).toBe('ask');
  });
  test('taken off the list the same day, it stops being homework', async () => {
    const press = await house.actions();
    const laptop = await house.laptop();
    await press.allowSite({}, juniper, { url: unlisted, part: false, category: 'leisure', lasting: 'today' });
    await press.addHomeworkSite([juniper], volcanoes);
    await press.removeHomeworkSite([juniper], volcanoes);
    await house.news();
    await laptop.visit(unlisted);
    expect(await playing(laptop)).toBe(600);
  });
  test('allowed from now on, by a button or as an answer', async () => {
    const parent = await house.parent();
    const press = await house.actions();
    const laptop = await house.laptop();
    await press.allowSite({}, juniper, { url: unlisted, part: false, category: 'leisure', lasting: 'today' });
    await laptop.askForSite(unlisted, 'It is for school');
    const asked = (await parent('overview', {})).openRequests[0]!.request.id;
    await press.approveSite({}, juniper, asked, { url: unlisted, part: false, category: 'homework', lasting: 'always' }, null);
    await house.news();
    await laptop.visit(unlisted);
    expect(await playing(laptop)).toBe(0);
    await press.allowSite({}, juniper, { url: 'https://zoo.example/', part: false, category: 'leisure', lasting: 'today' });
    await press.allowSite({}, juniper, { url: 'https://zoo.example/', part: false, category: 'homework', lasting: 'always' });
    await house.news();
    await laptop.visit('https://zoo.example/');
    expect(await playing(laptop)).toBe(0);
  });
});

test('one day of the week is one day, even if other days share its hours', async () => {
  const parent = await house.parent();
  const press = await house.actions();
  const save = async (scope: Parameters<Actions['setHours']>[2], leisureMinutes: number, moved: ('tue' | 'wed')[] = []): Promise<void> => {
    const base = await rules(parent);
    await press.setHours(juniper, base, scope, { ...base.plans['school']!, leisureMinutes }, moved);
  };
  await save({ kind: 'weekday', day: 'mon' }, 90);
  await save({ kind: 'plan', name: 'own-mon' }, 90, ['tue', 'wed']);
  await save({ kind: 'weekday', day: 'mon' }, 0);
  const { plans, week } = await rules(parent);
  expect((['mon', 'tue', 'wed', 'thu'] as const).map((d) => plans[week[d]]!.leisureMinutes)).toEqual([0, 90, 90, 60]);
});

describe('pressing the button again', () => {
  /** The page's own actions, on a line that can fail either way. */
  async function phone() {
    const parent = await house.parent();
    const line = { state: 'up' as 'up' | 'down' | 'replies-lost' };
    const policy = await rules(parent);
    const left = await signedLeft(parent);
    const call = (async (name: 'overview', input: Record<string, never>) => {
      if (line.state === 'down') throw new TypeError('Failed to fetch');
      const answer = await parent(name, input);
      if (line.state === 'replies-lost' && !/^(getPolicy|overview)$/.test(name)) throw new TypeError('Failed to fetch');
      return answer;
    }) as Call;
    return { parent, line, press: createActions({ call, now, policy: () => policy, leftSeconds: () => left, pausedUntil: () => null }) };
  }
  const lateAsk = async (): Promise<{ laptop: Laptop; id: string; play: number }> => {
    const laptop = await house.laptop();
    house.now = Date.parse('2026-12-08T19:40:00Z');
    await house.news();
    const play = await laptop.visit(game);
    await laptop.askForTime(15);
    return { laptop, play, id: (await (await house.parent())('overview', {})).openRequests[0]!.request.id };
  };
  test.each([10, 20, 80])('%i minutes after a yes that never arrived, the child gets the whole time', async (wait) => {
    const { laptop, id, play } = await lateAsk();
    const { line, press } = await phone();
    const question = {};
    line.state = 'down';
    await expect(press.approveTime(question, juniper, id, 15, null)).rejects.toThrow('Failed to fetch');
    line.state = 'up';
    house.now += wait * 60_000;
    await press.approveTime(question, juniper, id, 15, null);
    await house.news();
    await laptop.go(play, game);
    await house.pass(14);
    expect(laptop.screen(play)).toBe('open');
    await house.pass(47);
    expect(laptop.screen(play)).toBe('outside-hours');
  });
  test('a yes that did arrive is only repeated, however late', async () => {
    const { id } = await lateAsk();
    const { parent, line, press } = await phone();
    const question = {};
    line.state = 'replies-lost';
    await expect(press.approveTime(question, juniper, id, 15, null)).rejects.toThrow('Failed to fetch');
    line.state = 'up';
    house.now += 20 * 60_000;
    expect(await press.approveTime(question, juniper, id, 15, null)).toBe('Juniper has 15 more minutes.');
    expect((await child(parent)).leisureAllowanceSeconds).toBe(75 * 60);
  });
  test('time given without being asked: arrived, half arrived or lost, it counts once and is all usable', async () => {
    for (const lost of ['all', 'second', 'none'] as const) {
      const fresh = new House();
      house.now = fresh.now = Date.parse('2026-12-08T19:40:00Z');
      const old = house;
      house = fresh;
      await old.close();
      const { parent, line, press } = await phone();
      const sheet = {};
      line.state = lost === 'all' ? 'down' : 'replies-lost'; // the first grant arrives, its reply does not, and the second is never sent
      await expect(press.giveTime(sheet, juniper, 15)).rejects.toThrow('Failed to fetch');
      if (lost === 'none') await press.giveTime(sheet, juniper, 15).catch(() => undefined);
      line.state = 'up';
      house.now += 20 * 60_000;
      await press.giveTime(sheet, juniper, 15);
      await press.giveTime(sheet, juniper, 15);
      expect((await child(parent)).leisureAllowanceSeconds, lost).toBe(75 * 60);
      const until = Math.max(...(await rules(parent)).grants.map((g) => (g.kind === 'hours' ? Date.parse(g.until) : 0)));
      if (lost !== 'none') expect(until - house.now, lost).toBe(15 * 60_000); // and hours that came first are not added to
    }
  });
  test('a site allowed for an hour is allowed for an hour', async () => {
    const laptop = await house.laptop();
    await laptop.askForSite(unlisted);
    const { parent, line, press } = await phone();
    const { id } = (await parent('overview', {})).openRequests[0]!.request;
    const question = {};
    const answer = { url: unlisted, part: false, category: 'homework', lasting: 'hour' } as const;
    line.state = 'down';
    await expect(press.approveSite(question, juniper, id, answer, null)).rejects.toThrow('Failed to fetch');
    line.state = 'up';
    house.now += 50 * 60_000;
    await press.approveSite(question, juniper, id, answer, null);
    const grant = (await rules(parent)).grants.at(-1)!;
    expect(grant.kind === 'site' && Date.parse(grant.until) - house.now).toBe(3_600_000);
  });
  test('saved hours whose reply was lost are not blamed on the other parent, but a real clash is', async () => {
    const { parent, line, press } = await phone();
    const base = await rules(parent);
    const save = (leisureMinutes: number, scope: Parameters<Actions['setHours']>[2]): Promise<string> =>
      press.setHours(juniper, base, scope, { ...base.plans['school']!, leisureMinutes } satisfies DayPlan);
    for (const scope of [{ kind: 'date', localDate: today }, { kind: 'plan', name: 'weekend' }, { kind: 'weekday', day: 'fri' }] as const) {
      line.state = 'replies-lost';
      await expect(save(45, scope)).rejects.toThrow('Failed to fetch');
      line.state = 'up';
      const { version } = await rules(parent);
      expect(await save(45, scope)).toBe('Juniper\'s hours are saved.');
      expect((await rules(parent)).version).toBe(version);
      await expect(save(30, scope)).rejects.toThrow('Someone else changed this while you were editing, to 45 min');
    }
  });
});

test('a warning point passed by use on the other laptop is still announced', async () => {
  const a = await house.laptop(juniper, 'A');
  const b = await house.laptop(juniper, 'B');
  await a.visit(essay);
  await b.visit(game);
  await house.pass(49.5);
  await house.news();
  await house.news();
  a.link = 'down';
  await a.visit(game);
  await b.visit(game);
  a.link = 'up';
  await house.pass(9);
  for (const said of ['About 10 minutes', 'About 5 minutes']) expect([a, b].map((l) => l.chrome.notes.join().includes(said)), said).toEqual([true, true]);
});

test('a server that starts again empty does not hand the day back', async () => {
  const other = new House();
  let server = house;
  const code = async (at: House): Promise<string> => (await (await at.parent())('createEnrolmentCode', { childId: juniper })).code;
  const laptop = new Laptop({ name: 'Laptop', now: () => house.now, server: (r) => server.fetch(r) });
  house.laptops.push(laptop);
  await laptop.setUp(await code(house));
  await laptop.visit(game);
  server = other;
  await house.pass(61);
  other.now = house.now;
  const again = await code(other);
  await laptop.inside(() => laptop.chrome.ask({ kind: 'enrol', origin: homeOrigin, code: again, deviceName: 'Laptop' }));
  await laptop.quiet();
  expect(await laptop.left()).toBe(0);
  laptop.expectFault('The server refused: Unknown or missing token'); // until it was set up again
  await other.close();
});

test('a server full of questions still takes activity, and the extra question waits its turn', async () => {
  const parent = await house.parent();
  for (const name of ['One', 'Two']) {
    const laptop = await house.laptop(juniper, name);
    for (let i = 0; i < 10; i += 1) await laptop.askForSite('https://site' + i + '.example/');
  }
  const third = await house.laptop(juniper, 'Three');
  await third.askForTime(15);
  await third.visit(game);
  await house.pass(12);
  expect((await parent('day', { childId: juniper, localDate: today })).seconds.leisure).toBeGreaterThanOrEqual(600);
  expect((await third.view()).asks).toMatchObject([{ state: 'waiting-to-send' }]);
  expect((await third.view()).problems).toEqual([]);
  const { id } = (await parent('overview', {})).openRequests[0]!.request;
  await (await house.actions()).refuse(juniper, id, null);
  await house.news();
  expect((await third.view()).asks).toMatchObject([{ state: 'sent' }]);
});

test('an address cut short in an awkward place still syncs, records and pauses', async () => {
  const parent = await house.parent();
  const laptop = await house.laptop();
  const tab = await laptop.visit('https://scratch.mit.edu/'.padEnd(1998, 'a') + '/.hidden');
  await house.pass(1);
  await (await house.actions()).pause([juniper], null, null);
  await house.pass(1);
  expect(laptop.screen(tab)).toBe('locked');
  expect((await parent('day', { childId: juniper, localDate: today })).seconds.leisure).toBe(90); // the pause arrives at the next half minute
});

test('a browser closed after two minutes shows two minutes on the parent page', async () => {
  const parent = await house.parent();
  const laptop = await house.laptop();
  await laptop.visit(game);
  await house.pass(2);
  laptop.chrome.restartBrowser();
  laptop.chrome.tabsOpen = [];
  house.now += 2 * 3_600_000;
  laptop.boot();
  await laptop.quiet();
  await house.news();
  const [visit] = visits(await parent('day', { childId: juniper, localDate: today }));
  expect(visit!.to - visit!.from).toBe(120_000);
});

describe('offline, with the clock put back', () => {
  test('an hour asleep afterwards does not undo what makes up for it', async () => {
    const laptop = await house.laptop();
    laptop.link = 'down';
    const play = await laptop.visit(game);
    laptop.clockErrorMs = -60 * 60_000;
    await house.pass(0.5); // no alarm rings now, so it is noticed at the worker's own next look
    house.now += 60 * 60_000;
    laptop.sleptMs += 60 * 60_000;
    await laptop.tick();
    house.now = Date.parse('2026-12-08T19:45:00Z');
    await laptop.tick();
    expect(laptop.screen(play)).toBe('outside-hours');
  });
  test('KNOWN LIMIT, listed in the README: a wrong clock can make closing time come late, but the minutes still count', async () => {
    const laptop = await house.laptop();
    await laptop.visit(essay);
    await house.pass(140); // 19:20
    laptop.link = 'down';
    await laptop.tick();
    house.now += 160 * 60_000; // really 22:00
    laptop.clockErrorMs = -160 * 60_000;
    laptop.chrome.restartBrowser();
    laptop.boot();
    await laptop.quiet();
    const play = await laptop.visit(game);
    await house.pass(8);
    expect(laptop.screen(play)).toBe('open');
    expect(await laptop.left()).toBe(52 * 60);
    laptop.link = 'up';
    await house.news();
    expect(laptop.screen(play)).toBe('outside-hours');
  });
});
