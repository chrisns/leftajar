// Usage: node scripts/known-page.ts --part name     black, old or again, each in a browser of its own. About a minute each.
// Is a picture really of what was on the screen, now, and can it be read?
// The server takes any JPEG, so a black or stale one would pass every other check. Two are planted here and must be caught.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { buildExtension } from './build.ts';
import { join, minuteNow, openBrowser, pause, readCard, Receiver, until, worker, type Reading } from './rig.ts';

const { part } = parseArgs({ options: { part: { type: 'string' } } }).values;
const names = ['black', 'old', 'again'];
if (part === undefined || !names.includes(part)) throw new Error('--part is one of: ' + names.join(', '));
const here = mkdtempSync(path(tmpdir(), 'leftajar-known-'));
const receiver = new Receiver();
const { server } = receiver;
let failed = 0;
async function check(what: string, look: () => Promise<string>): Promise<void> {
  try { console.log('PASS  ' + what + ': ' + await look()); } catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error) + '\n      The laptop: ' + await clues().catch((e: unknown) => 'could not be asked: ' + String(e))); }
}

/** Why nothing came. Printed only on failure. */
const clues = async (): Promise<string> => JSON.stringify([await (await worker(context)).evaluate(async () => ({
  idle: await chrome.idle.queryState(60), alarm: await chrome.alarms.get('minute'), windows: (await chrome.windows.getAll({ populate: true })).map((w) => [w.state, w.focused, w.tabs?.map((t) => [t.active, t.status, t.url])]),
  ...await chrome.storage.session.get(null), ...await chrome.storage.local.get(['problems', 'openGap', 'gapsToShelve', 'failedInARow', 'blindMinutes', 'lastMinute']),
})), [...server.gaps.values()], server.problems.map(String), new Date().toISOString()]);

await receiver.start();
await buildExtension({ out: path(here, 'built'), updateUrl: null });
const context = await openBrowser(path(here, 'built'), path(here, 'profile'));
try {
  // The extension opens this by itself, sooner or later. Left open it can be in front of the card, and then no picture is right.
  await until('the setup page opens', 20, () => context.pages().some((p) => p.url().endsWith('/setup.html')));
  await join(context, receiver);
  for (const extra of context.pages().slice(1)) await extra.close();
  const page = context.pages()[0]!;
  await page.goto('https://card.example/');
  await pause(1500);
  /** Read as it reached the server, after all our own code has had it. */
  const next = async (): Promise<Reading & { full: string }> => {
    const before = server.minutes.length;
    await minuteNow(context);
    await until('a minute arrives', 45, () => server.minutes.length > before);
    const [w] = server.minutes.at(-1)!.windows;
    if (!w?.pictured) throw new Error('It was not pictured');
    const { full, takenAt } = w.picture;
    return { ...await readCard(page, full, takenAt, (await page.screenshot()).toString('base64')), full };
  };
  const said = ({ full, ...rest }: Reading & { full: string }): string => JSON.stringify({ ...rest, bytes: Math.round(full.length * 0.75) });
  const good = async (): Promise<Reading & { full: string }> => {
    const reading = await next();
    if (reading.faults.length > 0) throw new Error(said(reading));
    return reading;
  };
  /** From now on Chrome seems to hand over this picture, or a black one of the right size. */
  const plant = async (old: string | null): Promise<void> => (await worker(context)).evaluate((given) => {
    const real = chrome.tabs.captureVisibleTab.bind(chrome.tabs) as (id: number, how: object) => Promise<string>;
    Object.assign(globalThis, { planted: 0 });
    Object.assign(chrome.tabs, { captureVisibleTab: async (id: number, how: object) => {
      const shot = await real(id, how);
      (globalThis as unknown as { planted: number }).planted += 1;
      if (given) return 'data:image/jpeg;base64,' + given;
      const { width, height } = await createImageBitmap(await (await fetch(shot)).blob());
      const canvas = new OffscreenCanvas(width, height);
      canvas.getContext('2d')!.fillRect(0, 0, width, height);
      const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/jpeg' })).arrayBuffer());
      return 'data:image/jpeg;base64,' + btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
    } });
  }, old);
  /** Takes the planted fault out. Chrome switches off an extension that restarts too often. */
  const restart = async (): Promise<void> => {
    await (await worker(context)).evaluate(() => { chrome.runtime.reload(); }).catch(() => undefined);
    await pause(11_000);
  };

  /** The fault is planted, and what comes is wrong in the way it should be. */
  const caught = (what: string, old: string | null, reason: string): Promise<void> => check(what + ' is caught, for its own reason', async () => {
    await plant(old);
    const reading = await next();
    if (!(await (await worker(context)).evaluate(() => (globalThis as unknown as { planted?: number }).planted))) throw new Error('It was never planted');
    if (!reading.faults.some((fault) => fault.startsWith(reason))) throw new Error('Not caught: ' + said(reading));
    return said(reading);
  });
  if (part === 'black') await caught('a black picture', null, 'corners wrong');
  if (part === 'old') {
    let full = '';
    await check('a picture shows what was on the page, at its own time, small print and all', async () => {
      const reading = await good();
      ({ full } = reading);
      return said(reading);
    });
    await caught('the last picture sent again', full, 'old: ');
  }
  if (part === 'again') {
    await plant(null);
    await restart();
    await check('and after a restart it is right again', async () => said(await good()));
  }
} finally {
  await context.close();
  await receiver.stop();
  rmSync(here, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exitCode = failed === 0 ? 0 : 1;
