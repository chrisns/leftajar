import { pot, readable, type CorrectionInput } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { addUp } from '../../src/control/used.ts';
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
  expect(addUp([row('a', 'fun', 40), row('b', 'trust', 40)], [])).toEqual({ funSeconds: 40, trustSeconds: 20 });
  expect(addUp([row('a', 'fun', 60), row('b', 'trust', 60), row('b', 'school', 60)], [])).toEqual({ funSeconds: 60, trustSeconds: 0 });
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

test('only a parent\'s correction moves minutes, and the laptop hears of it as an order', async () => {
  const { alex, sam, blue, control } = await ready();
  await blue.call('sendClaims', { claims: [claim()] });
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 20, 'fun', { claimId: 'claim-1' }) });
  await expect(alex.call('correct', correction(blue))).rejects.toEqual(failsAs('bad-request', 'First say'));
  await alex.call('answer', answer(blue));
  await expect(sam.call('correct', correction(blue))).rejects.toEqual(failsAs('bad-request', 'First say'));
  await expect(alex.call('correct', correction(blue, { minutes: 21 }))).rejects.toEqual(failsAs('bad-request', 'More than was used'));
  const done = await Promise.all([alex.call('correct', correction(blue)), alex.call('correct', correction(blue))]);
  expect(done[0]).toEqual({ ...correction(blue), by: 'Alex', at: at('17:00') });
  await expect(alex.call('correct', correction(blue, { minutes: 9 }))).rejects.toEqual(failsAs('conflict'));
  await expect(alex.call('correct', correction(blue, { id: 'again', minutes: 11 }))).rejects.toEqual(failsAs('bad-request', 'More than was used'));

  const { orders, used: now } = await blue.call('checkIn', checking());
  expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({ by: 'Alex', what: { kind: 'correct', day: '2026-12-08', minutes: 10, correctionId: 'correction-1' } });
  expect(now.at(-1)).toEqual(used(20)); // What was counted is never rewritten.
  const child = await control();
  expect(pot(child.rules[0]!, child.day, readable(child.orders.map((o) => o.order)), child.used).funLeft).toBe((60 - 20 + 10) * 60);
  await expect(alex.call('takeBack', { childId: 'juniper', orderId: orders[0]!.id })).rejects.toEqual(failsAs('conflict'));
  const notes = await blue.call('myNotes', { localDate: null });
  expect([notes.answers, notes.corrections]).toEqual([[{ ...answer(blue), by: 'Alex', at: at('17:00') }], [done[0]]]);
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

test('nobody can answer for the future, for another child\'s laptop, or for days that have gone', async () => {
  const { alex, blue, clock, laptop } = await ready();
  const red = await laptop('rowan');
  await expect(alex.call('answer', answer(blue, { to: at('17:10') }))).rejects.toEqual(failsAs('bad-request'));
  await expect(alex.call('answer', answer(red))).rejects.toEqual(failsAs('not-found'));
  await expect(alex.call('correct', correction(red))).rejects.toEqual(failsAs('not-found'));
  clock.now = start + 7 * day + minute;
  await expect(alex.call('answer', answer(blue))).rejects.toEqual(failsAs('bad-request', 'past its days'));
});
