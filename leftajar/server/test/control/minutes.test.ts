import { join } from 'node:path';
import { addUp, pot, readable, type Claim, type CorrectionInput } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { all, openDatabase } from '../../src/db.ts';
import { createSeal } from '../../src/seal.ts';
import { at, checking, claim, counts, day, drafts, failsAs, minute, ready, start } from './helpers.ts';

const used = (fun: number, trust = 0, on = '2026-12-08') => ({ day: on, funSeconds: fun * 60, trustSeconds: trust * 60 });
type Ready = Awaited<ReturnType<typeof ready>>;
const answer = (blue: Ready['blue'], more: object = {}) => ({ id: 'answer-1', childId: 'juniper', deviceId: blue.deviceId, from: at('16:00'), to: at('16:20'), says: 'school' as const, ...more });
const correction = (blue: Ready['blue'], more: Partial<CorrectionInput> = {}): CorrectionInput =>
  ({ id: 'correction-1', childId: 'juniper', deviceId: blue.deviceId, from: at('16:00'), to: at('16:20'), answerId: 'answer-1', way: 'give-back', minutes: 10, day: '2026-12-08', ...more });

test('minutes sent again, late or out of order count once, and the bigger one stands', async () => {
  const { blue } = await ready();
  const ten = counts(at('16:00'), 10, 'fun');
  expect(await blue.call('sendCounted', { minutes: ten })).toEqual({ used: [used(10)] });
  expect(await blue.call('sendCounted', { minutes: [...ten].reverse() })).toEqual({ used: [used(10)] });
  await blue.call('sendCounted', { minutes: [{ ...ten[0]!, seconds: 5 }] });
  await blue.call('sendCounted', { minutes: [{ ...ten[0]!, at: at('15:00'), seconds: 20 }, { ...ten[0]!, at: at('15:00'), seconds: 40 }] });
  expect((await blue.call('checkIn', checking())).used).toEqual([used(0, 0, '2026-12-07'), { ...used(10), funSeconds: 640 }]);
});

test('two laptops at once cost one real minute, and each hears of the other', async () => {
  const { blue, laptop } = await ready();
  const green = await laptop('juniper');
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 10, 'fun') });
  expect(await green.call('sendCounted', { minutes: counts(at('16:05'), 10, 'fun') })).toEqual({ used: [used(15)] });
  expect((await blue.call('checkIn', checking())).used.at(-1)).toEqual(used(15));
  const row = (deviceId: string, as: 'fun' | 'trust' | 'school', seconds: number) => ({ deviceId, at: at('16:00'), as, seconds, claimId: null });
  expect(addUp([row('a', 'fun', 40), row('b', 'trust', 40)], 'Europe/London')).toEqual([{ day: '2026-12-08', funSeconds: 40, trustSeconds: 20 }]);
  expect(addUp([row('a', 'fun', 60), row('b', 'trust', 60), row('b', 'school', 60)], 'Europe/London')).toEqual([{ day: '2026-12-08', funSeconds: 60, trustSeconds: 0 }]);
});

test('the day of play turns at 04:00, and every day sent is in the reply, even one too old or too new to keep', async () => {
  const { blue, clock } = await ready();
  clock.now = Date.parse(at('10:00', '2026-12-09'));
  const minutes = [at('03:59', '2026-12-09'), at('04:00', '2026-12-09'), at('12:00', '2026-11-01'), at('12:00', '2026-12-25')].flatMap((when) => counts(when, 1, 'fun'));
  expect((await blue.call('sendCounted', { minutes })).used).toEqual([used(0, 0, '2026-11-01'), used(1), used(1, 0, '2026-12-09'), used(0, 0, '2026-12-25')]);
});

test('a claim grows, and an old copy that comes late neither shortens it nor sets it going again', async () => {
  const { blue } = await ready();
  const send = (...claims: ReturnType<typeof claim>[]) => blue.call('sendClaims', { claims });
  const mine = async () => (await blue.call('myNotes', { localDate: null })).claims;
  await send(claim());
  await send(claim({ to: at('16:40'), finishedAt: at('16:40'), words: 'volcano model', button: 'finding-out' }));
  await send(claim());
  await send(claim({ to: at('16:50') }));
  // What was pressed stays as it was first said.
  expect(await mine()).toEqual([{ ...claim(), from: at('16:00'), to: at('16:40'), finishedAt: at('16:40'), words: 'volcano model', deviceId: blue.deviceId }]);
});

test('a claim first sent by a clock that ran ahead still takes its finish and its words', async () => {
  const { blue, clock } = await ready();
  const send = (more: Parameters<typeof claim>[0]) => blue.call('sendClaims', { claims: [claim(more)] });
  const mine = async () => (await blue.call('myNotes', { localDate: null })).claims;
  // At 17:00 even the start is still to come. The end is cut to 17:10.
  const early = { from: at('17:05'), pressedAt: at('17:06'), to: at('18:00'), words: null };
  await send(early);
  expect(await mine()).toMatchObject([{ from: at('17:05'), to: at('17:10'), finishedAt: null, words: null }]);
  clock.now = Date.parse(at('17:03'));
  const done = { from: at('16:57'), pressedAt: at('16:58'), to: at('17:03'), finishedAt: at('17:03') };
  await send({ ...done, button: 'finding-out' });
  const kept = [{ ...claim(done), deviceId: blue.deviceId }]; // the button stays as it was first said
  expect(await mine()).toEqual(kept);
  // The old, unfinished copy comes late, and later still. It undoes nothing.
  await send(early);
  await send({ ...done, to: at('17:02'), finishedAt: null, words: null });
  clock.now = Date.parse(at('17:30'));
  await send(early);
  // Nor does an older finish that ends sooner.
  await send({ ...done, to: at('17:01'), finishedAt: at('17:01'), words: 'old' });
  expect(await mine()).toEqual(kept);
});

const helpPage = { url: 'https://www.childline.org.uk/get-support/', title: 'A private title' };
const videoPage = { url: 'https://www.youtube.com/watch', title: 'Volcanoes' };

test('a help site in a claim is never stored, first or as it grows, and the claim keeps its time', async () => {
  const { alex, blue, dataDir, key } = await ready();
  const grown = claim({ id: 'claim-2', to: at('16:40'), page: helpPage });
  await blue.call('sendClaims', { claims: [claim({ page: helpPage }), claim({ id: 'claim-2', page: videoPage }), claim({ id: 'claim-3', page: videoPage })] });
  await blue.call('sendClaims', { claims: [grown] });
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const stored = all<{ id: string; sealed: Uint8Array }>(db, 'SELECT id, sealed FROM claims ORDER BY id').map((row) => createSeal(key).open(row.sealed, `claim:${blue.deviceId}:${row.id}`).toString());
  db.close();
  expect(stored.map((row) => (JSON.parse(row) as Claim).page)).toEqual([null, null, videoPage]);
  expect(stored.join()).not.toMatch(/childline|private title/i);
  expect((await alex.call('notes', { childId: 'juniper', localDate: null })).claims).toEqual(
    [claim(), { ...grown, page: null }, claim({ id: 'claim-3', page: videoPage })].map((c) => ({ ...c, deviceId: blue.deviceId })));
});

test('a help site in a claim kept before it joined the list is not shown', async () => {
  const { alex, blue, dataDir, key } = await ready();
  await blue.call('sendClaims', { claims: [claim({ page: videoPage }), claim({ id: 'claim-2', page: videoPage })] });
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const about = `claim:${blue.deviceId}:claim-1`;
  const seal = createSeal(key);
  const [row] = all<{ sealed: Uint8Array }>(db, 'SELECT sealed FROM claims WHERE id = ?', 'claim-1');
  const words = JSON.parse(seal.open(row!.sealed, about).toString()) as Claim;
  db.prepare('UPDATE claims SET sealed = ? WHERE id = ?').run(seal.close(Buffer.from(JSON.stringify({ ...words, page: helpPage })), about), 'claim-1');
  db.close();
  expect((await blue.call('myNotes', { localDate: null })).claims.map((c) => c.page)).toEqual([null, videoPage]);
  expect((await alex.call('notes', { childId: 'juniper', localDate: null })).claims.map((c) => c.page)).toEqual([null, videoPage]);
});

test('a parent\'s "for school" makes trust time free again, wakes the laptop, and moves no fun', async () => {
  const { alex, sam, blue } = await ready();
  await blue.call('sendClaims', { claims: [claim()] });
  await blue.call('sendCounted', { minutes: [...counts(at('16:00'), 20, 'trust', { claimId: 'claim-1' }), ...counts(at('16:30'), 5, 'fun')] });
  expect((await blue.call('checkIn', checking())).used.at(-1)).toEqual(used(5, 20));
  const waiting = blue.call('checkIn', checking({ waitSeconds: 25 }));
  await new Promise((resolve) => { setTimeout(resolve, 100); });
  const said = await alex.call('answer', answer(blue, { to: at('16:15') }));
  expect(said).toEqual({ ...answer(blue, { to: at('16:15') }), by: 'Alex', at: at('17:00') });
  expect((await waiting).used.at(-1)).toEqual(used(5, 5));
  // Sent again it is the same answer; with the same id and another meaning it is refused.
  expect(await alex.call('answer', answer(blue, { to: at('16:15') }))).toEqual(said);
  await expect(alex.call('answer', answer(blue, { to: at('16:15'), says: 'own-interest' }))).rejects.toEqual(failsAs('conflict'));
  // Parents differ: the kinder stands. Then the first thinks again.
  await sam.call('answer', answer(blue, { id: 'answer-2', says: 'own-interest' }));
  expect((await blue.call('checkIn', checking())).used.at(-1)).toEqual(used(5, 5));
  await alex.call('answer', answer(blue, { id: 'answer-3', says: 'own-interest' }));
  expect(await blue.call('checkIn', checking())).toMatchObject({ orders: [], used: [{}, used(5, 20)] });
});

test('calling fun school gives it back at once, once, and nothing is left to move', async () => {
  const { alex, sam, blue, control } = await ready();
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 20, 'fun') });
  const funLeft = async () => { const c = await control(); return pot(c.rules[0]!, c.day, readable(c.orders.map((o) => o.order)), c.used).funLeft / 60; };
  expect(await funLeft()).toBe(40);
  await expect(alex.call('correct', correction(blue))).rejects.toEqual(failsAs('bad-request', 'First say'));
  expect((await blue.call('checkIn', checking())).used.at(-1)).toEqual(used(20));
  const waiting = blue.call('checkIn', checking({ waitSeconds: 25 }));
  await new Promise((resolve) => { setTimeout(resolve, 100); });
  await alex.call('answer', answer(blue));
  expect(await waiting).toMatchObject({ orders: [], used: [{}, used(0)] }); // The laptop hears at once, and needs no order.
  await expect(alex.call('correct', correction(blue))).rejects.toEqual(failsAs('bad-request', 'already'));
  await sam.call('answer', answer(blue, { id: 'answer-2' }));
  await expect(sam.call('correct', correction(blue, { answerId: 'answer-2' }))).rejects.toEqual(failsAs('bad-request', 'already'));
  expect(await funLeft()).toBe(60);
  // Alex thinks again. Sam's kinder word stands, until Sam does too.
  await alex.call('answer', answer(blue, { id: 'answer-3', says: 'own-interest' }));
  expect(await funLeft()).toBe(60);
  await sam.call('answer', answer(blue, { id: 'answer-4', says: 'not-sure' }));
  expect(await funLeft()).toBe(40);
});

test('what no longer fits today is moved to tomorrow, and stays spent today', async () => {
  const { alex, sam, blue, clock, control } = await ready();
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 20, 'fun') });
  await alex.call('answer', answer(blue));
  const tomorrow = correction(blue, { day: '2026-12-09' });
  await expect(sam.call('correct', tomorrow)).rejects.toEqual(failsAs('bad-request', 'First say'));
  await expect(alex.call('correct', { ...tomorrow, minutes: 21 })).rejects.toEqual(failsAs('bad-request', 'More than was used'));
  const done = await Promise.all([alex.call('correct', tomorrow), alex.call('correct', tomorrow)]);
  expect(done[0]).toEqual({ ...tomorrow, by: 'Alex', at: at('17:00') });
  await expect(alex.call('correct', { ...tomorrow, minutes: 9 })).rejects.toEqual(failsAs('conflict'));
  await expect(alex.call('correct', { ...tomorrow, id: 'again', minutes: 11 })).rejects.toEqual(failsAs('bad-request', 'More than was used'));

  const { orders, used: now } = await blue.call('checkIn', checking());
  expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({ by: 'Alex', what: { kind: 'correct', day: '2026-12-09', minutes: 10, correctionId: 'correction-1' } });
  expect(now.at(-1)).toEqual(used(10));
  await expect(alex.call('takeBack', { childId: 'juniper', orderId: orders[0]!.id })).rejects.toEqual(failsAs('conflict'));
  const notes = await blue.call('myNotes', { localDate: null });
  expect([notes.answers, notes.corrections]).toEqual([[{ ...answer(blue), by: 'Alex', at: at('17:00') }], [done[0]]]);
  clock.now = Date.parse(at('10:00', '2026-12-09'));
  const child = await control();
  expect(pot(child.rules[0]!, child.day, readable(child.orders.map((o) => o.order)), child.used).funLeft).toBe(70 * 60);
  // Asked for again the next morning, by either: it was all given back on the evening itself.
  await sam.call('answer', answer(blue, { id: 'answer-2' }));
  await expect(sam.call('correct', { ...tomorrow, id: 'sam', answerId: 'answer-2', minutes: 1 })).rejects.toEqual(failsAs('bad-request', 'More than was used'));
});

test('a day that is over is given back on a later one, once over both laptops and both parents', async () => {
  const { alex, sam, blue, clock, laptop } = await ready();
  const green = await laptop('juniper');
  for (const one of [blue, green]) await one.call('sendCounted', { minutes: counts(at('16:00'), 20, 'fun') });
  clock.now = Date.parse(at('10:00', '2026-12-09'));
  const today = { day: '2026-12-09' };
  await alex.call('answer', answer(blue));
  await expect(alex.call('correct', correction(blue, { ...today, minutes: 1 }))).rejects.toEqual(failsAs('bad-request', 'More than was used')); // The other laptop played on.
  await sam.call('answer', answer(green, { id: 'answer-2', from: at('16:10') }));
  const onGreen = (id: string, minutes: number) => sam.call('correct', correction(green, { ...today, id, answerId: 'answer-2', from: at('16:10'), minutes }));
  await expect(onGreen('green-1', 11)).rejects.toEqual(failsAs('bad-request', 'More than was used'));
  await onGreen('green-1', 6);
  await alex.call('correct', correction(blue, { ...today, id: 'blue-1', minutes: 4 }));
  await expect(alex.call('correct', correction(blue, { ...today, id: 'blue-2', minutes: 1 }))).rejects.toEqual(failsAs('bad-request', 'More than was used'));
});

test('minutes are taken only if the rules allow it, only from what was called school, and never more than half a day', async () => {
  const { alex, blue } = await ready();
  await blue.call('sendClaims', { claims: [claim({ to: at('16:50') })] });
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 50, 'trust', { claimId: 'claim-1' }) });
  await alex.call('answer', answer(blue, { to: at('16:50'), says: 'own-interest' }));
  const take = correction(blue, { to: at('16:50'), way: 'take', day: '2026-12-09' });
  await expect(alex.call('correct', take)).rejects.toEqual(failsAs('bad-request', 'never to take'));
  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'today', draft: { ...drafts.juniper, mayTakeMinutes: true } });
  await expect(alex.call('correct', { ...take, minutes: 31 })).rejects.toEqual(failsAs('bad-request', 'half'));
  await alex.call('correct', { ...take, minutes: 30 });
  expect((await blue.call('checkIn', checking())).orders[0]).toMatchObject({ what: { minutes: -30, day: '2026-12-09' } });
});

test('what was taken from a day to come counts towards half of it until that day ends, whatever has been cleaned up', async () => {
  const { alex, blue, clock, family } = await ready();
  const saturday = '2026-12-19'; // 120 minutes of fun, so 60 at the most may be taken.
  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'today', draft: { ...drafts.juniper, mayTakeMinutes: true } });
  const calledSchool = async (id: string, date: string) => {
    const span = { from: at('16:00', date), to: at('16:50', date) };
    await blue.call('sendClaims', { claims: [claim({ id, ...span, pressedAt: span.from })] });
    await blue.call('sendCounted', { minutes: counts(span.from, 50, 'trust', { claimId: id }) });
    await alex.call('answer', answer(blue, { id, ...span, says: 'own-interest' }));
    return correction(blue, { id, ...span, answerId: id, way: 'take', day: saturday });
  };
  await alex.call('correct', { ...await calledSchool('first', '2026-12-08'), minutes: 40 });
  clock.now = Date.parse(at('03:59', '2026-12-20')); // The last minute of Saturday, as a day turns at 04:00. The 8th is long past its days.
  await family.cleanUp();
  const second = await calledSchool('second', '2026-12-15');
  await expect(alex.call('correct', { ...second, minutes: 21 })).rejects.toEqual(failsAs('bad-request', 'half'));
  await alex.call('correct', { ...second, minutes: 20 });
});

test('nobody can answer for the future, for another child\'s laptop, or for days that have gone', async () => {
  const { alex, blue, clock, laptop } = await ready();
  const red = await laptop('rowan');
  await expect(alex.call('answer', answer(blue, { to: at('17:10') }))).rejects.toEqual(failsAs('bad-request'));
  await expect(alex.call('answer', answer(red))).rejects.toEqual(failsAs('not-found'));
  await expect(alex.call('correct', correction(red))).rejects.toEqual(failsAs('not-found'));
  clock.now = start + 7 * day + minute;
  await expect(alex.call('answer', answer(blue))).rejects.toEqual(failsAs('bad-request', 'past its days'));
});
