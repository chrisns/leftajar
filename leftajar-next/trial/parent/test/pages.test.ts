import { expect, test } from 'vitest';
import { createClient, DayView, type DayView as Day, type ShownGap } from '@leftajar/contract';
import { dateBar, drawDay, drawKey } from '../src/day.ts';
import { rowsOf, siteOf, stopsOf, latestMinute, picturesIn, type Row } from '../src/strips.ts';
import { clock, duration, sayDay, sayWhen } from '../src/times.ts';
import { desktop } from '../src/viewer.ts';
import { gapWords } from '../src/words.ts';
import { gap, laptopToken, minutes, pretendHousehold, timeZone, today } from './household.ts';

const laptop = (m: ReturnType<typeof minutes>, gaps: ShownGap[] = []) => ({ deviceId: 'one', name: 'One', minutes: m, gaps });
const day = (...laptops: Day['laptops']): Day => DayView.parse({ childName: 'Juniper', localDate: today, today, days: [today], timeZone, keptDays: 7, laptops });
const shape = (rows: Row[]): string[] => rows.map((r) => (r.kind === 'break' ? r.stop.gap.reason : r.pictures + ' pictures'));
const reasons = ['not-in-use', 'not-pictured', 'other-app', 'failed', 'no-room', 'no-word'] as const;

test('a long gap ends a strip, a short one stays inside it', () => {
  const rows = rowsOf(stopsOf(laptop([...minutes('10:00', 5, ['doc']), ...minutes('10:06', 4, ['doc']), ...minutes('10:20', 3, ['game'])], [gap('failed', '10:05', 1), gap('not-in-use', '10:10', 10)])));
  expect(shape(rows)).toEqual(['9 pictures', 'not-in-use', '3 pictures']);
  const [first] = rows;
  expect(first?.kind === 'strip' && first.groups.map((g) => g.stops.length)).toEqual([5, 1, 4]);
});
test('one minute gaps in a row become one, and only if the reason is the same', () => {
  const stops = stopsOf(laptop([], [gap('not-pictured', '10:00', 1), gap('not-pictured', '10:01', 6), gap('failed', '10:07', 2)]));
  expect(stops.map((s) => (s.to - s.from) / 60_000)).toEqual([7, 2]);
  expect(shape(rowsOf(stops))).toEqual(['not-pictured', 'failed']);
});
test('time the server said nothing about is not joined up as if it had been watched', () => {
  expect(shape(rowsOf(stopsOf(laptop([...minutes('10:00', 2, ['doc']), ...minutes('11:00', 2, ['doc'])]))))).toEqual(['2 pictures', '2 pictures']);
});
test('no picture is lost between the day and its strips', () => {
  const home = pretendHousehold();
  for (const days of Object.values(home.days)) for (const one of Object.values(days).flat()) {
    const inStrips = rowsOf(stopsOf(one)).flatMap((r) => (r.kind === 'strip' ? r.groups.flatMap((g) => g.stops) : [])).flatMap((s) => (s.kind === 'minute' ? picturesIn(s.minute) : []));
    expect(inStrips.map((p) => p.id)).toEqual(one.minutes.flatMap(picturesIn).map((p) => p.id));
  }
});
test('a minute with nothing pictured is shown as a gap, not hidden and not fatal', () => {
  const [one] = minutes('10:00', 1, ['doc']);
  one!.windows = one!.windows.map(({ source }) => ({ pictured: false, source }));
  expect(shape(rowsOf(stopsOf(laptop([one!, ...minutes('10:01', 2, ['doc'])]))))).toEqual(['2 pictures']);
  expect(stopsOf(laptop([one!])).map((s) => s.kind === 'gap' && s.gap.reason)).toEqual(['not-pictured']);
});
test('pictures join by address, not by title or likeness', () => {
  const m = minutes('10:00', 3, ['doc']);
  for (const [i, one] of m.entries()) for (const w of one.windows) if (w.pictured) w.page = { url: i === 1 ? 'https://a.example/other' : w.page.url, title: i === 2 ? 'Renamed' : w.page.title };
  const [row] = rowsOf(stopsOf(laptop(m)));
  expect(row?.kind === 'strip' && row.groups.length).toBe(3);
});
test('the latest picture is the latest on any laptop', () => {
  expect(latestMinute(day(laptop(minutes('10:00', 3, ['doc'])), { ...laptop(minutes('09:00', 90, ['game'])), deviceId: 'two' }))?.minute.at).toBe('2026-12-22T10:29:00Z');
  expect(latestMinute(day())).toBeNull();
});

test('gaps have plain words, and an unknown one fails loudly', () => {
  for (const reason of reasons) expect(gapWords(reason).short.length).toBeLessThan(16);
  expect(() => gapWords('help-site' as never)).toThrow();
});
test('a page left out looks the same wherever it is, and nothing hints which kind it was', () => {
  const drawn = (length: number): string => drawDay(day(laptop(minutes('10:00', 1, ['doc']), [gap('not-pictured', '10:01', length)])), { owner: 'x', showAll: true }).text;
  for (const text of [drawn(1), drawn(20)]) { expect(text).toContain('Not pictured'); expect(text).not.toMatch(/help|bank|password|sign-in/i); }
});
test('no jargon and no long dashes', () => {
  const home = pretendHousehold();
  const text = [drawKey().text, drawDay(day(...home.days.rowan![today]!), { owner: 'x', showAll: true }).text, ...reasons.flatMap((r) => Object.values(gapWords(r)))].join(' ').replace(/<[^>]*>/g, ' ');
  expect(text).not.toMatch(/screenshot|heartbeat|device|queue|upload|capture|monitor|session|extension/i);
  expect([...text].filter((c) => [0x2013, 0x2014].includes(c.codePointAt(0)!))).toEqual([]);
});
test('a title is only ever words', () => {
  const [one] = minutes('10:00', 1, ['doc']);
  for (const w of one!.windows) if (w.pictured) w.page.title = '"><script>alert(1)</script>';
  const { text } = drawDay(day(laptop([one!])), { owner: 'x', showAll: true });
  expect(text).not.toContain('<script');
  expect(text).toContain('&lt;script&gt;');
});
test('strips held back are counted', () => {
  const many = laptop(Array.from({ length: 9 }, (_, i) => minutes(`${10 + i}:00`, 2, ['doc'])).flat());
  expect(drawDay(day(many), { owner: 'x', showAll: false }).text).toContain('Show 5 earlier strips');
  expect(drawDay(day(many), { owner: 'x', showAll: true }).text).not.toContain('earlier');
});
test('the day buttons skip empty days, and today is asked for as today', () => {
  const past: Day = { ...day(), localDate: '2026-12-19', days: ['2026-12-19', '2026-12-15'] };
  const { text } = dateBar([past], past);
  expect([...text.matchAll(/data-date="([^"]*)"/g)].map((m) => m[1])).toEqual(['2026-12-15', '']);
  expect(text).toContain('Saturday 19 December');
});

test("times are the household's, summer and winter", () => {
  expect(clock('2026-12-22T16:02:00Z', timeZone)).toBe('16:02');
  expect(clock('2027-06-07T23:02:00Z', timeZone)).toBe('00:02');
  expect([sayDay(today, today), sayDay('2026-12-21', today), sayDay('2026-12-19', today)]).toEqual(['Today', 'Yesterday', 'Saturday 19 December']);
  expect([1, 60, 90, 485].map((m) => duration(m * 60_000))).toEqual(['1 min', '1 h', '1 h 30 min', '8 h 5 min']);
});
test('how long since a laptop was heard from', () => {
  const now = Date.parse('2026-12-22T16:42:00Z');
  const said = ['2026-12-22T16:41:00Z', '2026-12-22T16:43:00Z', '2026-12-22T16:30:00Z', '2026-12-22T09:05:00Z', '2026-12-21T20:15:00Z', '2026-12-18T20:15:00Z'].map((t) => sayWhen(t, now, timeZone));
  expect(said).toEqual(['just now', 'just now', '12 min ago', 'at 09:05', 'Yesterday at 20:15', 'Friday 18 December at 20:15']);
});
test('a site is named without www or a path', () => { expect([siteOf('https://www.bbc.example/a/b'), siteOf('about:blank')]).toEqual(['bbc.example', '']); });

test('windows are placed by where they were, across two screens, with the one in use on top', () => {
  const [one] = minutes('10:00', 1, ['doc']);
  const [w] = one!.windows;
  const at = (left: number, width: number, front: boolean) => ({ pictured: false as const, source: { ...w!.source, front, area: { left, top: 0, width, height: 500 } } });
  const { text } = desktop({ ...one!, screens: [{ left: -1000, top: 0, width: 1000, height: 500 }, { left: 0, top: 0, width: 1000, height: 500 }], windows: [at(0, 500, true), at(-1000, 1000, false)] });
  expect([...text.matchAll(/class="window unseen"[^>]*left:([\d.]+)%;top:0.00%;width:([\d.]+)%/g)].map((m) => [m[1], m[2]])).toEqual([['0.00', '50.00'], ['50.00', '25.00']]);
  expect(desktop({ ...one!, screens: [], windows: [{ ...at(0, 0, true) }] }).text).not.toMatch(/NaN|Infinity/);
});

test('the pretend server keeps to the contract, and a child gets only their own day', async () => {
  const home = pretendHousehold();
  const call = createClient({ origin: 'http://test.invalid', token: laptopToken, fetch: home.fetch });
  expect((await call('myDay', { localDate: null })).childName).toBe('Juniper');
  await expect(call('overview', {})).rejects.toMatchObject({ code: 'forbidden' });
});
