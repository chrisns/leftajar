import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { expect, onTestFinished, test } from 'vitest';
import { all, openDatabase, run } from '../src/db.ts';
import { aboutMinute } from '../src/minutes.ts';
import { createSeal } from '../src/seal.ts';
import { beat, day, everything, failsAs, minute, minuteAt, setUp, shown, start } from './helpers.ts';

const iso = (ms: number): string => new Date(ms).toISOString();
const seenCall = (from = start, to = from, id: string = randomUUID(), service = 'meet') => ({ id, service, from: iso(from), to: iso(to) });
const childIn = async (call: Awaited<ReturnType<Awaited<ReturnType<typeof setUp>>['parent']>>['call'], childId = 'juniper') => (await call('overview', {})).children.find((c) => c.childId === childId)!;

test('a call is told to both parents and shown to the child, growing under one id', async () => {
  const home = await setUp();
  const child = await home.laptop();
  const { call } = await home.parent();
  await child.call('sendCalls', { calls: [seenCall(start, start, 'c1')] });
  home.clock.now += 20 * minute;
  await child.call('sendCalls', { calls: [seenCall(start, start + 20 * minute, 'c1')] });
  await child.call('sendCalls', { calls: [seenCall(start, start + 5 * minute, 'c1')] }); // an old one, late
  const expected = [{ callId: 'c1', service: 'Google Meet', from: iso(start), to: iso(start + 20 * minute), seen: null }];
  expect((await childIn(call)).calls).toEqual(expected);
  expect((await childIn((await home.parent('Sam')).call)).calls).toEqual(expected);
  expect((await childIn(call, 'rowan')).calls).toEqual([]);
  await call('sawCalls', { childId: 'rowan', ids: ['c1'] }); // the wrong child
  expect((await childIn(call)).calls).toHaveLength(1);
  await call('sawCalls', { childId: 'juniper', ids: ['c1'] });
  expect((await childIn(call)).calls).toEqual([]);
  expect((await child.call('myDay', { localDate: null })).calls).toMatchObject([{ callId: 'c1', seen: { by: 'Alex' } }]);
});

test('a service this server does not know is still told, and its name is not on the disk in the clear', async () => {
  const home = await setUp();
  const child = await home.laptop();
  await child.call('sendCalls', { calls: [seenCall(start, start, 'c1', 'whatsapp'), seenCall(start, start, 'c2', 'invented-later')] });
  expect((await childIn((await home.parent()).call)).calls!.map((c) => c.service).sort()).toEqual(['Another service', 'WhatsApp']);
  expect(everything(home.dataDir).includes('whatsapp')).toBe(false);
});

test('calls go when their days are up. What a child said stays until a parent has seen it', async () => {
  const home = await setUp();
  const child = await home.laptop();
  const { call } = await home.parent();
  await child.call('sendCalls', { calls: [seenCall()] });
  await child.call('tell', { id: 't1', at: iso(start) });
  await child.call('tell', { id: 't1', at: iso(start) });
  home.clock.now += 8 * day;
  await home.family.cleanUp();
  const db = openDatabase(join(home.dataDir, 'leftajar.sqlite'));
  onTestFinished(() => { db.close(); });
  expect([all(db, 'SELECT id FROM calls'), all(db, 'SELECT id FROM tells')]).toEqual([[], [{ id: 't1' }]]);
  const later = await home.parent();
  expect((await childIn(later.call)).tells).toEqual([{ tellId: 't1', at: iso(start), seen: null }]);
  await later.call('sawCalls', { childId: 'juniper', ids: ['t1'] });
  await home.family.cleanUp();
  expect(all(db, 'SELECT id FROM tells')).toEqual([]);
});

test('what a child said weeks ago on a laptop that was away is not lost', async () => {
  const home = await setUp();
  const child = await home.laptop();
  await child.call('tell', { id: 'old', at: iso(start - 30 * day) });
  await child.call('tell', { id: 'wrong-clock', at: iso(start + 30 * day) });
  expect((await childIn((await home.parent()).call)).tells!.map((t) => t.at)).toEqual([iso(start), iso(start - 30 * day)]);
});

test('limits reach the right child\'s laptop with its next word, and an old version is said to be old', async () => {
  const home = await setUp();
  const [juniper, rowan] = [await home.laptop(), await home.laptop('rowan')];
  const { call } = await home.parent();
  const rules = { allowed: ['meet' as const], weekdays: { from: '16:00', to: '18:00' }, weekend: 'none' as const };
  expect((await juniper.call('heartbeat', beat())).callRules).toBeNull();
  expect((await childIn(call)).laptops[0]!.watchesCalls).toBe(false);
  await call('saveCallRules', { childId: 'juniper', rules });
  expect((await juniper.call('heartbeat', beat({ watchesCalls: true }))).callRules).toEqual(rules);
  expect((await rowan.call('heartbeat', beat())).callRules).toBeNull();
  const child = await childIn(call);
  expect([child.callRules, child.laptops[0]!.watchesCalls]).toEqual([rules, true]);
  expect((await juniper.call('myDay', { localDate: null })).callRules).toEqual(rules);
  await call('saveCallRules', { childId: 'juniper', rules: null });
  expect((await juniper.call('heartbeat', beat())).callRules).toBeNull();
});

test('each of these is only for the one it is for, and only from our own page', async () => {
  const home = await setUp();
  const child = await home.laptop();
  const parent = await home.parent();
  const parents = [['saveCallRules', { childId: 'juniper', rules: null }], ['sawCalls', { childId: 'juniper', ids: ['x'] }]] as const;
  const laptops = [['sendCalls', { calls: [seenCall()] }], ['tell', { id: 't', at: iso(start) }]] as const;
  const auth = { authorization: 'Bearer ' + child.token };
  for (const [name, body] of [...parents, ...laptops]) expect((await home.post(name, body)).status, name + ' signed out').toBe(401);
  for (const [name, body] of parents) {
    expect([401, 403], name + ' from a laptop').toContain((await home.post(name, body, auth)).status);
    const elsewhere = new Request('http://server.test/api/' + name, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', cookie: parent.cookie, 'sec-fetch-site': 'cross-site' } });
    expect((await home.family.fetch(elsewhere)).status, name + ' from another site').toBe(401);
  }
  for (const [name, body] of laptops) expect([401, 403], name + ' from a parent').toContain((await home.post(name, body, { cookie: parent.cookie })).status);
  await expect(parent.call('saveCallRules', { childId: 'nobody', rules: null })).rejects.toEqual(failsAs('not-found'));
  expect((await parent.call('overview', {})).children.map((c) => [c.calls, c.tells])).toEqual([[[], []], [[], []]]);
});

test('a Zoom picture from an older laptop is not kept, and one already here cannot be held for longer', async () => {
  const home = await setUp();
  const child = await home.laptop();
  const { call } = await home.parent();
  const window = shown('https://us02web.zoom.us/wc/123/join', 'Zoom with Sam', 'CALLPAGE ');
  await child.call('sendMinute', minuteAt(start, [window]));
  expect(everything(home.dataDir).includes('CALLPAGE')).toBe(false);
  const held = shown('https://docs.example/castles', 'Castles', 'held ');
  const sent = minuteAt(start, [held]);
  await child.call('sendMinute', sent);
  // As version 0.1.0 of the server would have stored it.
  const db = openDatabase(join(home.dataDir, 'leftajar.sqlite'));
  onTestFinished(() => { db.close(); });
  const seal = createSeal(home.key);
  const about = aboutMinute(child.deviceId, sent.id);
  const [row] = all<{ sealed: Uint8Array }>(db, 'SELECT sealed FROM minutes WHERE id = ?', sent.id);
  run(db, 'UPDATE minutes SET sealed = ? WHERE id = ?', seal.close(Buffer.from(seal.open(row!.sealed, about).toString().replace('https://docs.example/castles', 'https://us02web.zoom.us/wc/1/join')), about), sent.id);
  await expect(call('keepPicture', { keepId: randomUUID(), pictureId: held.picture.id, note: null, reviewOn: null })).rejects.toEqual(failsAs('forbidden'));
});
