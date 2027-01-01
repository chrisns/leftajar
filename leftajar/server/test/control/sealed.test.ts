import { join } from 'node:path';
import { expect, test } from 'vitest';
import { all, openDatabase } from '../../src/db.ts';
import { at, checking, claim, drafts, everything, minute, pictured, ready, start } from './helpers.ts';

/** One word for each thing the server seals. Each is lower case and is found nowhere else. */
const secret = {
  rulesSite: 'zq-rules-site.example', rulesDayOff: 'zq-rules-day-off', order: 'zq-order.example',
  claimWords: 'zq-claim-words', claimPage: 'zq-claim-page.example', claimTitle: 'zq-claim-title',
  askWords: 'zq-ask-words', askPage: 'zq-ask-page.example', askTitle: 'zq-ask-title', askAnswer: 'zq-ask-answer',
  childFlag: 'saw-something-upsetting', parentFlag: 'zq-parent-flag', familyMarked: 'zq-family-marked', familyTopic: 'zq-family-topic', keepNote: 'zq-keep-note', appName: 'zq-app-name',
  rulesRefused: 'zq-rules-refused', minutePage: 'zq-minute-page.example', minuteTitle: 'zq-minute-title',
};
const lockedPage = 'zq-locked-page.example';
/** 0.3's: nothing fills them yet. */
const notYet = ['page_words.sealed', 'picture_words.sealed', 'searches.sealed'];
const namesIn = (text: string): string[] => Object.entries(secret).filter(([, word]) => text.includes(word)).map(([name]) => name);

test('everything we say is sealed can be read back through the server, and none of it from the disk', async () => {
  const { alex, blue, control, dataDir } = await ready();
  const { calendar, sites } = drafts.juniper;
  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'today', draft: {
    ...drafts.juniper, sites: [...sites, { domain: secret.rulesSite, path: null, kind: 'play' }],
    calendar: { ...calendar, daysOff: [...calendar.daysOff, { name: secret.rulesDayOff, dates: { from: '2027-03-01', to: '2027-03-01' } }] },
  } });
  await alex.call('press', { childId: 'juniper', id: 'order-1', press: { kind: 'open-site', site: { domain: secret.order, path: null }, as: 'either', to: at('20:00') } });
  await blue.call('checkIn', checking({ rulesRefused: secret.rulesRefused }));
  await blue.call('sendClaims', { claims: [claim({ words: secret.claimWords, page: { url: `https://${secret.claimPage}/`, title: secret.claimTitle } })] });
  await blue.call('ask', { kind: 'site', id: 'ask-1', at: at('16:30'), words: secret.askWords, url: `https://${secret.askPage}/`, title: secret.askTitle });
  await alex.call('answerAsk', { askId: 'ask-1', says: 'no', note: secret.askAnswer, minutes: null, open: null });
  await alex.call('saveWords', { marked: [secret.familyMarked], topics: [secret.familyTopic] });
  await blue.call('sendMinute', pictured(start - minute, `https://${secret.minutePage}/`, secret.minuteTitle, 'p1'));
  await blue.call('raiseFlag', { id: 'flag-1', at: at('16:30'), pictureId: 'p1', what: 'saw-something-upsetting' });
  await alex.call('flagPicture', { id: 'flag-2', childId: 'juniper', pictureId: 'p1', words: secret.parentFlag });
  await alex.call('keepPicture', { keepId: '11111111-1111-4111-8111-111111111111', pictureId: 'p1', note: secret.keepNote, reviewOn: null });
  await blue.call('sendCalls', { calls: [{ id: 'call-1', service: 'zoom', from: at('16:20'), to: at('16:40') }] });
  await blue.call('sendApps', { guard: 'on', version: '1', apps: [{ app: 'com.example.chess', name: secret.appName }], used: [] });
  // Its secret is random, so plane-codes.test.ts is what looks for that on the disk.
  await alex.call('setCodes', { deviceId: blue.deviceId, change: { what: 'make', minutes: 60 } });
  // Another page, long after: locking takes its picture, name and address away from everybody.
  await blue.call('sendMinute', pictured(start - 3 * minute, `https://${lockedPage}/`, 'zq-locked-title', 'p2'));
  await alex.call('lockPictures', { pictureIds: ['p2'] });
  const notes = () => alex.call('notes', { childId: 'juniper', localDate: null });

  // They did arrive. Otherwise finding none of them on the disk would prove nothing.
  expect(namesIn(JSON.stringify([await control(), await notes(), await alex.call('day', { childId: 'juniper', localDate: null })]))).toEqual(Object.keys(secret));

  // A table added later with something sealed in it must be filled above, or this fails.
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const sealed = all<{ tab: string; col: string }>(db, "SELECT m.name AS tab, c.name AS col FROM sqlite_schema m, pragma_table_info(m.name) c WHERE m.type = 'table' AND c.type = 'BLOB'");
  const empty = sealed.filter(({ tab, col }) => all(db, `SELECT 1 FROM ${tab} WHERE ${col} IS NOT NULL`).length === 0).map(({ tab, col }) => `${tab}.${col}`);
  db.close();
  expect(sealed.length).toBeGreaterThan(0);
  expect(empty).toEqual(notYet);

  expect(namesIn(everything(dataDir).toString('latin1').toLowerCase())).toEqual([]);
  expect(everything(dataDir).toString('latin1').toLowerCase()).not.toMatch(/zq-locked/);
});
