import type { CodeOrder, Order, Used } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { expect, test } from 'vitest';
import { decide, giftsFrom } from '../src/index.ts';

const { juniper } = exampleRules;
const zone = 'Europe/London';
const game = 'https://cloudgame.example/game/race';
const ms = Date.parse;
const typed = (now: string, minutes: number, running: CodeOrder[] = []): CodeOrder => giftsFrom(ms(now), minutes, running, zone);
const order = (what: Order['what'], id = 'code'): Order => ({ id, by: 'A code', at: '2026-12-08T17:00:00.000Z', what });
const shut = (now: string, orders: Order[], used: Used | null = null) => decide({ rules: juniper, now, url: game, orders, used, claim: null }).shut;
const gone = (day: string): Used => ({ day, funSeconds: 3600, trustSeconds: 0 });

test('a code opens fun that is used up, for its minutes and no longer', () => {
  const now = '2026-12-08T17:00:00.000Z';
  expect(shut(now, [], gone('2026-12-08'))).toBe('no-time-left');
  const code = order(typed(now, 60));
  const verdict = decide({ rules: juniper, now, url: game, orders: [code], used: gone('2026-12-08'), claim: null });
  expect([verdict.shut, verdict.funLeft, verdict.deadline]).toEqual([null, 3600, '2026-12-08T18:00:00.000Z']);
  expect(shut('2026-12-08T18:00:00.000Z', [code], { ...gone('2026-12-08'), funSeconds: 7200 })).toBe('no-time-left');
});
test('it opens fun at any hour: at night, before the morning opening, and after a stop', () => {
  for (const now of ['2026-12-08T23:00:00.000Z', '2026-12-09T05:00:00.000Z']) {
    expect(shut(now, [])).not.toBe(null);
    expect(shut(now, [order(typed(now, 30))])).toBe(null);
    expect(shut(new Date(ms(now) + 30 * 60_000).toISOString(), [order(typed(now, 30))])).not.toBe(null);
  }
  const stop = order({ kind: 'stop-fun', from: '2026-12-08T16:00:00.000Z', to: '2026-12-09T04:00:00.000Z' }, 'stop');
  const now = '2026-12-08T17:00:00.000Z';
  expect([shut(now, [stop]), shut(now, [stop, order(typed(now, 30))]), shut('2026-12-08T17:31:00.000Z', [stop, order(typed(now, 30))])]).toEqual(['stopped', null, 'stopped']);
});
test('a stop pressed after a code ends it, and a newer code opens fun again', () => {
  const code = order(typed('2026-12-08T17:00:00.000Z', 120));
  const stop = order({ kind: 'stop-fun', from: '2026-12-08T17:20:00.000Z', to: '2026-12-09T04:00:00.000Z' }, 'stop');
  expect([shut('2026-12-08T17:19:00.000Z', [code, stop]), shut('2026-12-08T17:20:00.000Z', [code, stop])]).toEqual([null, 'stopped']);
  const newer = order(typed('2026-12-08T17:30:00.000Z', 30, [code.what as CodeOrder]), 'newer');
  expect(shut('2026-12-08T17:31:00.000Z', [code, stop, newer])).toBe(null);
  const early = decide({ rules: juniper, now: '2026-12-08T17:10:00.000Z', url: game, orders: [code, stop], used: null, claim: null });
  expect(early.deadline).toBe('2026-12-08T17:20:00.000Z');
});
test('it never opens a site that is closed', () => {
  const now = '2026-12-08T17:00:00.000Z';
  const rules = { ...juniper, sites: [...juniper.sites, { domain: 'shut.example', path: null, kind: 'closed' as const }] };
  expect(decide({ rules, now, url: 'https://shut.example/', orders: [order(typed(now, 60))], used: null, claim: null }).shut).toBe('closed');
});
test('over 04:00 at home, as on a night flight, the minutes go to both days and nothing shuts between', () => {
  const now = '2026-12-09T03:30:00.000Z';
  const what = typed(now, 60);
  expect(what.gives).toEqual([{ day: '2026-12-08', minutes: 30 }, { day: '2026-12-09', minutes: 30 }]);
  expect(shut(now, [order(what)], gone('2026-12-08'))).toBe(null);
  expect(shut('2026-12-09T04:00:00.000Z', [order(what)])).toBe(null);
  expect(shut('2026-12-09T04:29:00.000Z', [order(what)])).toBe(null);
  expect(shut('2026-12-09T04:30:00.000Z', [order(what)])).not.toBe(null);
});
test('a second code goes on the end of the first', () => {
  const first = typed('2026-12-08T22:00:00.000Z', 60);
  const second = typed('2026-12-08T22:01:00.000Z', 60, [first]);
  expect(second.to).toBe('2026-12-09T00:00:00.000Z');
  expect(shut('2026-12-08T23:59:00.000Z', [order(first), order(second, 'two')], { ...gone('2026-12-08'), funSeconds: 3600 + 7000 })).toBe(null);
});
