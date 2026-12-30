import { limitsKnown, newLimits, type Input, type RulesDraft } from '@leftajar/contract';
import { expect, onTestFinished, test } from 'vitest';
import { checking, day, drafts, give, pause, ready } from './helpers.ts';

/** There may be none yet, so one we have is treated as if it had come after 0.2.0. */
function pretendNew(): void {
  newLimits.push({ id: 'pretend', words: 'sites on no list', uses: (r) => r.unlistedAfter === 'stays-free' });
  onTestFinished(() => { newLimits.pop(); });
}
const plain = (trustMinutes: number): RulesDraft => ({ ...drafts.juniper, unlistedAfter: 'uses-fun', trustMinutes });
const later = (trustMinutes: number): RulesDraft => ({ ...plain(trustMinutes), unlistedAfter: 'stays-free' });
const save = (basedOn: number, draft: RulesDraft, from: 'today' | 'tomorrow' = 'today'): Input<'saveRules'> => ({ childId: 'juniper', basedOn, from, draft });

/** Rules 1 and 2 are ones that 0.2.0 knows. blue is still on 0.2.0, which never says what it knows. green has updated. */
async function twoLaptops() {
  pretendNew();
  const server = await ready();
  const { alex, blue, laptop, control } = server;
  const green = await laptop('juniper', '0.2.2');
  await alex.call('saveRules', save(1, plain(2)));
  const knows = limitsKnown();
  const [old, now] = [
    { ask: (rulesVersion: number, more: object = {}) => blue.call('checkIn', checking({ rulesVersion, ...more })), held: async () => (await blue.call('myRules', {})).rules.map((r) => [r.version, r.trustMinutes]) },
    { ask: (rulesVersion: number, more: object = {}) => green.call('checkIn', checking({ rulesVersion, knows, ...more })), held: async () => (await green.call('myRules', { knows })).rules.map((r) => [r.version, r.trustMinutes]) },
  ];
  const why = async () => Object.fromEntries((await control()).laptops.map((l) => [l.deviceId === blue.deviceId ? 'old' : 'now', l.rulesRefused]));
  return { ...server, old, now, why };
}

test('a laptop on 0.2.0 is not sent limits it would drop, keeps the last it knows, and its parents are told why', async () => {
  const { alex, old, now, why, control } = await twoLaptops();
  await alex.call('saveRules', save(2, later(3)));
  expect([(await old.ask(2)).rulesVersion, await old.held()]).toEqual([2, [[2, 2]]]);
  expect([(await now.ask(2)).rulesVersion, await now.held()]).toEqual([3, [[3, 3]]]);
  expect(await why()).toEqual({ old: 'it must update first, to know about sites on no list', now: null });
  // The parents' own page always has the newest.
  expect((await control()).rules.map((r) => r.version)).toEqual([3]);
});

test('limits it does know, saved after ones it does not, reach it at once', async () => {
  const { alex, old, why } = await twoLaptops();
  await alex.call('saveRules', save(2, later(3)));
  await old.ask(2);
  await alex.call('saveRules', save(3, plain(4)));
  expect([(await old.ask(2)).rulesVersion, await old.held()]).toEqual([4, [[4, 4]]]);
  expect((await why())['old']).toBe(null);
});

test('for tomorrow: tonight stays as it was on both, and the old one goes on with it tomorrow', async () => {
  const { alex, old, now, clock } = await twoLaptops();
  await alex.call('saveRules', save(2, later(3), 'tomorrow'));
  expect([await old.held(), await now.held()]).toEqual([[[2, 2]], [[2, 2], [3, 3]]]);
  clock.now += day;
  expect([(await old.ask(2)).rulesVersion, await old.held(), await now.held()]).toEqual([2, [[2, 2]], [[3, 3]]]);
});

test('it updates, and has them at its next word', async () => {
  const { alex, old, blue, why } = await twoLaptops();
  await alex.call('saveRules', save(2, later(3)));
  await old.ask(2);
  const knows = limitsKnown();
  expect((await old.ask(2, { knows })).rulesVersion).toBe(3);
  expect((await blue.call('myRules', { knows })).rules.map((r) => r.version)).toEqual([3]);
  expect((await why())['old']).toBe(null);
});

test('an undo puts the older code back under a higher number: it is sent the ones it can keep', async () => {
  const { alex, old, blue } = await twoLaptops();
  await alex.call('saveRules', save(2, later(3)));
  await blue.call('heartbeat', { sentAt: new Date().toISOString(), version: '0.2.2', waiting: 0, picturesFailing: false });
  // It still holds number 3, with the new limit gone from it.
  expect((await old.ask(3)).rulesVersion).toBeGreaterThan(3);
  expect(await old.held()).toEqual([[2, 2]]);
  expect((await old.ask(2)).rulesVersion).toBe(2);
});

test('held back, it still hears of minutes at once, and does not ask again without a pause', async () => {
  const { alex, old } = await twoLaptops();
  await alex.call('saveRules', save(2, later(3)));
  await old.ask(2);
  await old.ask(2);
  const began = Date.now();
  let answered = false;
  const waiting = old.ask(2, { waitSeconds: 25 }).finally(() => { answered = true; });
  await pause(2500);
  expect(answered).toBe(false);
  await alex.call('press', { childId: 'juniper', id: 'gift', press: give(15) });
  expect((await waiting).orders.map((o) => o.id)).toEqual(['gift']);
  expect(Date.now() - began).toBeLessThan(5000);
});

test('with none that it knows it is sent nothing, and the parents are told', async () => {
  pretendNew();
  const { alex, laptop } = await ready();
  await alex.call('saveRules', { ...save(0, later(3)), childId: 'rowan' });
  const red = await laptop('rowan');
  expect((await red.call('checkIn', checking({ rulesVersion: 0 }))).rulesVersion).toBe(0);
  expect((await red.call('myRules', {})).rules).toEqual([]);
  expect((await alex.call('control', {})).children.find((c) => c.childId === 'rowan')!.laptops[0]!.rulesRefused).toMatch(/must update first/);
});
