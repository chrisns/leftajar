import type { Answer, Counted, DayView, RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { expect, test } from 'vitest';
import { giveRows, type GiveRow } from '../src/rows.ts';

type Laptop = DayView['laptops'][number];
type Here = Counted & { deviceId: string };
type Part = [url: string, from: string, length: number, as: Counted['as'], claimId?: string];
const usesFun: RulesDraft = { ...exampleRules.juniper, unlistedAfter: 'uses-fun', trustMinutes: 45 };
const at = (clock: string, i = 0) => new Date(Date.parse(`2026-12-08T${clock}:00Z`) + i * 60_000);
const area = { left: 0, top: 0, width: 1366, height: 720 };

function evening(parts: Part[], deviceId = 'a'): { day: { laptops: Laptop[] }; notes: { answers: Answer[]; counted: Here[] } } {
  const all = parts.flatMap(([url, from, length, as, claimId]) => Array.from({ length }, (_, i) => ({ url, when: at(from, i), as, claimId: claimId ?? null })));
  return {
    day: { laptops: [{ deviceId, name: 'Laptop', gaps: [], minutes: all.map(({ url, when }, i) => ({
      // Taken some way into the minute that is counted.
      id: `${deviceId}${i}`, at: new Date(when.getTime() + 23_000).toISOString(), screens: [area], otherAppInFront: false,
      windows: [{ pictured: true as const, source: { kind: 'window' as const, windowId: 1, area, front: true }, page: { url, title: 'Page ' + i }, picture: { id: `${deviceId}p${i}`, takenAt: when.toISOString(), width: 1, height: 1, hasSmall: true } }],
    })) as unknown as Laptop['minutes'] }] },
    notes: { answers: [], counted: all.map(({ when, as, claimId }) => ({ at: when.toISOString(), as, claimId, seconds: 60, deviceId })) },
  };
}
const [doodle, races, game] = ['https://doodle.example/', 'https://www.tableracers.example/go?class=4', 'https://games.example/play'];
const parts: Part[] = [[doodle, '15:45', 45, 'trust'], [races, '16:40', 20, 'trust'], [game, '17:05', 10, 'fun']];
const short = (rows: GiveRow[]) => rows.map((r) => [r.site, r.spans.map((s) => s.from.slice(11, 16) + '-' + s.to.slice(11, 16)).join(' '), r.seconds / 60, r.returns / 60]);
const total = (rows: GiveRow[]) => rows.reduce((sum, r) => sum + r.seconds, 0);

test('one row for each stretch of one site, with what giving it back returns', () => {
  const { day, notes } = evening(parts);
  expect(short(giveRows(day, notes, usesFun))).toEqual([['doodle.example', '15:45-16:30', 45, 20], ['tableracers.example', '16:40-17:00', 20, 20], ['games.example', '17:05-17:15', 10, 10]]);
  expect(short(giveRows(day, notes, { ...usesFun, unlistedAfter: 'stays-free' })).map((r) => r[3])).toEqual([0, 0, 10]);
});
test('with half the pictures gone not a minute is missing: the rest are one row, with no site', () => {
  const { day, notes } = evening(parts);
  const whole = giveRows(day, notes, usesFun);
  day.laptops[0]!.minutes = day.laptops[0]!.minutes.filter((_, i) => i % 2 === 0);
  const rows = giveRows(day, notes, usesFun);
  expect([total(rows), rows.filter((r) => r.site === null).length, rows.at(-1)!.site]).toEqual([total(whole), 1, null]);
  // A laptop whose pictures have not come, or have been deleted, still has its time here.
  expect(short(giveRows({ laptops: [] }, notes, usesFun))).toEqual([[null, '15:45-16:30 16:40-17:00 17:05-17:15', 75, 30]]);
});
test('no title or search changes a row', () => {
  const { day, notes } = evening(parts);
  const before = giveRows(day, notes, usesFun);
  for (const m of day.laptops[0]!.minutes) for (const w of m.windows) if (w.pictured) w.page = { url: w.page.url.split('?')[0]! + '?q=volcano+facts', title: 'volcano facts' };
  expect(giveRows(day, notes, usesFun)).toEqual(before);
});
test('time on a help site leaves the hole that homework leaves, and no more', () => {
  const [first, second]: Part[] = [[races, '16:00', 10, 'trust'], [races, '16:30', 10, 'trust']];
  const help = evening([first!, second!]);
  help.day.laptops[0]!.gaps = [{ from: at('16:10').toISOString(), to: at('16:30').toISOString(), reason: 'not-pictured' }];
  const homework = evening([first!, ['https://docs.google.com/document/d/x', '16:10', 20, 'school'], second!]);
  const none = evening([first!, second!]);
  const rows = giveRows(none.day, none.notes, usesFun);
  expect(giveRows(help.day, help.notes, usesFun)).toEqual(rows);
  expect(giveRows(homework.day, homework.notes, usesFun)).toEqual(rows);
});
test('a homework page in front is not named as what cost the time, and time after a press shows and returns nothing', () => {
  const { day, notes } = evening([['https://docs.google.com/document/d/x', '16:00', 5, 'trust'], [races, '18:30', 15, 'school', 'press']]);
  expect(short(giveRows(day, notes, usesFun))).toEqual([['tableracers.example', '18:30-18:45', 15, 0], [null, '16:00-16:05', 5, 0]]);
});
test('rows given back one after another never return more than the day cost', () => {
  const [a, b] = [evening(parts), evening([[game, '17:00', 20, 'fun']], 'b')]; // Ten minutes on both laptops at once.
  const day = { laptops: [...a.day.laptops, ...b.day.laptops] };
  const counted = [...a.notes.counted, ...b.notes.counted];
  for (const backwards of [false, true]) {
    const answers: Answer[] = [];
    let back = 0;
    const count = giveRows(day, { answers, counted }, usesFun).length;
    for (let i = 0; i < count; i += 1) {
      const rows = giveRows(day, { answers, counted }, usesFun);
      const row = rows[backwards ? count - 1 - i : i]!;
      back += row.returns;
      row.spans.forEach((span, n) => answers.push({ ...span, id: `${i} ${n}`, childId: 'c', says: 'school', by: 'Alex', at: at('18:55', i).toISOString() }));
      expect(giveRows(day, { answers, counted }, usesFun)[backwards ? count - 1 - i : i]!.returns).toBe(0);
    }
    expect(back / 60).toBe(20 + 20); // Free ones first: 65 less 45. And the game from 17:00 to 17:20.
  }
});
