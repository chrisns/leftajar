import { once } from 'node:events';
import { connect } from 'node:net';
import { expect, onTestFinished, test } from 'vitest';
import { putRelease, setUp } from './helpers.ts';

/** One connection, kept open and used again, as Traefik does. fetch() hides that. */
async function connection(origin: string): Promise<(message: string, body?: Buffer) => Promise<string>> {
  const socket = connect(Number(new URL(origin).port), '127.0.0.1');
  onTestFinished(() => { socket.destroy(); });
  let got = '';
  socket.on('data', (chunk: Buffer) => { got += chunk.toString('latin1'); });
  await once(socket, 'connect');
  return async (message, body = Buffer.alloc(0)) => {
    got = '';
    socket.write(`${message} HTTP/1.1\r\nhost: server.test\r\ncontent-type: application/json\r\nauthorization: Bearer made-up\r\ncontent-length: ${body.length}\r\n\r\n`);
    socket.write(body);
    const deadline = Date.now() + 2000;
    while (!got.includes('\r\n\r\n') && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 10));
    return got.split('\r\n')[0]! || 'no answer';
  };
}

test('a body refused unread does not hold up the next call on the same connection', async () => {
  const { origin, publicOrigin } = await setUp();
  for (const size of [30_000, 300_000, 1_000_000, 4_000_000]) {
    const body = Buffer.alloc(size, 'x');
    for (const [server, path, refusal, next] of [
      [origin, '/api/signIn', '400 Bad Request', '/health'], // Too big.
      [origin, '/api/sendMinute', '401 Unauthorized', '/health'], // Nobody we know.
      [publicOrigin, '/update/trial/update.xml', '405 Method Not Allowed', '/update/trial/update.xml'],
    ] as const) {
      const ask = await connection(server);
      const about = `${path}, ${size} bytes`;
      expect(await ask('POST ' + path, body), about).toBe('HTTP/1.1 ' + refusal);
      expect(await ask('GET ' + next), 'after ' + about).toBe(next === '/health' ? 'HTTP/1.1 200 OK' : 'HTTP/1.1 404 Not Found');
    }
  }
});

test('uploads cut off half way do no harm', async () => {
  const { origin } = await setUp(); // It also checks that nothing was reported as our own fault.
  await Promise.all(['/api/signIn', '/api/sendMinute', '/health'].flatMap((path) => [10_000, 1_000_000].map(async (size) => {
    const socket = connect(Number(new URL(origin).port), '127.0.0.1');
    socket.on('error', () => undefined);
    await once(socket, 'connect');
    socket.write(`POST ${path} HTTP/1.1\r\nhost: server.test\r\ncontent-type: application/json\r\ncontent-length: ${size}\r\n\r\n`);
    socket.write(Buffer.alloc(size / 2, 'x'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    socket.destroy();
    await once(socket, 'close');
  })));
  expect((await fetch(origin + '/health')).status).toBe(200);
});

test('asking for a package and leaving at once is not logged as our fault', async () => {
  const { publicOrigin, trial } = await setUp(); // It also checks that nothing was reported as our own fault.
  putRelease(trial, '0.1.0');
  await Promise.all(Array.from({ length: 30 }, async () => {
    const socket = connect(Number(new URL(publicOrigin).port), '127.0.0.1');
    socket.on('error', () => undefined);
    await once(socket, 'connect');
    socket.write('GET /update/trial/leftajar-0.1.0.crx HTTP/1.1\r\nhost: server.test\r\n\r\n');
    socket.destroy();
  }));
  await new Promise((resolve) => setTimeout(resolve, 200));
  // Asking for the headings only leaves the connection fit for the next call.
  const ask = await connection(publicOrigin);
  expect(await ask('HEAD /update/trial/leftajar-0.1.0.crx')).toBe('HTTP/1.1 200 OK');
  expect(await ask('GET /update/trial/leftajar-0.1.0.crx')).toBe('HTTP/1.1 200 OK');
});
