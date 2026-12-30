import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, expect, onTestFinished, test } from 'vitest';
import { buildServers, freePort, pretendFamily, Program } from '../scripts/servers.ts';

const cleanly = { wasRunning: true, code: 0, signal: null };
beforeAll(() => { buildServers(); }, 60_000);

function temporary(): string {
  const directory = mkdtempSync(join(tmpdir(), 'leftajar-servers-'));
  onTestFinished(() => { rmSync(directory, { recursive: true, force: true }); });
  return directory;
}
async function started(name: 'family' | 'updates', settings: Record<string, string>): Promise<Program> {
  const program = new Program(name, settings);
  onTestFinished(async () => { await program.stop('SIGKILL'); });
  await program.start();
  return program;
}
/** The real update server. `fault` is a line of code run inside it first, to make it stop badly. */
async function updates(fault = ''): Promise<Program> {
  const port = String(await freePort());
  return started('updates', {
    LEFTAJAR_UPDATE_ORIGIN: 'http://127.0.0.1:' + port, LEFTAJAR_PORT: port, LEFTAJAR_RELEASE_DIR: temporary(),
    NODE_OPTIONS: '--import=data:text/javascript,' + encodeURIComponent(fault),
  });
}

test('both built servers stop cleanly', async () => {
  const work = temporary();
  const port = String(await freePort());
  const [data, live] = [join(work, 'data'), join(work, 'live')];
  mkdirSync(live);
  const family = await started('family', {
    ...pretendFamily(work).settings, LEFTAJAR_ORIGIN: 'http://127.0.0.1:' + port, LEFTAJAR_PORT: port, LEFTAJAR_DATA_DIR: data, LEFTAJAR_RELEASE_DIR: live,
    LEFTAJAR_PARENT_DIR: new URL('../../parent/dist', import.meta.url).pathname,
  });
  expect(await family.stop('SIGTERM')).toEqual(cleanly);
  expect(await (await updates()).stop('SIGTERM')).toEqual(cleanly);
});

test('a server that stops badly is not called clean', async () => {
  const wrongCode = await updates("process.on('SIGTERM', () => process.exit(3))");
  expect(await wrongCode.stop('SIGTERM')).toEqual({ wasRunning: true, code: 3, signal: null });

  const alreadyGone = await updates();
  await alreadyGone.stop('SIGKILL');
  expect(await alreadyGone.stop('SIGTERM')).toEqual({ wasRunning: false, code: null, signal: 'SIGKILL' });

  const neverGoes = await updates('setInterval(() => undefined, 1000)');
  expect(await neverGoes.stop('SIGTERM', 500)).toEqual({ wasRunning: true, code: null, signal: 'SIGKILL' });
});
