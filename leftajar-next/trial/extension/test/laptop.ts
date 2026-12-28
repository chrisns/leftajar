import { vi } from 'vitest';
import type { Saved } from '../src/state.ts';
import { startWorker } from '../src/worker.ts';
import { FakeChrome } from './fake-chrome.ts';
import { MemoryShelf } from './memory-shelf.ts';
import { TestServer } from './server.ts';

export const homework = 'https://docs.google.com/document/d/castles/edit';
export const help = 'https://www.childline.org.uk/get-support/';

/** A laptop, a child and a server, with a clock the test moves. */
export class Laptop {
  /** The real time, and the server's. */
  time = Date.parse('2026-12-08T17:00:00Z');
  /** How wrong this laptop's own clock is. */
  wrongBy = 0;
  readonly now = (): number => this.time + this.wrongBy;
  readonly chrome = new FakeChrome(this.now);
  readonly server = new TestServer(() => this.time);
  shelf = new MemoryShelf();
  online = true;
  /** What the limits say of a restart. */
  quiet: () => Promise<boolean> = async () => true;
  became: string[] = [];
  worker!: ReturnType<typeof startWorker>;
  constructor() { vi.stubGlobal('chrome', this.chrome.api); }

  boot(): void {
    this.worker = startWorker({
      now: this.now, steady: () => this.time, wait: async (ms) => { this.time += ms; }, shelf: this.shelf, shrink: async () => '/9j/AAAA',
      quiet: () => this.quiet(), becomes: async (deviceId) => { this.became.push(deviceId); },
      fetch: async (request) => { if (!this.online) throw new TypeError('Failed to fetch'); return this.server.fetch(request); },
    });
  }
  async joined(): Promise<this> {
    this.boot();
    const reply = await this.chrome.join();
    if (reply === 'ignored' || !reply.ok) throw new Error('Did not join: ' + JSON.stringify(reply));
    await this.pass(0.05); // past the alarm set when the worker first started, which comes too soon and is ignored
    return this;
  }
  /** Time passing with the laptop awake: the alarm fires whenever it is due. */
  async pass(minutes: number, { kill = false } = {}): Promise<void> {
    const end = this.now() + minutes * 60_000;
    while (this.chrome.alarm && this.chrome.alarm.scheduledTime <= end) {
      this.time = Math.max(this.time, this.chrome.alarm.scheduledTime - this.wrongBy);
      if (kill) { this.chrome.killWorker(); this.boot(); }
      await this.ring();
    }
    this.time = Math.max(this.time, end - this.wrongBy);
  }
  async ring(): Promise<void> {
    if (!this.chrome.alarm) throw new Error('No alarm is set');
    this.chrome.alarm.scheduledTime += 60_000;
    this.chrome.events.onAlarm.emit({ name: this.chrome.alarm.name });
    await this.worker.settled();
  }
  /** Asleep: nothing runs. On waking Chrome fires a missed alarm once and starts a fresh minute. */
  async sleep(minutes: number): Promise<void> {
    this.time += minutes * 60_000;
    this.chrome.alarm!.scheduledTime = this.now();
    await this.ring();
  }
  get saved(): Saved { return this.chrome.local.kept as Saved; }
  get gaps(): string[] {
    return [...this.server.gaps.values()].map((g) => `${g.reason} ${Math.round((Date.parse(g.to) - Date.parse(g.from)) / 60_000)}`);
  }
}
