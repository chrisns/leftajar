import { closest, type AskAnswerInput } from '@leftajar/contract';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { all, openDatabase, run } from '../../src/db.ts';
import { createSeal } from '../../src/seal.ts';
import { at, checking, day, drafts, everything, failsAs, ready, start } from './helpers.ts';

const time = { kind: 'time' as const, id: 'ask-1', at: at('16:59'), words: 'nearly at the end', minutes: 20 };
const site = { kind: 'site' as const, id: 'ask-2', at: at('16:59'), words: 'for my poster', url: 'https://new.example/lava/rocks', title: 'Lava' };
const yes = (more: Partial<AskAnswerInput>): AskAnswerInput => ({ askId: 'ask-1', says: 'yes', note: null, minutes: null, open: null, ...more });

test('a child asks, a parent gives some of it, and the laptop hears both at once', async () => {
  const { alex, sam, blue, control } = await ready();
  await blue.call('ask', time);
  await blue.call('ask', time);
  expect((await control()).asks).toEqual([{ ask: time, deviceId: blue.deviceId, answer: null }]);
  await blue.call('checkIn', checking());
  const waiting = blue.call('checkIn', checking({ waitSeconds: 25 }));
  await new Promise((resolve) => { setTimeout(resolve, 100); });
  const answered = await alex.call('answerAsk', yes({ minutes: 10, note: 'then supper' }));
  expect(answered).toEqual({ askId: 'ask-1', says: 'yes', note: 'then supper', by: 'Alex', at: at('17:00') });
  expect(await waiting).toMatchObject({ askAnswers: [answered], orders: [{ by: 'Alex', what: { kind: 'give', day: '2026-12-08', minutes: 10 } }] });
  // Tried again it is the same yes, and still only ten minutes.
  expect(await alex.call('answerAsk', yes({ minutes: 10, note: 'then supper' }))).toEqual(answered);
  await expect(sam.call('answerAsk', yes({ says: 'no' }))).rejects.toEqual(failsAs('conflict', 'Alex has already said yes'));
  expect((await blue.call('checkIn', checking())).orders).toHaveLength(1);
  expect((await control()).asks).toEqual([{ ask: time, deviceId: blue.deviceId, answer: answered }]);
});

test('a question about time is for its own day, which turns at 04:00. One about a site waits', async () => {
  const { blue, clock, control } = await ready();
  clock.now = Date.parse(at('23:51'));
  await blue.call('ask', { ...time, at: at('23:50') });
  await blue.call('ask', { ...site, at: at('23:50') });
  const kinds = async () => (await control()).asks.map((a) => a.ask.kind);
  clock.now = Date.parse(at('23:51')) + 4 * 3_600_000; // 03:51
  expect(await kinds()).toEqual(['time', 'site']);
  clock.now += 10 * 60_000; // 04:01
  expect(await kinds()).toEqual(['site']);
});

test('two parents answer at once: one wins, whole', async () => {
  const { alex, sam, blue } = await ready();
  await blue.call('ask', time);
  const results = await Promise.allSettled([alex.call('answerAsk', yes({ minutes: 10 })), sam.call('answerAsk', yes({ minutes: 20 }))]);
  expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
  expect((await blue.call('checkIn', checking())).orders).toHaveLength(1);
});

test('a site for tonight is an order; a site for always goes into the rules, for today and for those that wait', async () => {
  const { alex, blue } = await ready();
  await blue.call('ask', site);
  await blue.call('ask', { ...site, id: 'ask-3' });
  const lava = { domain: 'new.example', path: '/lava' };
  await alex.call('answerAsk', yes({ askId: 'ask-2', open: { site: lava, as: 'school', until: at('20:00') } }));
  expect((await blue.call('checkIn', checking())).orders[0]).toMatchObject({ what: { kind: 'open-site', site: lava, as: 'school', from: at('17:00'), to: at('20:00') } });

  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: { ...drafts.juniper, trustMinutes: 5, sites: [...drafts.juniper.sites, { ...lava, kind: 'closed' }] } });
  await alex.call('answerAsk', yes({ askId: 'ask-3', open: { site: lava, as: 'either', until: null } }));
  const { rules } = await blue.call('myRules', {});
  // Tomorrow's other change is not brought forward, and a rule that shut the site is replaced.
  expect(rules.map((r) => [r.version, r.startsOn, r.trustMinutes, closest(r.sites, site.url)?.kind])).toEqual([[3, '2026-12-08', 30, 'either'], [4, '2026-12-09', 5, 'either']]);
  expect((await blue.call('checkIn', checking())).rulesVersion).toBe(4);
});

test('a yes that would do nothing, or touch homework or a help site, is refused, and the ask still waits', async () => {
  const { alex, blue, control } = await ready();
  await blue.call('ask', time);
  await blue.call('ask', site);
  await blue.call('ask', { ...site, id: 'ask-shorts', url: 'https://www.youtube.com/shorts/abc' });
  const opening = (domain: string, path: string | null, askId = 'ask-2') => alex.call('answerAsk', yes({ askId, open: { site: { domain, path }, as: 'play', until: null } }));
  await expect(alex.call('answerAsk', yes({ askId: 'ask-2', minutes: 10 }))).rejects.toEqual(failsAs('bad-request', 'must open'));
  await expect(opening('other.example', null)).rejects.toEqual(failsAs('bad-request', 'must open'));
  await expect(opening('youtube.com', null, 'ask-shorts')).rejects.toEqual(failsAs('bad-request', 'Another rule'));
  await expect(opening('docs.google.com', '/document', 'ask-1')).rejects.toEqual(failsAs('bad-request', 'some minutes'));
  await expect(alex.call('answerAsk', yes({ minutes: 5, open: { site: { domain: 'docs.google.com', path: '/document' }, as: 'just-play', until: null } }))).rejects.toEqual(failsAs('bad-request', 'homework'));
  await expect(alex.call('answerAsk', yes({ minutes: 5, open: { site: { domain: 'childline.org.uk', path: null }, as: 'play', until: at('20:00') } }))).rejects.toEqual(failsAs('bad-request', 'help site'));
  await expect(alex.call('answerAsk', yes({ askId: 'nothing', minutes: 5 }))).rejects.toEqual(failsAs('not-found'));
  expect((await control()).asks.map((a) => a.answer)).toEqual([null, null, null]);
  expect(await blue.call('checkIn', checking())).toMatchObject({ orders: [], rulesVersion: 1 });
});

test('an ask waits for days without becoming a no, then goes; an answer is told for a week', async () => {
  const { alex, blue, clock, control, dataDir, family } = await ready();
  await blue.call('ask', time);
  await blue.call('ask', site);
  for (const words of ['new.example', 'for my poster', 'nearly at the end']) expect(everything(dataDir).includes(words), words).toBe(false);
  clock.now = start + 3 * day;
  await alex.call('answerAsk', yes({ says: 'no', note: 'not tonight' }));
  expect((await control()).asks.map((a) => a.answer?.says)).toEqual([undefined, 'no']);
  clock.now += day;
  expect((await control()).asks).toHaveLength(1); // Yesterday's answered one is gone from the list.
  clock.now = start + 7 * day;
  await family.cleanUp();
  expect((await control()).asks).toEqual([]);
  expect((await blue.call('checkIn', checking())).askAnswers).toHaveLength(1);
  clock.now = start + 10 * day;
  await family.cleanUp();
  expect((await blue.call('checkIn', checking())).askAnswers).toEqual([]);
});

test('one laptop cannot use another\'s ask', async () => {
  const { blue, laptop } = await ready();
  const red = await laptop('rowan');
  await blue.call('ask', time);
  await expect(red.call('ask', time)).rejects.toEqual(failsAs('bad-request'));
});

test('an ask kept from before its site was put on the help list is not shown, not answered and soon gone', async () => {
  const { alex, blue, control, dataDir, family, key } = await ready();
  for (const id of ['ask-2', 'ask-3']) await blue.call('ask', { ...site, id });
  await blue.call('ask', time);
  const no = await alex.call('answerAsk', yes({ askId: 'ask-3', says: 'no' }));
  // As an older version kept them: it did not know the site was one of these.
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  for (const id of ['ask-2', 'ask-3']) run(db, 'UPDATE asks SET sealed = ? WHERE id = ?', createSeal(key).close(Buffer.from(JSON.stringify({ ...site, id, url: 'https://www.childline.org.uk/get-support/' })), 'ask:' + id), id);
  const kept = () => all<{ id: string }>(db, 'SELECT id FROM asks ORDER BY id').map((r) => r.id);

  expect((await control()).asks).toEqual([{ ask: time, deviceId: blue.deviceId, answer: null }]);
  await expect(alex.call('answerAsk', yes({ askId: 'ask-2', says: 'no' }))).rejects.toEqual(failsAs('not-found'));
  expect(kept()).toEqual(['ask-1', 'ask-2', 'ask-3']);
  await family.cleanUp();
  expect(kept()).toEqual(['ask-1']);
  db.close();
  expect((await control()).asks).toHaveLength(1);
  expect((await blue.call('checkIn', checking())).askAnswers).toEqual([no]); // It names no site, and the child was promised an answer.
});
