import { randomUUID } from 'node:crypto';
import { setTimeout as pause } from 'node:timers/promises';
import { join } from 'node:path';
import { exampleRules } from '@leftajar/contract/example';
import { RulesDraft } from '@leftajar/contract';
import { expect, onTestFinished, test } from 'vitest';
import { all, openDatabase } from '../src/db.ts';
import { as, beat, minuteAt, setUp, shown, start, token } from './helpers.ts';

const named = (name: string): string => Buffer.from(name).toString('base64url');

/** A server, and one laptop that has sent everything that must never come out for an entity. */
async function withInside(rules: Partial<RulesDraft> = {}) {
  const home = await setUp();
  const child = await home.laptop();
  const parent = await home.parent();
  // Its version first: what becomes of sites on no list cannot be chosen for a laptop too old to know it.
  await child.call('heartbeat', beat({ version: '0.2.0' }));
  await parent.call('saveRules', { childId: 'juniper', basedOn: 0, from: 'today', draft: RulesDraft.parse({ ...exampleRules.juniper, ...rules }) });
  await child.call('sendMinute', minuteAt(start, [shown('https://secret-address.example/', 'secret title')]));
  await child.call('sendCalls', { calls: [{ id: 'c1', service: 'meet', from: new Date(start).toISOString(), to: new Date(start).toISOString() }] });
  await child.call('tell', { id: 't1', at: new Date(start).toISOString() });
  const ask = (path: string, body?: unknown, headers: Record<string, string> = as('Zoë')) =>
    fetch(home.origin + path, { headers, ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }) });
  const now = async () => (await (await ask('/inside/now')).json() as { children: any[] }).children[0];
  return { home, child, parent, ask, now };
}

test('it is no door at all without the token, for a laptop no more than for a stranger', async () => {
  const { ask, child } = await withInside();
  for (const headers of [{}, { 'x-leftajar-inside': '' }, { 'x-leftajar-inside': 'undefined' }, { 'x-leftajar-inside': token + 'x' }, { 'x-leftajar-who': named('Alex') }, { authorization: 'Bearer ' + child.token }] as Record<string, string>[]) {
    expect((await ask('/inside/now', undefined, headers)).status).toBe(404);
    expect((await ask('/inside/fun/juniper', { stopped: true }, headers)).status).toBe(404);
    expect((await ask('/api/overview', {}, { 'content-type': 'application/json', ...headers })).status).not.toBe(200);
  }
});

test('there is no page, and no way to sign in', async () => {
  const { origin, post } = await setUp();
  for (const path of ['/', '/index.html', '/parent.html', '/pages.json', '/leftajar.sqlite', '/update/update.xml']) expect((await fetch(origin + path)).status, path).toBe(404);
  expect((await post('signIn', { name: 'Alex', passphrase: 'made up' })).status).toBe(404);
});

test('whoever waits hears of a change at once, and of nothing that only read', async () => {
  const { ask, child, parent } = await withInside();
  const number = async () => (await (await ask('/inside/now')).json() as { number: number }).number;
  const after = (seen: number) => ask('/inside/wait/' + seen).then(async (r) => (await r.json() as { number: number }).number);
  const changes: [string, () => Promise<unknown>][] = [
    ['a minute', () => child.call('sendMinute', minuteAt(start + 60_000))],
    ['a heartbeat', () => child.call('heartbeat', beat({ version: '0.2.1' }))],
    ['a parent', () => parent.call('press', { childId: 'juniper', id: 'p1', press: { kind: 'give', minutes: 5 } })],
    ['a switch', () => ask('/inside/fun/juniper', { stopped: true })],
  ];
  for (const [what, make] of changes) {
    const before = await number();
    let heard = false;
    const waiting = after(before).then((n) => { heard = true; return n; });
    await parent.call('overview', {});
    await child.call('myDay', { localDate: null });
    await expect(parent.call('takeBack', { childId: 'juniper', orderId: 'never-was' })).rejects.toThrow();
    await pause(30);
    expect(heard, 'before ' + what).toBe(false);
    await make();
    expect(await waiting, what).not.toBe(before);
  }
  // A number from the server that ran before this one.
  expect(await after(1)).toBe(await number());
});

test('a check-in that waits counts when it arrives, and one that says nothing new does not count', async () => {
  const { ask, child } = await withInside();
  const number = async () => (await (await ask('/inside/now')).json() as { number: number }).number;
  const said = { waitSeconds: 0, rulesVersion: 1, rulesRefused: null, done: [] };
  const before = await number();
  await child.call('checkIn', said);
  const first = await number();
  await child.call('checkIn', said);
  expect([first === before, await number() === first]).toEqual([false, true]);
});

test('Home Assistant is not kept waiting for it when the server stops', async () => {
  const { ask, home } = await withInside();
  const { number } = await (await ask('/inside/now')).json() as { number: number };
  const waiting = ask('/inside/wait/' + number);
  await pause(30);
  await home.close();
  expect((await waiting).status).toBe(200);
});

test('what it says for entities holds no address, title, word or message', async () => {
  const { ask, now } = await withInside();
  const said = await (await ask('/inside/now')).text();
  for (const secret of ['secret', 'https:', 'title', 'upset', 'url']) expect(said).not.toContain(secret);
  const juniper = await now();
  expect(Object.keys(juniper).sort()).toEqual(['asks', 'calls', 'childId', 'flags', 'fun', 'laptops', 'lastCall', 'limits', 'name', 'tells', 'waiting']);
  expect(juniper).toMatchObject({ waiting: 2, tells: ['t1'], lastCall: { id: 'c1', service: 'Google Meet' }, limits: { funMinutes: { school: 60 } } });
  expect(juniper.laptops[0].newestPicture.id).toEqual(expect.any(String));
});

test('a locked picture is not the newest', async () => {
  const { parent, now } = await withInside();
  const { id } = (await now()).laptops[0].newestPicture;
  await parent.call('lockPictures', { pictureIds: [id] });
  expect((await now()).laptops[0].newestPicture).toBeNull();
});

test('a limit starts tomorrow, in the name of who set it. Hours that make no sense are refused', async () => {
  const { ask, parent } = await withInside();
  expect((await ask('/inside/set/juniper', { kind: 'funMinutes', day: 'school', value: 25 })).status).toBe(200);
  const { rules } = (await parent.call('control', {})).children[0]!;
  expect([rules[0]!.days.school.funMinutes, rules.at(-1)!.days.school.funMinutes, rules.at(-1)!.savedBy, rules.at(-1)!.startsOn]).toEqual([60, 25, 'Zoë', '2026-12-09']);
  for (const body of [{ kind: 'funMinutes', day: 'school', value: -1 }, { kind: 'funCloses', night: 'other', value: 'late' }, { kind: 'everything', value: 1 }, null]) {
    expect((await ask('/inside/set/juniper', body)).status, JSON.stringify(body)).toBe(400);
  }
  expect((await ask('/inside/set/nobody', { kind: 'freeMinutes', value: 5 })).status).toBe(404);
  expect((await ask('/inside/set/rowan', { kind: 'freeMinutes', value: 5 })).status, 'no first limits yet').toBe(409);
});

test('fun stops and starts again, once each. Minutes are given once however often they are sent', async () => {
  const { ask, now } = await withInside();
  for (const stopped of [true, true]) expect((await ask('/inside/fun/juniper', { stopped })).status).toBe(200);
  expect((await now()).fun).toMatchObject({ now: 'stopped', stopped: true });
  expect((await ask('/inside/fun/juniper', { stopped: false })).status).toBe(200);
  expect((await now()).fun.stopped).toBe(false);
  const before = (await now()).fun.leftSeconds;
  const give = { id: randomUUID(), press: { kind: 'give', minutes: 15 } };
  for (const _ of [1, 2]) expect((await ask('/inside/press/juniper', give)).status).toBe(200);
  expect((await now()).fun.leftSeconds - before).toBe(15 * 60);
});

test('fun used and fun left add up to the day, with what sites on no list took', async () => {
  const { ask, now, child } = await withInside({ unlistedAfter: 'uses-fun' });
  const free = exampleRules.juniper.trustMinutes;
  const minutes = Array.from({ length: free + 5 }, (_, i) => ({ at: new Date(start - (i + 1) * 60_000).toISOString(), as: i < 2 ? 'fun' : 'trust', seconds: 60, claimId: null }));
  const before = (await now()).fun.leftSeconds;
  expect((await ask('/api/sendCounted', { minutes }, { 'content-type': 'application/json', authorization: 'Bearer ' + child.token })).status).toBe(200);
  // Two of fun, and three past the free ones.
  expect((await now()).fun).toMatchObject({ usedSeconds: 5 * 60, leftSeconds: before - 5 * 60, freeLeftSeconds: 0 });
});

test('a code read out after a stop opens fun, and the stop can be pressed again over it', async () => {
  const { ask, now, home, child } = await withInside();
  const stop = async () => { expect((await ask('/inside/fun/juniper', { stopped: true })).status).toBe(200); home.clock.now += 1000; };
  await stop();
  const [from, to] = [home.clock.now, home.clock.now + 3_600_000].map((ms) => new Date(ms).toISOString());
  const code = { id: 'code-1', at: from, what: { kind: 'code', from, to, gives: [{ day: from!.slice(0, 10), minutes: 60 }] } };
  expect((await ask('/api/sendCodes', { codes: [code] }, { 'content-type': 'application/json', authorization: 'Bearer ' + child.token })).status).toBe(200);
  home.clock.now += 1000;
  expect((await now()).fun).toMatchObject({ now: 'open', stopped: false });
  await stop();
  expect((await now()).fun).toMatchObject({ now: 'stopped', stopped: true });
  // Off takes back both stops.
  expect((await ask('/inside/fun/juniper', { stopped: false })).status).toBe(200);
  expect((await now()).fun).toMatchObject({ now: 'open', stopped: false });
});

test('one call can be shut without touching the others', async () => {
  const { ask, now } = await withInside();
  expect((await ask('/inside/set/juniper', { kind: 'calls', service: 'zoom', value: false })).status).toBe(200);
  expect((await now()).calls).toEqual({ meet: true, zoom: false, teams: true, other: true });
});

test('a day or a picture that a parent opens from Home Assistant is written down in their name', async () => {
  const { ask, home, now } = await withInside();
  const { id } = (await now()).laptops[0].newestPicture;
  const db = openDatabase(join(home.dataDir, 'leftajar.sqlite'));
  onTestFinished(() => { db.close(); });
  const looks = () => all(db, "SELECT who FROM record WHERE who = 'Zoë'").length;
  expect((await ask('/inside/days/juniper')).status).toBe(200);
  expect(looks(), 'the list of days shows nothing that was on screen').toBe(0);
  expect((await ask(`/api/picture/${id}/full`)).status).toBe(200);
  expect(looks()).toBe(1);
  await (await home.parent('Sam')).call('day', { childId: 'juniper', localDate: '2026-12-08' });
  expect(all(db, "SELECT who FROM record WHERE who = 'Sam'")).toHaveLength(1);
});

test('days off come from the calendar: in the rules for today and in those that wait, and only when they are other days', async () => {
  const { ask, parent } = await withInside();
  const send = async (days: unknown[], child = 'juniper') => (await ask('/inside/holidays/' + child, { days }, as('Home Assistant'))).status;
  const rules = async () => (await parent.call('control', {})).children[0]!.rules;
  const off = async () => (await rules()).map((r) => r.calendar.daysOff);
  const half = { name: 'Half term', from: '2027-02-15', to: '2027-02-19' };
  const halfOff = { name: 'Half term', dates: { from: half.from, to: half.to } };
  expect(await send([half])).toBe(200);
  expect(await off(), 'what was there before is gone').toEqual([[halfOff]]);
  expect((await rules())[0]).toMatchObject({ version: 2, startsOn: '2026-12-08', savedBy: 'Home Assistant', trustMinutes: exampleRules.juniper.trustMinutes });
  expect((await ask('/inside/set/juniper', { kind: 'freeMinutes', value: 5 })).status).toBe(200);
  const snow = { name: ' ', from: '2026-12-08', to: '2026-12-08' };
  expect(await send([half, snow])).toBe(200);
  const noSchool = { name: 'No school', dates: { from: '2026-12-08', to: '2026-12-08' } };
  expect(await off()).toEqual([[noSchool, halfOff], [noSchool, halfOff]]);
  expect((await rules()).map((r) => [r.startsOn, r.trustMinutes])).toEqual([['2026-12-08', exampleRules.juniper.trustMinutes], ['2026-12-09', 5]]);
  const { version } = (await rules()).at(-1)!;
  expect(await send([{ name: 'Over', from: '2026-12-01', to: '2026-12-02' }, snow, half])).toBe(200);
  expect((await rules()).at(-1)!.version, 'nothing new, so nothing saved').toBe(version);
  expect(await send([half], 'rowan'), 'no limits yet').toBe(200);
  expect(await send([{ name: 'Half term', from: 'soon', to: 'later' }])).toBe(400);
  expect(await send([])).toBe(200);
  expect(await off()).toEqual([[], []]);
});
