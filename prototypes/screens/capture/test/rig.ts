import { vi } from 'vitest';
import type { Acknowledgement, CaptureRules, UploadMinute } from '#contract';
import type { Outcome } from '../src/minute.ts';
import type { Head, LastNew, QueuedMinute, Shelf } from '../src/shelf.ts';
import { FakeChrome } from './fake-chrome.ts';

/** Same promises as shelf-db.ts, in memory. test/browser.ts runs the real one. */
export class FakeShelf implements Shelf {
  minutes = new Map<string, QueuedMinute>();
  news = new Map<number, LastNew>();
  failNextKeeps = 0;
  keep = async (minute: QueuedMinute, news: LastNew[]): Promise<void> => {
    if (this.failNextKeeps > 0) { this.failNextKeeps -= 1; throw new DOMException('Full', 'QuotaExceededError'); }
    this.minutes.set(minute.head.id, structuredClone(minute));
    for (const n of news) this.news.set(n.windowId, structuredClone(n));
  };
  heads = async (): Promise<Head[]> => [...this.minutes.values()].map((m) => ({ ...m.head }));
  read = async (id: string): Promise<QueuedMinute | null> => this.minutes.get(id) ?? null;
  later = async (id: string, notBefore: number): Promise<void> => { const m = this.minutes.get(id); if (m) m.head = { ...m.head, notBefore, tries: m.head.tries + 1 }; };
  forget = async (ids: readonly string[], andNews: boolean): Promise<void> => {
    for (const id of ids) this.minutes.delete(id);
    if (andNews) for (const [w, n] of this.news) if (ids.includes(n.eventId)) this.news.delete(w);
  };
  lastNew = async (windowId: number): Promise<LastNew | null> => this.news.get(windowId) ?? null;
  forgetNewsBefore = async (ms: number): Promise<void> => { for (const [w, n] of this.news) if (n.takenMs < ms) this.news.delete(w); };
}

export const goodRules: CaptureRules = { on: true, toldAt: '2026-12-01T18:00:00Z', neverPictured: [{ domain: 'parentslist.example', path: null }], moreHelpSites: [{ domain: 'morehelp.example', path: null }], refusedPages: ['https://lockedaway.example/page'] };
const settings = { server: 'http://home.example', laptopKey: 'not-a-real-key-only-for-tests' };
export const saved = (u: UploadMinute): Acknowledgement => ({ eventId: u.event.id, result: 'have-it', saved: u.event.pictures.map((p) => ({ pictureId: p.id, sha256: p.sha256 })), refused: [] });

/** A laptop: Chrome, the database and a home server, with a clock we move by hand. */
export class Rig {
  chrome = new FakeChrome();
  shelf = new FakeShelf();
  outcomes: (Outcome | 'crashed')[] = [];
  rules: unknown = goodRules;
  online = true;
  uploads: UploadMinute[] = [];
  otherCalls: { route: string; body: unknown }[] = [];
  answer: (u: UploadMinute) => unknown = saved;
  /** Bytes compared as they are, because the fake pictures are not real JPEGs. */
  alike = async (a: Uint8Array, b: Uint8Array): Promise<boolean> => Buffer.from(a).equals(Buffer.from(b));

  constructor(start = '2026-12-15T16:02:05Z', more: object = {}) {
    vi.useFakeTimers({ now: Date.parse(start), toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    this.chrome.managed.kept = { ...settings, ...more };
    vi.stubGlobal('chrome', this.chrome.api);
    vi.stubGlobal('fetch', async (url: string, init: { body: string; headers: Record<string, string> }) => {
      if (!this.online) throw new TypeError('Failed to fetch');
      if (init.headers['authorization'] !== 'Bearer ' + settings.laptopKey) return new Response('', { status: 401 });
      const route = url.replace(settings.server + '/api/', '');
      const body = JSON.parse(init.body) as unknown;
      if (route === 'captureRules') return Response.json(this.rules);
      if (route === 'uploadMinute') { this.uploads.push(body as UploadMinute); return Response.json(this.answer(body as UploadMinute)); }
      this.otherCalls.push({ route, body });
      return Response.json({});
    });
  }
  /** Fresh modules each time, so nothing in memory survives: that is what a new worker is. */
  async wake(): Promise<void> {
    vi.resetModules();
    const { start } = await import('../src/worker.ts');
    start({ openShelf: async () => this.shelf, alike: this.alike, seeOutcome: (o) => { this.outcomes.push(o); } });
    await this.settle(500);
  }
  sleepWorker(): void { this.chrome.killWorker(); }
  async settle(ms: number): Promise<void> {
    for (let gone = 0; gone < ms; gone += 100) { await vi.advanceTimersByTimeAsync(100); await new Promise((r) => { setImmediate(r); }); }
  }
  /** Goes to the next alarm and lets it finish. `late` is how long Chrome sat on it. */
  async minute(late = 0): Promise<void> {
    const alarm = this.chrome.alarm;
    if (!alarm) throw new Error('No alarm is set: there would never be another picture');
    vi.setSystemTime(Math.max(Date.now(), alarm.scheduledTime + late));
    this.chrome.alarm = { ...alarm, scheduledTime: alarm.scheduledTime + 60_000 };
    this.chrome.on.alarm.emit({ name: alarm.name });
    await this.settle(12_000);
  }
  async minutes(n: number): Promise<void> { for (let i = 0; i < n; i += 1) await this.minute(); }
  events() { return [...this.shelf.minutes.values()].map((m) => m.event); }
  why() { const last = this.outcomes.at(-1); return last === undefined || last === 'crashed' ? last : last.kept ? 'kept' : last.why; }
  /** Everything that would still be on the laptop, or have left it. */
  traces(): string {
    return JSON.stringify([this.chrome.local.kept, this.chrome.session.kept, [...this.shelf.minutes.values()].map((m) => [m.head, m.event]), [...this.shelf.news.values()].map((n) => [n.page, n.text]), this.uploads, this.otherCalls]);
  }
}
