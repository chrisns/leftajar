import { once } from 'node:events';
import type { IncomingMessage } from 'node:http';
import { createServer } from 'node:https';
import type { AddressInfo } from 'node:net';
import { getCACertificates, setDefaultCACertificates } from 'node:tls';
import { afterAll, beforeAll, expect, it, onTestFinished } from 'vitest';
import { makeCertificates, type Certificate } from '../../server/test/certificates.ts';
import { homework, Laptop } from './laptop.ts';

// a real TLS handshake between the laptop's code and home. Node refuses a bad certificate where Chrome
// would, and both give the code under test the same thing, a TypeError. It does not test Chrome's own judgement.
const made = makeCertificates({ thirteenDays: 13, runOut: -1 });
const trusted = getCACertificates('default');
beforeAll(() => { setDefaultCACertificates([...trusted, made.ca]); });
afterAll(() => { setDefaultCACertificates(trusted); made.remove(); });

async function home(arrive: (request: Request) => Promise<Response>, certificate: Certificate): Promise<(request: Request) => Promise<Response>> {
  const server = createServer(certificate, (incoming: IncomingMessage, outgoing) => {
    void (async () => {
      const chunks: Buffer[] = [];
      for await (const chunk of incoming) chunks.push(chunk as Buffer);
      const headers = Object.entries(incoming.headers).filter((entry): entry is [string, string] => typeof entry[1] === 'string');
      const reply = await arrive(new Request('https://home.test' + incoming.url, {
        method: incoming.method!, headers, ...(chunks.length ? { body: Buffer.concat(chunks) } : {}),
      }));
      outgoing.writeHead(reply.status, Object.fromEntries(reply.headers)).end(Buffer.from(await reply.arrayBuffer()));
    })();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  onTestFinished(() => { server.closeAllConnections(); server.close(); });
  const origin = 'https://localhost:' + (server.address() as AddressInfo).port;
  return async (request) => fetch(origin + new URL(request.url).pathname, {
    method: request.method, headers: request.headers, ...(request.method === 'POST' ? { body: await request.text() } : {}),
  });
}

it('US5: keeps every picture while the certificate has run out, and sends them once it is renewed', async () => {
  const l = await new Laptop().joined();
  // The road from the laptop to home, which this test puts a real connection in.
  const road = l.server as { fetch: (request: Request) => Promise<Response> };
  const arrive = l.server.fetch;
  const runOut = await home(arrive, made.named.runOut);
  // Renewed with only 13 days on it: short, but good, so the laptop must use it.
  const renewed = await home(arrive, made.named.thirteenDays);

  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  const beats = l.server.heartbeats.length;
  const refusals: unknown[] = [];
  road.fetch = async (request) => runOut(request).catch((error: unknown) => { refusals.push(error); throw error; });
  const from = l.time;
  await l.pass(30, { kill: true });
  expect(refusals.length).toBeGreaterThan(0);
  for (const error of refusals) expect(error).toMatchObject({ name: 'TypeError', cause: { code: 'CERT_HAS_EXPIRED' } });
  expect(l.server.minutes).toHaveLength(before);
  expect(l.server.heartbeats).toHaveLength(beats);

  // It can also run out between hearing from home and sending: then it is the pictures themselves that are refused.
  const before2 = refusals.length;
  let tried = 0;
  road.fetch = async (request) => {
    if (!request.url.endsWith('/api/sendMinute')) return renewed(request);
    tried += 1;
    return runOut(request).catch((error: unknown) => { refusals.push(error); throw error; });
  };
  await l.pass(5);
  expect(tried).toBeGreaterThan(0);
  expect(refusals.length).toBe(before2 + tried);
  expect(l.server.minutes).toHaveLength(before);

  road.fetch = renewed;
  await l.pass(3);
  const arrived = new Set(l.server.minutes.map((m) => Math.floor((Date.parse(m.at) - from) / 60_000)));
  for (let minute = 0; minute < 35; minute += 1) expect(arrived, 'minute ' + minute).toContain(minute);
  // Nothing given up on the way: a lost picture would be told to home as one of these.
  expect([...l.server.gaps.values()].filter((gap) => gap.reason === 'no-room' || gap.reason === 'failed')).toEqual([]);
  expect(await l.shelf.count(l.saved.joined!.deviceId)).toBeLessThanOrEqual(1);
}, 60_000);
