// Usage: node scripts/browser.ts [--keep directory]     About seven minutes: some of it is real minutes passing.
// --keep writes what this version leaves on a laptop, for test/stored/, and pictures of our own pages.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import type { MinuteUpload } from '@leftajar/contract';
import { buildExtension } from './build.ts';
import { join, minuteNow, openBrowser, pause, Receiver, until, worker } from './rig.ts';

const { keep } = parseArgs({ options: { keep: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
const here = new URL('..', import.meta.url).pathname;
const work = mkdtempSync(path(tmpdir(), 'leftajar-browser-'));
const [out, profile] = [path(work, 'built'), path(work, 'profile')];
const receiver = new Receiver();
const { server } = receiver;
let failed = 0;
async function check(what: string, look: () => unknown): Promise<void> {
  try {
    const found = await look();
    if (found === false) throw new Error('was false');
    console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : ''));
  } catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error)); }
}
const equal = (found: unknown, wanted: unknown): void => {
  if (JSON.stringify(found) !== JSON.stringify(wanted)) throw new Error('found ' + JSON.stringify(found) + ', wanted ' + JSON.stringify(wanted));
};
const last = (): MinuteUpload => server.minutes.at(-1)!;
const nextMinute = async (): Promise<MinuteUpload> => {
  const before = server.minutes.length;
  await minuteNow(context);
  await until('a minute arrives', 25, () => server.minutes.length > before);
  return last();
};
/** What the page carries when bundled here, run where its database is. */
const inBundle = async (code: string): Promise<string> => {
  const made = await build({ stdin: { contents: code, resolveDir: here, loader: 'ts' }, bundle: true, write: false, format: 'iife', globalName: 'made', platform: 'browser' });
  return made.outputFiles[0]!.text + ';made.default';
};

await receiver.start();
await buildExtension({ out, updateUrl: null });
let context = await openBrowser(out, profile);
try {
  console.log('Chromium ' + (context.browser()?.version() ?? '?'));
  const home = new URL('.', (await worker(context)).url()).href;
  await check('opens the setup page by itself when first installed', () => until('setup page', 10, () => context.pages().some((p) => p.url() === home + 'setup.html')));
  if (keep) {
    const setup = context.pages().find((p) => p.url() === home + 'setup.html')!;
    await setup.getByText('Join this laptop').waitFor();
    await setup.screenshot({ path: path(keep, 'setup.png'), fullPage: true });
  }
  await check('joins through the setup page', () => join(context, receiver));
  for (const extra of context.pages().slice(1)) await extra.close();
  const page = context.pages()[0]!;
  await page.goto('https://docs.example/castles?name=secret#top');

  // ---- Real time, the worker stopped before every minute ----
  server.minutes = [];
  let stopped = 0;
  await check('pictures arrive a minute apart with the worker stopped between each', async () => {
    for (let n = 1; n <= 4; n += 1) {
      await until('minute ' + n, 75, () => server.minutes.length >= n);
      await pause(1500);
      if (n === 4) break;
      await (await worker(context)).evaluate(() => { Object.assign(globalThis, { marked: true }); });
      const session = await context.newCDPSession(page);
      let state = '';
      session.on('ServiceWorker.workerVersionUpdated', ({ versions }) => { state = versions.at(-1)?.runningStatus ?? state; });
      await session.send('ServiceWorker.enable');
      await session.send('ServiceWorker.stopAllWorkers');
      await until('the worker stops', 5, () => state === 'stopped');
      await session.detach();
      stopped += 1;
    }
    if (await (await worker(context)).evaluate(() => 'marked' in globalThis)) throw new Error('The worker was never really stopped');
    const at = server.minutes.map((m) => Date.parse(m.at));
    const spaces = at.slice(1).map((t, i) => (t - at[i]!) / 1000);
    if (spaces.some((s) => Math.abs(s - 60) > 2)) throw new Error('Spaces were ' + spaces.join(', '));
    return spaces.map((s) => s.toFixed(1)).join(', ') + ' seconds apart, stopped ' + stopped + ' times';
  });
  await check('a document with a hidden sign-in frame is pictured, with no query sent', () => {
    const [w] = last().windows;
    if (!w?.pictured) throw new Error('not pictured');
    equal([w.page, w.picture.mime, w.source.front], [{ url: 'https://docs.example/castles', title: 'Page at docs.example' }, 'image/jpeg', true]);
    const full = Buffer.from(w.picture.full, 'base64');
    if (full.readUInt16BE(0) !== 0xffd8 || !w.picture.small) throw new Error('not a JPEG, or no small copy');
    if (keep) { writeFileSync(path(keep, 'full.jpg'), full); writeFileSync(path(keep, 'small.jpg'), Buffer.from(w.picture.small, 'base64')); }
    return `${full.length} bytes, small copy ${Buffer.from(w.picture.small, 'base64').length}`;
  });

  // ---- Many windows at once ----
  const kinds = ['https://game.example/', 'https://secret.example/', 'https://shadow.example/', 'https://framed.example/', 'https://www.childline.org.uk/', 'chrome://settings/'];
  await check('with seven windows on show, only the two that may be are pictured', async () => {
    const w = await worker(context);
    await w.evaluate(async () => { const [first] = await chrome.windows.getAll(); await chrome.windows.update(first!.id!, { left: 0, top: 0, width: 450, height: 380 }); });
    for (const [i, url] of kinds.entries()) {
      const [opened, id] = await Promise.all([context.waitForEvent('page'), w.evaluate(async () => (await chrome.windows.create({ url: 'about:blank' }))!.id!)]);
      await opened.goto(url);
      const n = i + 1;
      await w.evaluate(async ([win, left, top]) => { await chrome.windows.update(win!, { left: left!, top: top!, width: 450, height: 380 }); }, [id, (n % 3) * 455, Math.floor(n / 3) * 256]);
    }
    await pause(1500);
    const minute = await nextMinute();
    const seen = minute.windows.filter((v) => v.pictured).map((v) => new URL(v.page.url).hostname).toSorted();
    equal([minute.windows.length, seen], [7, ['docs.example', 'game.example']]);
    const bare = minute.windows.filter((v) => !v.pictured).map((v) => Object.keys(v).toSorted().join());
    equal(new Set(bare).size, 1);
  });
  await check('nothing sent names a page that was left out', () => {
    const text = server.sent.join();
    for (const name of ['childline', 'secret', 'shadow', 'framed', 'settings', 'accounts.google']) if (text.includes(name)) throw new Error(name + ' was sent');
  });
  await check('a window behind the others is not pictured', async () => {
    const w = await worker(context);
    await w.evaluate(async () => { const all = await chrome.windows.getAll({ populate: true }); const doc = all.find((x) => x.tabs?.[0]?.url?.includes('docs.example')); await chrome.windows.update(doc!.id!, { left: 0, top: 0, width: 1366, height: 768, focused: true });
      // Headless Chromium calls every window focused and sends no event for this, so the order is put in by hand here.
      const { windowOrder } = await chrome.storage.session.get('windowOrder') as { windowOrder: number[] };
      await chrome.storage.session.set({ windowOrder: [doc!.id!, ...windowOrder.filter((id) => id !== doc!.id)] }); });
    await pause(500);
    const minute = await nextMinute();
    equal(minute.windows.map((v) => v.pictured && v.page.url), ['https://docs.example/castles']);
  });
  for (const extra of context.pages()) if (extra !== page) await extra.close();
  await check('a help site alone is a gap like any other', async () => {
    server.gaps.clear();
    await page.goto('https://www.childline.org.uk/');
    await minuteNow(context);
    const [gap] = await until('a gap', 25, () => (server.gaps.size > 0 ? [...server.gaps.values()] : null));
    equal(gap!.reason, 'not-pictured');
    const w = await worker(context);
    const kept = await w.evaluate(async () => JSON.stringify([await chrome.storage.local.get(null), await chrome.storage.session.get(null)]));
    if (kept.includes('childline')) throw new Error('it was saved on the laptop');
  });

  // ---- Offline, a restart and a new version, one after the other ----
  await page.goto('https://news.example/');
  const place = structuredClone(server.places);
  const online = server.minutes.length;
  await receiver.stop();
  await minuteNow(context);
  const waiting = (): Promise<number> => worker(context).then((w) => w.evaluate(() => new Promise<number>((done) => {
    const open = indexedDB.open('leftajar');
    open.onsuccess = () => { const all = open.result.transaction('waiting').objectStore('waiting').count(); all.onsuccess = () => { open.result.close(); done(all.result); }; };
  })));
  await check('with the server gone, a minute waits on the laptop', () => until('one waiting', 20, async () => await waiting() === 1));
  await check('and the child can still see it', async () => {
    const mine = await context.newPage();
    await mine.goto(home + 'day.html');
    await mine.getByText('still waiting to go home').waitFor({ timeout: 25_000 });
    await mine.getByRole('button', { name: /, Page at news.example$/ }).click();
    await mine.waitForFunction(() => (document.querySelector<HTMLImageElement>('dialog[open] .stage img')?.naturalWidth ?? 0) > 1000);
    if (keep) await mine.screenshot({ path: path(keep, 'day-offline.png') });
    await mine.close();
  });
  await check('within seconds, if home takes the question and never answers', async () => {
    receiver.silent = true;
    await receiver.start();
    const mine = await context.newPage();
    await mine.goto(home + 'day.html');
    await mine.getByText('Home is slow to answer').waitFor({ timeout: 6000 });
    await mine.getByRole('button', { name: /, Page at news.example$/ }).waitFor();
    await mine.close();
    await receiver.stop();
    receiver.silent = false;
  });

  if (keep) {
    const left = await (await worker(context)).evaluate(async () => ({
      local: await chrome.storage.local.get(null),
      ...await new Promise<object>((done) => {
        const open = indexedDB.open('leftajar');
        open.onsuccess = () => {
          const change = open.result.transaction(['minutes', 'waiting', 'gaps', 'words']);
          const found: Record<string, unknown> = {};
          for (const name of ['minutes', 'waiting', 'gaps', 'words']) { const all = change.objectStore(name).getAll(); all.onsuccess = () => { found[name] = all.result; }; }
          change.oncomplete = () => { open.result.close(); done(found); };
        };
      }),
    }));
    writeFileSync(path(keep, 'left.json'), JSON.stringify(left, null, 2));
  }
  await context.close();
  context = await openBrowser(out, profile);
  const again = context.pages()[0]!;
  await again.goto('https://docs.example/castles');
  await check('after a browser restart it is still joined and the timer runs by itself', async () => {
    const w = await worker(context);
    const alarm = await until('alarm', 10, () => w.evaluate(async () => (await chrome.alarms.get('minute')) ?? null));
    if (alarm.scheduledTime > Date.now() + 61_000) throw new Error('the alarm is too far off');
    return until('two waiting', 75, async () => await waiting() === 2);
  });

  await buildExtension({ out, updateUrl: null, version: '0.1.1' });
  await (await worker(context)).evaluate(() => { chrome.runtime.reload(); }).catch(() => undefined);
  await pause(3000);
  await receiver.start();
  await check('after moving to a new version it is still joined, runs by itself and sends what was waiting', async () => {
    const w = await worker(context);
    equal(await w.evaluate(() => chrome.runtime.getManifest().version), '0.1.1');
    if (!await w.evaluate(async () => (await chrome.alarms.get('minute')) ?? null)) throw new Error('no alarm');
    await until('all sent', 80, () => server.minutes.length >= online + 3);
    equal([server.places, server.heartbeats.at(-1)!.version], [place, '0.1.1']);
    equal(await waiting(), 0);
  });

  // ---- The child's page ----
  const mine = await context.newPage();
  const errors: string[] = [];
  mine.on('pageerror', (e) => { errors.push(e.message); }).on('console', (m) => { if (m.type() === 'error' && !(m.text().includes('404') && m.location().url.endsWith('/api/myNotes'))) errors.push(m.text()); }); // this receiver is 0.1's, and has no notes
  await mine.setViewportSize({ width: 1100, height: 900 });
  await mine.goto(home + 'day.html');
  await check('the child sees their day: pictures, gaps and the notice', async () => {
    await mine.getByRole('button', { name: /, Page at docs.example$/ }).first().waitFor({ timeout: 10_000 });
    await mine.waitForFunction(() => (document.querySelector<HTMLImageElement>('.frame img')?.naturalWidth ?? 0) > 0);
    await mine.getByRole('button', { name: /, Not pictured$/ }).first().waitFor();
    await mine.getByText('kept for 7 days').waitFor();
  });
  if (keep) await mine.screenshot({ path: path(keep, 'day.png'), fullPage: true });
  await check('a tap opens a picture, and an arrow moves on, to gaps as well', async () => {
    await mine.getByRole('button', { name: /, Not pictured$/ }).first().click();
    await mine.getByRole('heading', { name: 'Not pictured' }).waitFor();
    await mine.keyboard.press('ArrowRight');
    await mine.waitForFunction(() => (document.querySelector<HTMLImageElement>('dialog[open] .stage img')?.naturalWidth ?? 0) > 1000);
    if (keep) await mine.screenshot({ path: path(keep, 'day-open.png') });
    await mine.keyboard.press('Escape');
    equal(errors, []);
  });

  // ---- The real database, on an ordinary page so ours is untouched ----
  await again.goto('https://docs.example/');
  await check('the real database passes the same checks as the stand-in', async () => {
    const code = await inBundle("import { checkShelf } from './test/shelf-spec.ts'; import { DatabaseShelf } from './src/shelf-database.ts'; export default () => checkShelf(new DatabaseShelf());");
    const passed = await again.evaluate<string[]>('(() => { ' + code.replace(/;made\.default$/, '; return made.default();') + ' })()');
    return passed.length + ' checks';
  });
  for (const name of readdirSync(path(here, 'test/stored'))) {
    await check('the real database opens what version ' + name.replace('.json', '') + ' left', async () => {
      await again.goto('https://news.example/' + name); // same rules, a fresh place
      await again.evaluate(() => new Promise<void>((done, no) => { const gone = indexedDB.deleteDatabase('leftajar'); gone.onsuccess = () => { done(); }; gone.onerror = gone.onblocked = () => { no(new Error('not deleted')); }; }));
      const left = JSON.parse(readFileSync(path(here, 'test/stored', name), 'utf8')) as { databaseVersion: number; local: { joined: { deviceId: string } }; minutes: { id: string }[]; waiting: object[]; gaps: object[] };
      await again.evaluate((old) => new Promise<void>((done, no) => {
        const open = indexedDB.open('leftajar', old.databaseVersion);
        open.onerror = () => { no(open.error); };
        open.onupgradeneeded = () => { for (const store of ['minutes', 'waiting', 'gaps'] as const) { const made = open.result.createObjectStore(store, { keyPath: 'id' }); for (const row of old[store]) made.put(row); } };
        open.onsuccess = () => { open.result.close(); done(); };
      }), left);
      const code = await inBundle("import { DatabaseShelf } from './src/shelf-database.ts'; export default async (id: string) => { const s = new DatabaseShelf(); return [await s.count(id), await s.nextMinute(id), await s.gaps(id, 9)]; };");
      const [count, minute] = await again.evaluate<[number, { id: string }]>('(() => { ' + code.replace(/;made\.default$/, '; return made.default(' + JSON.stringify(left.local.joined.deviceId) + ');') + ' })()');
      equal([count, minute], [left.minutes.length, left.minutes[0]]);
    });
  }
  await check('no notes of trouble, and none on the server', async () => {
    const saved = await (await worker(context)).evaluate(async () => ((await chrome.storage.local.get('problems')) as { problems: { what: string }[] }).problems.map((p) => p.what));
    equal([saved, server.problems.map(String)], [[], []]);
  });
} finally {
  await context.close().catch(() => undefined);
  await receiver.stop().catch(() => undefined);
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exit(failed === 0 ? 0 : 1);
