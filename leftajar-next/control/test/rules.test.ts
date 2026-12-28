import { join } from 'node:path';
import type { Input, RulesDraft } from '@leftajar-next/contract';
import { expect, test } from 'vitest';
import { openDatabase } from '../src/index.ts';
import { at, checking, day, drafts, everything, failsAs, ready, setUp, start } from './helpers.ts';

const save = (more: Partial<Input<'saveRules'>> = {}): Input<'saveRules'> => ({ childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: drafts.juniper, ...more });
const trusting = (trustMinutes: number): RulesDraft => ({ ...drafts.juniper, trustMinutes });

test('rules saved for tomorrow leave today alone, and the laptop holds both', async () => {
  const { alex, blue, clock, control } = await ready();
  const saved = await alex.call('saveRules', save({ draft: trusting(5) }));
  expect(saved).toMatchObject({ childId: 'juniper', version: 2, startsOn: '2026-12-09', savedBy: 'Alex', savedAt: at('17:00'), trustMinutes: 5 });
  const held = async () => (await blue.call('myRules', {})).rules.map((r) => [r.version, r.startsOn, r.trustMinutes]);
  expect(await held()).toEqual([[1, '2026-12-08', 30], [2, '2026-12-09', 5]]);
  expect((await blue.call('checkIn', checking())).rulesVersion).toBe(2);
  // Changed again before it starts, then something for today: never more than two.
  await alex.call('saveRules', save({ basedOn: 2, draft: trusting(6) }));
  expect(await held()).toEqual([[1, '2026-12-08', 30], [3, '2026-12-09', 6]]);
  await alex.call('saveRules', save({ basedOn: 3, from: 'today', draft: trusting(7) }));
  expect(await held()).toEqual([[4, '2026-12-08', 7]]);
  clock.now = Date.parse(at('04:00', '2026-12-09'));
  expect((await control()).rules.map((r) => r.version)).toEqual([4]);
});

test('at two in the morning, today is still the day before', async () => {
  const { alex } = await ready({ at: Date.parse(at('02:00', '2026-12-09')) });
  expect((await alex.call('saveRules', save())).startsOn).toBe('2026-12-09');
});

test('two parents at once: one saves, the other is told, and a lost reply is not a conflict', async () => {
  const { alex, sam } = await ready();
  const [a, b] = await Promise.allSettled([alex.call('saveRules', save({ draft: trusting(5) })), sam.call('saveRules', save({ draft: trusting(9) }))]);
  expect([a.status, b.status].sort()).toEqual(['fulfilled', 'rejected']);
  const [winner, minutes] = a.status === 'fulfilled' ? [alex, 5] as const : [sam, 9] as const;
  expect((await winner.call('saveRules', save({ draft: trusting(minutes) }))).version).toBe(2);
  await expect(winner.call('saveRules', save({ draft: trusting(10) }))).rejects.toEqual(failsAs('conflict'));
  await expect(alex.call('saveRules', save({ childId: 'nobody' }))).rejects.toEqual(failsAs('not-found'));
});

test('rules that would shut homework, name a help site or use another clock are not saved', async () => {
  const { alex, control } = await ready();
  const saving = (draft: Partial<RulesDraft>) => alex.call('saveRules', save({ draft: { ...drafts.juniper, ...draft } }));
  await expect(saving({ sites: [{ domain: 'docs.google.com', path: null, kind: 'closed' }, { domain: 'docs.google.com', path: '/document', kind: 'closed' }] })).rejects.toEqual(failsAs('bad-request', 'homework'));
  await expect(saving({ sites: [{ domain: 'childline.org.uk', path: null, kind: 'closed' }] })).rejects.toEqual(failsAs('bad-request', 'help site'));
  await expect(saving({ timeZone: 'America/New_York' })).rejects.toEqual(failsAs('bad-request', 'Europe/London'));
  expect((await control()).rules.map((r) => r.version)).toEqual([1]);
});

test('the longest list the contract allows gets through', async () => {
  const { alex, blue } = await ready();
  const sites = Array.from({ length: 2000 }, (_, i) => ({ domain: `${'long-name-'.repeat(20)}${i}.example`, path: '/' + 'p'.repeat(300), kind: 'school' as const }));
  await alex.call('saveRules', save({ from: 'today', draft: { ...drafts.juniper, sites } }));
  expect((await blue.call('myRules', {})).rules[0]!.sites).toHaveLength(2000);
});

test('after a restored backup the next save is above what any laptop holds', async () => {
  const { alex, blue, control } = await ready();
  await blue.call('checkIn', checking({ rulesVersion: 9 })); // This server only knows version 1.
  expect((await control()).laptops[0]!.rulesVersion).toBe(9);
  expect((await alex.call('saveRules', save())).version).toBe(10);
  await blue.call('checkIn', checking({ rulesVersion: Number.MAX_SAFE_INTEGER }));
  expect((await alex.call('saveRules', save({ basedOn: 10 }))).version).toBe(11);
});

test('another child\'s rules are their own', async () => {
  const { alex, laptop } = await ready();
  const red = await laptop('rowan');
  expect(await red.call('myRules', {})).toEqual({ rules: [] });
  await alex.call('saveRules', save({ childId: 'rowan', basedOn: 0, from: 'today', draft: drafts.rowan }));
  expect((await red.call('myRules', {})).rules[0]).toMatchObject({ childId: 'rowan', unlisted: 'ask', version: 1 });
});

test('old versions go after 90 days, those in force never, and no site is readable on the disk', async () => {
  const { alex, clock, family, dataDir, key, close } = await ready();
  await alex.call('saveRules', save({ draft: trusting(5) }));
  await alex.call('saveRules', save({ basedOn: 2, draft: trusting(6) }));
  expect(everything(dataDir).includes('sums.example')).toBe(false);
  const versions = (): unknown[] => {
    const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
    try { return db.prepare('SELECT version FROM rules ORDER BY version').all().map((r) => r['version']); } finally { db.close(); }
  };
  clock.now = start + 89 * day;
  await family.cleanUp();
  expect(versions()).toEqual([1, 2, 3]);
  clock.now = start + 90 * day;
  await family.cleanUp();
  expect(versions()).toEqual([3]);
  await close();
  await setUp({ dataDir, key, at: start + 900 * day });
  expect(versions()).toEqual([3]);
});
