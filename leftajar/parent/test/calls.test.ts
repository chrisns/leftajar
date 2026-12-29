import type { Overview } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { drawCallRules, drawCalls, drawNews, readRules } from '../src/calls.ts';
import { pretendHousehold } from './household.ts';

const now = Date.parse('2026-12-22T16:42:20Z');
const zone = 'Europe/London';
const calls = [{ callId: 'c1', service: 'Google Meet', from: '2026-12-22T16:02:00Z', to: '2026-12-22T16:30:00Z', seen: null }];
const tells = [{ tellId: 't1', at: '2026-12-22T16:31:00Z', seen: null }];
const juniper = (change: Partial<Overview['children'][number]> = {}) => ({ ...pretendHousehold().overview.children[0]!, ...change });
const plain = (text: string): string => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('a child who spoke up comes first, and nothing asks them to describe or show it', () => {
  const said = plain(drawNews([juniper({ calls }), { ...juniper({ tells }), childId: 'rowan', name: 'Rowan' }], now, zone, true).text);
  expect(said.indexOf('Rowan says something on a call upset them')).toBeLessThan(said.indexOf('Juniper: video calls'));
  expect(said).toMatch(/Do not ask them to show you anything/);
  expect(said).toMatch(/Google Meet, opened 40 min ago/);
  // Chris has not settled this, so nothing may promise it.
  expect(said).not.toMatch(/laptop away|lose|in trouble|promise/i);
});
test('a day lists its calls to parent and child, and an older server shows nothing', () => {
  const day = { childName: 'Juniper', localDate: '2026-12-22', today: '2026-12-22', days: [], timeZone: zone, keptDays: 7, laptops: [] };
  expect(drawCalls(day, true).text).toBe('');
  expect(plain(drawCalls({ ...day, calls, tells }, false).text)).toMatch(/You said a call was upsetting , at 16:31\..*Google Meet, opened at 16:02, last seen open at 16:30\./);
  expect(plain(drawCalls({ ...day, calls: [{ ...calls[0]!, seen: { by: 'Alex', at: calls[0]!.to } }] }, true).text)).toMatch(/Alex has seen this/);
  expect(drawCallRules(juniper())).toBe(false);
});
test('a laptop too old to tell of calls is named', () => {
  const [laptop] = juniper().laptops;
  const drawn = (watchesCalls: boolean): string => { const it = drawCallRules(juniper({ callRules: null, laptops: [{ ...laptop!, watchesCalls }] })); return it ? it.text : ''; };
  expect(drawn(false)).toMatch(/older version/);
  expect(drawn(true)).not.toMatch(/older version/);
});
test('the form: everything allowed is no limit', () => {
  const form = new FormData();
  for (const kind of ['meet', 'teams', 'zoom', 'other']) form.append('allowed', kind);
  form.set('weekdays', 'any'); form.set('weekend', 'any');
  expect(readRules(form)).toBeNull();
  form.set('weekdays', 'between'); form.set('weekdays-from', '16:00'); form.set('weekdays-to', '18:00');
  expect(readRules(form)).toEqual({ allowed: ['meet', 'teams', 'zoom', 'other'], weekdays: { from: '16:00', to: '18:00' }, weekend: 'any' });
});
