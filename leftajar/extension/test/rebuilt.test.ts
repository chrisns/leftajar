import { expect, it } from 'vitest';
import { pixels, setUp } from '../../server/test/helpers.ts';
import { homework, Laptop } from './laptop.ts';

// The real server, its database and our worker. Its disk dies and it starts again, empty, with the same household file.
type Server = Awaited<ReturnType<typeof setUp>>;
const kept = async (server: Server, childId: string): Promise<string[]> =>
  (await (await server.parent()).call('day', { childId, localDate: null })).laptops.flatMap((l) => l.minutes.map((m) => m.id));

it.each([['the same child', 'juniper'], ['the other child', 'rowan']])('joins a rebuilt server as %s', async (_, childId) => {
  const l = new Laptop();
  l.chrome.capture = async () => pixels('whole').toString('base64'); // the real server wants a JPEG
  l.shrink = async () => pixels('small').toString('base64');
  let server = await setUp();
  Object.assign(l.server, { fetch: async (request: Request) => {
    server.clock.now = l.time;
    return fetch(server.origin + new URL(request.url).pathname, { method: request.method, headers: request.headers, body: await request.text() });
  } });
  const join = async (as: string): Promise<string> => {
    server.clock.now = l.time;
    const { code } = await (await server.parent()).call('makePairingCode', { childId: as });
    expect(await l.chrome.join({ code })).toEqual({ ok: true });
    await l.worker.settled();
    return l.saved.joined!.deviceId;
  };
  l.chrome.open(homework);
  l.boot();
  const place = await join('juniper');
  l.online = false;
  await l.pass(20);
  l.online = true;
  server = await setUp();
  await l.pass(1);
  expect(l.saved.refused).toBe(true);
  const waited = [...l.shelf.minutes.keys()];
  expect(waited.length).toBeGreaterThanOrEqual(20);

  const again = await join(childId);
  await l.pass(2);
  const arrived = { juniper: await kept(server, 'juniper'), rowan: await kept(server, 'rowan') };
  const old = { juniper: arrived.juniper.filter((id) => waited.includes(id)).length, rowan: arrived.rowan.filter((id) => waited.includes(id)).length };
  expect({ samePlace: again === place, ...old }).toEqual(childId === 'juniper' ? { samePlace: true, juniper: waited.length, rowan: 0 } : { samePlace: false, juniper: 0, rowan: 0 });
  expect(arrived[childId as keyof typeof arrived].length).toBeGreaterThan(0);
  expect(l.shelf.minutes.size).toBe(0);
});
