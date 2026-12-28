import { engineCases, exampleHousehold, localNow, Policy, type EngineInput, type Grant, type PolicyDraft, type Verdict } from '@prototype/contract';
import { describe, expect, test } from 'vitest';
import { createEngine, decide } from '../src/index.ts';

for (const c of engineCases) test('contract: ' + c.name, () => expect(decide(c.input)).toMatchObject(c.expected));

const [juniper, rowan] = exampleHousehold.policies as [Policy, Policy];
const change = (base: Policy, more: Partial<PolicyDraft>): Policy => Policy.parse({ ...base, ...more });
const allWeek = (leisureMinutes: number, leisure: string[], homework: string[], timeZone = 'Europe/London'): Policy => {
  const windows = (list: string[]) => list.map((w) => ({ from: w.slice(0, 5), to: w.slice(6) }));
  return change(juniper, {
    timeZone, calendar: [], plans: { same: { leisureMinutes, leisureWindows: windows(leisure), homeworkWindows: windows(homework) } },
    week: { mon: 'same', tue: 'same', wed: 'same', thu: 'same', fri: 'same', sat: 'same', sun: 'same' },
  });
};
/** Half an hour a day, late in the evening and just after midnight. */
const night = allWeek(30, ['22:00-24:00', '00:00-02:00'], ['07:00-21:00']);
/** Open only in the hour that vanishes in March and happens twice in October. */
const smallHours = allWeek(600, ['01:00-02:00'], ['00:00-24:00']);
const allHours = allWeek(60, ['00:00-24:00'], ['00:00-24:00']);
const inZone = (timeZone: string): Policy => allWeek(60, ['16:00-18:00'], ['00:00-24:00'], timeZone);

const game = 'https://scratch.mit.edu/projects/1';
const essay = 'https://docs.google.com/document/d/1/edit';
const bitesize = 'https://www.bbc.co.uk/bitesize/x';
const bbc = 'https://www.bbc.co.uk/sport';
const search = 'https://www.google.com/search?q=volcanoes';
const unlisted = 'https://unlisted.example/a';
const childline = 'https://www.childline.org.uk/';

const issued = { issuedAt: '2026-12-01T09:00:00Z' };
const time = (localDate: string, minutes: number, id = 't'): Grant => ({ ...issued, id, kind: 'time', localDate, minutes });
const hours = (from: string, until: string): Grant => ({ ...issued, id: 'h', kind: 'hours', from: utc(from), until: utc(until) });
const site = (domain: string, category: 'homework' | 'always' | 'leisure', from: string, until: string, path: string | null = null, id = 's'): Grant =>
  ({ ...issued, id, kind: 'site', match: { domain, path }, category, from: utc(from), until: utc(until) });
const locked = (until: string | null) => ({ lock: { until: until && utc(until) } });
const give = (...extraGrants: Grant[]) => ({ extraGrants });

function utc(when: string): string { return new Date(when).toISOString(); }
type More = Partial<Pick<EngineInput, 'extraGrants' | 'lock' | 'leisureUsed'>>;
/** Moments carry their offset (+00:00 in winter, +01:00 in summer) so both clocks can be read off the page. */
function build(policy: Policy, when: string, url: string, usedMinutes: number, more: More = {}): EngineInput {
  const now = utc(when);
  return {
    policy, now, url, extraGrants: [], lock: null,
    leisureUsed: { localDate: localNow(now, policy.timeZone).localDate, seconds: usedMinutes * 60 }, ...more,
  };
}

/** name, policy, moment, page, minutes used today, "category reason-or-open minutes-left", next recheck, more */
type Row = [string, Policy, string, string, number, string, string, More?];
const rows: Row[] = [
  // An ordinary school day: homework and leisure side by side on one account
  ['breakfast homework', juniper, '2026-12-08T07:30:00+00:00', essay, 0, 'homework open 60', '2026-12-09T00:00:00+00:00'],
  ['breakfast game', juniper, '2026-12-08T07:30:00+00:00', game, 0, 'leisure outside-hours 60', '2026-12-08T16:00:00+00:00'],
  ['one second before it opens', juniper, '2026-12-08T15:59:59+00:00', game, 0, 'leisure outside-hours 60', '2026-12-08T16:00:00+00:00'],
  ['fresh game: budget ends first', juniper, '2026-12-08T16:00:00+00:00', game, 0, 'leisure open 60', '2026-12-08T17:00:00+00:00'],
  ['late game: window ends first', juniper, '2026-12-08T19:00:00+00:00', game, 0, 'leisure open 60', '2026-12-08T19:30:00+00:00'],
  ['budget and window end together', juniper, '2026-12-08T19:00:00+00:00', game, 30, 'leisure open 30', '2026-12-08T19:30:00+00:00'],
  ['last minute', juniper, '2026-12-08T17:00:00+00:00', game, 59, 'leisure open 1', '2026-12-08T17:01:00+00:00'],
  ['homework after leisure is gone', juniper, '2026-12-08T17:00:00+00:00', bitesize, 60, 'homework open 0', '2026-12-09T00:00:00+00:00'],
  ['same site, leisure half', juniper, '2026-12-08T17:00:00+00:00', bbc, 60, 'leisure no-time-left 0', '2026-12-08T19:30:00+00:00'],
  ['search is free', juniper, '2026-12-08T17:00:00+00:00', search, 60, 'always open 0', '2026-12-09T00:00:00+00:00'],
  ['homework hours: before', rowan, '2026-12-08T06:59:00+00:00', essay, 0, 'homework outside-hours 30', '2026-12-08T07:00:00+00:00'],
  ['homework hours: during', rowan, '2026-12-08T07:00:00+00:00', essay, 0, 'homework open 30', '2026-12-08T19:00:00+00:00'],
  ['homework hours: after', rowan, '2026-12-08T19:00:00+00:00', essay, 0, 'homework outside-hours 30', '2026-12-09T00:00:00+00:00'],
  ['homework hours do not shut search', rowan, '2026-12-08T22:00:00+00:00', search, 0, 'always open 30', '2026-12-09T00:00:00+00:00'],

  // Weekends and holidays
  ['Saturday lunch break', juniper, '2026-12-12T12:30:00+00:00', game, 20, 'leisure outside-hours 100', '2026-12-12T14:00:00+00:00'],
  ['Friday evening is still Friday', juniper, '2026-12-11T19:30:00+00:00', game, 0, 'leisure outside-hours 60', '2026-12-12T00:00:00+00:00'],
  ['first holiday day', juniper, '2026-12-19T09:00:00+00:00', game, 0, 'leisure open 150', '2026-12-19T11:30:00+00:00'],
  ['New Year\'s Eve into a new year', juniper, '2026-12-31T19:59:00+00:00', game, 0, 'leisure open 150', '2026-12-31T20:00:00+00:00'],
  ['screen-free day, nothing opens', juniper, '2027-02-14T12:00:00+00:00', game, 0, 'leisure outside-hours 0', '2027-02-15T00:00:00+00:00'],
  ['time grant alone does not open a screen-free day', juniper, '2027-02-14T12:00:00+00:00', game, 0, 'leisure outside-hours 30', '2027-02-15T00:00:00+00:00', give(time('2027-02-14', 30))],
  ['time and hours grants do', juniper, '2027-02-14T12:00:00+00:00', game, 0, 'leisure open 30', '2027-02-14T12:30:00+00:00', give(time('2027-02-14', 30), hours('2027-02-14T12:00:00+00:00', '2027-02-14T14:00:00+00:00'))],

  // Midnight
  ['before midnight on the old budget', night, '2026-12-08T23:50:00+00:00', game, 10, 'leisure open 20', '2026-12-09T00:00:00+00:00'],
  ['spent before midnight', night, '2026-12-08T23:50:00+00:00', game, 30, 'leisure no-time-left 0', '2026-12-09T00:00:00+00:00'],
  ['midnight brings a new budget', night, '2026-12-09T00:00:00+00:00', game, 0, 'leisure open 30', '2026-12-09T00:30:00+00:00'],
  ['yesterday\'s total is ignored after midnight', night, '2026-12-09T00:10:00+00:00', game, 0, 'leisure open 30', '2026-12-09T00:40:00+00:00', { leisureUsed: { localDate: '2026-12-08', seconds: 1800 } }],
  ['used after midnight, wanted that evening', night, '2026-12-09T22:00:00+00:00', game, 30, 'leisure no-time-left 0', '2026-12-10T00:00:00+00:00'],
  ['hours grant over midnight, before', juniper, '2026-12-08T23:00:00+00:00', game, 0, 'leisure open 60', '2026-12-09T00:00:00+00:00', give(hours('2026-12-08T22:00:00+00:00', '2026-12-09T01:00:00+00:00'))],
  ['hours grant over midnight, after', juniper, '2026-12-09T00:30:00+00:00', game, 0, 'leisure open 60', '2026-12-09T01:00:00+00:00', give(hours('2026-12-08T22:00:00+00:00', '2026-12-09T01:00:00+00:00'))],
  ['time grant dies at midnight', juniper, '2026-12-09T16:00:00+00:00', game, 60, 'leisure no-time-left 0', '2026-12-09T19:30:00+00:00', give(time('2026-12-08', 15))],

  // Clocks go forward: 28 March 2027, 01:00 GMT becomes 02:00 BST
  ['before the spring change', smallHours, '2027-03-28T00:30:00+00:00', game, 0, 'leisure outside-hours 600', '2027-03-28T23:00:00Z'],
  ['the missing hour never opens', smallHours, '2027-03-28T02:00:00+01:00', game, 0, 'leisure outside-hours 600', '2027-03-28T23:00:00Z'],
  ['a day later it opens in summer time', smallHours, '2027-03-29T01:00:00+01:00', game, 0, 'leisure open 600', '2027-03-29T02:00:00+01:00'],
  ['a budget runs on real minutes in spring', allHours, '2027-03-28T00:30:00+00:00', game, 0, 'leisure open 60', '2027-03-28T02:30:00+01:00'],
  ['the spring day is 23 hours', allHours, '2027-03-28T00:00:00+00:00', essay, 0, 'homework open 60', '2027-03-29T00:00:00+01:00'],

  // Clocks go back: 31 October 2027, 02:00 BST becomes 01:00 GMT
  ['the repeated hour, first time', smallHours, '2027-10-31T01:30:00+01:00', game, 0, 'leisure open 600', '2027-10-31T02:00:00+00:00'],
  ['the repeated hour, second time', smallHours, '2027-10-31T01:30:00+00:00', game, 60, 'leisure open 540', '2027-10-31T02:00:00+00:00'],
  ['a budget runs on real minutes in autumn', allHours, '2027-10-31T01:30:00+01:00', game, 0, 'leisure open 60', '2027-10-31T01:30:00+00:00'],
  ['the autumn day is 25 hours', allHours, '2027-10-31T00:00:00+01:00', essay, 0, 'homework open 60', '2027-11-01T00:00:00+00:00'],
  ['Monday after the change keeps wall-clock hours', juniper, '2027-11-01T16:00:00+00:00', game, 0, 'leisure open 60', '2027-11-01T17:00:00+00:00'],

  // Summer time and other zones
  ['summer: open at 16:00 local, 15:00 UTC', juniper, '2027-06-08T15:00:00Z', game, 0, 'leisure open 60', '2027-06-08T16:00:00Z'],
  ['summer: 23:30 UTC is tomorrow', juniper, '2027-06-08T23:30:00Z', essay, 0, 'homework open 60', '2027-06-09T23:00:00Z'],
  ['a policy moved to Paris opens an hour sooner', inZone('Europe/Paris'), '2027-06-08T14:00:00Z', game, 0, 'leisure open 60', '2027-06-08T15:00:00Z'],
  ['a policy left on London time ignores the trip', inZone('Europe/London'), '2027-06-08T14:00:00Z', game, 0, 'leisure outside-hours 60', '2027-06-08T15:00:00Z'],
  ['a zone at a quarter to', inZone('Asia/Kathmandu'), '2026-12-08T10:15:00Z', game, 0, 'leisure open 60', '2026-12-08T11:15:00Z'],
  ['a zone a day ahead of UTC', inZone('Pacific/Kiritimati'), '2026-12-08T02:00:00Z', game, 0, 'leisure open 60', '2026-12-08T03:00:00Z'],

  // Site grants
  ['a site grant not yet begun', juniper, '2026-12-08T17:00:00+00:00', unlisted, 0, 'ask ask 60', '2026-12-08T18:00:00+00:00', give(site('unlisted.example', 'homework', '2026-12-08T18:00:00+00:00', '2026-12-08T19:00:00+00:00'))],
  ['a site grant in force', juniper, '2026-12-08T18:00:00+00:00', unlisted, 60, 'homework open 0', '2026-12-08T19:00:00+00:00', give(site('unlisted.example', 'homework', '2026-12-08T18:00:00+00:00', '2026-12-08T19:00:00+00:00'))],
  ['the narrower of two grants wins', juniper, '2026-12-08T18:00:00+00:00', 'https://unlisted.example/a/b', 0, 'leisure open 60', '2026-12-08T18:30:00+00:00', give(
    site('unlisted.example', 'leisure', '2026-12-08T17:00:00+00:00', '2026-12-08T18:30:00+00:00', '/a', 'narrow'), site('unlisted.example', 'homework', '2026-12-08T17:00:00+00:00', '2026-12-08T19:00:00+00:00', null, 'wide'))],
  ['when the narrow one ends the wide one shows', juniper, '2026-12-08T18:30:00+00:00', 'https://unlisted.example/a/b', 60, 'homework open 0', '2026-12-08T19:00:00+00:00', give(
    site('unlisted.example', 'leisure', '2026-12-08T17:00:00+00:00', '2026-12-08T18:30:00+00:00', '/a', 'narrow'), site('unlisted.example', 'homework', '2026-12-08T17:00:00+00:00', '2026-12-08T19:00:00+00:00', null, 'wide'))],
  ['a homework grant still keeps homework hours', rowan, '2026-12-08T19:30:00+00:00', unlisted, 0, 'homework outside-hours 30', '2026-12-08T21:00:00+00:00', give(site('unlisted.example', 'homework', '2026-12-08T17:00:00+00:00', '2026-12-08T21:00:00+00:00'))],
  ['a leisure grant still keeps leisure hours', juniper, '2026-12-08T20:00:00+00:00', unlisted, 0, 'leisure outside-hours 60', '2026-12-08T21:00:00+00:00', give(site('unlisted.example', 'leisure', '2026-12-08T17:00:00+00:00', '2026-12-08T21:00:00+00:00'))],
  ['a grant can make a game homework for once', juniper, '2026-12-08T20:00:00+00:00', game, 60, 'homework open 0', '2026-12-08T21:00:00+00:00', give(site('scratch.mit.edu', 'homework', '2026-12-08T17:00:00+00:00', '2026-12-08T21:00:00+00:00'))],

  // Time and hours grants
  ['two time grants add up', juniper, '2026-12-08T17:00:00+00:00', game, 60, 'leisure open 25', '2026-12-08T17:25:00+00:00', give(time('2026-12-08', 15, 'a'), time('2026-12-08', 10, 'b'))],
  ['a grant repairs an overspend first', juniper, '2026-12-08T17:00:00+00:00', game, 70, 'leisure open 5', '2026-12-08T17:05:00+00:00', give(time('2026-12-08', 15))],
  ['hours grant touching the window makes one stretch', juniper, '2026-12-08T19:00:00+00:00', game, 0, 'leisure open 60', '2026-12-08T20:00:00+00:00', give(hours('2026-12-08T19:30:00+00:00', '2026-12-08T21:00:00+00:00'))],
  ['hours grant does not open homework', rowan, '2026-12-08T19:30:00+00:00', essay, 0, 'homework outside-hours 30', '2026-12-09T00:00:00+00:00', give(hours('2026-12-08T19:00:00+00:00', '2026-12-08T21:00:00+00:00'))],

  // Locks and help
  ['a lock names its end', juniper, '2026-12-08T17:00:00+00:00', game, 0, 'leisure locked 60', '2026-12-08T17:30:00+00:00', locked('2026-12-08T17:30:00+00:00')],
  ['a lock with no end', juniper, '2026-12-08T17:00:00+00:00', essay, 0, 'homework locked 60', '2026-12-09T00:00:00+00:00', locked(null)],
  ['a lock beats a grant', juniper, '2026-12-08T17:00:00+00:00', unlisted, 0, 'homework locked 60', '2026-12-08T18:00:00+00:00', { ...locked(null), ...give(site('unlisted.example', 'homework', '2026-12-08T16:00:00+00:00', '2026-12-08T18:00:00+00:00')) }],
  ['a lock ends into a closed window', juniper, '2026-12-08T19:00:00+00:00', game, 0, 'leisure locked 60', '2026-12-08T20:00:00+00:00', locked('2026-12-08T20:00:00+00:00')],
  ['help while locked, spent and after hours', rowan, '2026-12-08T23:00:00+00:00', childline, 90, 'confidential open 0', '2026-12-09T00:00:00+00:00', locked(null)],
  ['browser settings while locked', rowan, '2026-12-08T23:00:00+00:00', 'chrome://settings/', 0, 'system open 30', '2026-12-09T00:00:00+00:00', locked(null)],
];

const inWords = (v: Verdict): string => `${v.category} ${v.reason ?? 'open'} ${v.leisureSecondsLeft / 60}`;
describe('worked days', () => {
  test.each(rows)('%s', (_name, policy, when, url, used, expected, recheck, more) => {
    const verdict = decide(build(policy, when, url, used, more));
    expect([inWords(verdict), verdict.recheckAt]).toEqual([expected, utc(recheck)]);
    expect(verdict.outcome).toBe(verdict.reason === null ? 'allow' : 'block');
    expect(verdict.charged).toBe(expected.startsWith('leisure open'));
  });
});

/** name, policy, moment, page, minutes used, seconds left here, when it opens, the words, more */
type Ahead = [string, Policy, string, string, number, number | null, string | null, string, More?];
const ahead: Ahead[] = [
  ['open game, budget ends first', juniper, '2026-12-08T16:00:00+00:00', game, 20, 2400, null, 'This site uses free time. You have 40 minutes left today.'],
  ['open game, window ends first', juniper, '2026-12-08T19:00:00+00:00', game, 0, 1800, null, 'This site uses free time. You have 1 hour left today. Free time closes at 19:30.'],
  ['spent, next chance tomorrow', juniper, '2026-12-08T17:00:00+00:00', game, 60, 0, '2026-12-09T16:00:00+00:00', 'You have used all your free time for today. This site opens at 16:00 tomorrow. Homework sites are still open.'],
  ['closed, opens later today', juniper, '2026-12-08T08:00:00+00:00', game, 0, 0, '2026-12-08T16:00:00+00:00', 'Free time is closed now. This site opens at 16:00. Homework sites are still open.'],
  ['closed, but nothing left for the next window', juniper, '2026-12-12T13:00:00+00:00', game, 120, 0, '2026-12-13T09:00:00+00:00', 'Free time is closed now. This site opens at 09:00 tomorrow. Homework sites are still open.'],
  ['closed for the night, homework too', rowan, '2026-12-08T20:00:00+00:00', game, 0, 0, '2026-12-09T16:00:00+00:00', 'Free time is closed now. This site opens at 16:00 tomorrow.'],
  ['homework closed', rowan, '2026-12-08T20:00:00+00:00', essay, 0, 0, '2026-12-09T07:00:00+00:00', 'Homework sites are closed now. This site opens at 07:00 tomorrow.'],
  ['homework closes later', rowan, '2026-12-08T18:00:00+00:00', essay, 0, 3600, null, 'This is a homework site. It does not use free time. This site closes at 19:00.'],
  ['homework with no end', juniper, '2026-12-08T18:00:00+00:00', essay, 0, null, null, 'This is a homework site. It does not use free time.'],
  ['open over midnight into a new budget', night, '2026-12-08T23:50:00+00:00', game, 10, 2400, null, 'This site uses free time. You have 20 minutes left today.'],
  ['skips the hour the clocks remove', smallHours, '2027-03-27T12:00:00+00:00', game, 0, 0, '2027-03-29T01:00:00+01:00', 'Free time is closed now. This site opens at 01:00 on Monday 29 March. Homework sites are still open.'],
  ['needs a yes', juniper, '2026-12-08T17:00:00+00:00', unlisted, 0, 0, null, 'This site needs a yes from a parent. You can ask for it.'],
  ['yes, but later', juniper, '2026-12-08T17:00:00+00:00', unlisted, 0, 0, '2026-12-08T18:00:00+00:00', 'This site needs a yes from a parent. You can ask for it. This site opens at 18:00.', give(site('unlisted.example', 'homework', '2026-12-08T18:00:00+00:00', '2026-12-08T19:00:00+00:00'))],
  ['blocked', juniper, '2026-12-08T17:00:00+00:00', 'https://chat.example/', 0, 0, null, 'This site is blocked. You can still ask a parent about it.'],
  ['permission that ends', juniper, '2026-12-08T18:00:00+00:00', unlisted, 0, 3600, null, 'This is a homework site. It does not use free time. This site closes at 19:00.', give(site('unlisted.example', 'homework', '2026-12-08T18:00:00+00:00', '2026-12-08T19:00:00+00:00'))],
  ['homework grant that falls back to leisure', juniper, '2026-12-08T18:00:00+00:00', game, 45, 4500, null, 'This is a homework site. It does not use free time. This site closes at 19:15.', give(site('scratch.mit.edu', 'homework', '2026-12-08T17:00:00+00:00', '2026-12-08T19:00:00+00:00'))],
  ['locked until', juniper, '2026-12-08T17:00:00+00:00', game, 0, 0, '2026-12-08T17:30:00+00:00', 'A parent has paused this laptop until 17:30. Help sites still work.', locked('2026-12-08T17:30:00+00:00')],
  ['lock ends after closing time', juniper, '2026-12-08T17:00:00+00:00', game, 0, 0, '2026-12-09T16:00:00+00:00', 'A parent has paused this laptop until 20:00. Help sites still work.', locked('2026-12-08T20:00:00+00:00')],
  ['locked with no end', juniper, '2026-12-08T17:00:00+00:00', essay, 0, 0, null, 'A parent has paused this laptop. Help sites still work.', locked(null)],
  ['help site', juniper, '2026-12-08T17:00:00+00:00', childline, 0, null, null, 'This is a private help site. It is never recorded, blocked or counted.', locked(null)],
  ['a day with no allowance', allWeek(0, ['09:00-17:00'], ['00:00-24:00']), '2026-12-08T12:00:00+00:00', game, 0, 0, null, 'There is no free time today. Homework sites are still open.'],
];
describe('worked outlooks', () => {
  const engine = createEngine();
  test.each(ahead)('%s', (_name, policy, when, url, used, secondsLeftHere, opensAt, text, more) => {
    const outlook = engine.outlook(build(policy, when, url, used, more), null);
    expect(outlook).toMatchObject({ secondsLeftHere, opensAt: opensAt && utc(opensAt), text });
  });

  test('playable time is the shorter of allowance and hours ahead', () => {
    const playable = (when: string, used: number, more?: More) => engine.outlook(build(juniper, when, essay, used, more), null).playableSecondsToday / 60;
    expect(playable('2026-12-08T12:00:00+00:00', 0)).toBe(60);
    expect(playable('2026-12-08T19:20:00+00:00', 0)).toBe(10);
    expect(playable('2026-12-08T21:00:00+00:00', 0)).toBe(0);
    expect(playable('2026-12-12T11:50:00+00:00', 0)).toBe(120);
    expect(playable('2026-12-08T18:00:00+00:00', 0, locked('2026-12-08T19:00:00+00:00'))).toBe(30);
  });

  test('the next change is given even when the page stays open', () => {
    const grant = site('scratch.mit.edu', 'homework', '2026-12-08T17:00:00+00:00', '2026-12-08T18:30:00+00:00');
    expect(engine.outlook(build(juniper, '2026-12-08T18:00:00+00:00', game, 0, give(grant)), null).nextChange)
      .toEqual({ at: '2026-12-08T18:30:00.000Z', outcome: 'allow', category: 'leisure', reason: null });
  });
});

describe('warnings', () => {
  const engine = createEngine();
  const at = (minutesUsed: number, before: number | null, more?: More) => engine.outlook(build(juniper, '2026-12-08T17:00:00+00:00', game, minutesUsed, more), before);

  test('say why the page will stop', () => {
    expect(at(50, 601).warning).toEqual({ minutes: 10, text: '10 minutes left. Then your free time for today is used up.' });
    expect(engine.outlook(build(juniper, '2026-12-08T19:25:00+00:00', game, 0), 301).warning)
      .toEqual({ minutes: 5, text: '5 minutes left. Free time closes at 19:30.' });
    expect(engine.outlook(build(rowan, '2026-12-08T18:59:00+00:00', essay, 0), 61).warning)
      .toEqual({ minutes: 1, text: '1 minute left. Homework sites close at 19:00.' });
    const grant = site('unlisted.example', 'homework', '2026-12-08T17:00:00+00:00', '2026-12-08T19:00:00+00:00');
    expect(engine.outlook(build(juniper, '2026-12-08T18:55:00+00:00', unlisted, 0, give(grant)), 301).warning)
      .toEqual({ minutes: 5, text: '5 minutes left. Permission for this site ends at 19:00.' });
  });
  test('are not repeated', () => expect(at(50, 600).warning).toBeNull());
  test('skip to the last mark passed after a sleep', () => expect(at(56, 1200).warning?.minutes).toBe(5));
  test('come back after more time is given', () => {
    const more = give(time('2026-12-08', 15));
    expect(at(55, 300).warning).toBeNull();
    const topped = at(55, 300, more);
    expect(topped).toMatchObject({ warning: null, secondsLeftHere: 1200, nextWarningAt: '2026-12-08T17:10:00.000Z' });
    expect(at(65, topped.secondsLeftHere, more).warning?.minutes).toBe(10);
  });
});

describe('usage from raw history', () => {
  const engine = createEngine();
  const slice = (how: 'in-use' | 'sound', url: string, from: string, until: string, deviceId = 'one') =>
    ({ deviceId, how, url, from: utc(from), until: utc(until) });
  const usage = (localDate: string, slices: ReturnType<typeof slice>[], policy = juniper) => {
    const u = engine.usage({ policy, extraGrants: [], localDate, slices });
    return { leisure: u.leisureUsed.seconds / 60, homework: u.homeworkSeconds / 60, always: u.alwaysSeconds / 60 };
  };
  const [t1700, t1730, t1800] = ['2026-12-08T17:00:00Z', '2026-12-08T17:30:00Z', '2026-12-08T18:00:00Z'] as const;

  test('homework in front of a silent game is homework', () =>
    expect(usage('2026-12-08', [slice('in-use', essay, t1700, t1800)])).toEqual({ leisure: 0, homework: 60, always: 0 }));
  test('homework over a playing video is leisure while it plays', () =>
    expect(usage('2026-12-08', [slice('in-use', essay, t1700, t1800), slice('sound', 'https://www.youtube.com/watch', t1700, t1730)])).toEqual({ leisure: 30, homework: 30, always: 0 }));
  test('one game in use and playing sound counts once', () =>
    expect(usage('2026-12-08', [slice('in-use', game, t1700, t1800), slice('sound', game, t1700, t1800)])).toEqual({ leisure: 60, homework: 0, always: 0 }));
  test('homework on one laptop and a game on the other both count', () =>
    expect(usage('2026-12-08', [slice('in-use', essay, t1700, t1800, 'one'), slice('in-use', game, t1700, t1730, 'two')])).toEqual({ leisure: 30, homework: 60, always: 0 }));
  test('games on both laptops at once are added up, as the server does', () =>
    expect(usage('2026-12-08', [slice('in-use', game, t1700, t1730, 'one'), slice('in-use', game, t1700, t1730, 'two')])).toEqual({ leisure: 60, homework: 0, always: 0 }));
  test('help sites and browser pages leave no trace', () =>
    expect(usage('2026-12-08', [slice('in-use', childline, t1700, t1730), slice('in-use', 'chrome://newtab/', t1730, t1800)])).toEqual({ leisure: 0, homework: 0, always: 0 }));
  test('a slice over midnight is shared between two days', () => {
    const late = [slice('in-use', game, '2026-12-08T23:40:00Z', '2026-12-09T00:10:00Z')];
    expect([usage('2026-12-08', late, night).leisure, usage('2026-12-09', late, night).leisure]).toEqual([20, 10]);
  });
  test('the repeated autumn hour counts twice, because it was lived twice', () =>
    expect(usage('2027-10-31', [slice('in-use', game, '2027-10-31T01:00:00+01:00', '2027-10-31T02:00:00+00:00')], smallHours).leisure).toBe(120));
});

describe('nonsense stops the engine instead of guessing', () => {
  const good = build(juniper, '2026-12-08T17:00:00+00:00', game, 0);
  test.each<[string, EngineInput]>([
    ['now', { ...good, now: 'teatime' }],
    ['lock end', { ...good, lock: { until: 'teatime' } }],
    ['time used', { ...good, leisureUsed: { localDate: '2026-12-08', seconds: NaN } }],
    ['negative time used', { ...good, leisureUsed: { localDate: '2026-12-08', seconds: -60 } }],
    ['plan', { ...good, policy: { ...juniper, plans: {} } }],
    ['time zone', { ...good, policy: { ...juniper, timeZone: 'Mars/Olympus' } }],
  ])('bad %s', (_name, input) => expect(() => decide(input)).toThrow());
});
