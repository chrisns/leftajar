import { afterEach, expect, test, vi } from 'vitest';
import { command, heartbeat, juniper, localDate, origin, rowan, setUp, settle, start, tab, timeGrant } from './helpers.ts';

afterEach(() => { vi.useRealTimers(); });
const fakeTimers = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance'] });
const message = { type: 'message', text: 'Tea is ready' } as const;
/** Has it answered yet? */
function watch<T>(promise: Promise<T>) {
  const state = { answered: false };
  promise.then(() => { state.answered = true; }, () => { state.answered = true; });
  return state;
}

test('sends the policy only when the laptop is behind or ahead', async () => {
  const { laptop } = setUp();
  const { call } = await laptop(juniper);
  expect((await call('sync', heartbeat({ policyVersion: 0 }))).policy?.version).toBe(1);
  expect((await call('sync', heartbeat())).policy).toBeNull();
  // Ahead happens if the server was restored from a backup.
  expect((await call('sync', heartbeat({ policyVersion: 9 }))).policy?.version).toBe(1);
});

test('holds for 25 seconds with no news, then answers with the time it answered', async () => {
  const { laptop, clock } = setUp();
  const { call } = await laptop(juniper);
  fakeTimers();
  const held = call('sync', heartbeat({ waitSeconds: 25 }));
  const state = watch(held);
  await settle();
  await vi.advanceTimersByTimeAsync(24_900);
  await settle();
  expect(state.answered).toBe(false);
  clock.now += 25_000;
  await vi.advanceTimersByTimeAsync(200);
  await settle();
  expect(state.answered).toBe(true);
  expect(await held).toMatchObject({ policy: null, commands: [], serverTime: new Date(start + 25_000).toISOString() });
});

test('a command or a new policy ends the hold at once, for that child only', async () => {
  const { laptop, as, parentToken } = setUp();
  const parent = as(await parentToken());
  const one = await laptop(juniper);
  const other = await laptop(rowan);
  const otherHeld = watch(other.call('sync', heartbeat({ waitSeconds: 25 })));
  const held = one.call('sync', heartbeat({ waitSeconds: 25 }));
  await settle();
  const { commandIds } = await parent('sendCommand', command(message));
  expect((await held).commands.map((c) => c.id)).toEqual(commandIds);

  const acks = [{ commandId: commandIds[0]!, at: new Date(start).toISOString(), status: 'done' as const, detail: null }];
  const next = one.call('sync', heartbeat({ waitSeconds: 25, acks }));
  await settle();
  await parent('sendCommand', command({ type: 'grant', grant: timeGrant('g') }));
  expect((await next).policy?.grants).toHaveLength(1);
  await settle();
  expect(otherHeld.answered).toBe(false);
});

test('commands repeat until acknowledged, without making sync spin', async () => {
  const { laptop, as, parentToken } = setUp();
  const { call } = await laptop(juniper);
  await as(await parentToken())('sendCommand', command(message));
  fakeTimers();
  expect((await call('sync', heartbeat({ waitSeconds: 25 }))).commands).toHaveLength(1);
  const again = call('sync', heartbeat({ waitSeconds: 25 }));
  const state = watch(again);
  await settle();
  await vi.advanceTimersByTimeAsync(4000);
  await settle();
  expect(state.answered).toBe(false);
  await vi.advanceTimersByTimeAsync(1100);
  const { commands } = await again;
  expect(commands).toHaveLength(1);
  const ack = { commandId: commands[0]!.id, at: new Date(start).toISOString(), status: 'done' as const, detail: null };
  expect((await call('sync', heartbeat({ acks: [ack, { ...ack, commandId: 'unknown' }] }))).commands).toEqual([]);
});

test('a laptop cannot acknowledge for another', async () => {
  const { laptop, as, parentToken } = setUp();
  const one = await laptop(juniper);
  const two = await laptop(rowan);
  const { commandIds } = await as(await parentToken())('sendCommand', command({ type: 'lock', until: null, note: null }));
  await two.call('sync', heartbeat({ acks: [{ commandId: commandIds[0]!, at: new Date(start).toISOString(), status: 'done', detail: null }] }));
  expect((await one.call('sync', heartbeat())).commands).toHaveLength(1);
});

test('lock then unlock in the same moment keep their order', async () => {
  const { laptop, as, parentToken } = setUp();
  const { call } = await laptop(juniper);
  const parent = as(await parentToken());
  await parent('sendCommand', command({ type: 'lock', until: null, note: null }));
  await parent('sendCommand', command({ type: 'unlock' }));
  const { commands } = await call('sync', heartbeat());
  expect(commands.map((c) => c.body.type)).toEqual(['lock', 'unlock']);
  expect(Date.parse(commands[1]!.issuedAt)).toBeGreaterThan(Date.parse(commands[0]!.issuedAt));
});

test('a second sync frees the first, hanging up frees the hold, and closing frees everyone', async () => {
  const { laptop, as, parentToken, close } = setUp();
  const { call } = await laptop(juniper);
  const first = call('sync', heartbeat({ waitSeconds: 25 }));
  await settle();
  const hangUp = new AbortController();
  const second = call('sync', heartbeat({ waitSeconds: 25 }), hangUp.signal);
  expect((await first).commands).toEqual([]);
  await settle();
  hangUp.abort();
  await second.catch(() => null);
  // Nobody received this answer, so a command sent now must go out on the very next sync.
  await as(await parentToken())('sendCommand', command(message));
  expect((await call('sync', heartbeat({ waitSeconds: 25 }))).commands).toHaveLength(1);
  const { call: other } = await laptop(rowan);
  const third = other('sync', heartbeat({ waitSeconds: 25 }));
  await settle();
  await close();
  await third;
});

test('leisure adds up over laptops, never falls, and stays within a day', async () => {
  const { laptop, as, parentToken } = setUp();
  const one = await laptop(juniper);
  const two = await laptop(juniper);
  const used = (seconds: number) => heartbeat({ leisureHere: { localDate, seconds } });
  await one.call('sync', used(600));
  await one.call('sync', used(60)); // A late copy of an earlier heartbeat.
  expect((await two.call('sync', used(300))).leisureElsewhere).toEqual({ localDate, seconds: 600 });
  const parent = as(await parentToken());
  expect((await parent('overview', {})).children[0]).toMatchObject({ leisureToday: { localDate, seconds: 900 }, leisureAllowanceSeconds: 3600 });
  await one.call('sync', used(86_400));
  expect((await parent('overview', {})).children[0]!.leisureToday.seconds).toBe(86_400);
  expect((await one.call('sync', heartbeat({ leisureHere: { localDate: '2026-12-09', seconds: 0 } }))).leisureElsewhere.seconds).toBe(0);
});

test('a help site never reaches the overview or an acknowledgement', async () => {
  const { laptop, as, parentToken } = setUp();
  const { call } = await laptop(juniper);
  const parent = as(await parentToken());
  await call('sync', heartbeat({ tab: tab('https://scratch.mit.edu/') }));
  expect((await parent('overview', {})).children[0]!.devices[0]!.tab?.url).toBe('https://scratch.mit.edu/');
  await call('sync', heartbeat({ tab: tab('https://www.childline.org.uk/get-support/') }));
  expect((await parent('overview', {})).children[0]!.devices[0]!.tab).toBeNull();
});

test('/live says news and nothing else, and needs a token', async () => {
  const { server, laptop, as, parentToken } = setUp();
  const { token } = await laptop(juniper);
  const open = (headers: Record<string, string>) => server.fetch(new Request(origin + '/live', { headers }));
  expect((await open({})).status).toBe(401);
  const response = await open({ authorization: 'Bearer ' + token });
  expect(response.headers.get('content-type')).toBe('text/event-stream');
  const reader = response.body!.getReader();
  const read = async () => new TextDecoder().decode((await reader.read()).value);
  expect(await read()).toBe('event: news\ndata: {}\n\n');
  const next = read();
  await as(await parentToken())('sendCommand', command(message));
  expect(await next).toBe('event: news\ndata: {}\n\n');
  await reader.cancel();
});

test('/live closes when a parent signs out, and when the server stops', async () => {
  const { server, parentToken, post, close } = setUp();
  const open = async (token: string) => {
    const reader = (await server.fetch(new Request(origin + '/live', { headers: { authorization: 'Bearer ' + token } }))).body!.getReader();
    await reader.read();
    return reader;
  };
  fakeTimers();
  const token = await parentToken();
  const signedOut = await open(token);
  const stillHere = await open(await parentToken('Sam'));
  await post('/auth/sign-out', {}, token);
  await vi.advanceTimersByTimeAsync(20_000);
  expect((await signedOut.read()).done).toBe(true);
  expect(new TextDecoder().decode((await stillHere.read()).value)).toBe(': still here\n\n');
  await close();
  expect((await stillHere.read()).done).toBe(true);
});
