import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { join } from 'node:path';

export const root = new URL('../../', import.meta.url).pathname;
const { PATH = '', HOME = '' } = process.env;

/** Where the built servers are, and the built pages. */
export const built = { servers: root + 'server/dist', pages: root + 'parent/dist' };
/** The same three files and the same page that go in the image. apart: in a directory of its own, for one that runs beside another that builds them too. */
export function buildServers(apart: string | null = null): void {
  if (apart) Object.assign(built, { servers: join(apart, 'servers'), pages: join(apart, 'pages') });
  for (const [command, ...args] of [['npm', 'run', '--silent', 'build', '-w', '@leftajar/server', '--', '--outdir=' + built.servers], [process.execPath, 'parent/scripts/build.ts', built.pages]] as [string, ...string[]][]) {
    const done = spawnSync(command, args, { cwd: root, encoding: 'utf8' });
    if (done.status !== 0) throw new Error('Building failed: ' + done.stdout + done.stderr);
  }
}

/** A made-up family with one child, and what the family server needs to know about them. Returns its settings and the passphrase. */
export function pretendFamily(directory: string, timeZone = 'Europe/London'): { settings: Record<string, string>; passphrase: string } {
  const passphrase = randomBytes(12).toString('base64url');
  const admin = (args: string[], input = ''): string => {
    const done = spawnSync(process.execPath, [built.servers + '/admin.mjs', ...args], { input, encoding: 'utf8', env: { PATH } });
    if (done.status !== 0) throw new Error('admin.mjs failed: ' + done.stderr);
    return done.stdout.trim();
  };
  const household = join(directory, 'household.json');
  writeFileSync(household, JSON.stringify({
    timeZone, keptDays: 7, parents: [{ name: 'Alex', passphraseHash: admin(['passphrase'], passphrase + '\n') }],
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

export interface Stopped { wasRunning: boolean; code: number | null; signal: NodeJS.Signals | null }
export const stoppedCleanly: Stopped = { wasRunning: true, code: 0, signal: null };

/** One of the built programs, as a process of its own with only the settings it is given. */
export class Program {
  output = '';
  #child: ChildProcess | null = null;
  readonly #file: string;
  readonly #settings: Record<string, string>;
  constructor(name: 'family' | 'updates', settings: Record<string, string>) {
    this.#file = `${built.servers}/${name}.mjs`;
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
  /** What became of it. One that will not go is killed after `patience`, so it shows as SIGKILL and not as a proof that never ends. */
  async stop(signal: 'SIGTERM' | 'SIGKILL', patience = 10_000): Promise<Stopped> {
    const child = this.#child;
    const wasRunning = child !== null && child.exitCode === null && child.signalCode === null;
    if (wasRunning) {
      const gone = once(child, 'exit');
      child.kill(signal);
      const late = setTimeout(() => { child.kill('SIGKILL'); }, patience);
      await gone;
      clearTimeout(late);
    }
    return { wasRunning, code: child?.exitCode ?? null, signal: child?.signalCode ?? null };
  }
}
