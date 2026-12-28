import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createServer as createSecureServer } from 'node:https';
import type { AddressInfo, Server } from 'node:net';
import { afterAll, expect, onTestFinished, test } from 'vitest';
import { makeCertificates } from './certificates.ts';

// the check in deploy/outside-check.sh, which emails a parent by going quiet.
const made = makeCertificates({ fresh: 80, thirteenDays: 13, runOut: -1 });
afterAll(made.remove);

async function port(server: Server): Promise<number> {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  onTestFinished(() => { server.close(); });
  return (server.address() as AddressInfo).port;
}

async function check(certificate: keyof typeof made.named, health = 200, said = 'ok'): Promise<{ pings: number; status: number | null }> {
  let pings = 0;
  const watcher = await port(createServer((_request, response) => { pings += 1; response.end(); }));
  const home = await port(createSecureServer(made.named[certificate], (request, response) => {
    response.writeHead(request.url === '/health' ? health : 404).end(said);
  }));
  const script = new URL('../../deploy/outside-check.sh', import.meta.url).pathname;
  const child = spawn('sh', [script], { stdio: 'ignore', env: {
    PATH: process.env.PATH, HOST: 'localhost', PORT: String(home), PING: `http://127.0.0.1:${watcher}/ping`, CURL_CA_BUNDLE: made.caFile,
  } });
  onTestFinished(() => { child.kill(); });
  const [status] = await once(child, 'exit') as [number | null];
  return { pings, status };
}

test('the outside check pings once while home answers with a certificate that has weeks left', async () => {
  expect(await check('fresh')).toEqual({ pings: 1, status: 0 });
});

test.each(['runOut', 'thirteenDays'] as const)('US5: the outside check stays quiet, so a parent is told: %s', async (certificate) => {
  const { pings, status } = await check(certificate);
  expect(pings).toBe(0);
  expect(status).not.toBe(0);
});

test('the outside check stays quiet when home says something is wrong', async () => {
  expect((await check('fresh', 503)).pings).toBe(0);
  expect((await check('fresh', 200, 'Some other page')).pings).toBe(0);
});
