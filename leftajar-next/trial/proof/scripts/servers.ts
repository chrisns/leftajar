import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { join } from 'node:path';

export const root = new URL('../../', import.meta.url).pathname;
const { PATH = '', HOME = '' } = process.env;

/** The same three files and the same page that go in the image. */
export function buildServers(): void {
  for (const [command, ...args] of [['npm', 'run', '--silent', 'build', '-w', '@leftajar/server'], [process.execPath, 'parent/scripts/build.ts']] as [string, ...string[]][]) {
    const done = spawnSync(command, args, { cwd: root, encoding: 'utf8' });
    if (done.status !== 0) throw new Error('Building failed: ' + done.stdout + done.stderr);
  }
}

/** A made-up family with one child, and what the family server needs to know about them. Returns its settings and the passphrase. */
export function pretendFamily(directory: string): { settings: Record<string, string>; passphrase: string } {
  const passphrase = randomBytes(12).toString('base64url');
  const admin = (args: string[], input = ''): string => {
    const done = spawnSync(process.execPath, [root + 'server/dist/admin.mjs', ...args], { input, encoding: 'utf8', env: { PATH } });
    if (done.status !== 0) throw new Error('admin.mjs failed: ' + done.stderr);
    return done.stdout.trim();
  };
  const household = join(directory, 'household.json');
  writeFileSync(household, JSON.stringify({
    timeZone: 'Europe/London', keptDays: 7, parents: [{ name: 'Alex', passphraseHash: admin(['passphrase'], passphrase + '\n') }],
    children: [{ childId: 'pretend', name: 'Juniper', updates: 'trial' }],
  }, null, 2));
  return { passphrase, settings: { LEFTAJAR_HOUSEHOLD: household, LEFTAJAR_PICTURE_KEY: admin(['new-key']) } };
}

export async function freePort(): Promise<number> {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;
  server.close();
  await once(server, 'close');
  return port;
}

/** One of the built programs, as a process of its own with only the settings it is given. */
export class Program {
  output = '';
  #child: ChildProcess | null = null;
  readonly #file: string;
  readonly #settings: Record<string, string>;
  constructor(name: 'family' | 'updates', settings: Record<string, string>) {
    this.#file = `${root}server/dist/${name}.mjs`;
    this.#settings = settings;
  }
  async start(): Promise<void> {
    const child = this.#child = spawn(process.execPath, [this.#file], { env: { PATH, HOME, ...this.#settings } });
    let ready = false;
    for (const stream of [child.stdout!, child.stderr!]) stream.on('data', (chunk: Buffer) => { this.output += chunk.toString(); ready ||= / server on /.test(chunk.toString()); });
    const end = Date.now() + 10_000;
    while (!ready) {
      if (child.exitCode !== null || Date.now() > end) throw new Error('Did not start: ' + this.output);
      await new Promise((done) => { setTimeout(done, 20); });
    }
  }
  async stop(signal: 'SIGTERM' | 'SIGKILL'): Promise<void> {
    const child = this.#child;
    if (!child || child.exitCode !== null || child.signalCode !== null) return;
    const gone = once(child, 'exit');
    child.kill(signal);
    await gone;
  }
}
