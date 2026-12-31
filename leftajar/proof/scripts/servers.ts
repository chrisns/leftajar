import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { join } from 'node:path';
import type { Browser, Page } from 'playwright';
import { signedInAs, withLogins } from '../../parent/test/real-server.ts';
import { parentsPage, prepare } from '../../parent/test/rig.ts';
import { serve } from '../../parent/test/serve.ts';

export const root = new URL('../../', import.meta.url).pathname;
const { PATH = '', HOME = '' } = process.env;

/** Where the built servers are. */
export const built = { servers: root + 'server/dist' };
/** The same three files that go into Home Assistant. apart: in a directory of its own, for one that runs beside another that builds them too. */
export function buildServers(apart: string | null = null): void {
  if (apart) built.servers = apart;
  const done = spawnSync('npm', ['run', '--silent', 'build', '-w', '@leftajar/server', '--', '--outdir=' + built.servers], { cwd: root, encoding: 'utf8' });
  if (done.status !== 0) throw new Error('Building failed: ' + done.stdout + done.stderr);
}

/** A made-up family with one parent and one child, and what the family server needs to know about them. */
export function pretendFamily(directory: string, timeZone = 'Europe/London'): Record<string, string> {
  const key = spawnSync(process.execPath, [built.servers + '/admin.mjs', 'new-key'], { encoding: 'utf8', env: { PATH } });
  if (key.status !== 0) throw new Error('admin.mjs failed: ' + key.stderr);
  const household = join(directory, 'household.json');
  writeFileSync(household, JSON.stringify({ timeZone, keptDays: 7, parents: [{ name: 'Alex' }], children: [{ childId: 'pretend', name: 'Juniper', updates: 'trial' }] }, null, 2));
  return { LEFTAJAR_HOUSEHOLD: household, LEFTAJAR_PICTURE_KEY: key.stdout.trim(), LEFTAJAR_INSIDE_TOKEN: randomUUID() };
}

/** The parents' page in a pretend Home Assistant, in front of the family server, which may be dead. Alex has signed in there. The real one is in home-assistant/test/. */
export async function parentsWay(family: string, settings: Record<string, string>, browser: Browser, timeZone: string): Promise<{ phone: Page; close: () => void }> {
  const { origin, close } = await serve([await parentsPage()], withLogins(settings['LEFTAJAR_INSIDE_TOKEN']!, async (request) => {
    const { pathname, search } = new URL(request.url);
    return fetch(new Request(family + pathname + search, request)).catch(() => Response.json({ error: { code: 'not_running', message: 'Leftajar is not running' } }, { status: 503 }));
  }));
  const context = await browser.newContext({ baseURL: `${origin}/leftajar?zone=${encodeURIComponent(timeZone)}`, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: 'en-GB', reducedMotion: 'reduce', ...signedInAs('Alex') });
  await prepare(context);
  const phone = await context.newPage();
  phone.setDefaultTimeout(15_000);
  return { phone, close };
}
export { to } from '../../parent/test/rig.ts';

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
