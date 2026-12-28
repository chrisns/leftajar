import { expect, test } from 'vitest';
import { createFake } from '../src/fake.ts';
import { draftOf, giveTime } from '../src/plan.ts';

const start = (scene: 'school' | 'holiday' | 'evening' = 'school') => {
  let ms = 0;
  return { ...createFake({ scene, clock: () => ms }), wait: (by: number) => { ms += by; } };
};
const J = 'child-juniper';

test('overview and day agree, and pass the contract', async () => {
  const fake = start();
  const o = await fake.call('overview', {});
  const d = await fake.call('day', { childId: J, localDate: '2026-12-08' });
  expect(d.seconds.leisure).toBe(32 * 60);
  expect(o.children[0]).toMatchObject({ leisureToday: { seconds: 32 * 60 }, leisureAllowanceSeconds: 3600 });
  expect(o.openRequests).toHaveLength(2);
});
test('a grant raises the allowance and the version', async () => {
  const fake = start();
  const policy = await fake.call('getPolicy', { childId: J });
  const now = new Date(fake.clock()).toISOString();
  const [grant] = giveTime(policy, now, 1000, 15, () => crypto.randomUUID()).grants;
  await fake.call('sendCommand', { childId: J, deviceId: null, expiresAt: '2026-12-09T00:00:00Z', body: { type: 'grant', grant: grant! } });
  expect((await fake.call('overview', {})).children[0]).toMatchObject({ leisureAllowanceSeconds: 4500, policyVersion: 2 });
});
test('a stale save is a conflict', async () => {
  const fake = start();
  const policy = await fake.call('getPolicy', { childId: J });
  fake.otherParentSaves(J);
  await expect(fake.call('savePolicy', { childId: J, baseVersion: policy.version, draft: draftOf(policy) })).rejects.toMatchObject({ code: 'conflict' });
});
test('a lock takes a moment, ends by itself, and a silent laptop ignores it', async () => {
  const lock = (fake: ReturnType<typeof start>, childId: string) => fake.call('sendCommand', {
    childId, deviceId: null, expiresAt: '2026-12-31T00:00:00Z', body: { type: 'lock', until: new Date(fake.clock() + 60_000).toISOString(), note: null } });
  const locked = async (fake: ReturnType<typeof start>, i: number) => (await fake.call('overview', {})).children[i]!.devices[0]!.locked;
  const fake = start();
  await lock(fake, J);
  expect(await locked(fake, 0)).toBe(false);
  fake.wait(2000);
  expect(await locked(fake, 0)).toBe(true);
  fake.wait(60_000);
  expect(await locked(fake, 0)).toBe(false);
  const quiet = start('holiday');
  await lock(quiet, 'child-rowan');
  quiet.wait(5000);
  expect(await locked(quiet, 1)).toBe(false);
});
test('a request is answered once, and what is not built says so', async () => {
  const fake = start();
  const { openRequests } = await fake.call('overview', {});
  const no = { requestId: openRequests[0]!.request.id, outcome: 'declined' as const, note: null, grants: [], addRule: null };
  await fake.call('decide', no);
  await expect(fake.call('decide', no)).rejects.toMatchObject({ code: 'conflict' });
  await expect(fake.call('screenshot', { screenshotId: 'x' })).rejects.toThrow(/does not do screenshot/);
});
