import { expect, test } from 'vitest';
import {
  arrival, Ask, AskAnswerInput, AnswerInput, builtInSites, Claim, clockAt, closest, Correction, Counted, covers, dayType, helpSites, Order, Panel, planFor, playDay,
  pot, readable, rulesFor, RulesDraft, standing, Suggestion, whatIsWrongWith, whatIsWrongWithCorrection, type Answer, type SiteRule,
} from '../src/index.ts';
import { exampleRules } from '../src/example.ts';

const { juniper, rowan } = exampleRules;
const zone = 'Europe/London';
const T = (time: string, day = '2026-12-08'): string => `${day}T${time}:00Z`;

test('the day of play turns at 04:00 at home, in winter and in summer', () => {
  expect([T('03:59'), T('04:00'), T('23:30')].map((at) => playDay(at, zone))).toEqual(['2026-12-07', '2026-12-08', '2026-12-08']);
  expect([T('02:59', '2027-06-08'), T('03:00', '2027-06-08')].map((at) => playDay(at, zone))).toEqual(['2027-06-07', '2027-06-08']);
  expect(clockAt(T('15:30', '2027-06-08'), zone)).toBe('16:30');
});
test('the kind of day', () => {
  const of = (date: string) => dayType(juniper.calendar, date);
  expect(['2026-12-08', '2026-12-12', '2026-12-22', '2027-02-16', '2027-01-22', '2027-09-01'].map(of))
    .toEqual(['school', 'weekend', 'holiday', 'holiday', 'holiday', 'school' /* past what is known */]);
  expect(dayType({ ...juniper.calendar, chosen: [{ date: '2026-12-08', type: 'holiday' }] }, '2026-12-08')).toBe('holiday');
});
test('tonight looks at tomorrow', () => {
  const closes = (date: string) => planFor(juniper, date).funCloses;
  expect([closes('2026-12-13' /* Sunday */), closes('2026-12-11' /* Friday */), closes('2027-01-04' /* last of the holiday */)]).toEqual(['19:00', '20:00', '19:00']);
});
test('rules saved for tomorrow wait, and of two for today the later save wins', () => {
  const next = { ...juniper, version: 2, startsOn: '2026-12-09' };
  expect(rulesFor([next, juniper], '2026-12-08')?.version).toBe(1);
  expect(rulesFor([next, juniper], '2026-12-09')?.version).toBe(2);
  expect(rulesFor([], '2026-12-08')).toBeNull();
});

test('the closest site wins, and tricks with the address do not work', () => {
  const kind = (url: string) => closest([...builtInSites, ...juniper.sites], url)?.kind ?? null;
  expect(kind('https://docs.google.com/document/d/abc/edit')).toBe('school');
  expect(kind('https://docs.google.com/document/d/e/abc/pub')).toBe('either');
  expect(kind('https://www.bbc.co.uk/bitesize/x')).toBe('school');
  expect(kind('https://www.bbc.co.uk/bitesizegames')).toBeNull();
  expect(kind('https://m.youtube.com/%73horts/abc')).toBe('closed');
  expect(kind('https://games.example.evil.example/')).toBeNull();
  expect(covers({ domain: 'primary.example', path: '/primary' }, 'https://primary.example/primary%2Dgames')).toBe(false);
});
test('no rules can shut or charge for homework or help', () => {
  const adding = (...sites: SiteRule[]) => whatIsWrongWith({ ...juniper, sites });
  expect([juniper, rowan].map(whatIsWrongWith)).toEqual([null, null]);
  for (const kind of ['closed', 'ask', 'just-play', 'play', 'either'] as const) {
    expect(adding({ domain: 'docs.google.com', path: '/document', kind })).toContain('homework');
    expect(adding({ domain: 'drive.google.com', path: null, kind })).toContain('homework');
  }
  expect(adding({ domain: 'google.com', path: null, kind: 'closed' })).toBeNull(); // the built-in ones are closer, so they stay open
  expect(adding({ domain: 'docs.google.com', path: '/document/d/one-chatty-page', kind: 'closed' })).toBeNull();
  for (const domain of helpSites) expect(adding({ domain, path: null, kind: 'closed' }), domain).toContain('help site');
  expect(adding({ domain: 'talk.childline.org.uk', path: '/chat', kind: 'school' })).toContain('help site');
  expect(adding({ domain: 'org.uk', path: null, kind: 'closed' })).toContain('help site');
  expect(adding({ domain: 'docs.google.com', path: '/document/d', kind: 'closed' })).toContain('homework');
  expect(whatIsWrongWith({ ...juniper, days: { ...juniper.days, weekend: { ...juniper.days.weekend, funMinutes: 900 } } })).toContain('hours of fun');
});
test('rules that make no sense are not saved', () => {
  const ok = (more: object) => RulesDraft.safeParse({ ...juniper, ...more }).success;
  expect(ok({})).toBe(true);
  expect(ok({ sites: [juniper.sites[0], juniper.sites[0]] })).toBe(false);
  expect(ok({ timeZone: 'Mars/Olympus' })).toBe(false);
  expect(ok({ nights: { ...juniper.nights, other: { funCloses: '07:30', laptopCloses: null } } })).toBe(false);
  expect(ok({ unlisted: 'closed' })).toBe(false);
});

const order = (id: string, what: object) => Order.parse({ id, by: 'Alex', at: T('16:00'), what });
const day = '2026-12-08';
const give15 = order('o1', { kind: 'give', day, minutes: 15 });
test('one pot: gifts add up, a repeat counts once, and it never goes below nothing', () => {
  const left = (orders: ReturnType<typeof order>[], funSeconds = 3600, on = day) => pot(juniper, on, readable(orders), { day, funSeconds, trustSeconds: 0 }).funLeft / 60;
  expect(left([])).toBe(0);
  expect(left([], 600)).toBe(50);
  expect(left([give15, give15])).toBe(15);
  expect(left([give15, order('o2', { kind: 'give', day, minutes: 15 })])).toBe(30);
  expect(left([give15], 5000)).toBe(0);
  expect(left([give15], 3600, '2026-12-09')).toBe(60); // each day has its own
  expect(left([order('o3', { kind: 'correct', day, minutes: -9, correctionId: 'c' })], 0)).toBe(51);
  expect(left([order('o4', { kind: 'correct', day, minutes: -900, correctionId: 'c' })], 0)).toBe(0);
  expect(() => pot(juniper, day, [], { day, funSeconds: NaN, trustSeconds: 0 })).toThrow();
});
test('an order that cannot be read is told apart, and waiting is never for ever', () => {
  expect(readable([give15, order('odd', { kind: 'give', day, minutes: -5 })])).toEqual([give15]);
  const done = { id: 'o1', at: T('16:00'), result: 'done' as const };
  expect([arrival('0.2.0', null, false), arrival('0.1.9', null, false), arrival('0.2.0', null, true), arrival('0.2.0', done, true)])
    .toEqual(['waiting', 'laptop-too-old', 'too-late', 'done']);
});

const span = { deviceId: 'l1', from: T('16:30'), to: T('17:00') };
const claim = { ...Claim.parse({ id: 'k', button: 'for-school', from: span.from, to: span.to, pressedAt: T('16:31'), finishedAt: null, words: null, page: null }), deviceId: 'l1' };
const answer = (id: string, by: string, says: Answer['says'], at = T('18:00')): Answer => ({ id, childId: 'child-1', ...span, says, by, at });
test('whose word stands', () => {
  const who = (...answers: Answer[]) => standing([claim], answers, 'l1', T('16:40'));
  expect(who()).toEqual({ says: 'school', by: null });
  expect(who(answer('a', 'Alex', 'own-interest'))).toEqual({ says: 'own-interest', by: 'Alex' });
  expect(who(answer('a', 'Alex', 'not-sure'))).toEqual({ says: 'school', by: null });
  const [kind, harsh] = [answer('a', 'Alex', 'school'), answer('b', 'Sam', 'own-interest', T('19:00'))];
  expect([who(kind, harsh), who(harsh, kind)]).toEqual([{ says: 'school', by: 'Alex' }, { says: 'school', by: 'Alex' }]);
  expect(who(kind, answer('c', 'Alex', 'own-interest', T('19:30')))).toEqual({ says: 'own-interest', by: 'Alex' });
  expect(standing([claim], [kind], 'l1', T('17:00'))).toBeNull();
  expect(standing([claim], [kind], 'l2', T('16:40'))).toBeNull();
});
test('only a parent moves minutes, no more than were used, and taking is off unless they chose it', () => {
  const minutes = (n: number, as: Counted['as'], first = 30) => Array.from({ length: n }, (_, i) => ({ deviceId: 'l1', at: T('16:' + (first + i)), as, seconds: 60, claimId: 'k' }));
  const known = { answers: [answer('yes', 'Alex', 'school'), answer('no', 'Alex', 'own-interest')], claims: [claim], counted: [...minutes(10, 'fun'), ...minutes(15, 'trust', 40)], earlier: [], rules: juniper, today: day };
  const ask = (more: object, by = 'Alex', state: object = {}) =>
    whatIsWrongWithCorrection({ id: 'c', childId: 'child-1', ...span, answerId: 'yes', way: 'give-back', minutes: 10, day, ...more }, by, { ...known, ...state });
  expect(ask({})).toBeNull();
  expect(ask({ minutes: 11 })).toBe('More than was used');
  expect(ask({}, 'Sam')).toBe('First say what it was');
  expect(ask({ answerId: 'no' })).toContain('for school');
  expect(ask({ to: T('17:30') })).toContain('Outside');
  expect(ask({ day: '2026-12-07' })).toContain('over');
  const before: Correction = { id: 'earlier', childId: 'child-1', ...span, answerId: 'yes', way: 'give-back', minutes: 6, day, by: 'Alex', at: T('18:00') };
  expect(ask({}, 'Alex', { earlier: [before] })).toBe('More than was used');
  expect(ask({ id: 'earlier' }, 'Alex', { earlier: [before] })).toBeNull(); // the same one again
  const take = { answerId: 'no', way: 'take', minutes: 9, day: '2026-12-09' };
  expect(ask(take)).toContain('never to take');
  const may = { rules: { ...juniper, mayTakeMinutes: true } };
  expect(ask(take, 'Alex', may)).toBeNull();
  expect(ask({ ...take, answerId: 'yes' }, 'Alex', may)).toContain('own interest');
  expect(ask(take, 'Alex', { ...may, claims: [{ ...claim, button: 'finding-out' }] })).toBe('More than was called school');
  expect(ask({ ...take, minutes: 15 }, 'Alex', { rules: { ...rowan, mayTakeMinutes: true } })).toBeNull();
  expect(ask({ ...take, minutes: 15 }, 'Alex', { rules: { ...rowan, mayTakeMinutes: true, days: { ...rowan.days, school: { ...rowan.days.school, funMinutes: 20 } } } })).toContain('half');
});
test('software cannot make an answer, and its guess can hold no minutes', () => {
  const guess = { ...span, says: 'cannot-tell', changedAt: null, pictures: 2, reasons: [], because: 'Too few pictures' };
  expect(Suggestion.parse({ ...guess, minutes: 9 })).toEqual(guess);
  expect(Suggestion.safeParse({ ...guess, says: 'own-interest' }).success).toBe(false);
  expect(AnswerInput.parse({ ...answer('a', 'Leftajar', 'school') })).not.toHaveProperty('by');
});
test('small print', () => {
  const site = { kind: 'site', id: 'a', at: T('16:00'), words: null, title: '' };
  expect(Ask.safeParse({ ...site, url: 'https://new.example/x' }).success).toBe(true);
  expect(Ask.safeParse({ ...site, url: 'https://new.example/x?name=me' }).success).toBe(false);
  expect(Ask.safeParse({ ...site, url: 'https://www.childline.org.uk/' }).success).toBe(false);
  const yes = { askId: 'a', says: 'yes', note: null, minutes: null, open: null };
  expect([yes, { ...yes, says: 'no' }, { ...yes, minutes: 15 }].map((a) => AskAnswerInput.safeParse(a).success)).toEqual([false, true, true]);
  expect(Panel.parse({ state: 'unreadable', messages: [] })).toEqual({ state: 'unreadable' });
  expect(Counted.safeParse({ at: '2026-12-08T17:00:01Z', as: 'fun', seconds: 60, claimId: null }).success).toBe(false);
});
