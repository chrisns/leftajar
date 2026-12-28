import { exampleHousehold, type ActivitySpan, type LeisureUsed } from '@prototype/contract';
import { expect, test } from 'vitest';
import { addLaptops, chargeTick, decide, leisureFromHistory, tabToCount } from '../src/index.ts';

const tz = 'Europe/London';
const day = (localDate: string, seconds: number): LeisureUsed => ({ localDate, seconds });

test('two laptops share one allowance; yesterday is left out', () => {
  const now = '2026-12-08T17:00:00Z';
  expect(addLaptops([day('2026-12-08', 1200), day('2026-12-08', 2400)], now, tz)).toEqual(day('2026-12-08', 3600));
  expect(addLaptops([day('2026-12-08', 1200), day('2026-12-07', 2400)], now, tz)).toEqual(day('2026-12-08', 1200));
  expect(addLaptops([], now, tz)).toEqual(day('2026-12-08', 0));
});

test('history: only leisure, only today, and a resend counts once', () => {
  const span = (id: string, category: ActivitySpan['category'], localDate: string, activeSeconds: number): ActivitySpan =>
    ({ id, category, localDate, activeSeconds, tab: { tabId: 1, url: 'https://scratch.mit.edu/', title: '' }, startedAt: localDate + 'T16:00:00Z', endedAt: localDate + 'T17:00:00Z' });
  const spans = [
    span('a', 'leisure', '2026-12-08', 600), span('a', 'leisure', '2026-12-08', 600), span('b', 'leisure', '2026-12-08', 300),
    span('c', 'homework', '2026-12-08', 3000), span('d', 'always', '2026-12-08', 500), span('e', 'leisure', '2026-12-07', 900),
  ];
  expect(leisureFromHistory(spans, '2026-12-08T18:00:00Z', tz)).toEqual(day('2026-12-08', 900));
});

test.each([
  ['an ordinary half minute', day('2026-12-08', 10), '2026-12-08T17:00:00Z', '2026-12-08T17:00:30Z', day('2026-12-08', 40)],
  ['over midnight, only the part after', day('2026-12-08', 3600), '2026-12-08T23:59:40Z', '2026-12-09T00:00:15Z', day('2026-12-09', 15)],
  ['over midnight in summer', day('2027-06-08', 3600), '2027-06-08T22:59:40Z', '2027-06-08T23:00:15Z', day('2027-06-09', 15)],
  ['clocks forward is still 30 seconds', day('2027-03-28', 5), '2027-03-28T00:59:45Z', '2027-03-28T01:00:15Z', day('2027-03-28', 35)],
  ['clocks back is still 30 seconds', day('2027-10-31', 5), '2027-10-31T00:59:45Z', '2027-10-31T01:00:15Z', day('2027-10-31', 35)],
  ['lid shut for an hour', day('2026-12-08', 0), '2026-12-08T17:00:00Z', '2026-12-08T18:00:00Z', day('2026-12-08', 60)],
  ['clock went back', day('2026-12-08', 10), '2026-12-08T17:00:30Z', '2026-12-08T17:00:00Z', day('2026-12-08', 10)],
])('tick: %s', (_name, used, from, to, expected) => expect(chargeTick(used, from, to, tz)).toEqual(expected));

test('many uneven ticks add up to the same as the whole', () => {
  const start = Date.parse('2026-12-08T17:00:00.300Z');
  let used = day('2026-12-08', 0);
  let at = start;
  for (let i = 0; i < 500; i += 1) {
    const next = at + 137 + (i * 61) % 900;
    used = chargeTick(used, new Date(at).toISOString(), new Date(next).toISOString(), tz);
    at = next;
  }
  expect(Math.abs(used.seconds - (at - start) / 1000)).toBeLessThan(1);
});

test('one tab per second', () => {
  const now = '2026-12-08T17:00:00Z';
  const tab = (tabId: number, url: string, playing = false, usedSeconds = 0) => ({
    tabId, playing,
    verdict: decide({ policy: exampleHousehold.policies[0]!, now, url, leisureUsed: day('2026-12-08', usedSeconds), extraGrants: [], lock: null }),
  });
  const doc = tab(1, 'https://docs.google.com/');
  const game = tab(2, 'https://scratch.mit.edu/');
  const video = tab(3, 'https://www.youtube.com/watch', true);
  const lesson = tab(4, 'https://www.bbc.co.uk/bitesize/a', true);
  const spentVideo = tab(5, 'https://www.youtube.com/watch', true, 3600);

  expect(tabToCount(doc, [], false)).toBe(doc); // homework: recorded, not charged
  expect(tabToCount(doc, [game], false)).toBe(doc); // a silent game behind homework is free
  expect(tabToCount(doc, [video], false)).toBe(video); // homework in front of a film is a film
  expect(tabToCount(doc, [spentVideo], false)).toBe(doc); // a stopped tab is never charged
  expect(tabToCount(game, [video], false)).toBe(game); // once, not twice
  expect(tabToCount(game, [], true)).toBeNull(); // walked away
  expect(tabToCount(video, [], true)).toBe(video); // watching, hands off
  expect(tabToCount(game, [lesson], true)).toBe(lesson); // listening to a lesson
  expect(tabToCount(null, [video], true)).toBe(video);
  expect(tabToCount(null, [], false)).toBeNull();
});
