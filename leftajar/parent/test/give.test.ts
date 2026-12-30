// The sheet for more fun, on a made-up page: what a refusal after the gift leaves behind.
import { expect, test, vi } from 'vitest';
import { ApiError, type Call, type ChildControl, type Order } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import type { Host } from '../src/host.ts';
import { giveSheet } from '../src/sheets/give.ts';

vi.spyOn(console, 'warn').mockImplementation(() => undefined);

/** All of today's fun is used. It shuts at 17:00 and it is 16:42, so 30 minutes more do not all fit. The first move of closing time never arrives. */
function page() {
  const rules = structuredClone(exampleRules.juniper);
  rules.nights.other.funCloses = '17:00';
  let at = '2026-12-22T16:42:00Z';
  const orders: Order[] = [];
  const sent: { id: string; kind: string; to?: string }[] = [];
  let moves = 0;
  const call = (async (name: string, input: { id: string; press: { kind: string; minutes?: number; to?: string }; minutes: number }) => {
    if (name === 'answerAsk') { // home makes the gift's id
      sent.push({ id: 'home-made', kind: 'give' });
      orders.push({ id: 'home-made', by: 'Alex', at, what: { kind: 'give', day: '2026-12-22', minutes: input.minutes } });
      return {};
    }
    const { id, press } = input;
    sent.push({ id, ...press });
    if (press.kind === 'give') orders.push({ id, by: 'Alex', at, what: { kind: 'give', day: '2026-12-22', minutes: press.minutes! } });
    else {
      moves += 1;
      if (moves === 1) throw new Error('no reply');
      if (Date.parse(press.to!) <= Date.parse(at)) throw new ApiError('bad-request', 'That time has passed');
      orders.push({ id, by: 'Alex', at, what: { kind: 'fun-until', from: at, to: press.to! } });
    }
    return {};
  }) as unknown as Call;
  const control = (): ChildControl => ({ childId: 'juniper', day: '2026-12-22', rules: [rules], used: { day: '2026-12-22', funSeconds: exampleRules.juniper.days.holiday.funMinutes * 60, trustSeconds: 0 }, asks: [], unseenFlags: [], laptops: [], orders: orders.map((order) => ({ order, laptops: [] })) });
  const host = {
    call, sheets: { draw: () => undefined }, now: () => at, timeZone: () => 'Europe/London', me: () => 'Alex',
    child: () => ({ childId: 'juniper', name: 'Juniper', laptops: [], control: control() }), refresh: async () => undefined,
    signedOut: () => undefined, gave: () => undefined, // NP4's, so that the two patches can be joined
  } as unknown as Host;
  return { host, sent, later: (time: string) => { at = time; } };
}
/** Fun is moved, the reply is lost, and by the next try that time has gone by. */
async function refusedAfterTheGift(askId?: string) {
  const { host, sent, later } = page();
  const sheet = giveSheet(host, 'juniper', { minutes: 30, ...(askId ? { askId } : {}) });
  sheet.tap!('later', 'yes');
  expect(await sheet.press()).toBe(false);
  expect(sheet.sender!.state).toBe('lost');
  later('2026-12-22T19:00:00Z');
  expect(await sheet.sender!.again()).toBe(false);
  expect(sheet.sender!.state).toBe('refused');
  return { sheet, sent };
}
const gifts = (sent: { kind: string }[]) => sent.filter((s) => s.kind === 'give').length;

test.each([['a gift', undefined], ['a yes to an ask', 'ask-1']])('after %s, pressing again when the closing time was refused moves it, and does not give twice', async (_, askId) => {
  const { sheet, sent } = await refusedAfterTheGift(askId);
  const [body, words] = [sheet.body().text, sheet.main()!.words];
  expect(await sheet.press()).toBe(true);
  expect(gifts(sent)).toBe(1);
  expect(body).toContain('30 min given. It will not be given again.');
  expect(words).toBe('Move fun to 19:30');
  const moved = sent.at(-1)!;
  expect(moved.kind).toBe('fun-until');
  expect(moved.to).toBe('2026-12-22T19:30:00.000Z'); // the 30 given, counted once, from the time it is now
});

test('and left where it was, pressing again sends nothing', async () => {
  const { sheet, sent } = await refusedAfterTheGift();
  sheet.tap!('later', '');
  const before = sent.length;
  expect(sheet.main()!.words).toBe('Done');
  expect(await sheet.press()).toBe(true);
  expect(sent.length).toBe(before);
});
