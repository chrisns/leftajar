import { expect, test } from 'vitest';
import {
  arrival, Ask, AskAnswerInput, AnswerInput, builtInSites, Claim, clockAt, closest, Correction, Counted, covers, dayType, helpSites, Order, Panel, planFor, playDay,
  addUp, dayUsed, mostToGiveBack, pot, readable, rulesFor, RulesDraft, standing, Suggestion, whatIsWrongWith, whatIsWrongWithCorrection, type Answer, type SiteRule,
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
  // Saved last, for today: it still beats the one that was waiting for tomorrow.
  const last = { ...juniper, version: 3, startsOn: '2026-12-08' };
  expect(rulesFor([next, last], '2026-12-09')?.version).toBe(3);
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
test('a sign written in code in a path is the same page', () => {
  const fits = (path: string, address: string) => covers({ domain: 'school.example', path }, 'https://school.example' + address);
  for (const [bare, coded] of [['/@name', '/%40name'], ['/(x)', '/%28x%29'], ["/a!$&'*+,=:b", '/a%21%24%26%27%2a%2B%2c%3D%3ab'], ['/caf%C3%A9', '/caf%c3%a9']] as const) {
    for (const path of [bare, coded]) for (const address of [bare, coded]) expect(fits(path, address), path + ' ' + address).toBe(true);
  }
  // These would change which page it is.
  for (const [bare, coded] of [['/a/b', '/a%2Fb'], ['/a;b', '/a%3Bb'], ['/a?b', '/a%3Fb'], ['/a#b', '/a%23b'], ['/a%b', '/a%25b'], ['/a\\b', '/a%5Cb']] as const) {
    expect(fits(bare, coded), bare + ' ' + coded).toBe(false);
  }
  // A code is no longer than its sign when two rules meet: the page inside wins, whichever was written first.
  const inside = { domain: 'school.example', path: '/@n/a' };
  expect(closest([inside, { domain: 'school.example', path: '/%40n' }], 'https://school.example/@n/a')).toBe(inside);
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
test('no rule can shut any part of Drive, class pages, Forms or sign-in, but one document may be shut', () => {
  const adding = (address: string, kind: SiteRule['kind'] = 'closed') => {
    const { host, pathname } = new URL('https://' + address);
    return whatIsWrongWith({ ...juniper, sites: [{ domain: host, path: pathname === '/' ? null : pathname, kind }] });
  };
  for (const part of [
    'drive.google.com/drive', 'drive.google.com/drive/folders/abc', 'drive.google.com/file/d', 'classroom.google.com/c', 'classroom.google.com/c/NjA', 'accounts.google.com/v3', 'google.com/search/a',
    'docs.google.com/document/u', 'docs.google.com/document/u/0', 'docs.google.com/document/u/0/d', 'docs.google.com/forms/d', 'docs.google.com/forms/d/e', 'docs.google.com/forms/u/0/d/e',
    // Chrome shuts these as if they were in small letters.
    'docs.google.com/Document/d', 'docs.google.com/forms/d/%45',
    // All of a school's own documents.
    'docs.google.com/a', 'docs.google.com/a/school.example',
  ]) for (const kind of ['closed', 'just-play'] as const) expect(adding(part, kind), part).toContain('homework');
  for (const one of [
    'docs.google.com/document/d/1aB_-x', 'docs.google.com/document/d/1aB_-x/edit', 'docs.google.com/spreadsheets/u/1/d/1aB_-x', 'docs.google.com/presentation/d/eB_-x', 'docs.google.com/forms/d/e/1FAIpQL_x/viewform',
    'drive.google.com/file/d/1aB_-x/view', 'drive.google.com/file/u/0/d/1aB_-x',
  ]) expect(adding(one), one).toBeNull();
  // Not homework (published to the web), or only a front door: such rules were good before and must stay good.
  for (const other of ['docs.google.com/document/d/e', 'docs.google.com/open', 'forms.gle']) expect(adding(other), other).toBeNull();
  expect(adding('drive.google.com/drive', 'school')).toBeNull();
});
test('rules that make no sense are not saved', () => {
  const ok = (more: object) => RulesDraft.safeParse({ ...juniper, ...more }).success;
  expect(ok({})).toBe(true);
  expect(ok({ sites: [juniper.sites[0], juniper.sites[0]] })).toBe(false);
  expect(ok({ timeZone: 'Mars/Olympus' })).toBe(false);
  expect(ok({ nights: { ...juniper.nights, other: { funCloses: '07:30', laptopCloses: null } } })).toBe(false);
  expect(ok({ unlisted: 'closed' })).toBe(false);
});
test('homework cannot shut before fun does, so a mistyped time is refused', () => {
  // Fun closes at 19:00 the night before school. 08:00 typed for 20:00, or 04:00 for 16:00, would shut homework all day.
  const errors = (laptopCloses: string | null) => {
    const read = RulesDraft.safeParse({ ...juniper, nights: { ...juniper.nights, beforeSchool: { funCloses: '19:00', laptopCloses } } });
    return read.success ? [] : read.error.issues.map((i) => i.path.join('.') + ': ' + i.message);
  };
  const refusal = ['nights.beforeSchool: Homework cannot shut before fun does'];
  expect(['04:00', '08:00', '18:59', '19:00', '23:59', null].map(errors)).toEqual([refusal, refusal, refusal, [], [], []]);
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
  const next = '2026-12-09';
  const after = next + 'T08:00:00Z';
  const known = { answers: [answer('no', 'Alex', 'own-interest', after), answer('yes', 'Alex', 'school', after)], claims: [claim], counted: [...minutes(10, 'fun'), ...minutes(15, 'trust', 40)], earlier: [], rules: juniper, today: next };
  // Said the day after, so that calling it school gave nothing back by itself.
  const ask = (more: object, by = 'Alex', state: object = {}) =>
    whatIsWrongWithCorrection({ id: 'c', childId: 'child-1', ...span, answerId: 'yes', way: 'give-back', minutes: 10, day: next, ...more }, by, { ...known, ...state });
  expect(ask({})).toBeNull();
  expect(ask({ day }, 'Alex', { today: day })).toBe('Calling it school has given that back already');
  expect(ask({}, 'Alex', { today: day })).toBeNull(); // to tomorrow, when it no longer fits
  expect(ask({}, 'Alex', { answers: [{ ...answer('yes', 'Alex', 'school'), at: T('18:00') }] })).toBe('More than was used'); // it was given back that evening
  expect(ask({ minutes: 11 })).toBe('More than was used');
  expect(ask({}, 'Sam')).toBe('First say what it was');
  expect(ask({ answerId: 'no' })).toContain('for school');
  expect(ask({ to: T('17:30') })).toContain('Outside');
  expect(ask({ day: '2026-12-07' })).toContain('over');
  const before: Correction = { id: 'earlier', childId: 'child-1', ...span, answerId: 'yes', way: 'give-back', minutes: 6, day: next, by: 'Alex', at: T('18:00') };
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
test('a minute on two laptops at once comes back once, whichever stretches a parent picks', () => {
  type Stretch = [device: string, from: number, to: number];
  const next = '2026-12-09';
  const T2 = (m: number) => T('16:' + m);
  const fun = (...all: Stretch[]) => all.flatMap(([deviceId, from, to]) => Array.from({ length: to - from }, (_, i) => ({ deviceId, at: T2(from + i), as: 'fun' as Counted['as'], seconds: 60, claimId: null })));
  /** What may be given for each stretch in turn, the day after, when each before it was called school and given all it could have, or the minutes said. */
  const gifts = (counted: ReturnType<typeof fun>, ...stretches: [...Stretch, minutes?: number][]): number[] => {
    const [answers, earlier]: [Answer[], Correction[]] = [[], []];
    return stretches.map(([deviceId, from, to, minutes], i) => {
      const where = { childId: 'child-1', deviceId, from: T2(from), to: T2(to) };
      answers.push({ ...where, id: 'a' + i, says: 'school', by: 'Alex', at: next + 'T08:00:00Z' });
      const may = (n: number) => whatIsWrongWithCorrection({ ...where, id: 'c' + i, answerId: 'a' + i, way: 'give-back', minutes: n, day: next }, 'Alex',
        { answers, claims: [], counted, earlier, rules: juniper, today: next }) === null;
      let found = 0;
      while (may(found + 1)) found += 1;
      if (found > 0) earlier.push({ ...where, id: 'c' + i, answerId: 'a' + i, way: 'give-back', minutes: minutes ?? found, day: next, by: 'Alex', at: next + 'T08:00:00Z' });
      // By the same sum, what a day costs at once when it is all said while the day lasts.
      expect(earlier.reduce((sum, e) => sum + e.minutes, 0)).toBeLessThanOrEqual((addUp(counted, juniper.timeZone)[0]!.funSeconds - (addUp(counted, juniper.timeZone, answers)[0]?.funSeconds ?? 0)) / 60);
      return minutes ?? found;
    });
  };
  const both = fun(['l1', 30, 40], ['l2', 30, 40]);
  // One laptop did homework while the other played, so the minute was fun all the same. Both were homework: ten come back, not twenty.
  expect(gifts(both, ['l2', 30, 40])).toEqual([0]);
  expect(gifts(both, ['l1', 30, 40], ['l2', 30, 40])).toEqual([0, 10]);
  expect(gifts(both, ['l1', 30, 40], ['l2', 30, 40], ['l1', 30, 40], ['l2', 30, 40])).toEqual([0, 10, 0, 0]);
  expect(gifts(fun(['l1', 30, 40], ['l2', 35, 45]), ['l1', 30, 40], ['l2', 30, 50])).toEqual([5, 10]);
  // The first laptop's other minutes were not called school, so they are not given in place of the shared ones.
  expect(gifts(fun(['l1', 10, 30], ['l2', 10, 20]), ['l1', 10, 20], ['l2', 10, 40])).toEqual([0, 10]);
  // Stretches that overlap, but not one minute of use in both: each is given in full.
  expect(gifts(fun(['l1', 10, 20], ['l2', 30, 40]), ['l1', 10, 35], ['l2', 15, 50])).toEqual([10, 10]);
  // Part was given. The rest still can be.
  expect(gifts(fun(['l1', 30, 40]), ['l1', 30, 40, 4], ['l1', 30, 40])).toEqual([4, 6]);
  // Half a minute on each is one minute, and homework beside it costs nothing.
  expect(gifts(both.map((m) => ({ ...m, seconds: 30 })), ['l1', 30, 40], ['l2', 30, 40])).toEqual([5, 5]);
  expect(gifts([...fun(['l2', 30, 40]), ...both.map((m) => ({ ...m, as: 'school' as const }))], ['l2', 30, 40], ['l1', 30, 40])).toEqual([10, 0]);
});
test('minutes moved to a later day stay spent on their own, and thinking again never pays them twice', () => {
  const counted = Array.from({ length: 20 }, (_, i) => ({ deviceId: 'l1', at: T('16:' + (30 + i)), as: 'fun' as const, seconds: 60, claimId: null }));
  const moved: Correction = { id: 'c', childId: 'child-1', ...span, answerId: 'yes', way: 'give-back', minutes: 8, day: '2026-12-09', by: 'Alex', at: T('18:50') };
  const fun = (answers: Answer[], corrections: Correction[] = []) => dayUsed(day, counted, juniper.timeZone, { answers, corrections }).funSeconds / 60;
  const yes = answer('yes', 'Alex', 'school', T('18:50'));
  expect([fun([]), fun([yes]), fun([yes], [moved]), fun([yes, answer('two', 'Sam', 'school', T('18:55'))], [moved])]).toEqual([20, 0, 8, 8]);
  expect(fun([yes, answer('no', 'Alex', 'own-interest', T('18:55'))], [moved])).toBe(20);
  // The morning after: school, but not then; own interest; school again. It was all given back on the evening itself.
  const morning = '2026-12-09T08:00:00Z';
  const most = (answers: Answer[], corrections: Correction[]) => mostToGiveBack({ id: 'new', ...span, day: '2026-12-09' }, { answers, claims: [], counted, earlier: corrections, rules: juniper, today: '2026-12-09' });
  expect(most([yes, answer('no', 'Alex', 'own-interest', morning), answer('again', 'Alex', 'school', morning)], [moved])).toBe(0);
  const late = answer('late', 'Alex', 'school', morning);
  const paid = { ...moved, minutes: 20, at: morning };
  expect([most([late], []), most([late], [paid]), most([late, answer('no', 'Alex', 'own-interest', morning), answer('again', 'Alex', 'school', morning)], [paid])]).toEqual([20, 0, 0]);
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
