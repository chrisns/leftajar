import { expect, test } from 'vitest';
import { findInDay } from '../src/index.ts';
import { at, claim, dayOf, type Taken } from './made-up.ts';

const start = '2026-12-08T16:00:00Z';
const page = (host: string, title: string) => ({ url: 'https://' + host + '/', title });
const show = (n: number, p: { url: string; title: string }): Taken => ({ at: at(start, n), show: [{ id: 'p' + n, page: p }] });
const facts = [0, 10, 20, 30, 40].map((n) => show(n, page('facts.example', 'Volcano facts')));
const game = Array.from({ length: 120 }, (_, i) => show(60 + i, page('blockgames.example', 'Block Battle Royale')));
const ids = game.map((_, i) => 'p' + (60 + i));

test.each([['said to be for school', true], ['nobody said', false]])('the longest sitting is never the one left off the list: %s', (_name, said) => {
  const claims = said ? [...[0, 10, 20, 30, 40].map((n) => claim('for-school', at(start, n), at(start, n + 1), 'volcano', 'c' + n)), claim('for-school', at(start, 60), at(start, 180), 'volcano', 'game')] : [];
  const { toLookAt, notShown } = findInDay(dayOf([...facts, ...game], { claims }));
  const row = toLookAt.find((r) => r.kind === (said ? 'said-school' : 'nobody-said') && r.pictureIds.includes('p100'));
  expect(row?.pictureIds).toEqual(ids);
  expect(notShown).toMatchObject([{ rows: 1 }]);
  const kind = toLookAt.filter((r) => r.kind === row!.kind);
  expect(kind).toHaveLength(5);
  expect(kind.map((r) => r.from)).toEqual(kind.map((r) => r.from).sort());
  // What was left off is still somewhere.
  const shown = new Set(toLookAt.flatMap((r) => r.pictureIds));
  expect([0, 10, 20, 30, 40].filter((n) => !shown.has('p' + n))).toEqual([]);
});
