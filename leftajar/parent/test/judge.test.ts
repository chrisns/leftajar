import { expect, test } from 'vitest';
import { dayUsed, whatIsWrongWith, type Call, type DayNotes, type DayView, type Input } from '@leftajar/contract';
import { arrivalWords, kindWords } from '../src/say.ts';
import { heldBy } from '../src/fun.ts';
import { countedAs, outcomeOf, type Says } from '../src/judge.ts';
import type { Host } from '../src/host.ts';
import type { Sheet } from '../src/sheet.ts';
import { sessionSheet } from '../src/sheets/session.ts';
import { edited, firstRules, setSite, siteSaves } from '../src/saving.ts';
import { limitsSheet } from '../src/sheets/limits.ts';
import { stopSheet } from '../src/sheets/stop.ts';
import { drawTold, countedLine } from '../src/told.ts';
import { readSite } from '../src/typed-site.ts';
import { notice } from '../src/words.ts';
import { now, pretendHousehold, today, type Pretend } from './control-household.ts';
import { addDays, planFor } from '@leftajar/contract';

const span = (from: string, to: string) => ({ deviceId: 'juniper-laptop', from: `${today}T${from}:00Z`, to: `${today}T${to}:00Z` });
const game = span('16:33', '16:42');
const marked = span('16:08', '16:16');
function outcome(home: Pretend, says: Says, where: typeof game, by: string | null = 'Alex') {
  const kid = home.kids['juniper']!;
  const control = home.control('juniper');
  return outcomeOf({ says, span: where, held: heldBy(control), rules: control.rules[0]!, by, at: now,
    notes: { claims: kid.claims, answers: kid.answers, corrections: kid.corrections, counted: home.counted('juniper') } });
}
/** A page with no browser: enough to read a sheet's words and tap it. */
function hostOf(home: Pretend): { host: Host; opened: Sheet[] } {
  const opened: Sheet[] = [];
  const child = (childId: string) => ({ childId, name: { juniper: 'Juniper', rowan: 'Rowan' }[childId]!, laptops: [], control: home.control(childId) });
  const never = (): never => { throw new Error('Nothing is sent by looking'); };
  return { opened, host: {
    call: never as unknown as Call, sheets: { open: (s: Sheet) => { opened.push(s); }, draw: () => undefined } as unknown as Host['sheets'],
    now: () => now, timeZone: () => 'Europe/London', me: () => 'Alex', children: () => [child('juniper'), child('rowan')], child, refresh: async () => undefined, gave: () => undefined, signedOut: () => undefined,
  } };
}
const mins = ({ funLeft, trustLeft }: { funLeft: number; trustLeft: number }): number[] => [funLeft / 60, trustLeft / 60];

test('school gives back at most what it cost, and says the sum first', () => {
  const o = outcome(pretendHousehold(), 'school', game);
  expect([mins(o.before), mins(o.after), o.back, o.sends, o.canTake]).toEqual([[97, 24], [106, 24], { today: 9, later: null }, [], 0]);
});
/** What the sheet says once School is tapped. */
function saysOf(home: Pretend, here: object, at = now): { foot: string; button: string; body: string; steps: () => Promise<unknown>; sent: [string, unknown][] } {
  const notes = { claims: [], answers: [], corrections: [], suggestions: [], counted: home.counted('juniper').filter((m) => m.at >= game.from && m.at < game.to), ...here } as unknown as DayNotes;
  const sent: [string, unknown][] = [];
  const control = { ...home.control('juniper'), used: dayUsed(today, notes.counted, home.kids['juniper']!.rules[0]!, notes) };
  const host = { child: () => ({ name: 'Juniper', control }), me: () => 'Alex', now: () => at, timeZone: () => 'Europe/London', call: async (name: string, input: unknown) => { sent.push([name, input]); return {}; }, sheets: { draw: () => undefined }, refresh: async () => undefined, signedOut: () => undefined } as unknown as Host;
  const sheet = sessionSheet(host, { childId: 'juniper', deviceId: game.deviceId, from: Date.parse(game.from), to: Date.parse(game.to), day: () => null, notes: () => notes, look: () => {} });
  sheet.tap!('says', 'school');
  return { foot: sheet.foot!().text, button: sheet.main()!.words, body: sheet.body().text, steps: async () => sheet.press!(), sent };
}
test('a minute another laptop spent on fun as well comes back once both are called school, and the page says which it was', () => {
  const home = pretendHousehold();
  const here = home.counted('juniper').filter((m) => m.at >= game.from && m.at < game.to);
  const counted = [...here, ...here.map((m) => ({ ...m, deviceId: 'other-laptop' }))];
  const school = (deviceId: string) => ({ id: deviceId, childId: 'juniper', ...game, deviceId, says: 'school', by: 'Alex', at: now });
  expect(saysOf(home, {}).foot).toContain('Juniper gets 9 min back');
  expect(saysOf(home, { counted }).foot).toContain('Another laptop was used for fun in the same minutes');
  expect(saysOf(home, { counted, answers: [school('other-laptop')] }).foot).toContain('Juniper gets 9 min back');
  expect(saysOf(home, { counted, answers: [school('other-laptop'), school(game.deviceId)] }).foot).toContain('has been given back already');
  expect(saysOf(home, { counted: counted.filter((m) => m.deviceId === 'other-laptop') }).foot).toContain('It cost no fun time');
});
test('the button names the day, and only the part for a later day is sent', async () => {
  const home = pretendHousehold();
  home.kids['juniper']!.rules[0]!.days.holiday.funMinutes = 9; // All of it used by these nine.
  const at = (clock: string): string => `${today}T${clock}:00Z`;
  const shuts = planFor(home.kids['juniper']!.rules[0]!, today).funCloses;
  const before = (minutes: number): string => new Date(Date.parse(at(shuts)) - minutes * 60_000).toISOString();
  const early = saysOf(home, {}, before(60));
  expect([early.button, early.body.includes('Leave it')]).toEqual(['School, and give 9 min back', false]);
  await early.steps();
  expect(early.sent.map(([name]) => name)).toEqual(['answer']);
  const split = saysOf(home, {}, before(4));
  expect(split.button).toBe('School, and give 9 back: 4 today, 5 tomorrow');
  expect(split.foot).toContain('Fun left today: 0 min now, 4 min after.');
  await split.steps();
  expect(split.sent.slice(1)).toMatchObject([['correct', { way: 'give-back', minutes: 5, day: addDays(today, 1) }]]);
  const shut = saysOf(home, {}, before(-5));
  expect([shut.button, shut.foot.includes('Fun left today stays at 0 min.')]).toEqual(['School, and give 9 min back tomorrow', true]);
});
test('minutes from a day that is over are sent, and may be left', async () => {
  const home = pretendHousehold();
  const early = home.counted('juniper').filter((m) => m.at >= game.from && m.at < game.to);
  const next = { ...home.control('juniper'), day: addDays(today, 1) };
  const o = outcomeOf({ says: 'school', span: game, held: { ...heldBy(next), used: null }, rules: next.rules[0]!, by: 'Alex', at: `${addDays(today, 1)}T12:00:00Z`, notes: { claims: [], answers: [], corrections: [], counted: early } });
  expect([o.back, o.sends, (o.after.funLeft - o.before.funLeft) / 60]).toEqual([{ today: 9, later: null }, [{ day: addDays(today, 1), minutes: 9 }], 9]);
  const left = outcomeOf({ says: 'school', gives: false, span: game, held: { ...heldBy(next), used: null }, rules: next.rules[0]!, by: 'Alex', at: `${addDays(today, 1)}T12:00:00Z`, notes: { claims: [], answers: [], corrections: [], counted: early } });
  expect([left.sends, left.after]).toEqual([[], left.before]);
});
test('school for marked time tops the free minutes up', () => {
  const o = outcome(pretendHousehold(), 'school', marked);
  expect([mins(o.before), mins(o.after), o.back]).toEqual([[97, 24], [97, 30], { today: 0, later: null }]);
});
test('own interest and not sure move nothing', () => {
  for (const says of ['own-interest', 'not-sure'] as const) for (const where of [game, marked]) {
    const o = outcome(pretendHousehold(), says, where);
    expect(mins(o.after)).toEqual(mins(o.before));
    expect([o.back.today, o.sends, o.canTake]).toEqual([0, [], 0]);
  }
});
test('changing one\'s own mind takes the top-up away, and the other parent\'s kinder word stays', () => {
  const home = pretendHousehold();
  home.kids['juniper']!.answers.push({ id: 'a', childId: 'juniper', ...marked, says: 'school', by: 'Alex', at: '2026-12-22T16:20:00Z' });
  expect(mins(outcome(home, 'own-interest', marked, 'Alex').after)).toEqual([97, 24]);
  expect(mins(outcome(home, 'own-interest', marked, 'Sam').after)).toEqual([97, 30]);
  expect(mins(outcome(home, 'own-interest', marked, null).after)).toEqual([97, 30]);
});
test('taking only where the rules allow it, and only from what was called school', () => {
  const home = pretendHousehold();
  home.kids['juniper']!.rules[0]!.mayTakeMinutes = true;
  expect(outcome(home, 'own-interest', marked).canTake).toBe(6);
  expect(outcome(home, 'own-interest', game).canTake).toBe(0);
});
test('a minute on the edge belongs to one side only', () => {
  const notes = { claims: [], answers: [], corrections: [], counted: pretendHousehold().counted('juniper') };
  expect([countedAs(notes, span('16:33', '16:37')).fun, countedAs(notes, span('16:37', '16:42')).fun]).toEqual([240, 300]);
});
test('nothing counted never hints at a help page', () => { expect(countedLine({ fun: 0, trust: 0, said: 0, school: 0 })).toBe('Nothing was counted.'); });
test('time only the child has called school is not called homework', () => {
  const at = (minute: number): string => new Date(Date.parse(game.from) + minute * 60_000).toISOString();
  const counted = [...Array(9).keys()].map((n) => ({ deviceId: game.deviceId, at: at(n), as: 'school' as const, seconds: 60, claimId: n < 6 ? 'claim-1' : null }));
  const sum = countedAs({ claims: [], answers: [], corrections: [], counted }, game);
  expect(countedLine(sum)).toBe('Counted: 6 min said to be for school, 3 min homework.');
});
test('the stop sheet owns up to what it leaves open', () => {
  const words = stopSheet(hostOf(pretendHousehold()).host, 'juniper').body().text;
  expect(words).toContain('Homework sites and help stay open.');
  expect(words).toContain('So does a page Juniper marks "For school"');
});
test('"own interest" leads to the list, as fun and for this child, and saves nothing by itself', () => {
  const home = pretendHousehold();
  const { host, opened } = hostOf(home);
  const from = Date.parse(game.from);
  const page = { pictured: true as const, page: { url: 'https://www.newgame.example/play', title: 'New game' }, source: { front: true }, picture: { id: 'p', hasSmall: true } };
  const day = { laptops: [{ deviceId: game.deviceId, name: 'Blue', gaps: [], minutes: [{ id: 'm', at: game.from, windows: [page] }] }] } as unknown as DayView;
  const notes = { claims: [], answers: [], corrections: [], counted: home.counted('juniper'), suggestions: [] } as unknown as DayNotes;
  const sheet = sessionSheet(host, { childId: 'juniper', deviceId: game.deviceId, from, to: Date.parse(game.to), day: () => day, notes: () => notes, look: () => undefined });
  expect(sheet.body().text).not.toContain('newgame.example is from now on');
  sheet.tap!('says', 'own-interest');
  expect(sheet.body().text).toContain('Choose what newgame.example is from now on');
  sheet.tap!('list-fun', 'newgame.example');
  const list = opened.at(-1)!;
  const pressed = [...list.body().text.matchAll(/data-tap="(kind|who|from)" data-value="([^"]*)" aria-pressed="true"/g)].map(([, what, value]) => what + ' ' + value);
  expect(pressed).toEqual(['kind just-play', 'who juniper', 'from today']);
  expect(list.main()).toEqual({ words: 'Save, from today', off: false });
  expect(home.said).toEqual([]);
  // School still starts as homework.
  sheet.tap!('list', 'newgame.example');
  expect(opened.at(-1)!.body().text).toContain('data-value="school" aria-pressed="true"');
});
test('a child\'s words are escaped', () => {
  const home = pretendHousehold();
  home.kids['juniper']!.claims[0]!.words = '<img src=x onerror=alert(1)>';
  const { claims, answers, corrections } = home.kids['juniper']!;
  const notes = { claims, answers, corrections, counted: [], suggestions: [] } as unknown as Parameters<typeof drawTold>[0];
  const { text } = drawTold(notes, marked, 'Juniper', 'Europe/London', false);
  expect(text).toContain('onerror');
  expect(text).not.toContain('<img');
});

const saves = async (home: Pretend, from: 'today' | 'tomorrow') => {
  const sent: Input<'saveRules'>[] = [];
  const call = (async (_: string, input: Input<'saveRules'>) => { sent.push(input); return { ...input.draft, version: input.basedOn + 1 }; }) as unknown as Call;
  for (const step of siteSaves(call, home.control('juniper'), [setSite({ domain: 'new.example', path: null }, 'school')], from)) await step();
  const has = (d: Input<'saveRules'>['draft']) => [d.trustMinutes, d.sites.some((x) => x.domain === 'new.example')];
  return sent.map((s) => [s.from, s.basedOn, ...has(s.draft), ...(s.tomorrow ? ['and tomorrow', ...has(s.tomorrow)] : [])]);
};
test('always one save, with tomorrow\'s in it if something waits', async () => {
  const home = pretendHousehold();
  expect(await saves(home, 'today')).toEqual([['today', 1, 30, true]]);
  const [first] = home.kids['juniper']!.rules;
  home.kids['juniper']!.rules.push({ ...first!, version: 2, startsOn: '2026-12-23', trustMinutes: 5 });
  expect(await saves(home, 'today')).toEqual([['today', 2, 30, true, 'and tomorrow', 5, true]]);
  expect(await saves(home, 'tomorrow')).toEqual([['tomorrow', 2, 5, true]]);
  home.kids['juniper']!.rules.shift();
  expect(await saves(home, 'today'), 'first limits, starting tomorrow, are not started today').toEqual([['tomorrow', 2, 5, true]]);
});
test('a site is replaced, not listed twice, and the first rules may be saved', () => {
  const first = { ...firstRules('Europe/London', today), sites: [] };
  expect(whatIsWrongWith(first)).toBeNull();
  const twice = edited(first, [setSite({ domain: 'a.example', path: null }, 'school'), setSite({ domain: 'a.example', path: null }, 'just-play')]);
  expect(twice.sites).toEqual([{ domain: 'a.example', path: null, kind: 'just-play' }]);
  expect(first.sites).toEqual([]);
});
test('first limits that start today take a weekday for a school day, today as well', () => {
  const monday = '2027-01-11';
  const first = firstRules('Europe/London', monday);
  const week = [0, 1, 2, 3, 4, 5, 6].map((n) => planFor(first, addDays(monday, n)).type);
  expect(week).toEqual(['school', 'school', 'school', 'school', 'school', 'weekend', 'weekend']);
  expect(planFor(first, monday)).toMatchObject({ funMinutes: 60, funOpens: '15:30', funCloses: '19:00' });
  const snowed = edited(first, [(d) => { d.calendar.daysOff.push({ name: 'Snow day', dates: { from: monday, to: monday } }); }]);
  expect(planFor(snowed, monday).type, 'a day off typed in for today still wins').toBe('holiday');
});
test('typed addresses', () => {
  const words = (typed: string) => { const r = readSite(typed); return 'problem' in r ? (r.help ? 'help' : 'no') : r.choices.map((c) => c.domain + (c.path ?? '')); };
  expect(words('https://www.bbc.co.uk/bitesize/topics/x?a=1#b')).toEqual(['bbc.co.uk', 'bbc.co.uk/bitesize', 'bbc.co.uk/bitesize/topics/x']);
  expect(words(' BBC.co.uk/bitesize/ ')).toEqual(['bbc.co.uk', 'bbc.co.uk/bitesize']);
  expect(words('youtube.com/watch?v=1')).toEqual(['youtube.com']);
  expect(words('https://youtu.be/abc')).toEqual(['youtube.com']);
  expect(words('youtube.com/shorts')).toEqual(['youtube.com', 'youtube.com/shorts']);
  for (const bad of ['volcanoes', 'http://192.168.0.1/', 'javascript:alert(1)', 'chrome://settings', 'a b.com', 'file:///etc']) expect(words(bad), bad).toBe('no');
  for (const help of ['childline.org.uk', 'https://www.childline.org.uk/get-support']) expect(words(help), help).toBe('help');
});
// The setup page reads this list out before anybody can know of limits, so it must be true with and without them.
test('the child is not told of limits as if there always were some', () => {
  expect(notice(7, false, true).filter((line) => /\bfun\b/i.test(line))).toEqual([expect.stringMatching(/^Fun time can be limited\./)]);
});
test('words: no dashes, no locks, and too old is never waiting', () => {
  const dashes = [0x2013, 0x2014].map((c) => String.fromCharCode(c));
  const all = [...Object.values(kindWords).flatMap((k) => [k.short, k.long]), ...(['waiting', 'done', 'cannot', 'too-late', 'laptop-too-old'] as const).map(arrivalWords), ...notice(7, false, true)];
  for (const line of all) { expect(line).not.toMatch(/\block/i); for (const dash of dashes) expect(line).not.toContain(dash); }
  expect(arrivalWords('laptop-too-old')).not.toMatch(/waiting/);
});
test('homework that shuts before fun is refused on the limits sheet, and the first time it offers never is', () => {
  const control = pretendHousehold().control('juniper');
  control.rules[0]!.nights.other = { funCloses: '21:15', laptopCloses: null };
  const sheet = limitsSheet({ child: () => ({ name: 'Juniper', control }), children: () => [], timeZone: () => 'Europe/London' } as unknown as Host, 'juniper', new Map());
  sheet.tap!('homework', 'shut');
  expect([JSON.stringify(sheet.foot!()), sheet.main!()?.off]).toEqual([expect.stringContaining('Homework until 21:15.'), false]);
  sheet.typed!('homework-other', '08:00');
  expect([JSON.stringify(sheet.foot!()), sheet.main!()?.off]).toEqual([expect.stringContaining('Homework cannot shut before fun does.'), true]);
});
