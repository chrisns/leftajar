import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { expect, test } from 'vitest';
import {
  ApiError, createClient, createFetchHandler, type AddedHandlers, type Caller, type Handlers, type Input,
} from '../src/index.ts';
import * as v01 from '../src/v01.ts';

type Wire = { laptopSends: Record<string, unknown>; serverReplies: Record<string, never> };
const wire = JSON.parse(readFileSync(new URL('wire/0.2.0.json', import.meta.url), 'utf8')) as Wire;
const laptop: Caller = { kind: 'laptop', deviceId: 'laptop-1', childId: 'child-1' };
const origin = 'http://home.test';

/** Everything answers with the sample, unless a test says otherwise. */
function server(own: Partial<AddedHandlers> = {}) {
  const sample = <T>(more: object): T => new Proxy(more, {
    get: (given, name) => Reflect.get(given, name) as unknown ?? (async () => wire.serverReplies[String(name)] ?? {}),
  }) as T;
  const options = {
    handlers: sample<Handlers>({}), onInternalError: (error: unknown) => { throw error; }, picture: async () => new Uint8Array(),
    identify: async (request: Request): Promise<Caller | null> => (request.headers.get('authorization') === 'Bearer laptop' ? laptop
      : request.headers.get('cookie') === 'parent' ? { kind: 'parent', name: 'Alex' } : null),
  };
  return { older: v01.createFetchHandler(options), joined: createFetchHandler({ ...options, addedHandlers: sample<AddedHandlers>(own) }) };
}
const refused = (code: string) => expect.objectContaining({ code });

test('a 0.1 laptop does all it ever did against a 0.2 server', async () => {
  const call = v01.createClient({ origin, token: 'laptop', fetch: server().joined });
  const old = JSON.parse(readFileSync(new URL('wire/0.1.0.json', import.meta.url), 'utf8')) as Wire;
  for (const name of ['heartbeat', 'sendMinute', 'sendGaps', 'myDay', 'pair'] as const) {
    expect(await call(name, old.laptopSends[name] as never), name).toEqual(wire.serverReplies[name]);
  }
});
test('a 0.2 laptop on a 0.1 server is told not-found, and can still send pictures and be updated', async () => {
  const call = createClient({ origin, token: 'laptop', fetch: server().older });
  await expect(call('checkIn', wire.laptopSends['checkIn'] as Input<'checkIn'>)).rejects.toEqual(refused('not-found'));
  expect(await call('heartbeat', wire.laptopSends['heartbeat'] as Input<'heartbeat'>)).toEqual(wire.serverReplies['heartbeat']);
  expect(await call('sendMinute', wire.laptopSends['sendMinute'] as Input<'sendMinute'>)).toEqual({});
});
test('the token says which laptop it is, and the wrong caller is refused', async () => {
  const seen: unknown[] = [];
  const { joined } = server({ async ask(_, { caller }) { seen.push(caller); return {}; } });
  await createClient({ origin, token: 'laptop', fetch: joined })('ask', wire.laptopSends['ask'] as Input<'ask'>);
  expect(seen).toEqual([laptop]);
  await expect(createClient({ origin, token: 'laptop', fetch: joined })('control', {})).rejects.toEqual(refused('forbidden'));
  await expect(createClient({ origin, token: 'wrong', fetch: joined })('myRules', {})).rejects.toEqual(refused('unauthorised'));
  const post = (headers: Record<string, string>) => joined(new Request(origin + '/api/myRules', { method: 'POST', body: '{}', headers }));
  expect((await post({ cookie: 'parent', 'content-type': 'application/json' })).status).toBe(403);
  expect((await post({ cookie: 'parent', 'content-type': 'text/plain' })).status).toBe(400);
});
test('a handler\'s own refusal reaches the caller', async () => {
  const { joined } = server({ async ask() { throw new ApiError('conflict', 'Already asked'); } });
  await expect(createClient({ origin, token: 'laptop', fetch: joined })('ask', wire.laptopSends['ask'] as Input<'ask'>)).rejects.toEqual(refused('conflict'));
});
test('an order from a newer server does not hide the others', async () => {
  const { orders, ...rest } = wire.serverReplies['checkIn'] as unknown as { orders: object[] };
  // As a newer server would send it. Ours would not let it out, so it is put on the wire by hand.
  const newer = async (): Promise<Response> => Response.json({ ...rest, orders: [{ id: 'order-new', by: 'Alex', at: '2026-12-08T17:00:00Z', what: { kind: 'sing-a-song' } }, ...orders] });
  const reply = await createClient({ origin, token: 'laptop', fetch: newer })('checkIn', wire.laptopSends['checkIn'] as Input<'checkIn'>);
  expect(reply.orders[0]).toEqual({ id: 'order-new', by: null, at: null, what: null });
  expect(reply.orders.slice(1)).toEqual(orders);
});
test('a long time away does not block the queue', async () => {
  const used = Array.from({ length: 21 }, (_, i) => ({ day: `2026-12-${String(i + 1).padStart(2, '0')}`, funSeconds: 60, trustSeconds: 0 }));
  const { joined } = server({ async sendCounted() { return { used }; } });
  expect(await createClient({ origin, token: 'laptop', fetch: joined })('sendCounted', wire.laptopSends['sendCounted'] as Input<'sendCounted'>)).toEqual({ used });
});
test('both copies of zod may run in an extension, and the contract bundles for one', async () => {
  expect((await import('zod')).config().jitless).toBe(true);
  const theirs = await import(new URL('../../../leftajar/node_modules/zod/index.js', import.meta.url).href) as { config: () => { jitless?: boolean } };
  expect(theirs.config().jitless).toBe(true);
  const { errors } = await build({ entryPoints: [new URL('../src/index.ts', import.meta.url).pathname], bundle: true, platform: 'browser', format: 'iife', write: false, logLevel: 'silent' });
  expect(errors).toEqual([]);
});
