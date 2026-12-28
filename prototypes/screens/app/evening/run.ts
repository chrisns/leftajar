// Acts out the scripted evening with the real extension taking the pictures and sending them to a real server.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BrowserContext, Worker } from 'playwright';
import { addMinutes, minuteOf } from '#contract';
import { actEvening, type Report } from '../../fixtures/set/act-evening.ts';
import { evening } from '../../fixtures/set/evening.ts';
import { buildLaptop } from '../extension.ts';
import type { InventedHome } from './home.ts';

declare global {
  var standIns: { setClock(ms: number): void; ring(): void };
}
export type Taken = {
  /** For each script minute: what each open page had fully on screen just before the picture. */
  onScreen: Map<string, { url: string; ids: string[] }[]>;
  /** For each script minute: how each open page really looked just then, by a second camera that is not ours. In memory only. */
  looked: Map<string, { url: string; png: Buffer }[]>;
  /** The script's minute, by the minute the laptop really used. The same in a fast run. */
  scriptMinute: Map<string, string>;
  report: Report; seconds: number;
};
const wait = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });

export async function takeEvening(home: InventedHome, options: {
  copyPageText: boolean; realTime?: boolean; from?: string; to?: string;
  onEnd?: (context: BrowserContext, extensionId: string, soFar: Pick<Taken, 'onScreen' | 'looked' | 'scriptMinute'>) => Promise<void>;
}): Promise<Taken> {
  const { copyPageText, realTime = false } = options;
  const began = Date.now(), day = evening.from.slice(0, 11);
  const extension = await buildLaptop(join(home.folder, 'extension'), { server: home.url, laptopKey: home.secretOf(evening.deviceId), copyPageText },
    readFileSync(new URL('./stand-ins.js', import.meta.url), 'utf8').replaceAll("'DESK'", realTime ? "'REAL'" : "'FAST'"));
  let worker: Worker | null = null;
  const theWorker = async (context: BrowserContext): Promise<Worker> => (worker ??= context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker', { timeout: 15_000 }));
  const onScreen: Taken['onScreen'] = new Map(), looked: Taken['looked'] = new Map(), scriptMinute: Taken['scriptMinute'] = new Map();

  /** Rings the pretend timer and waits until the laptop has finished with the minute and nothing is left to send. */
  const ring = async (context: BrowserContext, instant: string): Promise<void> => {
    const w = await theWorker(context), rung = Date.now();
    home.setClock(instant);
    await w.evaluate(async (ms) => {
      standIns.setClock(ms);
      // Asking for the rules is the step after the picture, so forgetting when we last asked shows us the picture is over.
      await chrome.storage.session.remove('rulesAt');
      standIns.ring();
    }, Date.parse(instant));
    for (let i = 0; ; i += 1) {
      const over = await w.evaluate(async () => (await chrome.storage.session.get('rulesAt'))['rulesAt'] !== undefined) && await waiting(w) === 0;
      // Chrome allows two pictures a second, and a real minute never comes near that.
      if (over && Date.now() - rung > 1_100) return;
      if (i > 600) throw new Error('The laptop did not finish ' + instant);
      await wait(50);
    }
  };

  let first = true;
  const report = await actEvening({
    out: join(home.folder, 'acted'), extension, home: home.url, realTime, ...(options.from ? { from: options.from } : {}), ...(options.to ? { to: options.to } : {}),
    async onDesk(desk, act, context) {
      const w = await theWorker(context);
      // The lid counts as shut until this first ring is over, so the laptop learns its rules and takes no picture.
      if (first && !realTime) await ring(context, addMinutes(evening.from, -1));
      first = false;
      const at = Date.parse(day + act.at + 'Z');
      await w.evaluate(async ({ lidOpen, outsideChrome, handsOff, ms }) => {
        if (ms !== null) standIns.setClock(ms);
        const before = (await chrome.storage.session.get<{ testDesk?: { handsOffSince: number | null } }>('testDesk')).testDesk?.handsOffSince ?? null;
        await chrome.storage.session.set({ testDesk: { lidOpen, outsideChrome, handsOffSince: handsOff ? before ?? Date.now() : null } });
      }, { lidOpen: desk.lidOpen, outsideChrome: desk.outsideChrome, handsOff: desk.handsOffSince !== null, ms: realTime ? null : at });
    },
    async onTick(minute, _expected, context) {
      const seen = await Promise.all(context.pages().filter((p) => p.url().startsWith('https:')).map(async (p) => ({
        url: p.url(), ids: (await p.evaluate(() => window.fixture.where())).filter((s) => s.onScreen).map((s) => s.id),
      })));
      onScreen.set(minute, seen);
      if (!realTime) looked.set(minute, await Promise.all(context.pages().filter((p) => p.url().startsWith('https:')).map(async (p) => ({ url: p.url(), png: await p.screenshot() }))));
      scriptMinute.set(realTime ? minuteOf(new Date().toISOString()) : minute, minute);
      if (!realTime) await ring(context, minute.replace(':00Z', ':30Z'));
    },
    async onEnd(context) {
      const w = await theWorker(context);
      if (realTime) { await wait(20_000); if (await waiting(w) > 0) throw new Error('Pictures were left on the laptop'); }
      await options.onEnd?.(context, new URL(w.url()).host, { onScreen, looked, scriptMinute });
    },
  });
  return { onScreen, looked, scriptMinute, report, seconds: Math.round((Date.now() - began) / 1000) };
}

const waiting = (worker: Worker): Promise<number> => worker.evaluate(() => new Promise<number>((done, fail) => {
  const opening = indexedDB.open('leftajar-pictures', 1);
  // Never create it: the extension must make its own tables.
  opening.onupgradeneeded = () => { opening.transaction!.abort(); };
  opening.onerror = () => { if (opening.error?.name === 'AbortError') done(0); else fail(opening.error); };
  opening.onsuccess = () => { const heads = opening.result.transaction('heads').objectStore('heads').count(); heads.onsuccess = () => { opening.result.close(); done(heads.result); }; };
}));
