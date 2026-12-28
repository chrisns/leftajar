import type { Call } from '@prototype/contract';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { createEngine } from '../../src/engine/index.ts';
import { essay, game, help, House, juniper, unlisted } from '../support/house.ts';

let house: House;
beforeEach(() => { house = new House(); });
afterEach(async () => { await house.close(); });
const iso = (ms: number): string => new Date(ms).toISOString();

async function approveTime(parent: Call, minutes: number, note: string | null = null): Promise<void> {
  const [asked] = (await parent('overview', {})).openRequests;
  await (await house.actions()).approveTime({}, asked!.childId, asked!.request.id, minutes, note);
}
const childNow = async (parent: Call) => (await parent('overview', {})).children.find((c) => c.childId === juniper)!;

test('browse, run out, homework stays open, ask, grant, obey', async () => {
  const parent = await house.parent();
  const laptop = await house.laptop();
  const play = await laptop.visit(game);
  await house.pass(20);
  const write = await laptop.visit(essay);
  await house.pass(30);
  expect(await laptop.left()).toBe(40 * 60); // homework took nothing
  await laptop.use(play);
  await house.pass(41);
  expect(laptop.screen(play)).toBe('no-time-left');
  expect(laptop.screen(await laptop.visit('https://www.bbc.co.uk/news'))).toBe('stopped');
  expect(laptop.screen(write)).toBe('open');
  expect(laptop.screen(await laptop.visit('https://www.bbc.co.uk/bitesize/topics/x'))).toBe('open');
  await house.pass(10);
  expect(await childNow(parent)).toMatchObject({ leisureToday: { seconds: 3600 }, leisureAllowanceSeconds: 3600 });

  await laptop.use(play);
  await laptop.askForTime(15, 'Nearly finished my level');
  expect(house.notices.map((n) => n.kind)).toEqual(['laptop-enrolled', 'request']);
  await approveTime(parent, 15, 'Then tea');
  await house.news();
  expect(laptop.screen(play)).toBe('open');
  expect(laptop.chrome.notes.join()).toContain('Alex said yes. Then tea');
  expect(await laptop.left()).toBe(15 * 60);
  await house.pass(16);
  expect(laptop.screen(play)).toBe('no-time-left');
  expect(laptop.screen(write)).toBe('open');

  const day = await parent('day', { childId: juniper, localDate: '2026-12-08' });
  expect(day.seconds.leisure).toBe(75 * 60);
  expect(day.seconds.homework).toBeGreaterThanOrEqual(40 * 60);
  expect(day.blocked.map((b) => b.reason)).toContain('no-time-left');
});

test('a site is asked for, allowed as homework, and opens', async () => {
  const parent = await house.parent();
  const laptop = await house.laptop();
  const tab = await laptop.visit(unlisted);
  expect(laptop.screen(tab)).toBe('stopped');
  await laptop.askForSite(unlisted, 'Volcano poster');
  const [asked] = (await parent('overview', {})).openRequests;
  const answer = { url: unlisted, part: false, category: 'homework', lasting: 'hour' } as const;
  expect(await (await house.actions()).approveSite({}, juniper, asked!.request.id, answer, null)).toBe('museum.example is allowed for Juniper for an hour.');
  await house.news();
  expect(laptop.screen(await laptop.visit(unlisted))).toBe('open');
  await house.pass(61);
  expect(laptop.screen(await laptop.visit(unlisted))).toBe('stopped');
});

test('the server restarts: nothing is lost, repeated or handed back', async () => {
  const parent = await house.parent();
  const laptop = await house.laptop();
  const play = await laptop.visit(game);
  await house.pass(60);
  expect(laptop.screen(play)).toBe('no-time-left');
  await laptop.askForTime(15);
  await approveTime(parent, 15);
  await house.stopServer();
  await house.pass(5);
  expect(laptop.screen(play)).toBe('no-time-left'); // the answer had not reached it
  expect((await laptop.view()).problems.join()).toContain('Could not reach the server');

  house.startServer();
  await house.news();
  expect(laptop.screen(play)).toBe('open');
  expect(await laptop.left()).toBe(15 * 60);
  expect((await childNow(parent)).leisureToday.seconds).toBe(3600); // the old sign-in still works too
  await house.stopServer();
  house.startServer();
  await house.pass(20);
  expect(laptop.screen(play)).toBe('no-time-left');
  expect(laptop.chrome.notes.filter((n) => n.includes('Alex said yes'))).toHaveLength(1);
  expect((await parent('day', { childId: juniper, localDate: '2026-12-08' })).seconds.leisure).toBe(75 * 60);
});

test('away from home: the rules hold, the question waits, and all of it arrives once', async () => {
  const parent = await house.parent();
  const laptop = await house.laptop();
  await house.pass(1);
  laptop.link = 'down';
  const play = await laptop.visit(game);
  await house.pass(61, { killWorkers: true });
  expect(laptop.screen(play)).toBe('no-time-left');
  expect(laptop.screen(await laptop.visit(essay))).toBe('open');
  expect(laptop.screen(await laptop.visit(help))).toBe('open');
  await laptop.use(play);
  await laptop.askForTime(10);
  expect((await laptop.view()).asks).toMatchObject([{ state: 'waiting-to-send' }]);
  expect((await parent('overview', {})).openRequests).toEqual([]);

  laptop.link = 'replies-lost'; // the server hears, the laptop does not hear back
  await house.pass(1);
  laptop.link = 'up';
  await house.news();
  expect((await parent('overview', {})).openRequests).toHaveLength(1);
  await approveTime(parent, 10);
  await house.news();
  expect(laptop.screen(play)).toBe('open');
  const day = await parent('day', { childId: juniper, localDate: '2026-12-08' });
  expect(day.seconds.leisure).toBe(3600);
  expect(JSON.stringify([day, laptop.sent])).not.toContain('childline');
});

test('two laptops, one allowance', async () => {
  const kitchen = await house.laptop(juniper, 'Kitchen');
  const bedroom = await house.laptop(juniper, 'Bedroom');
  await kitchen.visit(game);
  await house.pass(20);
  await kitchen.visit(essay);
  await bedroom.visit(game);
  await house.pass(20);
  await house.news();
  expect(await kitchen.left()).toBe(20 * 60);
  expect(await bedroom.left()).toBe(20 * 60);
});

test('a command reaches a laptop whose request the server is really holding', async () => {
  const parent = await house.parent();
  const laptop = await house.laptop();
  const tab = await laptop.visit(essay);
  laptop.holding = true;
  laptop.inside(() => { laptop.chrome.events.onAlarm.emit({ name: 'tick' }); });
  await new Promise((r) => { setTimeout(r, 300); });
  const began = performance.now();
  await parent('sendCommand', { childId: juniper, deviceId: null, expiresAt: iso(house.now + 60_000), body: { type: 'lock', until: null, note: 'Dinner' } });
  while (laptop.screen(tab) !== 'locked' && performance.now() - began < 5000) await new Promise((r) => { setTimeout(r, 5); });
  const took = performance.now() - began;
  expect(laptop.screen(tab)).toBe('locked');
  expect(took).toBeLessThan(2000);
  console.log(`lock reached the held laptop in ${Math.round(took)} ms, in process`);
  await house.stopServer(); // lets the held request go
  await laptop.quiet();
});

test('what the parent page can do, done to a real laptop', async () => {
  const parent = await house.parent();
  const press = await house.actions();
  const laptop = await house.laptop();
  const play = await laptop.visit(game);
  await house.news();

  await press.pause([juniper], null, 'Tea is ready');
  expect((await childNow(parent)).devices[0]!.pause).toEqual({ until: null, arrived: false }); // a reloaded page still knows
  await house.news();
  expect(laptop.screen(play)).toBe('locked');
  expect((await childNow(parent)).devices[0]).toMatchObject({ locked: true, pause: { until: null, arrived: true } });
  await press.unpause(juniper);
  await house.news();
  expect(laptop.screen(play)).toBe('open');
  expect((await childNow(parent)).devices[0]!.pause).toBeUndefined();

  // Just today: less time, from the parent's own page, and tomorrow is left alone.
  const base = await parent('getPolicy', { childId: juniper });
  const plan = { ...base.plans['school']!, leisureMinutes: 0 };
  await press.setHours(juniper, base, { kind: 'date', localDate: '2026-12-08' }, plan);
  await house.news();
  expect(laptop.screen(play)).toBe('no-time-left');
  await expect(press.setHours(juniper, base, { kind: 'date', localDate: '2026-12-08' }, { ...plan, leisureMinutes: 5 })).rejects.toThrow(/Someone else changed this/);

  await press.addHomeworkSite([juniper], { domain: 'scratch.mit.edu', path: null });
  await house.news();
  expect(laptop.screen(play)).toBe('open');
  await press.removeHomeworkSite([juniper], { domain: 'scratch.mit.edu', path: null });
  await house.news();
  expect(laptop.screen(play)).toBe('ask'); // its old free time rule was replaced, so the page warns before removing
});

test('more time given twice by one press counts once', async () => {
  const parent = await house.parent();
  const press = await house.actions();
  const laptop = await house.laptop();
  await laptop.visit(game);
  await house.pass(10);
  const sheet = {};
  await press.giveTime(sheet, juniper, 15);
  await press.giveTime(sheet, juniper, 15); // the reply was lost, so the parent pressed again
  await house.news();
  expect(await laptop.left()).toBe(65 * 60);
  expect((await childNow(parent)).leisureAllowanceSeconds).toBe(75 * 60);
});

test('the child reads the engine\'s words, and how much of the time still fits', async () => {
  const laptop = await house.laptop();
  const play = await laptop.visit(game);
  await house.pass(1);
  expect((await laptop.view()).leisure).toMatchObject({ leftSeconds: 59 * 60, playableSeconds: 59 * 60 });
  await laptop.visit(essay);
  await house.pass(134); // 19:15, and hours close at 19:30
  expect((await laptop.view()).leisure).toMatchObject({ leftSeconds: 59 * 60, playableSeconds: 15 * 60 });
  await laptop.use(play);
  await house.pass(16);
  const words = createEngine().outlook({
    policy: laptop.saved('policy'), now: iso(house.now), url: game, extraGrants: [], lock: null, leisureUsed: { localDate: '2026-12-08', seconds: 16 * 60 },
  }).text;
  expect(words).toContain('16:00 tomorrow');
  expect(laptop.chrome.tab(play).cover).toMatchObject({ cover: { reason: 'outside-hours', body: words } });
});
