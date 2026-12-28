import { request, type IncomingMessage } from 'node:http';
import { duplexPair } from 'node:stream';
import { createClient, type FetchHandler } from '@prototype/contract';
import { expect, onTestFinished, test, vi } from 'vitest';
import { createHttpServer } from '../src/http.ts';
import { homeAutomationNotifier } from '../src/index.ts';
import { command, heartbeat, juniper, origin, setUp, settle } from './helpers.ts';

/** Node's real HTTP parser on both ends of an in-memory pipe: no port is opened. */
function connect(fetch: FetchHandler, checkHost = false) {
  const onInternalError = vi.fn();
  const http = createHttpServer({ fetch, origin, checkHost, onInternalError });
  onTestFinished(() => { expect(onInternalError).not.toHaveBeenCalled(); });
  return (method: string, path: string, headers: Record<string, string>, body?: string) => {
    const [ours, theirs] = duplexPair();
    http.emit('connection', theirs);
    const outgoing = request({ method, path, headers: { host: 'test.invalid', ...headers }, createConnection: () => ours as never });
    const response = new Promise<IncomingMessage>((resolve, reject) => { outgoing.on('response', resolve).on('error', reject); });
    outgoing.end(body);
    return { response, /** A real socket closes at both ends; this pipe has to be told. */
      hangUp: () => { outgoing.destroy(); ours.destroy(); theirs.destroy(); } };
  };
}
const read = async (incoming: IncomingMessage): Promise<string> => {
  let text = '';
  for await (const chunk of incoming) text += String(chunk);
  return text;
};

test('the contract client works through real HTTP framing', async () => {
  const { server, laptop } = setUp();
  const send = connect(server.fetch);
  const { token } = await laptop(juniper);
  const call = createClient({
    origin, token,
    fetch: async (r) => {
      const incoming = await send(r.method, new URL(r.url).pathname, Object.fromEntries(r.headers), await r.text()).response;
      return new Response(await read(incoming), { status: incoming.statusCode! });
    },
  });
  expect((await call('sync', heartbeat({ policyVersion: 0 }))).policy?.childId).toBe(juniper);
  const health = await send('GET', '/health', {}).response;
  expect(await read(health)).toBe('{"ok":true}');
});

test('hanging up reaches a held sync and a live stream', async () => {
  const { server, laptop, as, parentToken } = setUp();
  const signals: AbortSignal[] = [];
  const send = connect((r) => { signals.push(r.signal); return server.fetch(r); });
  const { token } = await laptop(juniper);
  const headers = { authorization: 'Bearer ' + token };
  const held = send('POST', '/api/sync', headers, JSON.stringify(heartbeat({ waitSeconds: 25 })));
  held.response.catch(() => null);
  const live = send('GET', '/live', headers);
  const stream = (await live.response)[Symbol.asyncIterator]();
  expect(String((await stream.next()).value)).toContain('event: news');
  await settle();
  held.hangUp();
  live.hangUp();
  await stream.next().catch(() => null);
  await vi.waitFor(() => { expect(signals.map((s) => s.aborted)).toEqual([true, true]); });
  await as(await parentToken())('sendCommand', command({ type: 'unlock' }));
  expect((await as(token)('sync', heartbeat({ waitSeconds: 25 }))).commands).toHaveLength(1);
});

test('development answers only to its own name', async () => {
  const { server } = setUp();
  const send = connect(server.fetch, true);
  expect((await send('GET', '/health', {}).response).statusCode).toBe(200);
  expect((await send('GET', '/health', { host: 'evil.example' }).response).statusCode).toBe(421);
});

test('a path that looks like another host stays a path', async () => {
  const { server } = setUp();
  const response = await connect(server.fetch)('GET', '//evil.example/health', {}).response;
  expect(response.statusCode).toBe(404);
});

test('home automation adapter: the request it makes, against a stand-in', async () => {
  const fetch = vi.fn(async (_url: string, _init: RequestInit) => new Response('[]'));
  const notifier = homeAutomationNotifier({ origin: 'http://automation.example', token: 't', service: 'family_phone', fetch });
  await notifier.send({ kind: 'request', childName: 'Juniper', wants: 'site' });
  const [url, init] = fetch.mock.calls[0]!;
  expect(url).toBe('http://automation.example/api/services/notify/family_phone');
  expect(JSON.parse(String(init.body))).toEqual({ title: 'Leftajar', message: 'Juniper is asking for a site' });
  fetch.mockResolvedValueOnce(new Response('', { status: 401 }));
  await expect(notifier.send({ kind: 'enrolment-guessing' })).rejects.toThrow('401');
  expect(() => homeAutomationNotifier({ origin: 'x', token: 't', service: '../x', fetch })).toThrow();
});
