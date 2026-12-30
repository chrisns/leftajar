// Guessing a passphrase: how slow it is, and who has to wait. The hashing is done for real each time, see vitest.config.ts.
import { expect, test } from 'vitest';
import { all } from '../src/db.ts';
import { minute, passphrase, setUp } from './helpers.ts';

test('ten wrong passphrases, even at once, then a wait; the other parent is not locked out', async () => {
  const { post, clock } = await setUp();
  const wrong = await Promise.all(Array.from({ length: 14 }, () => post('signIn', { name: 'Alex', passphrase: 'wrong' }).then((r) => r.status)));
  expect(wrong.sort()).toEqual([...Array(10).fill(401), ...Array(4).fill(429)]);
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(429);
  expect((await post('signIn', { name: 'Nobody', passphrase })).status).toBe(401);
  expect((await post('signIn', { name: 'Sam', passphrase })).status).toBe(200);
  clock.now += 11 * minute;
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(200);
});

test('a stranger cannot tell which names are parents', { timeout: 60_000 }, async () => {
  const { post } = await setUp();
  const tries = async (name: string): Promise<number[]> => {
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) statuses.push((await post('signIn', { name, passphrase: 'wrong wrong wrong' })).status);
    return statuses;
  };
  // Made-up names must not share a limit: once ten were used up, the next would answer differently from a parent's.
  for (let i = 0; i < 10; i++) await post('signIn', { name: 'nobody' + i, passphrase: 'wrong wrong wrong' });
  const [real, madeUp] = [await tries('Alex'), await tries('Zed')];
  expect(madeUp).toEqual(real);
  expect((await post('signIn', { name: 'aLEX', passphrase: 'wrong wrong wrong' })).status).toBe(429);
});

test('a stranger cannot lock out a parent on a browser they have used before', { timeout: 60_000 }, async () => {
  const { post } = await setUp();
  const first = await post('signIn', { name: 'Alex', passphrase });
  const known = first.headers.getSetCookie()[1]!;
  expect(known).toMatch(/^__Host-leftajar-known=[\w-]+; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Strict$/);
  const cookie = known.split(';')[0]!;
  for (let i = 0; i < 11; i++) await post('signIn', { name: 'Alex', passphrase: 'wrong wrong wrong' });
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(429); // a browser nobody has seen
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie })).status).toBe(200);
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie: cookie.slice(0, -3) + 'AAA' })).status).toBe(429);
  // It lets nobody in by itself, helps with no other name, and has a limit too.
  expect((await post('overview', {}, { cookie })).status).toBe(401);
  for (let i = 0; i < 11; i++) await post('signIn', { name: 'Sam', passphrase: 'wrong wrong wrong' });
  expect((await post('signIn', { name: 'Sam', passphrase }, { cookie })).status).toBe(429);
  const wrong: number[] = [];
  for (let i = 0; i < 11; i++) wrong.push((await post('signIn', { name: 'Alex', passphrase: 'wrong wrong wrong' }, { cookie })).status);
  expect(wrong).toEqual([...Array(10).fill(401), 429]);
});

test('a try refused because home is busy is not counted', async () => {
  const { post } = await setUp();
  const crowd = Array.from({ length: 50 }, (_, i) => post('signIn', { name: 'nobody' + i, passphrase: 'wrong wrong wrong' }).then((r) => r.status));
  await new Promise((resolve) => setTimeout(resolve, 100)); // Not one more than fifty can wait, and each takes a tenth of a second.
  const busy = await Promise.all(Array.from({ length: 70 }, () => post('signIn', { name: 'Sam', passphrase }).then(async (r) => [r.status, ((await r.json()) as { error?: { message: string } }).error?.message])));
  expect(busy.filter(([, said]) => String(said).startsWith('Too many people')).length).toBeGreaterThan(20);
  expect((await Promise.all(crowd)).every((status) => status === 401)).toBe(true);
  expect((await post('signIn', { name: 'Sam', passphrase })).status).toBe(200);
}, 60_000);

test("a wait is no longer than ten minutes when home's clock is put right", async () => {
  const { post, clock } = await setUp();
  for (let i = 0; i < 10; i++) await post('signIn', { name: 'Alex', passphrase: 'wrong wrong wrong' });
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(429);
  clock.now -= 60 * minute;
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(200);
});

test('a used browser has one count however its memory is spelt, and another used browser has its own', async () => {
  const { post } = await setUp();
  const used = async () => (await post('signIn', { name: 'Alex', passphrase })).headers.getSetCookie()[1]!.split(';')[0]!;
  const [phone, tablet] = [await used(), await used()];
  // One letter too many is not a whole byte, so it is dropped: another spelling of the very same bytes.
  const respelt = phone + 'A';
  const bytes = (text: string) => Buffer.from(text.split('=')[1]!, 'base64url').toString('hex');
  expect(bytes(respelt)).toBe(bytes(phone));
  for (let i = 0; i < 10; i++) await post('signIn', { name: 'Alex', passphrase: 'wrong wrong wrong' }, { cookie: phone });
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie: phone })).status).toBe(429);
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie: respelt })).status).toBe(429);
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie: tablet })).status).toBe(200);
});
