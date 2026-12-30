import { pot, withCodesCut, type CodeOrder, type Order, type Used } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { expect, test } from 'vitest';
import { decide, giftsFrom } from '../src/index.ts';

const { juniper } = exampleRules;
const zone = 'Europe/London';
const game = 'https://cloudgame.example/game/race';
const ms = Date.parse;
const typed = (now: string, minutes: number, orders: Order[] = []): CodeOrder => giftsFrom(ms(now), minutes, orders, zone);
const order = (what: Order['what'], id = 'code'): Order => ({ id, by: 'A code', at: 'from' in what ? what.from : '2026-12-08T17:00:00.000Z', what });
const on8 = (clock: string): string => `2026-12-08T${clock}:00.000Z`;
/** Pressed then, and beginning at once or some minutes later. */
const stopAt = (pressed: string, begins = pressed, to = '2026-12-09T04:00:00.000Z'): Order => ({ id: 'stop-' + pressed, by: 'Alex', at: pressed, what: { kind: 'stop-fun', from: begins, to } });
const minutesOn = (day: string, orders: Order[]): number => (pot(juniper, day, orders, null).funSeconds - pot(juniper, day, [], null).funSeconds) / 60;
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
  const newer = order(typed('2026-12-08T17:30:00.000Z', 30, [code, stop]), 'newer');
  expect(shut('2026-12-08T17:31:00.000Z', [code, stop, newer])).toBe(null);
  const early = decide({ rules: juniper, now: '2026-12-08T17:10:00.000Z', url: game, orders: [code, stop], used: null, claim: null });
  expect(early.deadline).toBe('2026-12-08T17:20:00.000Z');
});
test('a code after a stop begins at once: the stopped one gives neither its time nor its minutes', () => {
  const first = order(typed(on8('17:00'), 120), 'first');
  const stop = stopAt(on8('17:20'));
  const second = order(typed(on8('17:30'), 60, [first, stop]), 'second');
  expect((second.what as CodeOrder).to).toBe(on8('18:30'));
  const all = [first, stop, second];
  expect(minutesOn('2026-12-08', all)).toBe(80);
  const used = { day: '2026-12-08', funSeconds: 3600 + 20 * 60, trustSeconds: 0 }; // the usual hour, and the first code until the stop
  const verdict = decide({ rules: juniper, now: on8('17:30'), url: game, orders: all, used, claim: null });
  expect([verdict.shut, verdict.funLeft, verdict.deadline]).toEqual([null, 3600, on8('18:30')]);
  expect(shut(on8('18:29'), all, { ...used, funSeconds: used.funSeconds + 59 * 60 })).toBe(null);
  expect(shut(on8('18:30'), all, used)).toBe('stopped');
});
test('a code read out after "stop in 10 minutes" was pressed goes over it, and one from before does not', () => {
  const stop = stopAt(on8('17:00'), on8('17:10'));
  const after = order(typed(on8('17:05'), 60, [stop]));
  expect([on8('17:10'), on8('18:04'), on8('18:05')].map((now) => shut(now, [stop, after]))).toEqual([null, null, 'stopped']);
  const before = order(typed(on8('16:55'), 60));
  expect([on8('17:09'), on8('17:10')].map((now) => shut(now, [stop, before]))).toEqual([null, 'stopped']);
});
test('a stopped code does not come back: not when a short stop is over, and not at 04:00', () => {
  const code = order(typed(on8('17:00'), 120));
  const short = stopAt(on8('17:20'), on8('17:20'), on8('17:50'));
  expect(shut(on8('17:51'), [code, short], { ...gone('2026-12-08'), funSeconds: 3600 + 1200 })).toBe('no-time-left');
  const night = order(typed('2026-12-09T03:00:00.000Z', 120));
  const stop = stopAt('2026-12-09T03:40:00.000Z', '2026-12-09T03:40:00.000Z');
  expect([minutesOn('2026-12-08', [night, stop]), minutesOn('2026-12-09', [night, stop])]).toEqual([40, 0]);
  expect(shut('2026-12-09T03:59:00.000Z', [night, stop])).toBe('stopped');
  expect(shut('2026-12-09T04:00:00.000Z', [night, stop])).toBe('fun-closed');
});
test('a stop ends two codes in a row, the one that waits as well, and cutting twice is cutting once', () => {
  const one = order(typed(on8('17:00'), 60), 'one');
  const two = order(typed(on8('17:01'), 60, [one]), 'two');
  const all = [one, two, stopAt(on8('17:30'))];
  const cut = withCodesCut(all);
  expect(cut.map((o) => (o.what as CodeOrder).gives)).toEqual([[{ day: '2026-12-08', minutes: 30 }], [], undefined]);
  expect(withCodesCut(cut)).toEqual(cut);
  expect(shut(on8('17:31'), all)).toBe('stopped');
  // Taken back, the codes are whole again.
  expect(minutesOn('2026-12-08', [one, two])).toBe(120);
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
  const second = typed('2026-12-08T22:01:00.000Z', 60, [order(first)]);
  expect(second.to).toBe('2026-12-09T00:00:00.000Z');
  expect(shut('2026-12-08T23:59:00.000Z', [order(first), order(second, 'two')], { ...gone('2026-12-08'), funSeconds: 3600 + 7000 })).toBe(null);
});
