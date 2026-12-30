import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { addDays, playDay } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { all, openDatabase } from '../../src/db.ts';
import { sixthStep } from '../../src/control/tables.ts';
import { at, checking, day, failsAs, minute, ready } from './helpers.ts';

const what = (from: string, to: string, minutes = 60) => ({ kind: 'code' as const, from, to, gives: [{ day: '2026-12-08', minutes }] });

test('a secret is made once, given to its own laptop only, and never said again', async () => {
  const { alex, blue, control, dataDir } = await ready();
  const { secret } = await alex.call('setCodes', { deviceId: blue.deviceId, change: { what: 'make', minutes: 60 } });
  expect(secret).toMatch(/^[A-Z2-7]{32}$/);
  expect((await control()).laptops[0]!.codes).toMatchObject({ setting: { minutes: 60, by: 'Alex' }, onLaptop: false });
  // One from before codes is not told, and nothing waits for it.
  expect((await blue.call('checkIn', checking())).codes).toBeUndefined();
  const { codes } = await blue.call('checkIn', checking({ codes: 0 }));
  expect(codes).toMatchObject({ secret, minutes: 60 });
  expect((await blue.call('checkIn', checking({ codes: codes!.version }))).codes).toBeUndefined();
  expect((await control()).laptops[0]!.codes!.onLaptop).toBe(true);
  expect(JSON.stringify(await control())).not.toContain(secret);
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  for (const table of ['code_secrets', 'record']) expect(all(db, `SELECT * FROM ${table}`).map((row) => Object.values(row as object).map((v) => (v instanceof Uint8Array ? Buffer.from(v).toString('latin1') : String(v))).join()).join()).not.toContain(secret);
  db.close();
});
test('a parent is told that a laptop from before codes must update first, also after an undo', async () => {
  const { alex, blue, control } = await ready();
  const canUse = async (): Promise<unknown> => (await control()).laptops[0]!.codes!.canUse;
  expect(await canUse()).toBe(false); // never heard
  await blue.call('checkIn', checking());
  expect(await canUse()).toBe(false);
  await blue.call('checkIn', checking({ codes: 0 }));
  expect(await canUse()).toBe(true);
  await alex.call('setCodes', { deviceId: blue.deviceId, change: { what: 'make', minutes: 60 } });
  await blue.call('checkIn', checking()); // older code, sent out again
  expect(await canUse()).toBe(false);
});
test('a laptop that already held codes when home was updated is still known to use them', () => {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE check_ins (laptop_id TEXT); CREATE TABLE code_secrets (laptop_id TEXT, held INTEGER);
    INSERT INTO check_ins VALUES ('has them'), ('never got them'), ('none'); INSERT INTO code_secrets VALUES ('has them', 5), ('never got them', 0);`);
  db.exec(sixthStep);
  expect(db.prepare('SELECT laptop_id FROM check_ins WHERE knows_codes = 1').all().map((r) => r['laptop_id'])).toEqual(['has them']);
  db.close();
});
test('it can be replaced, given other minutes, and stopped', async () => {
  const { alex, blue } = await ready();
  const set = (change: Parameters<typeof alex.call<'setCodes'>>[1]['change']) => alex.call('setCodes', { deviceId: blue.deviceId, change });
  const heard = async () => (await blue.call('checkIn', checking({ codes: 1 }))).codes!;
  await expect(set({ what: 'minutes', minutes: 30 })).rejects.toEqual(failsAs('conflict'));
  const first = await set({ what: 'make', minutes: 60 });
  await set({ what: 'minutes', minutes: 120 });
  expect(await heard()).toMatchObject({ secret: first.secret, minutes: 120 });
  const second = await set({ what: 'make', minutes: 30 });
  expect(second.secret).not.toBe(first.secret);
  expect(await heard()).toMatchObject({ secret: second.secret, minutes: 30 });
  expect((await set({ what: 'stop' })).secret).toBe(null);
  expect((await heard()).secret).toBe(null);
  await expect(alex.call('setCodes', { deviceId: 'nobody', change: { what: 'make', minutes: 60 } })).rejects.toEqual(failsAs('not-found'));
});
test('a stop that ended a code is sent for as long as the code is, and one that did not is let go', async () => {
  const { alex, blue, control, clock } = await ready();
  clock.now = Date.parse(at('03:00')) + day; // in the night after
  const from = new Date(clock.now).toISOString();
  const today = playDay(from, 'Europe/London');
  const gives = [{ day: today, minutes: 60 }, { day: addDays(today, 1), minutes: 60 }];
  await alex.call('press', { childId: 'juniper', id: 'before', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  clock.now += minute;
  const typed = new Date(clock.now).toISOString();
  await blue.call('sendCodes', { codes: [{ id: 'code-1', at: typed, what: { kind: 'code', from: typed, to: new Date(clock.now + 120 * minute).toISOString(), gives } }] });
  clock.now += 39 * minute;
  await alex.call('press', { childId: 'juniper', id: 'after', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  const sent = async (): Promise<string[]> => (await blue.call('checkIn', checking())).orders.map((o) => o.id);
  expect(await sent()).toEqual(['before', 'code-1', 'after']);
  clock.now += 21 * minute; // past 04:00
  expect(await sent()).toEqual(['code-1', 'after']);
  // It heard only once the stop was over, so it was too late, though it did take it.
  await blue.call('checkIn', checking({ done: [{ id: 'after', at: new Date(clock.now).toISOString(), result: 'done' }] }));
  expect((await control()).orders.find((o) => o.order.id === 'after')!.laptops[0]!.arrival).toBe('too-late');
  clock.now += 22 * 60 * minute;
  expect(await sent()).toEqual(['code-1', 'after']);
  clock.now += 2 * 60 * minute;
  expect(await sent()).toEqual([]);
});
test('a used code is told once, counts in the sums at home, and stays on the list for as long as pictures', async () => {
  const { alex, blue, control, clock } = await ready();
  const code = { id: 'code-1', at: at('16:50'), what: what(at('16:50'), at('17:50')) };
  await blue.call('sendCodes', { codes: [code] });
  await blue.call('sendCodes', { codes: [code] });
  const now = await control();
  expect(now.orders[0]!.laptops.map((l) => l.arrival)).toEqual(['done']);
  expect(now.orders.map((o) => o.order)).toEqual([{ id: 'code-1', by: 'A code', at: at('16:50'), what: code.what }]);
  expect(now.laptops[0]!.codes!.used).toEqual([{ at: at('16:50'), minutes: 60 }]);
  expect((await blue.call('checkIn', checking())).orders.map((o) => o.id)).toEqual(['code-1']);
  await alex.call('takeBack', { childId: 'juniper', orderId: 'code-1' });
  await blue.call('sendCodes', { codes: [code] }); // a late second telling brings nothing back
  expect((await blue.call('checkIn', checking())).orders).toEqual([]);
  clock.now += 6 * day;
  expect((await control()).laptops[0]!.codes!.used).toHaveLength(1);
  clock.now += day + minute;
  expect((await control()).laptops[0]!.codes!.used).toEqual([]);
});
