import { expect, test } from 'vitest';
import { at, checking, claim, counts, day, drafts, give, minute, pictured, ready, start } from './helpers.ts';

type Ready = Awaited<ReturnType<typeof ready>>;
type Laptop = Ready['blue'];
const says = (childId: string, { deviceId }: Laptop, from = at('16:00'), to = at('16:20')) => ({ childId, deviceId, from, to });

/** Everything the server tells a child's laptop, and everything it tells a parent about that child. */
async function told(alex: Ready['alex'], childId: string, laptop: Laptop) {
  const checkIn = await laptop.call('checkIn', checking());
  const [{ rules }, notes, myDay] = [await laptop.call('myRules', {}), await laptop.call('myNotes', { localDate: null }), await laptop.call('myDay', { localDate: null })];
  const { children } = await alex.call('control', {});
  return { checkIn, rules, notes, myDay, control: children.find((c) => c.childId === childId)!, parentNotes: await alex.call('notes', { childId, localDate: null }) };
}

test('whatever one child\'s laptop sends, and a parent says of it, nothing changes for the other child', async () => {
  const { alex, blue, laptop } = await ready();
  const red = await laptop('rowan', '0.3.0');
  // The first child has some of their own, so that "unchanged" is not two empty lists.
  await blue.call('sendCounted', { minutes: [...counts(at('16:00'), 10, 'fun', { claimId: 'claim-1' }), ...counts(at('16:30'), 10, 'fun')] });
  await blue.call('sendClaims', { claims: [claim()] });
  await alex.call('answer', { id: 'junipers', ...says('juniper', blue), says: 'school' });
  await alex.call('press', { childId: 'juniper', id: 'junipers', press: give(15) });
  const before = await told(alex, 'juniper', blue);
  expect(before.notes).toMatchObject({ claims: [{ words: 'volcano poster' }], answers: [{ id: 'junipers' }], corrections: [], flags: [], searches: [] });
  expect(before.checkIn.used.at(-1)).toEqual({ day: '2026-12-08', funSeconds: 600, trustSeconds: 0 });

  // At another time of day: the same minute on two laptops costs only once, which would hide a leak. The claim has the same id.
  const span = says('rowan', red, at('15:00'), at('15:20'));
  await alex.call('saveRules', { childId: 'rowan', basedOn: 0, from: 'today', draft: drafts.rowan });
  await alex.call('saveRules', { childId: 'rowan', basedOn: 1, from: 'tomorrow', draft: { ...drafts.rowan, trustMinutes: 5 } });
  await red.call('sendMinute', pictured(start - day, 'https://rowans.example/', 'Rowan was here'));
  await red.call('sendMinute', pictured(start - minute, 'https://rowans.example/', 'Rowan is here', 'rowans'));
  await red.call('sendCounted', { minutes: [...counts(at('15:00'), 7, 'fun', { claimId: 'claim-1' }), ...counts(at('15:30'), 3, 'trust')] });
  await red.call('sendClaims', { claims: [claim({ from: span.from, to: span.to, pressedAt: span.from, words: 'private to Rowan' })] });
  await red.call('raiseFlag', { id: 'rowans', at: at('15:10'), pictureId: null, what: 'someone-was-horrible' });
  await red.call('ask', { kind: 'time', id: 'rowans', at: at('16:30'), words: 'Rowan asks', minutes: 20 });
  await alex.call('answerAsk', { askId: 'rowans', says: 'yes', note: 'only for Rowan', minutes: 5, open: null });
  await alex.call('answer', { id: 'rowans', ...span, says: 'school' });
  await alex.call('correct', { id: 'rowans', ...span, answerId: 'rowans', way: 'give-back', minutes: 2, day: '2026-12-09' });
  await alex.call('press', { childId: 'rowan', id: 'rowans', press: give(25) });
  await alex.call('takeBack', { childId: 'rowan', orderId: 'rowans' });

  const rowan = await told(alex, 'rowan', red);
  expect(await told(alex, 'juniper', blue)).toEqual(before);

  // All of it did arrive, and Rowan is told of Rowan's alone.
  const { deviceId } = red;
  expect(rowan.checkIn).toMatchObject({ rulesVersion: 2, orders: [{ what: { minutes: 5 } }, { what: { kind: 'correct', minutes: 2 } }], askAnswers: [{ askId: 'rowans', note: 'only for Rowan' }] });
  expect(rowan.checkIn.used.at(-1)).toEqual({ day: '2026-12-08', funSeconds: 120, trustSeconds: 180 });
  expect(rowan.rules.map((r) => [r.childId, r.version])).toEqual([['rowan', 1], ['rowan', 2]]);
  expect(rowan.myDay).toMatchObject({ childName: 'Rowan', days: ['2026-12-08', '2026-12-07'], laptops: [{ deviceId }] });
  expect(rowan.notes).toEqual(rowan.parentNotes);
  expect(rowan.notes).toMatchObject({
    claims: [{ deviceId, words: 'private to Rowan' }], answers: [{ id: 'rowans', deviceId }], corrections: [{ id: 'rowans', deviceId }],
    counted: Array.from({ length: 10 }, () => ({ deviceId })), flags: [{ id: 'rowans', deviceId }], searches: [],
  });
  expect(rowan.control).toMatchObject({ used: { funSeconds: 120 }, orders: [{}, {}], asks: [{ ask: { id: 'rowans' }, deviceId }], unseenFlags: [{ id: 'rowans' }], laptops: [{ deviceId }] });
  expect(rowan.control.takenBack).toMatchObject([{ order: { id: 'rowans' }, waiting: [deviceId] }]);
});

test('minutes taken from one child do not use up what may be taken from the other', async () => {
  const { alex, blue, laptop } = await ready();
  const red = await laptop('rowan');
  for (const [childId, of, basedOn, half] of [['rowan', red, 0, 15], ['juniper', blue, 1, 30]] as const) {
    const span = says(childId, of, at('16:00'), at('16:40'));
    await alex.call('saveRules', { childId, basedOn, from: 'today', draft: { ...drafts[childId], mayTakeMinutes: true } });
    await of.call('sendClaims', { claims: [claim({ to: span.to })] });
    await of.call('sendCounted', { minutes: counts(span.from, 40, 'trust', { claimId: 'claim-1' }) });
    await alex.call('answer', { id: childId, ...span, says: 'own-interest' });
    // Half of this child's own day, and all of it.
    const taken = await alex.call('correct', { id: childId, ...span, answerId: childId, way: 'take', minutes: half, day: '2026-12-08' });
    expect(taken).toMatchObject({ childId, minutes: half });
  }
});
