// The placeholder server, called in process. These prove the placeholder, not a real store.
import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { Day, type Flag, type LockAway, type Output, type RouteName } from '#contract';
import { days } from './placeholder/days.ts';
import { notAnswered, placeholderServer } from './placeholder/server.ts';

const jo = { role: 'parent', name: 'Jo' } as const, mal = { role: 'parent', name: 'Mal' } as const, nell = { role: 'child', childId: 'nell' } as const, kit = { role: 'child', childId: 'kit' } as const;
const tuesday = '2026-12-15';
const ask = <R extends RouteName>(s: ReturnType<typeof placeholderServer>, me: typeof jo | typeof mal | typeof nell | typeof kit, name: R, body: unknown) => s.call(me, name, body) as Output<R>;

test('every picture comes with the bytes its fingerprint promises', () => {
  const s = placeholderServer();
  for (const d of days) for (const p of d.events.flatMap((e) => e.pictures)) {
    const { base64 } = ask(s, jo, 'picture', { childId: d.childId, pictureId: p.id });
    expect(createHash('sha256').update(Buffer.from(base64, 'base64')).digest('hex')).toBe(p.sha256);
  }
});

test('a child gets their own pictures and nobody else\'s, and cannot use a parent\'s calls', () => {
  const s = placeholderServer();
  expect(ask(s, nell, 'myPicture', { pictureId: 'p-1604' }).picture.id).toBe('p-1604');
  expect(() => s.call(kit, 'myPicture', { pictureId: 'p-1604' })).toThrow('No such picture');
  expect(() => s.call(kit, 'day', { childId: 'nell', localDate: tuesday })).toThrow('Not yours');
  expect(() => s.call(jo, 'myDay', { localDate: tuesday })).toThrow('Not yours');
  expect(() => s.call(jo, 'constructor', {})).toThrow('No such call');
});

test('parent and child see the same day', () => {
  const s = placeholderServer();
  expect(ask(s, jo, 'day', { childId: 'nell', localDate: tuesday })).toEqual(ask(s, nell, 'myDay', { localDate: tuesday }));
});

test('looking is written down once a sitting, for the day opened and no other', () => {
  const s = placeholderServer();
  for (const me of [mal, mal, jo]) s.call(me, 'day', { childId: 'kit', localDate: tuesday });
  expect(ask(s, kit, 'myDay', { localDate: tuesday }).looks.map((l) => l.by)).toEqual(['Mal', 'Jo']);
  expect(ask(s, kit, 'myDay', { localDate: '2026-12-14' }).looks).toEqual([]);
});

test('searching the words is refused until turned on, and then shown to the child', () => {
  const body = { childId: 'nell', words: 'voted', from: '2026-12-14', to: '2026-12-14' };
  expect(() => placeholderServer().call(jo, 'search', body)).toThrow('turned off');
  const s = placeholderServer({ maySearch: true });
  expect(ask(s, jo, 'search', body).length).toBe(8);
  expect(ask(s, nell, 'myDay', { localDate: '2026-12-14' }).looks.map((l) => l.what)).toEqual(['searched']);
});

test('telling twice with one id tells once, and holds the pictures around it', () => {
  const s = placeholderServer();
  const body = { id: 'tell-1', minute: '2026-12-15T18:31:00Z', what: 'someone-was-horrible', pictureId: 'p-1639' };
  const a = ask(s, nell, 'tellParents', body) as Flag;
  expect(ask(s, nell, 'tellParents', body)).toEqual(a);
  const day = ask(s, nell, 'myDay', { localDate: tuesday });
  expect(day.flags.filter((f) => f.id === 'tell-1').length).toBe(1);
  expect(day.holds.at(-1)!.span).toEqual({ deviceId: 'laptop-1', from: '2026-12-15T16:29:00Z', to: '2026-12-15T16:45:00Z' });
});

test('locking away takes every picture of that page in that sitting, leaves a valid day, and leaves only gaps', () => {
  const s = placeholderServer();
  const lock = ask(s, jo, 'lockAway', { id: 'lock-1', childId: 'nell', pictureId: 'p-1604' }) as LockAway;
  expect(lock.pictures).toBe(7);
  const day = Day.parse(s.call(nell, 'myDay', { localDate: tuesday }));
  expect(day.putAway).toBe(7);
  expect(JSON.stringify(day)).not.toContain('rubbish');
  expect(() => s.call(nell, 'myPicture', { pictureId: 'p-1604' })).toThrow('No such picture');
});

test('a correction follows the contract\'s own rules', () => {
  const s = placeholderServer();
  const span = { deviceId: 'laptop-1', from: '2026-12-15T16:16:00Z', to: '2026-12-15T16:22:00Z' };
  const body = { id: 'c-9', childId: 'nell', span, labelId: 'l-3', kind: 'give-back', minutes: 5, appliesOn: tuesday, suggestionShown: null };
  expect(() => s.call(jo, 'correctMinutes', body)).toThrow('homework');
  expect(() => s.call(jo, 'correctMinutes', { ...body, kind: 'take' })).toThrow('turned off');
});

test('calls the placeholder does not answer are refused by name', () => {
  const s = placeholderServer();
  for (const name of ['renewKeep', 'releaseKeep', 'closeLockAway'] as const) { expect(notAnswered).toContain(name); expect(() => s.call(jo, name, {})).toThrow('does not answer ' + name); }
});
