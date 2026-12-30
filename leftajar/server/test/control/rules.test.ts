import { join } from 'node:path';
import type { FindInput, Input, RulesDraft } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/db.ts';
import { at, beat, checking, day, drafts, everything, failsAs, minute, pictured, ready, setUp, start } from './helpers.ts';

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

/** Sam's limits, 5 free minutes, wait for tomorrow as version 2. Alex adds a site from today: one call, with the site in both. */
const added = (d: RulesDraft): RulesDraft => ({ ...d, sites: [...d.sites, { domain: 'new.example', path: null, kind: 'school' }] });
const both = (more: Partial<Input<'saveRules'>> = {}): Input<'saveRules'> => save({ basedOn: 2, from: 'today', draft: added(trusting(30)), tomorrow: added(trusting(5)), ...more });
async function waiting() {
  const server = await ready();
  await server.sam.call('saveRules', save({ draft: trusting(5) }));
  const held = async () => (await server.blue.call('myRules', {})).rules.map((r) => [r.version, r.startsOn, r.trustMinutes, r.sites.some((s) => s.domain === 'new.example')]);
  const before = [[1, '2026-12-08', 30, false], [2, '2026-12-09', 5, false]];
  expect(await held()).toEqual(before);
  return { ...server, held, before };
}

test('a site from today, while other limits wait for tomorrow, is one call that saves both', async () => {
  const { alex, dataDir, held } = await waiting();
  expect(await alex.call('saveRules', both())).toMatchObject({ version: 4, startsOn: '2026-12-09', trustMinutes: 5 });
  const after = [[3, '2026-12-08', 30, true], [4, '2026-12-09', 5, true]];
  expect(await held()).toEqual(after);
  // The reply was lost, and the phone tries again.
  expect((await alex.call('saveRules', both())).version).toBe(4);
  expect(await held()).toEqual(after);
  // Each is noted against the rules it stands in for, not today's against tomorrow's.
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const noted = db.prepare("SELECT detail FROM record WHERE did = 'saved-rules' ORDER BY seq DESC LIMIT 2").all().map((r) => r['detail']);
  db.close();
  expect(noted).toEqual(['version 4 from 2026-12-09: 1 site added', 'version 3 from 2026-12-08: 1 site added']);
  // With either of the two different, it is not the same save.
  await expect(alex.call('saveRules', both({ draft: added(trusting(29)) }))).rejects.toEqual(failsAs('conflict'));
  await expect(alex.call('saveRules', both({ tomorrow: added(trusting(4)) }))).rejects.toEqual(failsAs('conflict'));
});

test('if either of the two cannot be saved, neither is', async () => {
  const { alex, dataDir, held, before, onInternalError } = await waiting();
  const help = { ...trusting(5), sites: [{ domain: 'childline.org.uk', path: null, kind: 'closed' as const }] };
  await expect(alex.call('saveRules', both({ tomorrow: help }))).rejects.toEqual(failsAs('bad-request', 'help site'));
  await expect(alex.call('saveRules', both({ basedOn: 1 }))).rejects.toEqual(failsAs('conflict'));
  await expect(alex.call('saveRules', both({ from: 'tomorrow' }))).rejects.toEqual(failsAs('bad-request'));
  expect(await held()).toEqual(before);
  // The disk gives out between the first and the second.
  const disk = (sql: string): void => { const db = openDatabase(join(dataDir, 'leftajar.sqlite')); try { db.exec(sql); } finally { db.close(); } };
  disk("CREATE TRIGGER gives_out BEFORE INSERT ON rules WHEN NEW.version = 4 BEGIN SELECT RAISE(ABORT, 'gave out'); END");
  await expect(alex.call('saveRules', both())).rejects.toEqual(failsAs('internal'));
  expect(onInternalError).toHaveBeenCalledOnce();
  onInternalError.mockClear();
  expect(await held()).toEqual(before);
  disk('DROP TRIGGER gives_out');
  expect((await alex.call('saveRules', both())).version).toBe(4);
});

test('a page left open past four in the morning cannot bring yesterday\'s limits back', async () => {
  const { alex, clock, control } = await waiting();
  clock.now = Date.parse(at('04:00', '2026-12-09'));
  await expect(alex.call('saveRules', both())).rejects.toEqual(failsAs('conflict'));
  expect((await control()).rules.map((r) => [r.version, r.trustMinutes])).toEqual([[2, 5]]);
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
  await alex.call('saveRules', save({ basedOn: 2, draft: { ...drafts.juniper, sites } }));
  await alex.call('saveRules', save({ basedOn: 3, from: 'today', draft: { ...drafts.juniper, sites }, tomorrow: { ...drafts.juniper, sites } }));
  expect((await blue.call('myRules', {})).rules.map((r) => r.sites.length)).toEqual([2000, 2000]);
});

test('after a restored backup the next save is above what any laptop holds', async () => {
  const { alex, blue, control } = await ready();
  await blue.call('checkIn', checking({ rulesVersion: 9 })); // This server only knows version 1.
  expect((await control()).laptops[0]!.rulesVersion).toBe(9);
  expect((await alex.call('saveRules', save())).version).toBe(10);
  await blue.call('checkIn', checking({ rulesVersion: Number.MAX_SAFE_INTEGER }));
  expect((await alex.call('saveRules', save({ basedOn: 10 }))).version).toBe(11);
});

test('after a restored backup, rules saved before a laptop is back are still taken by it', async () => {
  const { alex, blue } = await ready();
  await alex.call('saveRules', save({ from: 'today', draft: trusting(5) })); // Version 2, while a laptop that holds 9 is away.
  const told = (await blue.call('checkIn', checking({ rulesVersion: 9 }))).rulesVersion;
  expect(told).toBeGreaterThan(9); // or it would not ask for them
  expect((await blue.call('myRules', {})).rules.map((r) => [r.version, r.trustMinutes])).toEqual([[2, 5]]);
  // Now it holds what we have, and that is the end of it.
  expect((await blue.call('checkIn', checking({ rulesVersion: 2 }))).rulesVersion).toBe(2);
  // If it refused them, the next ones must not come under the number it will not ask for again.
  await blue.call('checkIn', checking({ rulesVersion: 9, rulesRefused: 'no' }));
  expect([told, 9]).not.toContain((await alex.call('saveRules', save({ basedOn: 2 }))).version);
});

test('a number past belief, or a server with no rules, changes nothing', async () => {
  const { alex, blue, laptop } = await ready();
  expect((await blue.call('checkIn', checking({ rulesVersion: 1_000_000_000 }))).rulesVersion).toBe(1);
  expect((await (await laptop('rowan')).call('checkIn', checking({ rulesVersion: 9 }))).rulesVersion).toBe(0);
  expect((await alex.call('saveRules', save())).version).toBe(2);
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

test('changing rules over 90 days old keeps them for the days still held, and no longer', async () => {
  const given: FindInput[] = [];
  const nothingFound = { messages: [], marks: [], suggestions: [], toLookAt: [], notShown: [], reading: { on: true, notReadYet: 0, couldNotRead: 0 } };
  const { blue, clock, family, parent } = await ready({ findInDay: (input) => { given.push(input); return nothingFound; } });
  const yesterday = '2027-03-17';
  clock.now = start + 99 * day;
  await blue.call('sendMinute', pictured(clock.now - minute));
  clock.now = start + 100 * day;
  const alex = await parent('Alex');
  await alex.call('saveRules', save({ from: 'today', draft: trusting(5) }));
  const usedFor = async (localDate: string) => {
    await alex.call('notes', { childId: 'juniper', localDate });
    return given.at(-1)!.rules?.version;
  };
  expect(await usedFor(yesterday)).toBe(1);
  await family.cleanUp();
  expect(await usedFor(yesterday)).toBe(1);
  expect((await blue.call('myRules', {})).rules.map((r) => r.version)).toEqual([2]); // The laptop is sent no more than before.
  // The day before the change is the oldest one held, and then it is not.
  clock.now = start + 106 * day;
  await family.cleanUp();
  expect(await usedFor(yesterday)).toBe(1);
  clock.now = start + 107 * day;
  await family.cleanUp();
  expect(await usedFor(yesterday)).toBeUndefined();
});

/** A clock for sites on no list. */
const clocked = (d: RulesDraft = drafts.juniper): RulesDraft => ({ ...d, unlistedAfter: 'uses-fun', trustMinutes: 45 });
test('a clock for sites on no list is refused while a laptop of the child\'s is too old for it, and the parent reads which', async () => {
  const { alex, laptop, control } = await ready();
  const old = await laptop('juniper', '0.1.0');
  await old.call('heartbeat', beat('0.1.0'));
  const tooOld = failsAs('bad-request', 'Blue laptop is too old');
  await expect(alex.call('saveRules', save({ draft: clocked() }))).rejects.toEqual(tooOld);
  await expect(alex.call('saveRules', save({ from: 'today', draft: clocked() }))).rejects.toEqual(tooOld);
  expect((await control()).rules.map((r) => r.version)).toEqual([1]);
  // Anything else may be saved, and another child's laptop is no matter.
  await alex.call('saveRules', save({ draft: trusting(5) }));
  await laptop('rowan');
  await alex.call('saveRules', save({ childId: 'rowan', basedOn: 0, from: 'today', draft: clocked(drafts.rowan) }));
  // It has updated.
  await old.call('heartbeat', beat('0.2.0'));
  expect(await alex.call('saveRules', save({ basedOn: 2, draft: clocked() }))).toMatchObject({ version: 3, unlistedAfter: 'uses-fun' });
});
test('a laptop cut off holds nothing up, and once the clock is set an old one that joins stops no later save', async () => {
  const { alex, laptop } = await ready();
  const old = await laptop('juniper', '0.1.0');
  await alex.call('removeLaptop', { deviceId: old.deviceId });
  await alex.call('saveRules', save({ from: 'today', draft: clocked() }));
  await laptop('juniper', '0.1.0');
  await alex.call('saveRules', save({ basedOn: 2, from: 'today', draft: clocked({ ...drafts.juniper, warnAt: [10] }) }));
  // Changing the clock itself is another matter.
  await expect(alex.call('saveRules', save({ basedOn: 3, draft: { ...clocked(), unlistedAfter: 'stays-free' } }))).rejects.toEqual(failsAs('bad-request', 'too old'));
  // Nor may today's be changed behind tomorrow's.
  await alex.call('saveRules', save({ basedOn: 3, draft: { ...clocked(), trustMinutes: 5 } }));
  await expect(alex.call('saveRules', save({ basedOn: 4, from: 'today', draft: { ...clocked(), unlistedAfter: 'stays-free' }, tomorrow: { ...clocked(), trustMinutes: 5 } }))).rejects.toEqual(failsAs('bad-request', 'too old'));
});
