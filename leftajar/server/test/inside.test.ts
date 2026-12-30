import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { exampleRules } from '@leftajar/contract/example';
import { RulesDraft } from '@leftajar/contract';
import { expect, onTestFinished, test, vi } from 'vitest';
import { all, openDatabase } from '../src/db.ts';
import { openFamily } from '../src/index.ts';
import { beat, household, listen, minuteAt, setUp, shown, start } from './helpers.ts';

const token = 'made-afresh-at-each-start';
const named = (name: string): string => Buffer.from(name).toString('base64url');

/** A server with the inside door, and one laptop that has sent everything that must never come out of it. */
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
  await home.close();
  const onInternalError = vi.fn();
  const family = await openFamily({
    dataDir: home.dataDir, releaseDir: home.releaseDir, parentDir: null, household, pictureKey: home.key, now: () => home.clock.now,
    onInternalError, onProblem: () => {}, inside: { token },
  });
  onTestFinished(async () => { await family.close(); expect(onInternalError.mock.calls).toEqual([]); });
  const origin = await listen(family.fetch, onInternalError);
  const ask = (path: string, body?: unknown, headers: Record<string, string> = { 'x-leftajar-inside': token, 'x-leftajar-who': named('Zoë') }) =>
    fetch(origin + path, { headers, ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }) });
  const now = async () => (await (await ask('/inside/now')).json() as { children: any[] }).children[0];
  return { home, child, parent, ask, now };
}

test('it is no door at all without the token, and for a parent or a laptop that has none', async () => {
  const { ask, parent, child } = await withInside();
  for (const headers of [{}, { 'x-leftajar-inside': '' }, { 'x-leftajar-inside': token + 'x' }, { 'x-leftajar-who': named('Alex') }, { cookie: parent.cookie }, { authorization: 'Bearer ' + child.token }] as Record<string, string>[]) {
    expect((await ask('/inside/now', undefined, headers)).status).toBe(404);
    expect((await ask('/inside/fun/juniper', { stopped: true }, headers)).status).toBe(404);
    if (!headers['cookie']) expect((await ask('/api/overview', {}, { 'content-type': 'application/json', ...headers })).status).not.toBe(200);
  }
});

test('a server that was given no token has no such door', async () => {
  const home = await setUp();
  for (const given of ['', 'undefined', 'null']) expect((await fetch(home.origin + '/inside/now', { headers: { 'x-leftajar-inside': given } })).status).toBe(404);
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
  const { parent, now, ask } = await withInside();
  const { id } = (await now()).laptops[0].newestPicture;
  // The parents' page asks the first server, which is shut, so this goes in by the inside door's own name.
  const reply = await ask('/api/lockPictures', { pictureIds: [id] }, { 'content-type': 'application/json', 'x-leftajar-inside': token, 'x-leftajar-who': named('Alex'), cookie: parent.cookie });
  expect(reply.status).toBe(200);
  expect((await now()).laptops[0].newestPicture).toBeNull();
});

test('a limit starts tomorrow, in the name of who set it. Hours that make no sense are refused', async () => {
  const { ask } = await withInside();
  expect((await ask('/inside/set/juniper', { kind: 'funMinutes', day: 'school', value: 25 })).status).toBe(200);
  const reply = await ask('/api/control', {}, { 'content-type': 'application/json', 'x-leftajar-inside': token, 'x-leftajar-who': named('Alex') });
  const { rules } = (await reply.json() as { children: any[] }).children[0];
  expect([rules[0].days.school.funMinutes, rules.at(-1).days.school.funMinutes, rules.at(-1).savedBy, rules.at(-1).startsOn]).toEqual([60, 25, 'Zoë', '2026-12-09']);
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
  const later = { 'content-type': 'application/json', 'x-leftajar-inside': token, 'x-leftajar-who': named('Sam') };
  expect((await ask('/api/day', { childId: 'juniper', localDate: '2026-12-08' }, later)).status).toBe(200);
  expect(all(db, "SELECT who FROM record WHERE who = 'Sam'")).toHaveLength(1);
});
