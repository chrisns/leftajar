import { join } from 'node:path';
import { readable } from '@leftajar/contract';
import { decide } from '@leftajar/rules';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/db.ts';
import type { ControlCore } from '../../src/control/shared.ts';
import { createNews } from '../../src/control/news.ts';
import { all } from '../../src/db.ts';
import { at, beat, checking, claim, counts, day, drafts, failsAs, give, minute, pause, ready, setUp, start } from './helpers.ts';

const soon = async <T>(work: Promise<T>, ms = 1500): Promise<T> => Promise.race([work, pause(ms).then(() => { throw new Error('Took too long'); })]);

test('what a parent presses reaches a waiting laptop at once, and the parent sees that it arrived', async () => {
  const { alex, blue, control } = await ready();
  await blue.call('checkIn', checking());
  let answered = false;
  const waiting = blue.call('checkIn', checking({ waitSeconds: 25 })).finally(() => { answered = true; });
  await pause(300);
  expect(answered).toBe(false);
  await alex.call('press', { childId: 'juniper', id: 'order-1', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  const { orders } = await soon(waiting);
  expect(orders).toEqual([{ id: 'order-1', by: 'Alex', at: at('17:00'), what: { kind: 'stop-fun', from: at('17:00'), to: at('04:00', '2026-12-09') } }]);
  expect((await control()).orders[0]!.laptops).toEqual([{ deviceId: blue.deviceId, arrival: 'waiting' }]);
  await blue.call('checkIn', checking({ done: [{ id: 'order-1', at: at('17:00'), result: 'done' }] }));
  expect((await control()).orders[0]!.laptops).toEqual([{ deviceId: blue.deviceId, arrival: 'done' }]);
  // Still sent every time, so a laptop that lost it has it again.
  expect((await blue.call('checkIn', checking())).orders).toHaveLength(1);
});

test('every kind of order goes out readable, by our clock', async () => {
  const { alex, blue } = await ready();
  const press = (id: string, pressed: Parameters<typeof alex.call<'press'>>[1]['press']) => alex.call('press', { childId: 'juniper', id, press: pressed });
  await press('a', give(15));
  await press('b', { kind: 'stop-fun', inMinutes: 5, forMinutes: 30 });
  await press('c', { kind: 'fun-until', to: at('20:30') });
  await press('d', { kind: 'open-site', site: { domain: 'new.example', path: '/lava' }, as: 'school', to: at('17:00', '2026-12-10') });
  const { orders } = await blue.call('checkIn', checking());
  expect(readable(orders).map((o) => o.what)).toEqual([
    { kind: 'give', day: '2026-12-08', minutes: 15 },
    { kind: 'stop-fun', from: at('17:05'), to: at('17:35') },
    { kind: 'fun-until', from: at('17:00'), to: at('20:30') },
    { kind: 'open-site', site: { domain: 'new.example', path: '/lava' }, as: 'school', from: at('17:00'), to: at('17:00', '2026-12-10') },
  ]);
});

test('a timed stop never runs past 04:00, by the day that it starts in', async () => {
  const stopped = async (pressedAt: string, inMinutes: number, forMinutes: number | null) => {
    const { alex, blue } = await ready({ at: Date.parse(pressedAt) });
    await alex.call('press', { childId: 'juniper', id: 'stop', press: { kind: 'stop-fun', inMinutes, forMinutes } });
    return readable((await blue.call('checkIn', checking())).orders).map((o) => o.what);
  };
  const stop = (from: string, to: string) => [{ kind: 'stop-fun', from, to }];
  expect(await stopped(at('17:00'), 0, 1440)).toEqual(stop(at('17:00'), at('04:00', '2026-12-09')));
  expect(await stopped(at('03:30', '2026-12-09'), 0, 60)).toEqual(stop(at('03:30', '2026-12-09'), at('04:00', '2026-12-09')));
  // Pressed before 04:00 and starting after it: the new day's 04:00 is the one that counts.
  expect(await stopped(at('03:30', '2026-12-09'), 60, 60)).toEqual(stop(at('04:30', '2026-12-09'), at('05:30', '2026-12-09')));
  expect(await stopped(at('03:30', '2026-12-09'), 60, 1440)).toEqual(stop(at('04:30', '2026-12-09'), at('04:00', '2026-12-10')));
});

test('a double tap is one order, a used id is refused, and one taken back never returns', async () => {
  const { alex, sam, blue } = await ready();
  const tap = { childId: 'juniper', id: 'order-1', press: give(15) };
  await Promise.all([alex.call('press', tap), alex.call('press', tap), alex.call('press', tap)]);
  expect((await blue.call('checkIn', checking())).orders).toHaveLength(1);
  await expect(alex.call('press', { ...tap, press: give(30) })).rejects.toEqual(failsAs('conflict'));
  await expect(sam.call('press', tap)).rejects.toEqual(failsAs('conflict'));
  await expect(alex.call('press', { ...tap, childId: 'rowan' })).rejects.toEqual(failsAs('conflict'));
  await sam.call('takeBack', { childId: 'juniper', orderId: 'order-1' });
  await sam.call('takeBack', { childId: 'juniper', orderId: 'order-1' });
  await alex.call('press', tap); // A try again that was slow on the way.
  expect((await blue.call('checkIn', checking())).orders).toEqual([]);
  await expect(sam.call('takeBack', { childId: 'rowan', orderId: 'order-1' })).rejects.toEqual(failsAs('not-found'));
});

test('taking back wakes a waiting laptop too', async () => {
  const { alex, blue } = await ready();
  await alex.call('press', { childId: 'juniper', id: 'o', press: give(15) });
  await blue.call('checkIn', checking());
  const waiting = blue.call('checkIn', checking({ waitSeconds: 25, done: [{ id: 'o', at: at('17:00'), result: 'done' }] }));
  await pause(200);
  await alex.call('takeBack', { childId: 'juniper', orderId: 'o' });
  expect((await soon(waiting)).orders).toEqual([]);
});

test('saving rules wakes a waiting laptop too', async () => {
  const { alex, blue } = await ready();
  await blue.call('checkIn', checking());
  let answered = false;
  const waiting = blue.call('checkIn', checking({ waitSeconds: 25 })).finally(() => { answered = true; });
  await pause(200);
  expect(answered).toBe(false);
  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'today', draft: { ...drafts.juniper, trustMinutes: 5 } });
  expect((await soon(waiting)).rulesVersion).toBe(2);
});

test('a correction wakes a waiting laptop too', async () => {
  const { alex, blue } = await ready();
  const span = { childId: 'juniper', deviceId: blue.deviceId, from: at('16:00'), to: at('16:20') };
  await blue.call('sendClaims', { claims: [claim()] });
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 20, 'fun', { claimId: 'claim-1' }) });
  await alex.call('answer', { ...span, id: 'answer', says: 'school' });
  await blue.call('checkIn', checking()); // It has heard the answer, so only the correction can wake it.
  let answered = false;
  const waiting = blue.call('checkIn', checking({ waitSeconds: 25 })).finally(() => { answered = true; });
  await pause(200);
  expect(answered).toBe(false);
  await alex.call('correct', { ...span, id: 'correction', answerId: 'answer', way: 'give-back', minutes: 10, day: '2026-12-09' });
  expect((await soon(waiting)).orders).toMatchObject([{ what: { kind: 'correct', minutes: 10, correctionId: 'correction' } }]);
});

test('presses that make no sense, or would shut homework or touch a help site, are refused', async () => {
  const { alex, blue } = await ready();
  const press = (pressed: Parameters<typeof alex.call<'press'>>[1]['press'], childId = 'juniper') => alex.call('press', { childId, id: 'x', press: pressed });
  await expect(press({ kind: 'fun-until', to: at('16:59') })).rejects.toEqual(failsAs('bad-request', 'passed'));
  await expect(press({ kind: 'fun-until', to: at('04:01', '2026-12-09') })).rejects.toEqual(failsAs('bad-request', '04:00'));
  await expect(press({ kind: 'open-site', site: { domain: 'childline.org.uk', path: null }, as: 'school', to: at('20:00') })).rejects.toEqual(failsAs('bad-request', 'help site'));
  await expect(press({ kind: 'open-site', site: { domain: 'docs.google.com', path: '/document' }, as: 'just-play', to: at('20:00') })).rejects.toEqual(failsAs('bad-request', 'homework'));
  await expect(press(give(15), 'nobody')).rejects.toEqual(failsAs('not-found'));
  // With no rules nothing is timed, so "15 more" would be a button that does nothing.
  await expect(press(give(15), 'rowan')).rejects.toEqual(failsAs('conflict', 'no rules'));
  expect((await blue.call('checkIn', checking())).orders).toEqual([]);
});

test('a shorter "fun until" that is over still stands in the place of the longer one', async () => {
  const { alex, sam, blue, control, clock } = await ready();
  const press = (by: typeof alex, id: string, to: string) => by.call('press', { childId: 'juniper', id, press: { kind: 'fun-until', to: at(to) } });
  await press(alex, 'longer', '21:00');
  clock.now = start + minute;
  await press(sam, 'shorter', '19:30');
  clock.now = Date.parse(at('19:40'));
  const orders = readable((await blue.call('checkIn', checking())).orders);
  const [rules] = (await control()).rules;
  const game = decide({ url: 'https://play.invalid/', now: at('19:40'), rules: { ...rules!, unlisted: 'just-play' }, orders, used: null, claim: null });
  expect(game.shut).toBe('fun-closed');
  expect(orders.map((o) => o.id)).toEqual(['longer', 'shorter']);
  // Once the longer one would be over too, neither is needed.
  clock.now = Date.parse(at('21:00'));
  expect((await blue.call('checkIn', checking())).orders).toEqual([]);
});

test('a "fun until" that a longer one replaced goes when it is over, and neither comes back the next day', async () => {
  const { alex, blue, clock } = await ready();
  const press = (id: string, to: string) => alex.call('press', { childId: 'juniper', id, press: { kind: 'fun-until', to: at(to) } });
  await press('shorter', '19:30');
  clock.now = start + minute;
  await press('longer', '21:00');
  clock.now = Date.parse(at('19:40'));
  expect((await blue.call('checkIn', checking())).orders.map((o) => o.id)).toEqual(['longer']);
  clock.now = Date.parse(at('17:00', '2026-12-09'));
  expect((await blue.call('checkIn', checking())).orders).toEqual([]);
});

test('an order ends by itself, and a laptop that was away is shown as too late, not as waiting', async () => {
  const { alex, blue, control, clock } = await ready();
  await alex.call('press', { childId: 'juniper', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } });
  await alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
  clock.now = start + 30 * minute;
  expect((await blue.call('checkIn', checking())).orders.map((o) => o.id)).toEqual(['gift']);
  expect((await control()).orders.map((o) => [o.order.id, o.laptops[0]!.arrival])).toEqual([['stop', 'too-late'], ['gift', 'waiting']]);
  clock.now = Date.parse(at('03:59', '2026-12-09'));
  expect((await blue.call('checkIn', checking())).orders.map((o) => o.id)).toEqual(['gift']);
  clock.now += minute;
  expect((await blue.call('checkIn', checking())).orders).toEqual([]);
  expect((await control()).day).toBe('2026-12-09');
});

test('a 0.1 laptop beside a 0.2 one: the parent is told it is too old, and once updated it hears everything', async () => {
  const { alex, laptop, blue, control } = await ready();
  const old = await laptop('juniper', '0.1.0');
  await old.call('heartbeat', beat('0.1.0'));
  await alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
  await blue.call('checkIn', checking({ done: [{ id: 'gift', at: at('17:00'), result: 'cannot' }] }));
  const { orders, laptops } = await control();
  expect(Object.fromEntries(orders[0]!.laptops.map((l) => [l.deviceId, l.arrival]))).toEqual({ [blue.deviceId]: 'cannot', [old.deviceId]: 'laptop-too-old' });
  expect(laptops.find((l) => l.deviceId === old.deviceId)).toEqual({ deviceId: old.deviceId, canObey: false, rulesVersion: 0, rulesRefused: null, lastCheckIn: null, codes: { setting: null, canUse: false, onLaptop: true, used: [] } });
  await old.call('heartbeat', beat('0.2.0'));
  expect((await old.call('checkIn', checking({ rulesVersion: 0 }))).orders).toHaveLength(1);
  expect((await old.call('myRules', {})).rules).toHaveLength(1);
  // A later "done" replaces "cannot"; an older one arriving late does not undo it.
  await blue.call('checkIn', checking({ done: [{ id: 'gift', at: at('17:00'), result: 'done' }] }));
  await blue.call('checkIn', checking({ done: [{ id: 'gift', at: at('16:59'), result: 'cannot' }, { id: 'never-was', at: at('17:00'), result: 'done' }] }));
  expect((await control()).orders[0]!.laptops.find((l) => l.deviceId === blue.deviceId)!.arrival).toBe('done');
});

test('a lost reply is not waited out, and a laptop that never confirms cannot spin', async () => {
  const { alex, blue, post } = await ready();
  await alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
  await blue.call('checkIn', checking()); // Say this reply was lost.
  const began = Date.now();
  await blue.call('checkIn', checking({ waitSeconds: 25 }));
  expect(Date.now() - began).toBeGreaterThan(1500);
  expect(Date.now() - began).toBeLessThan(4000);
  await blue.call('checkIn', checking({ done: [{ id: 'gift', at: at('17:00'), result: 'done' }] }));
  // One that hangs up while it waits was told nothing, so what happens next is told as soon as it is back.
  const hangUp = new AbortController();
  const gone = post('checkIn', checking({ waitSeconds: 25 }), { authorization: 'Bearer ' + blue.token }, hangUp.signal).catch(() => 'gone');
  await pause(200);
  hangUp.abort();
  expect(await gone).toBe('gone');
  await pause(100);
  await alex.call('press', { childId: 'juniper', id: 'more', press: give(5) });
  expect((await soon(blue.call('checkIn', checking({ waitSeconds: 25 })))).orders).toHaveLength(2);
});

test('a reply to a laptop that has gone does not count as telling it', async () => {
  const news = createNews({ stopping: new AbortController().signal } as ControlCore);
  const laptop = { childId: 'juniper', deviceId: 'blue' };
  const here = new AbortController().signal;
  news.told(laptop, here);
  news.tell('juniper');
  news.told(laptop, AbortSignal.abort());
  await soon(news.wait(laptop, 25_000, here), 200);
  news.told(laptop, here);
  await expect(soon(news.wait(laptop, 25_000, here), 200)).rejects.toThrow('too long');
});

test('refused rules are shown to the parent and do not make the laptop spin', async () => {
  const { alex, blue, control } = await ready();
  await blue.call('checkIn', checking({ rulesVersion: 0, rulesRefused: 'This would shut homework: sums.example' }));
  expect((await control()).laptops[0]).toMatchObject({ rulesVersion: 0, rulesRefused: 'This would shut homework: sums.example', lastCheckIn: at('17:00') });
  let answered = false;
  const waiting = blue.call('checkIn', checking({ rulesVersion: 0, rulesRefused: 'no', waitSeconds: 25 })).finally(() => { answered = true; });
  await pause(2500);
  expect(answered).toBe(false);
  await alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
  await soon(waiting);
});

test('only this child\'s laptops wake, a laptop waits once, and closing lets it go', async () => {
  const { alex, blue, laptop, close } = await ready();
  await alex.call('saveRules', { childId: 'rowan', basedOn: 0, from: 'today', draft: drafts.rowan });
  const red = await laptop('rowan');
  await Promise.all([blue.call('checkIn', checking()), red.call('checkIn', checking())]);
  const first = blue.call('checkIn', checking({ waitSeconds: 25 }));
  await pause(100);
  let answered = false;
  const second = blue.call('checkIn', checking({ waitSeconds: 25 })).finally(() => { answered = true; });
  await soon(first);
  await alex.call('press', { childId: 'rowan', id: 'gift', press: give(15) });
  await pause(200);
  expect(answered).toBe(false);
  const began = Date.now();
  await Promise.all([soon(second), soon(close())]);
  expect(Date.now() - began).toBeLessThan(1000);
});

test('a laptop handed to another child while it waits is told nothing more about the first', async () => {
  const { alex, blue, laptop, dataDir } = await ready();
  await blue.call('checkIn', checking());
  const waiting = blue.call('checkIn', checking({ waitSeconds: 25 }));
  const refused = expect(waiting).rejects.toEqual(failsAs('unauthorised'));
  await pause(100);
  const handed = await laptop('rowan', '0.2.0', blue.installId);
  await alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
  await refused;
  expect(await handed.call('checkIn', checking({ rulesVersion: 0 }))).toMatchObject({ rulesVersion: 0, orders: [] });
  // One laptop's "done" cannot speak for the other child's order.
  await handed.call('checkIn', checking({ done: [{ id: 'gift', at: at('17:00'), result: 'done' }] }));
  // Read from the table: the parent's page lists only the first child's laptops, and this one has left them.
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const answers = all(db, 'SELECT * FROM order_answers');
  db.close();
  expect(answers).toEqual([]);
  expect((await alex.call('control', {})).children[0]!.orders[0]!.laptops).toEqual([]);
});

test('orders still arrive when the stored rules cannot be read', async () => {
  const { alex, blue, dataDir, onInternalError } = await ready();
  await alex.call('press', { childId: 'juniper', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  db.exec("UPDATE rules SET sealed = x'00'");
  db.close();
  expect((await blue.call('checkIn', checking())).orders).toHaveLength(1);
  await expect(blue.call('myRules', {})).rejects.toEqual(failsAs('internal'));
  expect(onInternalError).toHaveBeenCalledTimes(1);
  onInternalError.mockClear(); // Meant to happen.
});

test('who changed what is written down, with no site and nobody\'s words', async () => {
  const { alex, sam, dataDir } = await ready();
  await alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
  await sam.call('takeBack', { childId: 'juniper', orderId: 'gift' });
  await sam.call('press', { childId: 'juniper', id: 'site', press: { kind: 'open-site', site: { domain: 'secret.example', path: null }, as: 'play', to: at('20:00') } });
  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: {
    ...drafts.juniper, trustMinutes: 20, sites: [...drafts.juniper.sites.slice(1), { domain: 'secret.example', path: null, kind: 'closed' }], days: { ...drafts.juniper.days, school: { ...drafts.juniper.days.school, funMinutes: 45 } },
  } });
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const record = all<{ who: string; did: string; detail: string }>(db, "SELECT who, did, detail FROM record WHERE did NOT IN ('signed-in', 'made-code', 'joined-laptop')").map((r) => [r.who, r.did, r.detail]);
  db.close();
  expect(record).toEqual([
    ['Alex', 'saved-rules', 'version 1 from 2026-12-08: the first'],
    ['Alex', 'pressed', 'give 15 minutes for 2026-12-08'],
    ['Sam', 'took-back', 'give 15 minutes for 2026-12-08'],
    ['Sam', 'pressed', 'open-site as play until 2026-12-08T20:00:00.000Z'],
    ['Alex', 'saved-rules', 'version 2 from 2026-12-09: days.school.funMinutes 60 > 45, trustMinutes 30 > 20, 1 site added, 1 site removed'],
  ]);
});

test('over a night when the clocks change, a stop still ends at 04:00 at home', async () => {
  const { alex, blue } = await ready({ at: Date.parse('2027-03-27T21:00:00Z') });
  await alex.call('press', { childId: 'juniper', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  expect(readable((await blue.call('checkIn', checking())).orders)[0]!.what).toMatchObject({ to: '2027-03-28T03:00:00.000Z' });
});
test('a restart loses nothing, and the first check-in after it is answered at once', async () => {
  const first = await ready();
  await first.alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
  await first.blue.call('checkIn', checking({ done: [{ id: 'gift', at: at('17:00'), result: 'done' }] }));
  await first.close();
  const { as } = await setUp({ dataDir: first.dataDir, key: first.key, at: start + day / 24 });
  expect((await soon(as(first.blue.token)('checkIn', checking({ waitSeconds: 25 })))).orders).toHaveLength(1);
});
