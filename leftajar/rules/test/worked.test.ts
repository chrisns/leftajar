import { Order, RulesDraft, type Button, type Claim, type Rules, type Verdict } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { describe, expect, test } from 'vitest';
import { decide, opensAt, stopsAt } from '../src/index.ts';

// E numbers are docs/topics/time-policy.md's. Its numbers are not the ones used here: Juniper has 60 minutes of fun on a school day from 15:30
// to 19:00, 120 at weekends and holidays from 08:00 to 20:00, and 30 of trust time. Rowan has 30, 60 and 15, and new sites must be asked for.
const { juniper, rowan } = exampleRules;
const strict: Rules = { ...juniper, schoolPastTrust: 'uses-fun' };
/** Homework may not shut before fun does, so on a later night it shuts with fun. */
const closing = (night: Rules['nights']['other'], at: string | null) => ({ ...night, laptopCloses: at !== null && at < night.funCloses ? night.funCloses : at });
const hours = (laptopOpens: string | null, laptopCloses: string | null, base = juniper): Rules => ({
  ...base,
  days: { school: { ...base.days.school, laptopOpens }, weekend: { ...base.days.weekend, laptopOpens }, holiday: { ...base.days.holiday, laptopOpens } },
  nights: { beforeSchool: closing(base.nights.beforeSchool, laptopCloses), other: closing(base.nights.other, laptopCloses) },
});
const strictHours = hours('07:00', '19:30');

const game = 'https://games.example/play';
const cloudgame = 'https://cloudgame.example/play';
const doc = 'https://docs.google.com/document/d/1/edit';
const search = 'https://www.google.com/search?q=lava';
const vikings = 'https://vikings.example/ships';
const video = 'https://www.youtube.com/watch?v=1';
const shorts = 'https://www.youtube.com/shorts/a';
const childline = 'https://www.childline.org.uk/';

const D = '2026-12-08'; // a Tuesday in term
const T = (time: string, day = D): string => `${day}T${time}:00Z`;
let count = 0;
const order = (what: object, at = T('16:00')): Order => Order.parse({ id: 'o' + ++count, by: 'Alex', at, what }) as Order;
const give = (minutes: number, day = D) => order({ kind: 'give', day, minutes });
const correct = (minutes: number, day = D) => order({ kind: 'correct', day, minutes, correctionId: 'c' });
const stop = (from: string, to: string) => order({ kind: 'stop-fun', from, to });
const until = (from: string, to: string, at = from) => order({ kind: 'fun-until', from, to }, at);
const open = (domain: string, as: string, path: string | null = null, from = T('16:00'), to = T('20:00')) => order({ kind: 'open-site', site: { domain, path }, as, from, to });
const said = (button: Button, page: string | null = null): Claim =>
  ({ id: 'k', button, from: T('00:00'), to: T('23:59'), pressedAt: T('16:00'), finishedAt: null, words: null, page: page ? { url: page, title: '' } : null });

type Row = [name: string, rules: Rules, now: string, url: string, funUsed: number, answer: 'open' | NonNullable<Verdict['shut']>, uses: Verdict['uses'],
  more?: { orders?: Order[]; claim?: Claim; trustUsed?: number; usedOn?: string; stops?: string | null; opens?: string | null; left?: number; trust?: number; buttons?: Button[] }];

const rows: Row[] = [
  // ----- Homework is free (E1, E4, E5, E15, E87, E93)
  ['homework with nothing used', juniper, T('17:00'), doc, 0, 'open', 'school', { stops: null, buttons: [] }],
  ['homework with all fun used', juniper, T('17:00'), doc, 60, 'open', 'school', { stops: null, left: 0 }],
  ['homework at five to midnight, since no closing time is set', juniper, T('23:55'), doc, 60, 'open', 'school', { stops: null }],
  ['homework at three in the morning', juniper, T('03:00'), doc, 60, 'open', 'school'],
  ['homework while fun is stopped', juniper, T('17:00'), doc, 0, 'open', 'school', { orders: [stop(T('17:00'), T('19:00'))] }],
  ['homework closes with the laptop, if the parents chose that', strictHours, T('19:30'), doc, 0, 'laptop-closed', null, { opens: T('07:00', '2026-12-09') }],
  ['and can be warned about', strictHours, T('19:20'), doc, 0, 'open', 'school', { stops: T('19:30') }],
  ['and stays closed after midnight', strictHours, T('00:30', '2026-12-09'), doc, 0, 'laptop-closed', null, { opens: T('07:00', '2026-12-09') }],
  ['before the laptop opens', strictHours, T('06:59'), doc, 0, 'laptop-closed', null, { opens: T('07:00') }],
  ['a closing time and no opening time: closed until the day turns at 04:00', hours(null, '21:00'), T('01:00', '2026-12-09'), doc, 0, 'laptop-closed', null, { opens: T('04:00', '2026-12-09') }],
  ['an opening time and no closing time: open past midnight', hours('07:00', null), T('01:00', '2026-12-09'), doc, 0, 'open', 'school', { stops: T('04:00', '2026-12-09') }],
  ['search results are free and leave no record', juniper, T('22:00'), search, 60, 'open', null, { stops: null, buttons: [] }],
  ['search closes with the laptop (E14)', strictHours, T('19:30'), search, 60, 'laptop-closed', null],
  ['a bank is not recorded', juniper, T('17:00'), 'https://www.monzo.com/', 0, 'open', null],

  // ----- Help comes first (E2)
  ['help, with everything shut', hours('07:00', '19:30', rowan), T('03:00'), childline, 90, 'open', null, { orders: [stop(T('02:00'), T('04:00'))], stops: null, buttons: [] }],

  // ----- One pot a day (E3, E86, E11, E63)
  ['a game with an hour left', juniper, T('16:00'), cloudgame, 0, 'open', 'fun', { stops: T('17:00'), left: 60, buttons: [] }],
  ['one minute left', juniper, T('17:00'), game, 59, 'open', 'fun', { stops: T('17:01'), left: 1 }],
  ['none left', juniper, T('17:00'), game, 60, 'no-time-left', null, { opens: T('15:30', '2026-12-09'), left: 0 }],
  ['a second laptop took more than there was: never below nothing', juniper, T('17:00'), game, 75, 'no-time-left', null, { left: 0 }],
  ['closing time comes before the minutes run out', juniper, T('18:55'), game, 20, 'open', 'fun', { stops: T('19:00'), left: 40 }],
  ['yesterday\'s use is not today\'s', juniper, T('16:00'), game, 60, 'open', 'fun', { usedOn: '2026-12-07', left: 60 }],

  // ----- Opening and closing (E5, E35, E36, E38, E46)
  ['one second before fun opens', juniper, T('15:29').replace(':00Z', ':59Z'), game, 0, 'fun-closed', null, { opens: T('15:30') }],
  ['when it opens', juniper, T('15:30'), game, 0, 'open', 'fun'],
  ['one second before it closes', juniper, T('18:59').replace(':00Z', ':59Z'), game, 0, 'open', 'fun', { stops: T('19:00') }],
  ['when it closes', juniper, T('19:00'), game, 0, 'fun-closed', null, { opens: T('15:30', '2026-12-09') }],
  ['Friday: school-day minutes, late closing', juniper, T('19:30', '2026-12-11'), game, 0, 'open', 'fun', { left: 60, stops: T('20:00', '2026-12-11') }],
  ['Friday night opens on Saturday at 08:00', juniper, T('20:00', '2026-12-11'), game, 0, 'fun-closed', null, { opens: T('08:00', '2026-12-12') }],
  ['no fun on school days: Monday waits for Saturday', { ...juniper, days: { ...juniper.days, school: { ...juniper.days.school, funMinutes: 0 } } }, T('17:00', '2026-12-07'), game, 0, 'no-time-left', null, { opens: T('08:00', '2026-12-12') }],
  ['fun in the holidays only: Monday waits 14 days, the furthest it looks', { ...juniper, days: { ...juniper.days, school: { ...juniper.days.school, funMinutes: 0 }, weekend: { ...juniper.days.weekend, funMinutes: 0 } } }, T('17:00', '2026-12-07'), game, 0, 'no-time-left', null, { opens: T('08:00', '2026-12-21') }],
  ['Sunday: weekend minutes, early closing', juniper, T('18:30', '2026-12-13'), game, 0, 'open', 'fun', { left: 120, stops: T('19:00', '2026-12-13') }],
  ['the last night of the holiday closes early', juniper, T('19:00', '2027-01-04'), game, 0, 'fun-closed', null],
  ['a snow day, once a parent says so (E42)', { ...juniper, calendar: { ...juniper.calendar, chosen: [{ date: D, type: 'holiday' }] } }, T('09:00'), game, 0, 'open', 'fun', { left: 120 }],

  // ----- The day turns at 04:00, at home (E47, E51)
  ['midnight brings no new minutes', juniper, T('00:10', '2027-01-01'), game, 120, 'no-time-left', null, { usedOn: '2026-12-31', orders: [until(T('19:00', '2026-12-31'), T('00:30', '2027-01-01'))], left: 0 }],
  ['play kept open past midnight uses the old day', juniper, T('00:10', '2027-01-01'), game, 60, 'open', 'fun', { usedOn: '2026-12-31', orders: [until(T('19:00', '2026-12-31'), T('00:30', '2027-01-01'))], left: 60, stops: T('00:30', '2027-01-01') }],
  ['fun kept open for ever still ends at 04:00', juniper, T('03:30', '2026-12-09'), game, 0, 'open', 'fun', { orders: [until(T('19:00'), T('12:00', '2026-12-10'))], stops: T('04:00', '2026-12-09') }],
  ['summer: 15:30 at home is 14:30 UTC', juniper, T('14:30', '2027-06-08'), game, 0, 'open', 'fun', { stops: T('15:30', '2027-06-08') }],
  ['summer: a minute before', juniper, T('14:29', '2027-06-08'), game, 0, 'fun-closed', null],
  ['a family away: the rules\' zone decides', { ...juniper, timeZone: 'Asia/Kolkata' }, T('10:00'), game, 0, 'open', 'fun'],
  ['clocks go forward on Sunday 28 March: 08:00 comes an hour sooner (E48)', juniper, T('21:00', '2027-03-27'), game, 0, 'fun-closed', null, { opens: T('07:00', '2027-03-28') }],
  ['clocks go back on Sunday 31 October: an hour later (E49)', juniper, T('20:00', '2027-10-30'), game, 0, 'fun-closed', null, { opens: T('08:00', '2027-10-31') }],
  ['no second pot in the hour that comes twice', juniper, T('01:30', '2027-10-31'), game, 120, 'no-time-left', null, { usedOn: '2027-10-30', orders: [until(T('18:00', '2027-10-30'), T('02:00', '2027-10-31'))] }],

  ['where 23:00 comes twice, fun that closed at 23:30 opens again', { ...juniper, timeZone: 'Africa/Cairo', nights: { ...juniper.nights, beforeSchool: { funCloses: '23:30', laptopCloses: null } } }, T('20:45', '2026-10-29'), game, 0, 'fun-closed', null, { opens: T('21:00', '2026-10-29') }],

  // ----- A new site: nothing said, For school, Just finding out (E26)
  ['nothing said: fun', juniper, T('16:00'), vikings, 0, 'open', 'fun', { buttons: ['for-school', 'finding-out'], stops: T('17:00') }],
  ['For school uses trust time', juniper, T('16:00'), vikings, 0, 'open', 'trust', { claim: said('for-school'), stops: null, trust: 30 }],
  ['and stays free after it', juniper, T('16:00'), vikings, 60, 'open', 'school', { claim: said('for-school'), trustUsed: 30, stops: null, trust: 0 }],
  ['at any hour', juniper, T('21:00'), vikings, 60, 'open', 'school', { claim: said('for-school'), trustUsed: 30 }],
  ['and while fun is stopped', juniper, T('17:00'), vikings, 0, 'open', 'trust', { claim: said('for-school'), orders: [stop(T('17:00'), T('19:00'))] }],
  ['the stricter choice: then fun time', strict, T('16:00'), vikings, 0, 'open', 'fun', { claim: said('for-school'), trustUsed: 30, stops: T('17:00') }],
  ['the stricter choice: trust first and fun after, one deadline for both', strict, T('16:00'), vikings, 40, 'open', 'trust', { claim: said('for-school'), trustUsed: 20, stops: T('16:30') }],
  ['the stricter choice, all gone', strict, T('17:00'), vikings, 60, 'no-time-left', null, { claim: said('for-school'), trustUsed: 30 }],
  ['Just finding out uses trust time, then fun', juniper, T('16:00'), vikings, 50, 'open', 'trust', { claim: said('finding-out'), stops: T('16:40') }],
  ['Just finding out after trust time', juniper, T('16:00'), vikings, 0, 'open', 'fun', { claim: said('finding-out'), trustUsed: 30 }],
  ['Just finding out keeps fun\'s hours', juniper, T('19:00'), vikings, 0, 'fun-closed', null, { claim: said('finding-out'), buttons: ['for-school'] }],
  ['and stops when fun is stopped', juniper, T('17:00'), vikings, 0, 'stopped', null, { claim: said('finding-out'), orders: [stop(T('17:00'), T('19:00'))], buttons: ['for-school'] }],
  ['fun all used: either button opens a new site', juniper, T('17:00'), vikings, 60, 'no-time-left', null, { buttons: ['for-school', 'finding-out'] }],
  ['a finished claim no longer counts', juniper, T('17:00'), vikings, 0, 'open', 'fun', { claim: { ...said('for-school'), finishedAt: T('16:59') } }],
  ['a parent chose no trust time: For school is still free', { ...juniper, trustMinutes: 0 }, T('17:00'), vikings, 0, 'open', 'school', { claim: said('for-school') }],

  // ----- One video
  ['a video is fun', juniper, T('16:00'), video, 0, 'open', 'fun', { buttons: ['for-school'] }],
  ['a teacher\'s video, claimed', juniper, T('16:00'), video, 60, 'open', 'trust', { claim: said('for-school', 'https://www.youtube.com/watch') }],
  ['a claim for new sites does not free a video', juniper, T('16:00'), video, 60, 'no-time-left', null, { claim: said('for-school'), buttons: ['for-school'] }],
  ['curiosity does not free a video', juniper, T('16:00'), video, 60, 'no-time-left', null, { claim: said('finding-out', 'https://www.youtube.com/watch') }],
  ['nothing frees a game', juniper, T('16:00'), game, 60, 'no-time-left', null, { claim: said('for-school'), buttons: [] }],

  // ----- Shut and ask (E12)
  ['a shut site, with time to spare', juniper, T('16:00'), shorts, 0, 'closed', null, { orders: [give(30)], opens: null, buttons: [] }],
  ['a new site must be asked for', rowan, T('16:00'), vikings, 0, 'ask', null, { opens: null, buttons: [] }],
  ['and no button gets round that', rowan, T('16:00'), vikings, 0, 'ask', null, { claim: said('for-school') }],
  ['a yes as school: free, and it says when it ends', rowan, T('16:30'), vikings, 30, 'open', 'school', { orders: [open('vikings.example', 'school')], stops: T('20:00') }],
  ['a yes as either: the buttons come too', rowan, T('16:30'), vikings, 0, 'open', 'fun', { orders: [open('vikings.example', 'either')], buttons: ['for-school', 'finding-out'] }],
  ['a yes as play keeps fun\'s hours', rowan, T('19:30'), vikings, 0, 'fun-closed', null, { orders: [open('vikings.example', 'just-play')] }],
  ['a yes for an hour, over', rowan, T('20:00'), vikings, 0, 'ask', null, { orders: [open('vikings.example', 'school')] }],
  ['a yes that has not begun', rowan, T('15:59'), vikings, 0, 'ask', null, { orders: [open('vikings.example', 'school')], opens: T('16:00') }],
  ['play ends with the yes that opened it', rowan, T('16:30'), vikings, 0, 'open', 'fun', { orders: [open('vikings.example', 'just-play', null, T('16:00'), T('16:40'))], stops: T('16:40') }],
  ['of two for one site the newer', rowan, T('16:30'), vikings, 0, 'open', 'school', { orders: [open('vikings.example', 'school'), order({ kind: 'open-site', site: { domain: 'vikings.example', path: null }, as: 'just-play', from: T('15:00'), to: T('20:00') }, T('15:00'))] }],
  ['opening YouTube does not open Shorts', juniper, T('16:30'), shorts, 0, 'closed', null, { orders: [open('youtube.com', 'just-play')] }],
  ['but naming Shorts does', juniper, T('16:30'), shorts, 0, 'open', 'fun', { orders: [open('youtube.com', 'just-play', '/shorts')] }],
  ['TRAP: opening all of Google as play leaves homework homework', juniper, T('16:30'), doc, 60, 'open', 'school', { orders: [open('google.com', 'just-play')] }],
  ['TRAP: so does naming Docs itself', juniper, T('16:30'), doc, 60, 'open', 'school', { orders: [open('docs.google.com', 'just-play', '/document')] }],

  // ----- Bonus minutes (E6, E7, E8, E11, E66, E68)
  ['15 more', juniper, T('17:00'), game, 60, 'open', 'fun', { orders: [give(15)], left: 15, stops: T('17:15') }],
  ['each parent gives 15', juniper, T('17:00'), game, 60, 'open', 'fun', { orders: [give(15), give(15)], left: 30 }],
  ['15 more at 18:50 is ten that can be used', juniper, T('18:50'), game, 60, 'open', 'fun', { orders: [give(15)], left: 15, stops: T('19:00') }],
  ['unless closing is moved too', juniper, T('18:50'), game, 60, 'open', 'fun', { orders: [give(15), until(T('18:50'), T('19:30'))], stops: T('19:05') }],
  ['a later closing gives no minutes', juniper, T('19:10'), game, 60, 'no-time-left', null, { orders: [until(T('18:50'), T('19:30'))] }],
  ['after closing, minutes alone open nothing', juniper, T('19:10'), game, 60, 'fun-closed', null, { orders: [give(15)] }],
  ['yesterday\'s gift is gone', juniper, T('17:00'), game, 60, 'no-time-left', null, { orders: [give(15, '2026-12-07')] }],
  ['the newest closing time wins, though shorter', juniper, T('19:40'), game, 0, 'fun-closed', null, { orders: [until(T('18:00'), T('21:00')), until(T('18:30'), T('19:30'))] }],
  // Fun until moves only the closing time, whenever it is pressed.
  ['closing moved at eight in the morning opens nothing before school', juniper, T('08:10'), game, 0, 'fun-closed', null, { orders: [until(T('08:00'), T('20:00'))], opens: T('15:30') }],
  ['and that same order still keeps fun open past its usual 19:00', juniper, T('19:30'), game, 0, 'open', 'fun', { orders: [until(T('08:00'), T('20:00'))], stops: T('20:00') }],
  ['nor does it open the laptop early', strictHours, T('06:00'), doc, 0, 'laptop-closed', null, { orders: [until(T('05:00'), T('20:00'))], opens: T('07:00') }],
  ['homework is never more shut than fun', strictHours, T('19:45'), doc, 0, 'open', 'school', { orders: [until(T('19:00'), T('20:00'))], stops: T('20:00') }],

  // ----- Stop (E10, E11, E85, E89)
  ['stop now', juniper, T('17:00'), game, 0, 'stopped', null, { orders: [stop(T('17:00'), T('18:00'))], opens: T('18:00') }],
  ['stop in five minutes', juniper, T('16:30'), game, 30, 'open', 'fun', { orders: [stop(T('16:35'), T('20:00'))], stops: T('16:35'), left: 30 }],
  ['a stop beats more time and later closing, though pressed before them', juniper, T('17:30'), game, 0, 'stopped', null, { orders: [stop(T('17:00'), T('23:00')), give(30), until(T('17:20'), T('22:00'))] }],
  ['a stop somebody forgot ends at 04:00', juniper, T('16:00', '2026-12-09'), game, 0, 'open', 'fun', { orders: [stop(T('17:00'), T('17:00', '2026-12-20'))] }],

  // ----- Corrections
  ['20 given back', juniper, T('17:40'), game, 60, 'open', 'fun', { orders: [correct(20)], left: 20 }],
  ['9 taken from tomorrow: 51, not 60', juniper, T('16:00', '2026-12-09'), game, 0, 'open', 'fun', { usedOn: '2026-12-09', orders: [correct(-9, '2026-12-09')], left: 51 }],
  ['and nothing from today', juniper, T('17:00'), game, 0, 'open', 'fun', { orders: [correct(-9, '2026-12-09')], left: 60 }],
];

describe('worked cases', () => {
  for (const [name, rules, now, url, funUsed, answer, uses, more = {}] of rows) test(name, () => {
    const { orders = [], claim = null, trustUsed = 0, usedOn = D } = more;
    const question = { rules, now, url, orders, claim, used: { day: usedOn, funSeconds: funUsed * 60, trustSeconds: trustUsed * 60 } };
    const v = decide(question);
    expect([v.shut ?? 'open', v.uses]).toEqual([answer, uses]);
    const at = (moment: string | null | undefined) => moment && Date.parse(moment);
    if (more.stops !== undefined) {
      expect(at(stopsAt(question)?.at ?? null)).toBe(at(more.stops));
      // The page stops itself by this one, which homework does not have.
      expect(at(v.deadline)).toBe(uses === 'school' ? null : at(more.stops));
    }
    if (more.opens !== undefined) expect(at(opensAt(question))).toBe(at(more.opens));
    if (more.left !== undefined) expect(v.funLeft).toBe(more.left * 60);
    if (more.trust !== undefined) expect(v.trustLeft).toBe(more.trust * 60);
    if (more.buttons) expect(v.buttons).toEqual(more.buttons);
  });
});

test('the examples are rules a parent could save', () => {
  for (const rules of [juniper, rowan, strict, strictHours]) expect(RulesDraft.safeParse(rules).success).toBe(true);
});
test('the "not open" page knows tomorrow\'s new rules', () => {
  const next: Rules = { ...juniper, version: 2, startsOn: '2026-12-09', days: { ...juniper.days, school: { ...juniper.days.school, funOpens: '17:00' } } };
  const question = { rules: juniper, now: T('20:00'), url: game, orders: [], claim: null, used: null };
  expect([opensAt(question), opensAt(question, [juniper, next])].map((x) => x && Date.parse(x))).toEqual([Date.parse(T('15:30', '2026-12-09')), Date.parse(T('17:00', '2026-12-09'))]);
});
test('no fun at all this fortnight says so', () => {
  const never: Rules = { ...juniper, days: { school: { ...juniper.days.school, funMinutes: 0 }, weekend: { ...juniper.days.weekend, funMinutes: 0 }, holiday: { ...juniper.days.holiday, funMinutes: 0 } } };
  expect(opensAt({ rules: never, now: T('16:00'), url: game, orders: [], claim: null, used: null })).toBeNull();
});
test('NR4: a page with no web address cannot be pictured or counted, so it is shut, with no buttons', () => {
  const at = { rules: juniper, now: T('16:00'), orders: [], claim: null, used: null };
  for (const url of ['data:text/html,<iframe src="https://games.example/play"></iframe>', 'filesystem:https://games.example/temporary/play', 'blob:null/1b2c', 'no address']) {
    const v = decide({ ...at, url });
    expect([v.site, v.shut, v.uses, v.buttons], url).toEqual(['closed', 'closed', null, []]);
    expect(stopsAt({ ...at, url })?.why, url).toBe('closed');
  }
  // These stay open: help, Chrome's own, a page's source, and a file on a phone.
  for (const url of [childline, 'chrome://settings/', 'about:blank', 'view-source:' + childline, 'view-source:' + doc, 'externalfile:mtp/worksheet.pdf']) expect(decide({ ...at, url }).shut, url).toBeNull();
  expect(decide({ ...at, rules: null, url: 'data:text/html,game' }).shut).toBeNull();
});
test('nonsense is refused, not guessed', () => {
  const question = { rules: juniper, now: T('16:00'), url: game, orders: [], claim: null, used: null };
  expect(() => decide({ ...question, now: 'teatime' })).toThrow(/Not a moment/);
  expect(() => decide({ ...question, used: { day: D, funSeconds: NaN, trustSeconds: 0 } })).toThrow(/zero or more/);
  expect(() => decide({ ...question, orders: [{ id: 'x', by: 'Alex', at: T('16:00'), what: { kind: 'stop-fun', from: T('16:00'), to: 'bedtime' } }] })).toThrow(/Not a moment/);
});

test('"Fun from now, today" on a site on no list: it uses fun and has no button, the next day it is on no list again, and homework stays homework', () => {
  const clocked: Rules = { ...juniper, unlistedAfter: 'uses-fun', trustMinutes: 45 };
  const races = 'https://www.tableracers.example/go';
  const orders = [open('tableracers.example', 'just-play', null, T('17:00'), T('04:00', '2026-12-09'))];
  const seen = (url: string, now: string, funUsed: number) => decide({ url, now, rules: clocked, orders, used: { day: now.slice(0, 10), funSeconds: funUsed * 60, trustSeconds: 0 }, claim: null });
  expect(seen(races, T('16:59'), 0).uses).toBe('trust'); // Nothing reaches backwards.
  expect(seen(races, T('17:01'), 0)).toMatchObject({ shut: null, uses: 'fun', buttons: [] });
  expect(seen(races, T('17:01'), 60)).toMatchObject({ shut: 'no-time-left', buttons: [] });
  expect(seen(races, T('16:00', '2026-12-09'), 0).uses).toBe('trust');
  expect(seen(doc, T('17:01'), 60)).toMatchObject({ shut: null, uses: 'school' });
});
