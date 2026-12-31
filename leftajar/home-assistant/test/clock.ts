import { readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BrowserContext, Worker } from 'playwright';

/**
 * One made-up clock for the family server in its container and for the extension in its browser. It says what we want, runs as fast as we want,
 * and can be moved on. It never goes back.
 *
 * Nothing in the server or the extension knows of it. A few lines are put in front of the built files, in the copies made for the test.
 * Home Assistant's own clock, and Chromium's for certificates and cookies, stay the real one.
 */
export type Setting = { /** The real moment it was set. */ real: number; /** What it said then. */ made: number; /** Made-up seconds in a real one. */ rate: number };
const said = ({ real, made, rate }: Setting, now: number): number => Math.round(made + (now - real) * rate);

/** Before the server's own program. A long wait there is one that a laptop is held for, or the hourly clean-up, so it runs at our pace too. */
const forServer = `import { readFileSync } from 'node:fs';
const [realNow, realTimeout, realInterval] = [Date.now, setTimeout, setInterval];
let [clock, readAt] = [null, 0];
const setting = () => {
  if (realNow() - readAt > 10) {
    // Through Docker's shared folder the file is gone for a moment while a new one takes its place. The last one is good until then.
    try { clock = JSON.parse(readFileSync(new URL('./server/clock.json', import.meta.url), 'utf8')); readAt = realNow(); } catch (error) { if (!clock) throw error; }
  }
  return clock;
};
Date.now = () => { const { real, made, rate } = setting(); return Math.round(made + (realNow() - real) * rate); };
const pace = (ms) => (ms >= 1000 ? ms / setting().rate : ms);
globalThis.setTimeout = (run, ms, ...more) => realTimeout(run, pace(ms), ...more);
globalThis.setInterval = (run, ms, ...more) => realInterval(run, pace(ms), ...more);
`;

/** Before each script of the extension. first: the setting when it was built. A page of ours is given a newer one before it runs; the rest hear of it from storage. */
const forLaptop = (first: Setting): string => `{
const realNow = Date.now.bind(Date);
let clock = globalThis.madeUpClock ?? ${JSON.stringify(first)};
const at = ({ real, made, rate }, now) => Math.round(made + (now - real) * rate);
Date.now = () => at(clock, realNow());
const began = Date.now();
performance.now = () => Date.now() - began;
const alarms = globalThis.chrome?.alarms;
if (!alarms) {
  const take = (next) => { if (next && next.real > clock.real) clock = next; };
  globalThis.chrome?.storage?.local.get('madeUpClock').then((s) => take(s.madeUpClock));
  globalThis.chrome?.storage?.onChanged.addListener((c) => take(c.madeUpClock?.newValue));
} else {
  const [create, get, getAll] = [alarms.create, alarms.get, alarms.getAll].map((f) => f.bind(alarms));
  const periods = new Map();
  const toReal = (made) => clock.real + (made - clock.made) / clock.rate;
  const shown = (a) => a && { name: a.name, scheduledTime: at(clock, a.scheduledTime), ...(periods.has(a.name) && { periodInMinutes: periods.get(a.name) }) };
  alarms.create = (name, { when, periodInMinutes }) => {
    if (periodInMinutes) periods.set(name, periodInMinutes); else periods.delete(name);
    return create(name, { when: Math.max(realNow() + 1, when === undefined ? realNow() + periodInMinutes * 60000 / clock.rate : toReal(when)), ...(periodInMinutes && { periodInMinutes: periodInMinutes / clock.rate }) });
  };
  alarms.get = async (name) => shown(await get(name));
  alarms.getAll = async () => (await getAll()).map(shown);
  globalThis.setMadeUpClock = async (next) => {
    const due = (await getAll()).map(shown);
    clock = next;
    await Promise.all([chrome.storage.local.set({ madeUpClock: next }), ...due.map((a) => alarms.create(a.name, { when: a.scheduledTime, ...(a.periodInMinutes && { periodInMinutes: a.periodInMinutes }) }))]);
  };
  // Nobody is at this computer, and Chrome would say so.
  chrome.idle.queryState = async () => (await chrome.storage.session.get('madeUpIdle')).madeUpIdle ?? 'active';
}
}
`;

export class Clock {
  #setting: Setting;
  #server: string | null = null;
  #laptop: { context: BrowserContext; worker: () => Promise<Worker> } | null = null;
  constructor(start: string) { this.#setting = { real: Date.now(), made: Date.parse(start), rate: 1 }; }
  now(): number { return said(this.#setting, Date.now()); }

  /** directory: the integration, where Home Assistant will find it. Before its server starts. */
  inServer(directory: string): void {
    this.#server = join(directory, 'server/clock.json');
    this.#write();
    const start = join(directory, 'run.mjs');
    writeFileSync(start, forServer + readFileSync(start, 'utf8'));
  }
  /** directory: the built extension. profile: Chromium's own. Before Chromium opens them, each time. */
  inExtension(directory: string, profile: string): void {
    // Chromium keeps the worker's script, and would start it with the clock of the day before.
    rmSync(join(profile, 'Default/Service Worker'), { recursive: true, force: true });
    for (const file of readdirSync(directory).filter((name) => name.endsWith('.js'))) {
      const path = join(directory, file);
      const code = readFileSync(path, 'utf8').replace(/^\/\/ made-up clock\n[\s\S]*?\n\/\/ end\n/, '');
      writeFileSync(path, `// made-up clock\n${forLaptop(this.#setting)}\n// end\n${code}`);
    }
  }
  async inBrowser(context: BrowserContext, worker: () => Promise<Worker>): Promise<void> {
    this.#laptop = { context, worker };
    await this.#set({});
  }
  /** The laptop is shut. The server's clock goes on. */
  laptopShut(): void { this.#laptop = null; }

  /** Made-up seconds in a real one, from now. */
  pace(rate: number): Promise<void> { return this.#set({ rate }); }
  /** On to a later moment, with nothing in between: to a laptop it is as if its lid had been shut. */
  jump(to: string): Promise<void> {
    if (Date.parse(to) < this.now()) throw new Error(`It is past ${to} already: ${new Date(this.now()).toISOString()}`);
    return this.#set({ made: Date.parse(to) });
  }
  async #set(change: Partial<Setting>): Promise<void> {
    const real = Date.now();
    this.#setting = { ...this.#setting, real, made: said(this.#setting, real), ...change };
    this.#write();
    if (!this.#laptop) return;
    const { context, worker } = this.#laptop;
    await Promise.all([
      worker().then((w) => w.evaluate((next) => (globalThis as unknown as { setMadeUpClock: (s: object) => Promise<void> }).setMadeUpClock(next), this.#setting)),
      context.addInitScript((next) => { const all = globalThis as { madeUpClock?: { real: number } }; if (!all.madeUpClock || all.madeUpClock.real < next.real) all.madeUpClock = next; }, this.#setting),
    ]);
  }
  /** In one step, so that the server never reads half of it. */
  #write(): void {
    if (!this.#server) return;
    writeFileSync(this.#server + '.new', JSON.stringify(this.#setting));
    renameSync(this.#server + '.new', this.#server);
  }
}
