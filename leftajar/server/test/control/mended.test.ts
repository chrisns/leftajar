import { join } from 'node:path';
import { decide } from '@leftajar/rules';
import { readable } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { all, openDatabase } from '../../src/db.ts';
import { createSeal } from '../../src/seal.ts';
import { at, beat, checking, day, drafts, failsAs, household, minute, pictured, ready, setUp, start } from './helpers.ts';

test('a yes for a while opens the page asked for, or is refused', async () => {
  const { alex, blue, control } = await ready();
  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'today', draft: { ...drafts.juniper, sites: [...drafts.juniper.sites, { domain: 'maths.example', path: '/games', kind: 'closed' }] } });
  const url = 'https://maths.example/games/x';
  await blue.call('ask', { kind: 'site', id: 'a1', at: at('16:59'), words: null, url, title: '' });
  const open = (path: string | null) => alex.call('answerAsk', { askId: 'a1', says: 'yes', note: null, minutes: null, open: { site: { domain: 'maths.example', path }, as: 'school', until: at('20:00') } });
  await expect(open(null)).rejects.toEqual(failsAs('bad-request', 'Another rule'));
  expect((await control()).asks[0]!.answer).toBeNull();
  await open('/games');
  const { orders } = await blue.call('checkIn', checking({ rulesVersion: 2 }));
  const { rules } = await blue.call('myRules', {});
  expect(decide({ rules: rules.at(-1)!, now: at('17:01'), url, orders: readable(orders), used: null, claim: null }).shut).toBeNull();
});
test('an answer keeps no address, and the same answer again is still no conflict', async () => {
  const { alex, blue, key, dataDir } = await ready({ household: { ...household, keptDays: 2 } });
  await blue.call('ask', { kind: 'site', id: 'a1', at: at('16:59'), words: null, url: 'https://secret-worry.example/x', title: '' });
  const answer = { askId: 'a1', says: 'yes' as const, note: 'ok', minutes: null, open: { site: { domain: 'secret-worry.example', path: null }, as: 'either' as const, until: at('20:00') } };
  const first = await alex.call('answerAsk', answer);
  expect(await alex.call('answerAsk', answer)).toEqual(first);
  await expect(alex.call('answerAsk', { ...answer, note: 'other' })).rejects.toEqual(failsAs('conflict'));
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const left = all<{ ask_id: string; sealed: Uint8Array }>(db, 'SELECT * FROM ask_answers').map((r) => createSeal(key).open(r.sealed, 'ask-answer:' + r.ask_id).toString());
  db.close();
  expect(left).toHaveLength(1);
  expect(left.join()).not.toContain('secret-worry');
});
test('the family\'s words: two parents at once do not undo each other, and a second try does no harm', async () => {
  const { alex, sam } = await ready();
  const none = { marked: [], topics: [] };
  const mine = { marked: ['smelly'], topics: [], basedOn: none };
  await alex.call('saveWords', mine);
  await alex.call('saveWords', mine);
  await expect(sam.call('saveWords', { marked: ['loser'], topics: [], basedOn: none })).rejects.toEqual(failsAs('conflict'));
  await sam.call('saveWords', { marked: ['smelly', 'loser'], topics: [] }); // a page from before 0.3 does not say what it was based on
  expect((await alex.call('notes', { childId: 'juniper', localDate: null })).words.marked).toEqual(['smelly', 'loser']);
});
test('an order taken back is said to be on the laptop still, until the laptop has been in touch', async () => {
  const { alex, blue, clock, control } = await ready();
  await blue.call('checkIn', checking());
  await alex.call('press', { childId: 'juniper', id: 'g1', press: { kind: 'give', minutes: 15 } });
  clock.now += 1000;
  await alex.call('takeBack', { childId: 'juniper', orderId: 'g1' });
  expect((await control()).takenBack).toMatchObject([{ order: { id: 'g1' }, by: 'Alex', waiting: [blue.deviceId] }]);
  clock.now += 1000;
  await blue.call('checkIn', checking());
  expect((await control()).takenBack).toBeUndefined();
});
