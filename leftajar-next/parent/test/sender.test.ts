import { expect, test, vi } from 'vitest';
import { ApiError } from '@leftajar-next/contract';
import { createSender } from '../src/sender.ts';

vi.spyOn(console, 'warn').mockImplementation(() => undefined);
const make = () => createSender(() => undefined, () => undefined);

test('a second tap while the first is on its way does nothing', async () => {
  let done = (): void => undefined;
  const sent: string[] = [];
  const sender = make();
  const first = sender.start([() => { sent.push('a'); return new Promise<void>((r) => { done = r; }); }]);
  expect(await sender.start([async () => { sent.push('b'); }])).toBe(false);
  done();
  expect(await first).toBe(true);
  expect(sent).toEqual(['a']);
});
test('after a lost reply only the same steps go again, from the one that failed', async () => {
  const sent: string[] = [];
  let works = false;
  const sender = make();
  await sender.start([async () => { sent.push('answer'); }, async () => { sent.push('correct'); if (!works) throw new Error('no reply'); }]);
  expect(sender.state).toBe('lost');
  expect(await sender.start([async () => { sent.push('other'); }])).toBe(false);
  works = true;
  expect(await sender.again()).toBe(true);
  expect(sent).toEqual(['answer', 'correct', 'correct']);
  expect(sender.state).toBe('idle');
});
test('a refusal did nothing, so another choice may be made', async () => {
  const sender = make();
  await sender.start([async () => { throw new ApiError('conflict', 'Somebody else was first'); }]);
  expect([sender.state, sender.why]).toEqual(['refused', 'Home would not do this: Somebody else was first']);
  expect(await sender.again()).toBe(false);
  expect(await sender.start([async () => undefined])).toBe(true);
});
