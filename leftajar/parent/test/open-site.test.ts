import { expect, test } from 'vitest';
import type { Input } from '@leftajar/contract';
import type { Host } from '../src/host.ts';
import { openSiteSheet } from '../src/sheets/open-site.ts';
import { endOfDay } from '../src/fun.ts';
import { now, pretendHousehold, today } from './control-household.ts';

/** Opens a made-up site after these taps, and says until when. */
async function until(childId: 'juniper' | 'rowan', ...taps: [string, string][]): Promise<string> {
  const home = pretendHousehold();
  const sent: Input<'press'>[] = [];
  const child = (id: string) => ({ childId: id, name: id, laptops: [], control: home.control(id) });
  const host = { child, now: () => now, timeZone: () => 'Europe/London', refresh: async () => undefined, signedOut: () => undefined, sheets: { draw: () => undefined },
    call: async (_: string, input: Input<'press'>) => { sent.push(input); return {}; } } as unknown as Host;
  const sheet = openSiteSheet(host, childId);
  sheet.typed!('site', 'https://set-by-school.example/');
  for (const [what, value] of taps) sheet.tap!(what, value);
  await sheet.press!();
  const { press } = sent[0]!;
  return press.kind === 'open-site' ? press.to : press.kind;
}
const hour = new Date(Date.parse(now) + 3_600_000).toISOString();
const wholeDay = endOfDay(today, 'Europe/London');

test('homework starts on one hour, so that a set game is not free all day, unless a parent chose the length', async () => {
  expect(await until('juniper', ['as', 'school'])).toBe(hour);
  expect(await until('juniper', ['length', 'today'], ['as', 'school'])).toBe(wholeDay);
  expect(await until('juniper', ['as', 'school'], ['length', 'today'])).toBe(wholeDay);
  expect(await until('juniper', ['as', 'just-play'])).toBe(wholeDay);
  expect(await until('juniper', ['as', 'school'], ['as', 'either'])).toBe(wholeDay);
});
test('a child who must ask for every site keeps homework for the day: an hour would shut it', async () => expect(await until('rowan', ['as', 'school'])).toBe(wholeDay));
