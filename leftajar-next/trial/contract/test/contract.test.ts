import { expect, test, vi } from 'vitest';
import {
  ApiError, createClient, createFetchHandler, describePage, fetchPicture, Gap, isNewer, limits, localDate, mayPicture, MinuteUpload, Page,
  picturePath, tidyCode, Version, type Caller, type Handlers, type PairReply,
} from '../src/index.ts';
import wire from './wire/0.1.0.json' with { type: 'json' };

test('versions compare by number, not as text', () => {
  expect(isNewer('0.10.0', '0.9.0')).toBe(true);
  expect(isNewer('0.9.0', '0.10.0')).toBe(false);
  expect(isNewer('1.0', '1.0.0.0')).toBe(false);
  expect(isNewer('1.0.0.1', '1.0')).toBe(true);
  for (const bad of ['', '1.', '01.2', '1.2.3.4.5', '1.2-beta', '65536.1', '0.0.0']) expect(Version.safeParse(bad).success, bad).toBe(false);
});

test('a day starts at midnight in the household, summer and winter', () => {
  expect(localDate('2027-06-07T23:00:00Z', 'Europe/London')).toBe('2027-06-08');
  expect(localDate('2026-12-08T23:59:59Z', 'Europe/London')).toBe('2026-12-08');
});

test('pages that are never pictured', () => {
  for (const url of [
    'https://www.childline.org.uk/', 'https://CHILDLINE.org.uk./get-support', 'blob:https://www.childline.org.uk/1', 'https://online.natwest.com/x',
    'https://accounts.google.com/v3/signin', 'https://school.example/login', 'https://shop.example/account/sign-in/', 'chrome://newtab/',
    'chrome-extension://abc/day.html', 'file:///home/a.pdf', 'about:blank', 'data:text/html,hello', 'nonsense',
  ]) {
    expect(mayPicture(url, []), url).toBe(false);
    expect(describePage(url, 'Title', []), url).toBeNull();
  }
  for (const url of ['https://notchildline.org.uk/', 'https://childline.org.uk.evil.example/', 'https://en.wikipedia.org/wiki/Login_page', 'https://blog.example/logins']) {
    expect(mayPicture(url, []), url).toBe(true);
  }
});
test('a help site in a frame stops the picture; the hidden sign-in frame in a Google Doc does not', () => {
  const doc = 'https://docs.google.com/document/d/castles/edit';
  expect(mayPicture(doc, ['https://accounts.google.com/RotateCookiesPage', 'about:blank'])).toBe(true);
  expect(mayPicture(doc, ['https://www.childline.org.uk/chat'])).toBe(false);
});
test('no query, fragment or credentials leave the laptop', () => {
  const address = new URL('https://me@a.example/b?q=private#x');
  address.password = crypto.randomUUID();
  expect(describePage(address.href, 'A', [])).toEqual({ url: 'https://a.example/b', title: 'A' });
  expect(Page.safeParse({ url: 'https://a.example/b?q=private', title: 'A' }).success).toBe(false);
});

test('a minute that contradicts itself is refused', () => {
  const minute = wire.laptopSends.sendMinute;
  const [shown, unseen] = minute.windows;
  const refuses = (windows: unknown[], why: RegExp): void => {
    expect(MinuteUpload.safeParse({ ...minute, windows }).error?.message).toMatch(why);
  };
  refuses([unseen], /is a gap/);
  refuses([shown, shown], /share an id/);
  const copies = (count: number, full = '/9j/4AAQ') => Array.from({ length: count }, (_, i) => ({ ...shown, picture: { ...shown!.picture, id: 'p' + i, full } }));
  refuses(copies(limits.picturesInAMinute + 1), /Too many/);
  refuses(copies(5, 'A'.repeat(limits.picture)), /too big together/);
  expect(MinuteUpload.safeParse({ ...minute, windows: copies(limits.picturesInAMinute) }).success).toBe(true);
});
test('a window or gap that was not pictured cannot carry a reason or an address', () => {
  const [shown] = wire.laptopSends.sendMinute.windows;
  const leaky = { pictured: false, source: shown!.source, page: shown!.page, why: 'help site' };
  const parsed = MinuteUpload.parse({ ...wire.laptopSends.sendMinute, windows: [shown, leaky] });
  expect(parsed.windows[1]).toEqual({ pictured: false, source: shown!.source });
  const gap = wire.laptopSends.sendGaps.gaps[0]!;
  for (const reason of ['help-site', 'no-word', 'password']) expect(Gap.safeParse({ ...gap, reason }).success, reason).toBe(false);
  expect(Gap.safeParse({ ...gap, to: gap.from }).success).toBe(false);
});
test('a code typed by hand', () => { expect(tidyCode(' abcd-2345 ')).toBe('ABCD2345'); });

// ---------- A server with no port ----------

const laptop: Caller = { kind: 'laptop', deviceId: 'laptop-1', childId: 'child-1' };
const origin = 'http://test.invalid';
function setUp(some: Partial<Handlers> = {}) {
  const missing = async (): Promise<never> => { throw new Error('Handler not written'); };
  const handlers = new Proxy(some, { get: (target, name) => target[name as keyof Handlers] ?? missing }) as Handlers;
  const onInternalError = vi.fn();
  const fetch = createFetchHandler({
    handlers, onInternalError,
    identify: async ({ headers }) =>
      headers.get('authorization') === 'Bearer laptop' ? laptop : headers.get('cookie') === 'session=parent' ? { kind: 'parent', name: 'Alex' } : null,
    picture: async (id, size) => {
      if (id !== 'mine') throw new ApiError('not-found', 'No such picture');
      return new Uint8Array([0xff, 0xd8, size === 'full' ? 1 : 2]);
    },
  });
  const as = (token: string | null) => createClient({ origin, token, fetch });
  const post = (name: string, body: string, headers: Record<string, string>) => fetch(new Request(`${origin}/api/${name}`, { method: 'POST', body, headers }));
  return { fetch, as, post, onInternalError };
}
const code = (expected: string) => expect.objectContaining({ code: expected });

test('a laptop pairs, then reports as the child it was paired to', async () => {
  const reply: PairReply = { ...wire.serverReplies.pair };
  const { as } = setUp({
    pair: async ({ code: given }) => { if (given !== 'ABCD2345') throw new ApiError('not-found', 'No such code'); return reply; },
    sendMinute: async (minute, { caller }) => { expect([caller.childId, minute.id]).toEqual(['child-1', 'minute-1']); return {}; },
  });
  expect(await as(null)('pair', wire.laptopSends.pair)).toEqual(reply);
  await expect(as(null)('pair', { ...wire.laptopSends.pair, code: 'ZZZZ9999' })).rejects.toEqual(code('not-found'));
  expect(await as('laptop')('sendMinute', MinuteUpload.parse(wire.laptopSends.sendMinute))).toEqual({});
});
test('a laptop cannot act as a parent, nor a parent as a laptop, nor a stranger as either', async () => {
  const { as, post } = setUp();
  await expect(as('laptop')('overview', {})).rejects.toEqual(code('forbidden'));
  await expect(as('wrong')('overview', {})).rejects.toEqual(code('unauthorised'));
  await expect(as(null)('myDay', { localDate: null })).rejects.toEqual(code('unauthorised'));
  expect((await post('myDay', '{"localDate":null}', { cookie: 'session=parent', 'content-type': 'application/json' })).status).toBe(403);
});
test('a parent signs in and the cookie reaches the reply', async () => {
  const { post } = setUp({ signIn: async ({ name }, { replyHeaders }) => { replyHeaders.append('set-cookie', 'session=parent; HttpOnly'); return { name }; } });
  const reply = await post('signIn', '{"name":"Alex","passphrase":"x"}', { 'content-type': 'application/json' });
  expect(reply.headers.get('set-cookie')).toBe('session=parent; HttpOnly');
  expect(reply.headers.get('cache-control')).toBe('private, no-store');
});
test('bad input is refused without repeating it, and a form from another site is refused', async () => {
  const { post, fetch } = setUp();
  const parent = { cookie: 'session=parent', 'content-type': 'application/json' };
  const reply = await post('day', '{"childId":"private words","localDate":null}', parent);
  expect(reply.status).toBe(400);
  expect(await reply.text()).not.toContain('private words');
  expect((await post('overview', 'not json', parent)).status).toBe(400);
  expect((await post('signOut', '{}', { ...parent, 'content-type': 'text/plain' })).status).toBe(400);
  expect((await post('toString', '{}', parent)).status).toBe(404);
  expect((await fetch(new Request(origin + '/api/overview', { headers: parent }))).status).toBe(400);
});
test('pictures come back as pictures, and only to someone known', async () => {
  const { fetch } = setUp();
  const mine = await fetchPicture({ origin, token: 'laptop', fetch }, 'mine', 'small');
  expect(mine.type).toBe('image/jpeg');
  expect([...new Uint8Array(await mine.arrayBuffer())]).toEqual([0xff, 0xd8, 2]);
  await expect(fetchPicture({ origin, token: 'laptop', fetch }, 'theirs', 'full')).rejects.toEqual(code('not-found'));
  expect((await fetch(new Request(origin + picturePath('mine', 'full')))).status).toBe(401);
  expect((await fetch(new Request(origin + '/api/picture/mine/huge', { headers: { cookie: 'session=parent' } }))).status).toBe(404);
});
test('a proxy that is down is worth another try; one that says too big is not', async () => {
  const behind = (status: number) => createClient({ origin, token: null, fetch: async () => new Response('<html>', { status }) });
  await expect(behind(502)('signOut', {})).rejects.toEqual(code('internal'));
  await expect(behind(413)('signOut', {})).rejects.toEqual(code('bad-request'));
});
test('a missing handler or an invalid answer fails loudly', async () => {
  const { as, onInternalError } = setUp({ heartbeat: async () => ({ serverTime: 'yesterday', newestVersion: null, keptDays: 7 }) });
  await expect(as('laptop')('heartbeat', wire.laptopSends.heartbeat)).rejects.toEqual(code('internal'));
  await expect(as('laptop')('myDay', { localDate: null })).rejects.toEqual(code('internal'));
  expect(onInternalError).toHaveBeenCalledTimes(2);
});
