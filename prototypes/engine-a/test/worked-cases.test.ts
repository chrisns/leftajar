import { describe, expect, test } from 'vitest';
import { engineCases, exampleHousehold, Policy, type EngineInput, type Grant, type Verdict, type Window } from '@prototype/contract';
import { decide, nextChange } from '../src/index.ts';
import { explain } from '../src/words.ts';

describe('the contract\'s shared cases', () => {
  for (const c of engineCases) test(c.name, () => expect(decide(c.input)).toMatchObject(c.expected));
});

const [juniper, rowan] = exampleHousehold.policies as [Policy, Policy];
const game = 'https://scratch.mit.edu/';
const docs = 'https://docs.google.com/document/d/1';
const library = 'https://library.example/';
const unlisted = 'https://unlisted.example/';

/** The same plan every day. */
function daily(minutes: number, leisure: [from: string, to: string][], timeZone = 'Europe/London', homework = leisure): Policy {
  const windows = (pairs: [string, string][]): Window[] => pairs.map(([from, to]) => ({ from, to }));
  return Policy.parse({
    ...juniper, timeZone, calendar: [], plans: { all: { leisureMinutes: minutes, leisureWindows: windows(leisure), homeworkWindows: windows(homework) } },
    week: { mon: 'all', tue: 'all', wed: 'all', thu: 'all', fri: 'all', sat: 'all', sun: 'all' },
  });
}
const allDay: [string, string][] = [['00:00', '24:00']];
const issuedAt = '2026-12-02T09:00:00Z';
const hours = (from: string, until: string): Grant => ({ id: 'hours', issuedAt, kind: 'hours', from, until });
const minutes = (localDate: string, n: number): Grant => ({ id: 'time', issuedAt, kind: 'time', localDate, minutes: n });
const site = (category: 'homework' | 'leisure', domain: string, from: string, until: string): Grant =>
  ({ id: 'site-' + category, issuedAt, kind: 'site', match: { domain, path: null }, category, from, until });

type Answer = 'open' | NonNullable<Verdict['reason']>;
type Row = [
  name: string, policy: Policy, now: string, url: string, usedMinutes: number, answer: Answer,
  /** When it next opens or closes if the child stays. */
  changesAt: string | null, more?: Partial<EngineInput> & { usedOn?: string; left?: number },
];

const rows: Row[] = [
  // School days
  ['leisure runs until the minutes are gone', juniper, '2026-12-08T17:00:00Z', game, 20, 'open', '2026-12-08T17:40:00Z', { left: 2400 }],
  ['or until hours close, if sooner', juniper, '2026-12-08T19:00:00Z', game, 0, 'open', '2026-12-08T19:30:00Z'],
  ['before school', juniper, '2026-12-08T08:00:00Z', game, 0, 'outside-hours', '2026-12-08T16:00:00Z'],
  ['one second before opening', juniper, '2026-12-08T15:59:59Z', game, 0, 'outside-hours', '2026-12-08T16:00:00Z'],
  ['one second before closing', juniper, '2026-12-08T19:29:59Z', game, 0, 'open', '2026-12-08T19:30:00Z'],
  ['after hours waits for tomorrow', juniper, '2026-12-08T20:00:00Z', game, 0, 'outside-hours', '2026-12-09T16:00:00Z'],
  ['spent waits for tomorrow\'s hours, not midnight', juniper, '2026-12-08T17:00:00Z', game, 60, 'no-time-left', '2026-12-09T16:00:00Z'],
  ['Friday night waits for Saturday morning', juniper, '2026-12-11T20:00:00Z', game, 0, 'outside-hours', '2026-12-12T09:00:00Z'],
  ['a gap at lunch', juniper, '2026-12-12T12:00:00Z', game, 30, 'outside-hours', '2026-12-12T14:00:00Z', { left: 5400 }],
  ['term ends: Saturday is a holiday', juniper, '2026-12-18T20:00:00Z', game, 0, 'outside-hours', '2026-12-19T09:00:00Z'],
  ['holidays end: Tuesday is a school day', juniper, '2027-01-04T20:00:00Z', game, 0, 'outside-hours', '2027-01-05T16:00:00Z'],
  ['screen-free Sunday', juniper, '2027-02-14T10:00:00Z', game, 0, 'outside-hours', '2027-02-15T16:00:00Z', { left: 0 }],

  // Homework beside leisure
  ['homework with no leisure left', juniper, '2026-12-08T17:00:00Z', docs, 60, 'open', null, { left: 0 }],
  ['homework after leisure hours', juniper, '2026-12-08T22:00:00Z', docs, 60, 'open', null],
  ['homework hours close for the younger child', rowan, '2026-12-08T18:30:00Z', docs, 30, 'open', '2026-12-08T19:00:00Z'],
  ['and open in the morning', rowan, '2026-12-08T19:00:00Z', docs, 0, 'outside-hours', '2026-12-09T07:00:00Z'],
  ['always has no hours', rowan, '2026-12-08T03:00:00Z', library, 30, 'open', null],

  // Midnight
  ['a new day brings new minutes', daily(60, allDay), '2026-12-08T23:50:00Z', game, 60, 'no-time-left', '2026-12-09T00:00:00Z'],
  ['minutes that end exactly at midnight do not stop play', daily(60, allDay), '2026-12-08T23:50:00Z', game, 50, 'open', '2026-12-09T01:00:00Z'],
  ['minutes that end before midnight do', daily(60, allDay), '2026-12-08T23:30:00Z', game, 55, 'open', '2026-12-08T23:35:00Z'],
  ['midnight itself belongs to the new day', daily(60, allDay), '2026-12-09T00:00:00Z', game, 60, 'open', '2026-12-09T01:00:00Z', { usedOn: '2026-12-08', left: 3600 }],
  ['two windows make one over midnight', daily(600, [['22:00', '24:00'], ['00:00', '00:30']]), '2026-12-08T23:00:00Z', game, 0, 'open', '2026-12-09T00:30:00Z'],
  ['windows that touch have no gap', daily(600, [['09:00', '10:00'], ['10:00', '11:00']]), '2026-12-08T09:30:00Z', game, 0, 'open', '2026-12-08T11:00:00Z'],
  ['year end', daily(60, allDay), '2026-12-31T23:59:00Z', game, 60, 'no-time-left', '2027-01-01T00:00:00Z'],
  ['leap day', daily(60, allDay), '2028-02-28T23:59:00Z', game, 60, 'no-time-left', '2028-02-29T00:00:00Z'],

  // British clocks
  ['summer midnight is 23:00 UTC', daily(60, allDay), '2027-06-07T22:50:00Z', game, 60, 'no-time-left', '2027-06-07T23:00:00Z'],
  ['summer 00:30 is a new day, though UTC says yesterday', daily(60, allDay), '2027-06-07T23:30:00Z', game, 60, 'no-time-left', '2027-06-08T23:00:00Z', { usedOn: '2027-06-08' }],
  ['clocks go forward: Sunday 09:00 comes an hour sooner', juniper, '2027-03-27T20:30:00Z', game, 0, 'outside-hours', '2027-03-28T08:00:00Z'],
  ['clocks go back: Sunday 09:00 comes an hour later', juniper, '2027-10-30T19:30:00Z', game, 0, 'outside-hours', '2027-10-31T09:00:00Z'],
  ['a start time that is skipped opens at the jump', daily(600, [['01:30', '03:00']]), '2027-03-28T00:45:00Z', game, 0, 'outside-hours', '2027-03-28T01:00:00Z'],
  ['a window skipped whole never opens that day', daily(600, [['01:10', '01:50']]), '2027-03-28T00:30:00Z', game, 0, 'outside-hours', '2027-03-29T00:10:00Z'],
  ['a repeated hour: open the first time', daily(600, [['01:00', '01:30']]), '2027-10-31T00:10:00Z', game, 0, 'open', '2027-10-31T00:30:00Z'],
  ['a repeated hour: opens the second time too', daily(600, [['01:00', '01:30']]), '2027-10-31T00:30:00Z', game, 0, 'outside-hours', '2027-10-31T01:00:00Z'],
  ['a 25-hour day still has 1440 minutes', daily(1440, allDay), '2027-10-30T23:00:00Z', game, 0, 'open', '2027-10-31T23:00:00Z'],
  ['a 23-hour day: midnight comes at 23:00 UTC', daily(60, allDay), '2027-03-28T12:00:00Z', game, 60, 'no-time-left', '2027-03-28T23:00:00Z'],

  // Other zones
  ['the policy\'s zone decides: New York', daily(60, [['16:00', '19:00']], 'America/New_York'), '2026-12-08T20:59:00Z', game, 0, 'outside-hours', '2026-12-08T21:00:00Z'],
  ['a zone at 45 minutes past', daily(60, [['16:00', '19:00']], 'Asia/Kathmandu'), '2026-12-08T10:14:00Z', game, 0, 'outside-hours', '2026-12-08T10:15:00Z'],
  ['a half-hour clock change', daily(60, [['02:15', '04:00']], 'Australia/Lord_Howe'), '2027-10-02T15:29:00Z', game, 0, 'outside-hours', '2027-10-02T15:30:00Z'],
  ['a day with no midnight starts at 01:00', daily(60, allDay, 'America/Havana'), '2027-03-14T04:50:00Z', game, 60, 'no-time-left', '2027-03-14T05:00:00Z', { usedOn: '2027-03-13' }],

  // Grants
  ['both grants give 15 minutes after hours', juniper, '2026-12-08T20:00:00Z', game, 60, 'open', '2026-12-08T20:15:00Z',
    { left: 900, extraGrants: [minutes('2026-12-08', 15), hours('2026-12-08T20:00:00Z', '2026-12-08T21:00:00Z')] }],
  ['an hours grant joins on to normal hours', juniper, '2026-12-08T19:15:00Z', game, 0, 'open', '2026-12-08T20:00:00Z', { extraGrants: [hours('2026-12-08T19:30:00Z', '2026-12-08T20:00:00Z')] }],
  ['a grant for later opens then', juniper, '2026-12-08T17:00:00Z', unlisted, 0, 'ask', '2026-12-08T18:00:00Z',
    { extraGrants: [site('homework', 'unlisted.example', '2026-12-08T18:00:00Z', '2026-12-08T19:00:00Z')] }],
  ['a site grant ends', juniper, '2026-12-08T18:30:00Z', unlisted, 0, 'open', '2026-12-08T19:00:00Z',
    { extraGrants: [site('homework', 'unlisted.example', '2026-12-08T18:00:00Z', '2026-12-08T19:00:00Z')] }],
  ['a video site as homework, when leisure is spent', juniper, '2026-12-08T18:30:00Z', 'https://www.youtube.com/watch?v=1', 60, 'open', '2026-12-08T19:00:00Z',
    { left: 0, extraGrants: [site('homework', 'youtube.com', '2026-12-08T18:00:00Z', '2026-12-08T19:00:00Z')] }],
  ['TRAP: a leisure grant for a whole domain turns its homework into leisure', juniper, '2026-12-08T17:00:00Z', docs, 60, 'no-time-left', '2026-12-08T18:00:00Z',
    { extraGrants: [site('leisure', 'google.com', '2026-12-08T17:00:00Z', '2026-12-08T18:00:00Z')] }],
  ['TRAP: an hours grant over midnight reaches the next day\'s minutes', juniper, '2026-12-08T23:30:00Z', game, 60, 'no-time-left', '2026-12-09T00:00:00Z',
    { extraGrants: [hours('2026-12-08T23:00:00Z', '2026-12-09T01:00:00Z')] }],

  // Locks and help sites
  ['a lock ends into open hours', juniper, '2026-12-08T17:00:00Z', game, 0, 'locked', '2026-12-08T18:00:00Z', { lock: { until: '2026-12-08T18:00:00Z' } }],
  ['a lock ends into closed hours', juniper, '2026-12-08T17:00:00Z', game, 0, 'locked', '2026-12-09T16:00:00Z', { lock: { until: '2026-12-08T20:00:00Z' } }],
  ['a lock with no end', juniper, '2026-12-08T17:00:00Z', docs, 0, 'locked', null, { lock: { until: null } }],
  ['a help site in any state', rowan, '2026-12-08T03:00:00Z', 'https://www.childline.org.uk/', 90, 'open', null, { lock: { until: null } }],
  ['ask never opens alone', juniper, '2026-12-08T17:00:00Z', unlisted, 0, 'ask', null],
];

describe('worked cases', () => {
  for (const [name, policy, now, url, usedMinutes, answer, changesAt, more = {}] of rows) {
    test(name, () => {
      const { usedOn = now.slice(0, 10), left, ...extra } = more;
      const input: EngineInput = { policy, now, url, extraGrants: [], lock: null, leisureUsed: { localDate: usedOn, seconds: usedMinutes * 60 }, ...extra };
      const verdict = decide(input);
      expect(verdict.reason ?? 'open').toBe(answer);
      if (left !== undefined) expect(verdict.leisureSecondsLeft).toBe(left);
      const change = nextChange(input);
      expect(change && Date.parse(change.at)).toBe(changesAt && Date.parse(changesAt));
    });
  }
});

describe('words for the child', () => {
  const say = (policy: Policy, now: string, url: string, used = 0, extra: Partial<EngineInput> = {}): string => {
    const input: EngineInput = { policy, now, url, extraGrants: [], lock: null, leisureUsed: { localDate: now.slice(0, 10), seconds: used }, ...extra };
    return explain(input, decide(input), nextChange(input));
  };
  test.each([
    [say(juniper, '2026-12-08T17:00:00Z', game, 1200), 'You have 40 minutes of leisure time left today.'],
    [say(juniper, '2026-12-08T19:00:00Z', game), 'You have 1 hour of leisure time left today. This site closes at 19:30.'],
    [say(juniper, '2026-12-08T17:00:00Z', game, 3600), 'Your leisure time for today is used up. There is more at 16:00 tomorrow. Homework sites are still open.'],
    [say(rowan, '2026-12-08T19:30:00Z', game), 'Leisure sites are closed now. They open at 16:00 tomorrow.'],
    [say(rowan, '2026-12-08T19:30:00Z', docs), 'Homework sites are closed now. They open at 07:00 tomorrow.'],
    [say(rowan, '2027-06-08T17:30:00Z', docs), 'This is homework. It never uses your leisure time. Open until 19:00.'],
    [say(juniper, '2026-12-08T17:00:00Z', docs, 0, { lock: { until: '2026-12-08T18:00:00Z' } }), 'A parent has paused this laptop until 18:00. Help sites still work.'],
    [say(juniper, '2026-12-08T17:00:00Z', docs, 0, { lock: { until: null } }), 'A parent has paused this laptop. Help sites still work.'],
    [say(juniper, '2026-12-08T17:00:00Z', unlisted), 'A parent needs to say yes to this site first. You can ask now.'],
    [say(juniper, '2026-12-08T17:00:00Z', 'https://chat.example/'), 'This site is not allowed. You can still ask a parent about it.'],
    [say(juniper, '2026-12-08T17:00:00Z', 'https://www.childline.org.uk/'), 'This is a help site. Visits are never recorded, and it is never blocked.'],
  ])('%s', (said, expected) => expect(said).toBe(expected));
});
