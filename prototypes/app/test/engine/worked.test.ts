import { exampleHousehold, Policy, type EngineInput, type Grant, type Verdict } from '@prototype/contract';
import { expect, test } from 'vitest';
import { decide } from '../../src/engine/index.ts';

// Each row: what it shows | policy | moment (UTC) | site | minutes used | answer | leisure minutes left | anything else
const base = exampleHousehold.policies[0]!;
const w = (from: string, to: string) => ({ from, to });
const plan = (leisureMinutes: number, leisureWindows: { from: string; to: string }[], homeworkWindows = [w('00:00', '24:00')]) =>
  ({ leisureMinutes, leisureWindows, homeworkWindows });
const same = (name: string) => ({ mon: name, tue: name, wed: name, thu: name, fri: name, sat: name, sun: name });
const everyDay = (day: ReturnType<typeof plan>, timeZone = 'Europe/London', more: object = {}): Policy =>
  Policy.parse({ ...base, timeZone, plans: { day }, week: same('day'), calendar: [], ...more });

const term = base;
const late = everyDay(plan(60, [w('16:00', '24:00'), w('00:00', '01:00')])); // a window over midnight, as two
const small = everyDay(plan(60, [w('01:00', '02:00')])); // sits inside the hour the clocks change
const lateSmall = everyDay(plan(60, [w('02:00', '03:00')]));
const kolkata = everyDay(plan(60, [w('16:00', '18:00')]), 'Asia/Kolkata');
const sydney = everyDay(plan(60, [w('16:00', '18:00')]), 'Australia/Sydney');
const nothing = everyDay(plan(0, [w('00:00', '24:00')]));
const everything = everyDay(plan(1440, [w('00:00', '24:00')]));
const strict = everyDay(plan(30, [w('16:00', '18:00')], [w('07:00', '19:00')]));

const game = 'https://scratch.mit.edu/projects/1';
const doc = 'https://docs.google.com/document/d/1/edit';
const library = 'https://library.example/';
const shorts = 'https://www.youtube.com/shorts/a';
const unknown = 'https://unlisted.example/';
const help = 'https://www.childline.org.uk/';

const id = (name: string) => ({ id: name, issuedAt: '2026-01-01T00:00:00Z' });
const time = (localDate: string, minutes: number, name = 't'): Grant => ({ ...id(name), kind: 'time', localDate, minutes });
const hours = (from: string, until: string): Grant => ({ ...id('h'), kind: 'hours', from, until });
const site = (domain: string, category: 'homework' | 'always' | 'leisure', from: string, until: string): Grant =>
  ({ ...id('s-' + category), kind: 'site', match: { domain, path: null }, category, from, until });

type Answer = 'open' | NonNullable<Verdict['reason']>;
type Row = [string, Policy, string, string, number, Answer, number, Partial<EngineInput>?];
const rows: Row[] = [
  // One account, homework beside leisure
  ['homework open with nothing used', term, '2026-12-08T17:00:00Z', doc, 0, 'open', 60],
  ['homework open with everything used', term, '2026-12-08T17:00:00Z', doc, 60, 'open', 0],
  ['homework open before leisure hours', term, '2026-12-08T07:00:00Z', doc, 0, 'open', 60],
  ['homework open after leisure hours', term, '2026-12-08T22:00:00Z', doc, 60, 'open', 0],
  ['homework open where there is no leisure at all', nothing, '2026-12-08T17:00:00Z', doc, 0, 'open', 0],
  ['homework closed overnight where the family says so', strict, '2026-12-08T06:59:59Z', doc, 0, 'outside-hours', 30],
  ['homework opens at seven', strict, '2026-12-08T07:00:00Z', doc, 0, 'open', 30],
  ['homework shuts at seven', strict, '2026-12-08T19:00:00Z', doc, 0, 'outside-hours', 30],
  ['an hours grant is for leisure, not homework', strict, '2026-12-08T20:00:00Z', doc, 0, 'outside-hours', 30, { extraGrants: [hours('2026-12-08T19:00:00Z', '2026-12-08T21:00:00Z')] }],
  ['a homework site grant still keeps homework hours', strict, '2026-12-08T20:00:00Z', unknown, 0, 'outside-hours', 30, { extraGrants: [site('unlisted.example', 'homework', '2026-12-08T19:00:00Z', '2026-12-08T21:00:00Z')] }],

  // The edges of a leisure window
  ['one second before opening', term, '2026-12-08T15:59:59Z', game, 0, 'outside-hours', 60],
  ['on opening', term, '2026-12-08T16:00:00Z', game, 0, 'open', 60],
  ['one second before closing', term, '2026-12-08T19:29:59Z', game, 0, 'open', 60],
  ['a fraction before closing', term, '2026-12-08T19:29:59.999Z', game, 0, 'open', 60],
  ['on closing', term, '2026-12-08T19:30:00Z', game, 0, 'outside-hours', 60],
  ['between two weekend windows', term, '2026-12-12T13:00:00Z', game, 0, 'outside-hours', 120],
  ['in the second weekend window', term, '2026-12-12T14:00:00Z', game, 0, 'open', 120],

  // The allowance
  ['one minute left', term, '2026-12-08T17:00:00Z', game, 59, 'open', 1],
  ['one second left', term, '2026-12-08T17:00:00Z', game, 59 + 59 / 60, 'open', 1 / 60],
  ['none left', term, '2026-12-08T17:00:00Z', game, 60, 'no-time-left', 0],
  ['overspent by a second laptop', term, '2026-12-08T17:00:00Z', game, 90, 'no-time-left', 0],
  ['an allowance of nothing', nothing, '2026-12-08T17:00:00Z', game, 0, 'no-time-left', 0],
  ['an allowance of the whole day', everything, '2026-12-08T23:59:00Z', game, 1439, 'open', 1],

  // Other kinds of site
  ['always allowed at any hour', term, '2026-12-08T03:00:00Z', library, 60, 'open', 0],
  ['blocked with time to spare', term, '2026-12-08T17:00:00Z', shorts, 0, 'blocked', 60],
  ['blocked is the reason, not the hours', term, '2026-12-08T03:00:00Z', shorts, 60, 'blocked', 0],
  ['unlisted asks', term, '2026-12-08T17:00:00Z', unknown, 0, 'ask', 60],
  ['nonsense address asks', term, '2026-12-08T17:00:00Z', 'not an address', 0, 'ask', 60],
  ['new tab page', term, '2026-12-08T03:00:00Z', 'chrome://newtab/', 60, 'open', 0],
  ['local file', term, '2026-12-08T03:00:00Z', 'file:///home/a.pdf', 60, 'open', 0],

  // Midnight
  ['last second of the day', late, '2026-12-08T23:59:59Z', game, 59, 'open', 1],
  ['a new day has a new allowance', late, '2026-12-09T00:00:00Z', game, 60, 'open', 60, { leisureUsed: { localDate: '2026-12-08', seconds: 3600 } }],
  ['the after-midnight half shuts', late, '2026-12-09T01:00:00Z', game, 0, 'outside-hours', 60],
  ['summer: 23:59 local', late, '2027-06-08T22:59:59Z', game, 60, 'no-time-left', 0, { leisureUsed: { localDate: '2027-06-08', seconds: 3600 } }],
  ['summer: midnight local is 23:00 UTC', late, '2027-06-08T23:00:00Z', game, 0, 'open', 60, { leisureUsed: { localDate: '2027-06-08', seconds: 3600 } }],
  ['summer: use after local midnight belongs to the new day', late, '2027-06-08T23:30:00Z', game, 0, 'open', 30, { leisureUsed: { localDate: '2027-06-09', seconds: 1800 } }],
  ['weekday changes at local midnight', term, '2026-12-11T23:59:59Z', doc, 0, 'open', 60],
  ['Saturday has the weekend allowance', term, '2026-12-12T00:00:00Z', doc, 0, 'open', 120],
  ['summer Saturday starts at 23:00 UTC on Friday', term, '2027-06-11T23:00:00Z', doc, 0, 'open', 120, { leisureUsed: { localDate: '2027-06-12', seconds: 0 } }],
  ['new year is still the holiday', term, '2027-01-01T12:00:00Z', game, 0, 'open', 150],
  ['the holiday starts on its first day', term, '2026-12-19T00:00:00Z', doc, 0, 'open', 150],
  ['the day before is not the holiday', term, '2026-12-18T23:59:59Z', doc, 0, 'open', 60],
  ['leap day', everyDay(plan(60, [w('16:00', '18:00')])), '2028-02-29T17:00:00Z', game, 10, 'open', 50],

  // Clocks go forward, 28 March 2027: 00:59 is followed by 02:00
  ['forward: 00:59 local', small, '2027-03-28T00:59:59Z', game, 0, 'outside-hours', 60],
  ['forward: 01:00 to 02:00 never happens', small, '2027-03-28T01:00:00Z', game, 0, 'outside-hours', 60],
  ['forward: 02:00 comes straight after', lateSmall, '2027-03-28T01:00:00Z', game, 0, 'open', 60],
  ['forward: the same day keeps its total', lateSmall, '2027-03-28T01:30:00Z', game, 45, 'open', 15],
  ['forward: the day before, 16:00 local is 16:00 UTC', strict, '2027-03-27T16:00:00Z', game, 0, 'open', 30],
  ['forward: the day itself, 16:00 local is 15:00 UTC', strict, '2027-03-28T15:00:00Z', game, 0, 'open', 30],
  ['forward: and shuts at 17:00 UTC', strict, '2027-03-28T17:00:00Z', game, 0, 'outside-hours', 30],

  // Clocks go back, 31 October 2027: 01:00 to 02:00 happens twice
  ['back: first 01:30', small, '2027-10-31T00:30:00Z', game, 0, 'open', 60],
  ['back: second 01:30', small, '2027-10-31T01:30:00Z', game, 30, 'open', 30],
  ['back: twice the hours is not twice the minutes', small, '2027-10-31T01:30:00Z', game, 60, 'no-time-left', 0],
  ['back: 02:00 shuts', small, '2027-10-31T02:00:00Z', game, 0, 'outside-hours', 60],
  ['back: the day itself, 16:00 local is 16:00 UTC', strict, '2027-10-31T15:59:59Z', game, 0, 'outside-hours', 30],
  ['back: the day started at 23:00 UTC', late, '2027-10-30T23:00:00Z', game, 0, 'open', 60, { leisureUsed: { localDate: '2027-10-30', seconds: 3600 } }],

  // Away from home: the policy's zone counts, whatever the laptop thinks
  ['half-hour zone: 16:00 is 10:30 UTC', kolkata, '2026-12-08T10:30:00Z', game, 0, 'open', 60],
  ['half-hour zone: a minute earlier', kolkata, '2026-12-08T10:29:59Z', game, 0, 'outside-hours', 60],
  ['half-hour zone: the day starts at 18:30 UTC', kolkata, '2026-12-08T18:30:00Z', doc, 0, 'open', 60, { leisureUsed: { localDate: '2026-12-08', seconds: 3600 } }],
  ['southern summer: 16:00 is 05:00 UTC', sydney, '2026-12-08T05:00:00Z', game, 0, 'open', 60],
  ['southern winter: 16:00 is 06:00 UTC', sydney, '2027-06-08T05:59:59Z', game, 0, 'outside-hours', 60],

  // More time, later, and one site
  ['15 more minutes', term, '2026-12-08T17:00:00Z', game, 60, 'open', 15, { extraGrants: [time('2026-12-08', 15)] }],
  ['two lots of 15', term, '2026-12-08T17:00:00Z', game, 60, 'open', 30, { extraGrants: [time('2026-12-08', 15), time('2026-12-08', 15, 't2')] }],
  ['15 more pays off an overspend first', term, '2026-12-08T17:00:00Z', game, 70, 'open', 5, { extraGrants: [time('2026-12-08', 15)] }],
  ['15 more after hours is not enough', term, '2026-12-08T20:00:00Z', game, 60, 'outside-hours', 15, { extraGrants: [time('2026-12-08', 15)] }],
  ['15 more after hours, with the hours', term, '2026-12-08T20:00:00Z', game, 60, 'open', 15, { extraGrants: [time('2026-12-08', 15), hours('2026-12-08T19:45:00Z', '2026-12-08T20:15:00Z')] }],
  ['an hours grant over midnight uses the new day', term, '2026-12-09T00:10:00Z', game, 0, 'open', 60, { leisureUsed: { localDate: '2026-12-08', seconds: 3600 }, extraGrants: [hours('2026-12-08T23:00:00Z', '2026-12-09T00:30:00Z')] }],
  ['a grant for tomorrow waits', term, '2026-12-08T17:00:00Z', game, 60, 'no-time-left', 0, { extraGrants: [time('2026-12-09', 15)] }],
  ['a summer grant is for the local date', late, '2027-06-08T23:30:00Z', game, 0, 'open', 45, { leisureUsed: { localDate: '2027-06-09', seconds: 1800 }, extraGrants: [time('2027-06-09', 15)] }],
  ['a site grant not yet started', term, '2026-12-08T17:00:00Z', unknown, 0, 'ask', 60, { extraGrants: [site('unlisted.example', 'homework', '2026-12-08T17:00:01Z', '2026-12-08T18:00:00Z')] }],
  ['a site grant overrides blocked', term, '2026-12-08T17:00:00Z', shorts, 60, 'open', 0, { extraGrants: [site('youtube.com', 'homework', '2026-12-08T17:00:00Z', '2026-12-08T18:00:00Z')] }],
  ['a leisure site grant still needs hours', term, '2026-12-08T21:00:00Z', unknown, 0, 'outside-hours', 60, { extraGrants: [site('unlisted.example', 'leisure', '2026-12-08T17:00:00Z', '2026-12-08T22:00:00Z')] }],
  ['a leisure site can be free for a while', term, '2026-12-08T21:00:00Z', game, 60, 'open', 0, { extraGrants: [site('scratch.mit.edu', 'always', '2026-12-08T17:00:00Z', '2026-12-08T22:00:00Z')] }],

  // Lock
  ['lock stops a game', term, '2026-12-08T17:00:00Z', game, 0, 'locked', 60, { lock: { until: null } }],
  ['lock stops an always site', term, '2026-12-08T17:00:00Z', library, 0, 'locked', 60, { lock: { until: null } }],
  ['lock beats a grant', term, '2026-12-08T17:00:00Z', unknown, 0, 'locked', 60, { lock: { until: null }, extraGrants: [site('unlisted.example', 'always', '2026-12-08T16:00:00Z', '2026-12-08T18:00:00Z')] }],
  ['lock is the reason even for a blocked site', term, '2026-12-08T17:00:00Z', shorts, 0, 'locked', 60, { lock: { until: null } }],
  ['lock with a second to go', term, '2026-12-08T17:00:00Z', game, 0, 'locked', 60, { lock: { until: '2026-12-08T17:00:01Z' } }],
  ['lock over', term, '2026-12-08T17:00:00Z', game, 0, 'open', 60, { lock: { until: '2026-12-08T17:00:00Z' } }],
  ['lock leaves browser pages', term, '2026-12-08T17:00:00Z', 'chrome://settings/', 0, 'open', 60, { lock: { until: null } }],
  ['help site: locked, late, nothing left', term, '2026-12-08T23:30:00Z', help, 60, 'open', 0, { lock: { until: null } }],
];

for (const [name, policy, now, url, minutesUsed, answer, minutesLeft, more] of rows) {
  test(name, () => {
    const leisureUsed = { localDate: now.slice(0, 10), seconds: Math.round(minutesUsed * 60) };
    const verdict = decide({ policy, now, url, leisureUsed, extraGrants: [], lock: null, ...more });
    expect({ answer: verdict.reason ?? 'open', left: verdict.leisureSecondsLeft }).toEqual({ answer, left: Math.round(minutesLeft * 60) });
    expect(verdict.outcome).toBe(answer === 'open' ? 'allow' : 'block');
    expect(verdict.charged).toBe(answer === 'open' && verdict.category === 'leisure');
  });
}

test('nonsense times are refused, not guessed', () => {
  const input: EngineInput = { policy: term, now: '2026-12-08T17:00:00Z', url: game, leisureUsed: { localDate: '2026-12-08', seconds: 0 }, extraGrants: [], lock: null };
  expect(() => decide({ ...input, now: 'teatime' })).toThrow(/Not a moment/);
  expect(() => decide({ ...input, lock: { until: 'bedtime' } })).toThrow(/Not a moment/);
});
