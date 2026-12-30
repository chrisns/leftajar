import { pot, readable, type Counted } from '@leftajar/contract';
import { usedNow } from '@leftajar/rules';
import { expect, test } from 'vitest';
import { at, checking, counts, ready, start } from '../../server/test/control/helpers.ts';
import { heldBy } from '../src/fun.ts';
import { outcomeOf } from '../src/judge.ts';

// One set of cases through everything that adds up time used: the server, the parent's preview of "for school", and a laptop.
type Minute = [laptop: 'blue' | 'green', clock: string, as: Counted['as'], seconds: number];
/** A parent says school for green's minute at 16:00. Seconds of fun and free time used, before and after. */
const cases: { name: string; minutes: Minute[]; before: [number, number]; after: [number, number] }[] = [
  { name: 'one laptop on free time', minutes: [['green', '16:00', 'trust', 60], ['green', '16:10', 'trust', 60]], before: [0, 120], after: [0, 60] },
  { name: 'play, then free time, in one minute of one laptop', minutes: [['green', '16:00', 'fun', 40], ['green', '16:00', 'trust', 20]], before: [40, 20], after: [0, 0] },
  {
    name: 'one laptop playing and another on free time in one minute',
    minutes: [['blue', '16:00', 'fun', 40], ['green', '16:00', 'trust', 40], ['green', '16:10', 'trust', 60]], before: [40, 80], after: [40, 60],
  },
  { name: 'one laptop on fun time', minutes: [['green', '16:00', 'fun', 60], ['green', '16:10', 'fun', 60]], before: [120, 0], after: [60, 0] },
  { name: 'two laptops on fun time in one minute', minutes: [['blue', '16:00', 'fun', 60], ['green', '16:00', 'fun', 60]], before: [60, 0], after: [60, 0] },
  { name: 'two laptops on free time in one minute', minutes: [['blue', '16:00', 'trust', 60], ['green', '16:00', 'trust', 60]], before: [0, 60], after: [0, 60] },
];

test.each(cases)('$name: the server, the preview and the laptop agree', async ({ minutes, before, after }) => {
  const { alex, blue, laptop, control } = await ready();
  const laptops = { blue, green: await laptop('juniper') };
  for (const name of ['blue', 'green'] as const) {
    const mine = minutes.filter(([who]) => who === name).flatMap(([, clock, as, seconds]) => counts(at(clock), 1, as, { seconds }));
    if (mine.length > 0) await laptops[name].call('sendCounted', { minutes: mine });
  }
  const serverSays = async () => (await blue.call('checkIn', checking())).used.at(-1)!;
  const sums = (fun: number, trust: number) => ({ day: '2026-12-08', funSeconds: fun, trustSeconds: trust });
  expect(await serverSays()).toEqual(sums(...before));

  const span = { deviceId: laptops.green.deviceId, from: at('16:00'), to: at('16:01') };
  const child = await control();
  const rules = child.rules[0]!;
  const notes = await alex.call('notes', { childId: 'juniper', localDate: null });
  const preview = outcomeOf({ says: 'school', span, notes, held: heldBy(child), rules, by: 'Alex', at: new Date(start).toISOString() });
  await alex.call('answer', { id: 'answer-1', childId: 'juniper', ...span, says: 'school' });
  const said = await serverSays();
  expect(said).toEqual(sums(...after));
  const shown = pot(rules, child.day, readable(child.orders.map((o) => o.order)), said);
  expect(preview.after).toEqual({ funLeft: shown.funLeft, trustLeft: shown.trustLeft });

  // A laptop only ever adds up its own minutes, before a parent has said anything.
  if (minutes.every(([who]) => who === 'green')) {
    const unsent = minutes.flatMap(([, clock, as, seconds]) => counts(at(clock), 1, as, { seconds }));
    expect(usedNow(start, rules.timeZone, [], [], unsent)).toEqual(sums(...before));
  }
});
