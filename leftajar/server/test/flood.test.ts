import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { Agent, request } from 'node:http';
import { connect, type Socket } from 'node:net';
import { join } from 'node:path';
import { expect, onTestFinished, test } from 'vitest';
import { household, listen, parentPage, passphrase, putRelease, temporary } from './helpers.ts';

// a stranger floods the real programs. Made-up data, and nothing leaves this computer.

/** The real program, in a process of its own, so that it can crash and be weighed. */
async function run(name: string, env: Record<string, string>) {
  const child = spawn(process.execPath, [new URL(`../src/${name}.ts`, import.meta.url).pathname], { env: { PATH: process.env['PATH'], LEFTAJAR_PORT: '0', ...env } });
  onTestFinished(() => { child.kill('SIGKILL'); });
  let output = '';
  child.stdout.on('data', (chunk: Buffer) => { output += chunk.toString(); });
  child.stderr.on('data', (chunk: Buffer) => { output += chunk.toString(); });
  await expect.poll(() => output, { timeout: 10_000 }).toMatch(/ on 127\.0\.0\.1:\d+ /);
  return { child, port: Number(/127\.0\.0\.1:(\d+)/.exec(output)![1]), said: () => output };
}
function family() {
  const home = join(temporary(), 'household.json');
  writeFileSync(home, JSON.stringify(household));
  return run('family-main', {
    LEFTAJAR_ORIGIN: 'http://localhost:8080', LEFTAJAR_DATA_DIR: temporary(), LEFTAJAR_RELEASE_DIR: temporary(), LEFTAJAR_PARENT_DIR: parentPage(),
    LEFTAJAR_HOUSEHOLD: home, LEFTAJAR_PICTURE_KEY: randomBytes(32).toString('base64'),
  });
}

/** Stands where Traefik stands: every caller shares the same few connections to the server, used again and again. */
function proxy(port: number): Promise<string> {
  const agent = new Agent({ keepAlive: true, maxSockets: 4 });
  onTestFinished(() => { agent.destroy(); });
  return listen(async (incoming) => {
    const { pathname } = new URL(incoming.url);
    const body = Buffer.from(await incoming.arrayBuffer());
    const headers: Record<string, string> = { ...Object.fromEntries(incoming.headers), 'content-length': String(body.length) };
    delete headers['connection'];
    delete headers['transfer-encoding'];
    return new Promise<Response>((resolve) => {
      const failed = (): void => { resolve(new Response(null, { status: 502 })); };
      const onward = request({ port, host: '127.0.0.1', method: incoming.method, path: pathname, headers, agent, signal: AbortSignal.timeout(4000) }, (reply) => {
        reply.resume();
        reply.on('error', failed);
        reply.on('end', () => { resolve(new Response(null, { status: reply.statusCode! })); });
      });
      onward.on('error', failed);
      onward.end(body);
    });
  }, () => undefined);
}

test('US1: 200 big posts from a stranger, and a parent behind the same proxy is still answered', { timeout: 60_000 }, async () => {
  const server = await family();
  const origin = await proxy(server.port);
  const reply = await fetch(`http://127.0.0.1:${server.port}/api/signIn`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Alex', passphrase }) });
  const cookie = reply.headers.get('set-cookie')!.split(';')[0]!;
  const overview = async (): Promise<{ status: number; ms: number }> => {
    const from = Date.now();
    const answer = await fetch(origin + '/api/overview', { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(10_000) })
      .catch(() => ({ status: 0 }));
    return { status: answer.status, ms: Date.now() - from };
  };
  expect((await overview()).status).toBe(200);

  const posts = [30_000, 100_000, 300_000, 1_000_000, 4_000_000].flatMap((size) => ['/api/signIn', '/api/sendMinute']
    .flatMap((path) => Array.from({ length: 20 }, () => ({ path, body: Buffer.alloc(size, 'x') }))));
  expect(posts).toHaveLength(200);
  let flooding = true;
  const statuses = new Set<number>();
  const stranger = async (): Promise<void> => {
    for (let post = posts.pop(); post; post = posts.pop()) {
      const answer = await fetch(origin + post.path, { method: 'POST', body: post.body, headers: { 'content-type': 'application/json', authorization: 'Bearer made-up' }, signal: AbortSignal.timeout(5000) })
        .catch(() => ({ status: 0 }));
      statuses.add(answer.status);
    }
  };
  const seen: { status: number; ms: number }[] = [];
  const parent = async (): Promise<void> => {
    // Far more often than the once a second of the test plan, so a short flood cannot slip between two looks.
    do {
      const look = await overview();
      seen.push(look);
      if (look.status !== 200 || look.ms > 2000) posts.length = 0; // Enough seen. Stop, and say so below.
      await new Promise((resolve) => setTimeout(resolve, 20));
    } while (flooding);
  };
  const flood = Promise.all(Array.from({ length: 10 }, stranger)).finally(() => { flooding = false; });
  await Promise.all([flood, parent()]);

  expect(seen.filter((look) => look.status !== 200 || look.ms > 2000)).toEqual([]);
  // Too big for signing in, and nobody we know for a minute of pictures.
  expect([...statuses].sort()).toEqual([400, 401]);
});

test('US2: 200 posts cut off half way, and it is still the same process', { timeout: 60_000 }, async () => {
  const server = await family();
  const origin = `http://127.0.0.1:${server.port}`;
  const cut = async (i: number): Promise<void> => {
    const socket = connect(server.port, '127.0.0.1');
    socket.on('error', () => undefined);
    await once(socket, 'connect');
    const path = ['/api/signIn', '/api/sendMinute', '/health'][i % 3]!;
    socket.write(`POST ${path} HTTP/1.1\r\nhost: server.test\r\ncontent-type: application/json\r\ncontent-length: 10000\r\n\r\n${'x'.repeat(5000)}`);
    await new Promise((resolve) => setTimeout(resolve, 100));
    socket.destroy();
  };
  // Twenty at a time: a Mac turns away more than 128 new callers at once, which is not what is tried here.
  for (let from = 0; from < 200; from += 20) await Promise.all(Array.from({ length: 20 }, (_, i) => cut(from + i)));
  // Long enough for the server to notice the last of them.
  await new Promise((resolve) => setTimeout(resolve, 500));

  expect(server.said()).not.toMatch(/Internal error/);
  expect(server.child.exitCode).toBeNull();
  // Nothing here would start it again, so an answer comes from the same process.
  expect((await fetch(origin + '/health')).status).toBe(200);
});

/** deploy/updates.yaml gives the public server this much, and Kubernetes kills it at more. */
const updatesLimit = 192 * 1024 * 1024;

test('US3: 200 slow downloads of a package do not take the update server past its memory limit', { timeout: 90_000 }, async () => {
  const releaseDir = temporary();
  // The package was about 170 kB on 23 December 2026. This is far more than that, to leave it room to grow.
  const crx = putRelease(join(releaseDir, 'trial'), '0.1.0', {}, Buffer.concat([Buffer.from('Cr24'), Buffer.from([3, 0, 0, 0]), randomBytes(1_000_000)]));
  const server = await run('updates-main', { LEFTAJAR_UPDATE_ORIGIN: 'http://localhost:8081', LEFTAJAR_RELEASE_DIR: releaseDir });
  const weight = (): number => Number(execFileSync('ps', ['-o', 'rss=', '-p', String(server.child.pid)], { encoding: 'utf8' })) * 1024;

  const downloads: Socket[] = [];
  const ask = async (): Promise<void> => {
    const socket: Socket = connect(server.port, '127.0.0.1');
    onTestFinished(() => { socket.destroy(); });
    await once(socket, 'connect');
    socket.pause(); // Asks, and then does not listen.
    downloads.push(socket);
  };
  // Twenty at a time: a Mac turns away more than 128 new callers at once, which is not what is tried here.
  for (let i = 0; i < 10; i += 1) {
    await Promise.all(Array.from({ length: 20 }, ask));
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  // All connected first, so that they all ask at once.
  for (const socket of downloads) socket.write('GET /update/trial/leftajar-0.1.0.crx HTTP/1.1\r\nhost: server.test\r\nconnection: close\r\n\r\n');
  let most = 0;
  for (let i = 0; i < 20; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    most = Math.max(most, weight());
  }
  expect(most).toBeGreaterThan(0); // Or it was never weighed.
  expect(most).toBeLessThan(updatesLimit);
  expect((await fetch(`http://127.0.0.1:${server.port}/health`, { signal: AbortSignal.timeout(2000) })).status).toBe(200);

  // Half give up half way, which is no fault of ours. The others still get the whole package in the end.
  for (const socket of downloads.splice(0, 100)) socket.destroy();
  const whole = await Promise.all(downloads.map(async (socket) => {
    const got: Buffer[] = [];
    socket.on('data', (chunk: Buffer) => { got.push(chunk); });
    socket.resume();
    await once(socket, 'end');
    return Buffer.concat(got).subarray(-crx.length).equals(crx);
  }));
  expect(whole).toEqual(Array.from({ length: 100 }, () => true));
  expect(server.said()).not.toMatch(/Internal error/);
  expect(server.child.exitCode).toBeNull();
});
