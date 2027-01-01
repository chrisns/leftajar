// Usage: node scripts/browser.ts [--keep directory]     About twelve minutes: some of it is real minutes passing.
// --part runs one part, in a browser of its own, so that they can run side by side. Without it, each after the other.
// first, clock, restart, newer: real minutes pass. windows, hiding, left-out, calls, moves: what may be pictured. boxes-1, boxes-2: every kind
// of box for a password. offline, undo, day, forgotten: no server, the database, the child's own page.
// --keep writes what this version leaves on a laptop, for test/stored/, and pictures of our own pages.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import type { MinuteUpload } from '@leftajar/contract';
import { buildExtension } from './build.ts';
import { bankFrames, boxes, everythingKept, join, minuteNow, openBrowser, pages, pause, Receiver, someoneThere, until, worker } from './rig.ts';

const { keep, part } = parseArgs({ options: { keep: { type: 'string' }, part: { type: 'string' } } }).values;
const parts = ['first', 'clock', 'windows', 'hiding', 'left-out', 'calls', 'moves', 'boxes-1', 'boxes-2', 'offline', 'restart', 'newer', 'undo', 'day', 'forgotten'];
if (part !== undefined && !parts.includes(part)) throw new Error('--part is one of: ' + parts.join(', '));
if (part === undefined) {
  const passed = parts.map((name) => spawnSync(process.execPath, [import.meta.filename, '--part', name, ...(keep ? ['--keep', keep] : [])], { stdio: 'inherit' }).status === 0);
  process.exit(passed.every(Boolean) ? 0 : 1);
}
const wants = (name: string): boolean => part === name;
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
const nextMinute = async (hurry: Receiver | null = null): Promise<MinuteUpload> => {
  const before = server.minutes.length;
  await minuteNow(context, hurry);
  await until('a minute arrives', 45, () => server.minutes.length > before);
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
  const noTrouble = (): Promise<void> => check('no notes of trouble, and none on the server', async () => {
    const saved = await (await worker(context)).evaluate(async () => ((await chrome.storage.local.get('problems')) as { problems: { what: string }[] }).problems.map((p) => p.what));
    equal([saved, server.problems.map(String)], [[], []]);
  });
  await check('joins through the setup page', () => join(context, receiver));
  if (wants('first')) {
    await check('doing what the setup page then says, for two minutes, finds a picture', async () => {
      const setup = await context.newPage();
      await setup.goto(home + 'setup.html');
      await setup.getByRole('button', { name: 'See the pictures' }).waitFor();
      equal(await setup.locator('p:visible').allInnerTexts(), ['This laptop has joined. It belongs to Juniper.', 'Now look together. Open a page you both like and stay for two minutes. Then press the Leftajar sign.']);
      const liked = await context.newPage();
      await liked.goto('https://news.example/');
      const from = Date.now();
      await until('a picture', 120, () => server.minutes.some((m) => m.windows.some((w) => w.pictured)));
      const took = Math.round((Date.now() - from) / 1000);
      // Nothing here can press the sign, so this opens what the sign opens.
      await liked.goto(home + 'day.html');
      await liked.getByRole('button', { name: /, Page at news.example$/ }).first().waitFor({ timeout: 10_000 });
      return took + ' seconds';
    });
  }
  for (const extra of context.pages().slice(1)) await extra.close();
  let page = context.pages()[0]!;
  await page.goto('https://docs.example/castles?name=secret#top');

  if (wants('clock')) {
    // ---- Real time, the worker stopped before every minute ----
    server.minutes = [];
    let stopped = 0;
    await check('pictures arrive a minute apart with the worker stopped between each', async () => {
      for (let n = 1; n <= 4; n += 1) {
        await until('minute ' + n, 75, () => server.minutes.length >= n);
        await pause(1500);
        if (n === 4) break;
        const same = await (await worker(context)).evaluate(() => { const was = 'marked' in globalThis; Object.assign(globalThis, { marked: true }); return was; });
        if (same) throw new Error('The worker was never really stopped');
        const session = await context.newCDPSession(page);
        // Kept once seen: an open page can wake it again at once, before anybody looks.
        let [told, stops] = [false, false];
        session.on('ServiceWorker.workerVersionUpdated', ({ versions }) => { stops ||= told && versions.some((v) => v.runningStatus === 'stopped'); });
        await session.send('ServiceWorker.enable');
        told = true;
        await session.send('ServiceWorker.stopAllWorkers');
        await until('the worker stops', 5, () => stops);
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
  }

  if (wants('windows')) {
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
      const minute = await nextMinute(receiver);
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
      const minute = await nextMinute(receiver);
      equal(minute.windows.map((v) => v.pictured && v.page.url), ['https://docs.example/castles']);
    });
    for (const extra of context.pages()) if (extra !== page) await extra.close();
  }
  if (wants('hiding')) {
    // Any page can do these to keep itself out of the pictures. That is accepted: they are what protects a password or a call for help.
    const box = (style: string): string => '<input type="password" style="' + style + '">';
    const address = (to: string): string => '<script>history.replaceState(null, "", "' + to + '")</script>';
    const later = (what: string): string => '<script>addEventListener("load", () => setTimeout(() => { ' + what + ' }, 500))</script>';
    const hiding: Record<string, string> = {
      'faded.example': box('opacity:0'), 'speck.example': box('width:1px;height:1px;padding:0;border:0'), 'aside.example': box('position:fixed;left:-9999px'),
      'way-in.example': address('/login/'), 'joining.example': address('/register/'),
      'veiled.example': '<iframe style="opacity:0" src="https://www.childline.org.uk/chat"></iframe>',
      'alert.example': later('alert("Wait")'), 'endless.example': later('while (true) {}'),
    };
    for (const [host, html] of Object.entries(hiding)) pages[host] = '<h1>A game</h1>' + html;
    await check('a page that hides from the camera is left out just as a help site is, and the page beside it never is', async () => {
      const w = await worker(context);
      const place = (id: number, n: number) => w.evaluate(async ([win, left, top]) => { await chrome.windows.update(win!, { left: left!, top: top!, width: 340, height: 250 }); }, [id, (n % 4) * 342, Math.floor(n / 4) * 256]);
      await place(await w.evaluate(async () => (await chrome.windows.getAll())[0]!.id!), 0);
      const hosts = [...Object.keys(hiding), 'www.childline.org.uk'];
      for (const [i, host] of hosts.entries()) {
        const [opened, id] = await Promise.all([context.waitForEvent('page'), w.evaluate(async () => (await chrome.windows.create({ url: 'about:blank' }))!.id!)]);
        opened.on('dialog', () => {}); // left open: Playwright would close it at once
        await opened.goto('https://' + host + '/');
        await place(id, i + 1);
      }
      await pause(1500);
      for (const stuck of context.pages().filter((p) => /alert|endless/.test(p.url()))) {
        if (await Promise.race([stuck.evaluate('true'), pause(2000)])) throw new Error(stuck.url() + ' still answers, so this proves nothing');
      }
      for (let n = 1; n <= 3; n += 1) {
        const { windows } = await nextMinute(receiver);
        equal(windows.flatMap((v) => (v.pictured ? v.page.url : [])), ['https://docs.example/castles']);
        const bare = windows.filter((v) => !v.pictured).map((v) => JSON.stringify([Object.keys(v).toSorted(), Object.keys(v.source).toSorted()]));
        equal([bare.length, new Set(bare).size], [hosts.length, 1]);
      }
      const text = server.sent.join() + await everythingKept(context);
      equal(hosts.filter((host) => text.includes(host)), []);
    });
    for (const extra of context.pages()) if (extra !== page) await extra.close();
    await (await worker(context)).evaluate(async () => { await chrome.windows.update((await chrome.windows.getAll())[0]!.id!, { left: 0, top: 0, width: 1366, height: 768 }); });
  }
  if (wants('left-out')) {
    await check('a page with a password box on show in a frame from another site is not pictured', async () => {
      await page.goto('https://club.example/');
      await page.frameLocator('iframe').getByLabel('Password').waitFor();
      await pause(1500);
      server.gaps.clear();
      const before = server.minutes.length;
      await minuteNow(context, receiver);
      await until('a minute or a gap', 25, () => server.gaps.size > 0 || server.minutes.length > before);
      equal([server.minutes.length - before, [...server.gaps.values()].map((g) => g.reason)], [0, ['not-pictured']]);
      if (server.sent.join().includes('club.example')) throw new Error('it was named in what was sent');
    });
    await check('a help site alone is a gap like any other', async () => {
      server.gaps.clear();
      await page.goto('https://www.childline.org.uk/');
      await someoneThere(context);
      await minuteNow(context, receiver);
      const [gap] = await until('a gap', 25, () => (server.gaps.size > 0 ? [...server.gaps.values()] : null));
      equal(gap!.reason, 'not-pictured');
      if ((await everythingKept(context)).includes('childline')) throw new Error('it was saved on the laptop');
    });
    await check('with nobody there, a floating video is pictured while it plays and not once it is paused', async () => {
      await page.goto('https://game.example/'); // no frames, which would have a moving video of their own
      const idle = await worker(context);
      await idle.evaluate(() => { Object.assign(chrome.idle, { queryState: async () => 'idle' }); });
      await page.evaluate("document.querySelector('video').requestPictureInPicture()");
      await nextMinute(receiver);
      await page.evaluate("document.querySelector('video').pause()");
      server.gaps.clear();
      const before = server.minutes.length;
      await minuteNow(context, receiver);
      const [gap] = await until('a gap', 25, () => (server.gaps.size > 0 ? [...server.gaps.values()] : server.minutes.length > before ? [{ reason: 'a picture' }] : null));
      const still = await page.evaluate('[document.pictureInPictureElement !== null, document.querySelector("video").paused]');
      equal([gap!.reason, still, await idle.evaluate(() => chrome.idle.queryState(120))], ['not-in-use', [true, true], 'idle']);
      await page.evaluate('document.exitPictureInPicture()');
      // A fresh worker has Chrome's own call again.
      await idle.evaluate(() => { chrome.runtime.reload(); }).catch(() => undefined);
      await pause(3000);
    });
  }
  if (wants('calls')) {
    await check('a call is told of at once, with its service and time, and is not pictured', async () => {
      await page.goto('https://docs.example/castles');
      const before = server.minutes.length;
      await page.goto('https://meet.google.com/abc-defg-hij');
      const [call] = await until('home hears of the call', 15, () => (server.calls.size > 0 ? [...server.calls.values()] : null));
      equal(Object.keys(call!).sort(), ['deviceId', 'from', 'id', 'service', 'to']);
      equal(call!.service, 'meet');
      await minuteNow(context, receiver);
      await pause(6000);
      equal(server.minutes.length, before);
      if ((await everythingKept(context)).includes('abc-defg')) throw new Error('its address was saved on the laptop');
    });
    await check('a live picture from somebody else is a call: told of on a site we know, left out alone on one we do not', async () => {
      const services = (): string => [...new Set([...server.calls.values()].map((c) => c.service))].filter((s) => s !== 'meet').join();
      const before = server.minutes.length;
      await page.goto('https://web.whatsapp.com/');
      await minuteNow(context, receiver);
      await pause(6000);
      equal([services(), server.minutes.length], ['', before + 1]); // only the list of chats
      await page.getByRole('button', { name: 'Call' }).click();
      await pause(1000);
      await minuteNow(context, receiver);
      await until('home hears of the call', 15, () => services() === 'whatsapp');
      await page.goto('https://room.example/');
      await pause(1000);
      await minuteNow(context, receiver);
      await pause(6000);
      equal([services(), server.minutes.length], ['whatsapp', before + 1]);
    });
    await check('a call that a parent has not allowed closes, onto a page that leads to Childline', async () => {
      server.callRules = { allowed: ['meet'], weekdays: 'any', weekend: 'any' };
      await page.goto('https://docs.example/castles');
      await minuteNow(context, receiver);
      await pause(4000);
      await page.goto('https://us02web.zoom.us/j/123').catch(() => undefined); // it is moved on as it loads
      await page.waitForURL(home + 'no-calls.html', { timeout: 15_000 });
      await page.getByRole('heading', { name: 'This call is not open now' }).waitFor();
      await page.getByText('Allowed: Google Meet.').waitFor();
      await page.getByRole('link', { name: 'childline.org.uk' }).waitFor();
      if (keep) await page.screenshot({ path: path(keep, 'no-calls.png'), fullPage: true });
      server.callRules = null;
      await page.goto('https://docs.example/castles');
      await minuteNow(context, receiver);
      await pause(4000);
      if ([...server.calls.values()].some((c) => c.service === 'zoom')) throw new Error('a call that never opened was told of');
    });
    await check('the child can say that a call upset them', async () => {
      const mine = await context.newPage();
      await mine.goto(home + 'day.html');
      await mine.getByRole('button', { name: 'Something on a call upset me' }).click();
      equal(server.tells.size, 0);
      if (keep) await mine.screenshot({ path: path(keep, 'tell.png') });
      await mine.getByRole('button', { name: 'Yes, tell them' }).click();
      await mine.getByText('It is sent. Well done for saying.').waitFor();
      equal(server.tells.size, 1);
      await mine.close();
    });
  }
  if (wants('moves')) {
    await check('Chrome tells us when a page moves without loading another, and only by the two events we listen for', async () => {
      await page.goto('https://docs.example/castles');
      const w = await worker(context);
      await w.evaluate(() => {
        const heard: string[] = [];
        Object.assign(globalThis, { heard });
        for (const name of ['onCommitted', 'onHistoryStateUpdated', 'onReferenceFragmentUpdated'] as const) chrome.webNavigation[name].addListener(({ frameId, url }) => { if (frameId === 0) heard.push(name + ' ' + new URL(url).pathname + new URL(url).hash); });
      });
      await page.evaluate("history.pushState(null, '', '/results')");
      await pause(500);
      await page.evaluate("location.hash = 'part'");
      await pause(500);
      equal(await w.evaluate(() => (globalThis as unknown as { heard: string[] }).heard), ['onHistoryStateUpdated /results', 'onReferenceFragmentUpdated /results#part']);
    });
    await check('a page left out hides the mark for the whole browser, and an ordinary one shows it', async () => {
      const w = await worker(context);
      const mark = (): Promise<string> => w.evaluate(async () => chrome.action.getBadgeText({ tabId: (await chrome.tabs.query({ active: true }))[0]!.id! }));
      await w.evaluate(() => chrome.action.setBadgeText({ text: '!' }));
      await page.goto('https://www.childline.org.uk/');
      await pause(1500);
      const beside = await mark();
      // Within one tab and with no new page, which would clear it anyway.
      const cleared = await w.evaluate(async () => { const tabId = (await chrome.tabs.query({ active: true }))[0]!.id!; await chrome.action.setBadgeText({ tabId }); return chrome.action.getBadgeText({ tabId }); });
      await page.goto('https://docs.example/castles');
      await pause(1500);
      equal([beside, cleared, await mark()], ['', '!', '!']);
      await w.evaluate(() => chrome.action.setBadgeText({ text: '' }));
    });
    await check('a page with no title does not send its whole address as one', async () => {
      await page.goto('https://untitled.example/letter?token=SECRET123&email=child@example.org');
      await pause(1500);
      const [w] = (await nextMinute(receiver)).windows;
      equal(w?.pictured && w.page, { url: 'https://untitled.example/letter', title: 'untitled.example/letter' });
      if ((await everythingKept(context)).includes('SECRET123')) throw new Error('it was saved on the laptop');
    });
    await check('a password made readable by "Show" is not pictured, whatever its box is called', async () => {
      await page.goto('https://shown.example/');
      await pause(1500);
      await page.getByRole('button', { name: 'Show' }).click();
      server.gaps.clear();
      const before = server.minutes.length;
      await minuteNow(context, receiver);
      await until('a minute or a gap', 25, () => server.gaps.size > 0 || server.minutes.length > before);
      equal([server.minutes.length - before, [...server.gaps.values()].map((g) => g.reason)], [0, ['not-pictured']]);
    });
    await check('a help tab shown for a moment while the picture is taken is not in it', async () => {
      await page.goto('https://docs.example/castles');
      const opened = context.waitForEvent('page');
      const tabs = await (await worker(context)).evaluate(async () => {
        const [doc] = await chrome.tabs.query({ active: true });
        const help = await chrome.tabs.create({ url: 'about:blank', active: false });
        return { doc: doc!.id!, help: help.id! };
      });
      const helpPage = await opened;
      await helpPage.goto('https://www.childline.org.uk/');
      await pause(1500);
      server.gaps.clear();
      const before = server.minutes.length;
      await minuteNow(context, receiver);
      // In the worker, around Chrome's own call: there and back between our two looks.
      await (await worker(context)).evaluate(({ doc, help }) => {
        const real = chrome.tabs.captureVisibleTab.bind(chrome.tabs) as (id: number, how: object) => Promise<string>;
        Object.assign(globalThis, { flicks: 0 });
        Object.assign(chrome.tabs, { captureVisibleTab: async (id: number, how: object) => {
          await chrome.tabs.update(help, { active: true });
          const shot = await real(id, how);
          await chrome.tabs.update(doc, { active: true });
          (globalThis as unknown as { flicks: number }).flicks += 1;
          return shot;
        } });
      }, tabs);
      const [gap] = await until('a gap', 25, () => (server.gaps.size > 0 ? [...server.gaps.values()] : null));
      const flicks = await (await worker(context)).evaluate(() => (globalThis as unknown as { flicks?: number }).flicks);
      equal([server.minutes.length - before, gap!.reason, flicks], [0, 'not-pictured', 2]);
      await helpPage.close();
      // A fresh worker has Chrome's own call again.
      await (await worker(context)).evaluate(() => { chrome.runtime.reload(); }).catch(() => undefined);
      await pause(3000);
      return 'tried ' + flicks + ' times, kept neither';
    });
  }
  for (const half of [1, 2]) if (wants('boxes-' + half)) {
    await check('a box for a password or a card, or a bank on show, keeps the page out, and what only looks like one does not', async () => {
      const wrong: string[] = [];
      const all = [...boxes.map((box, i) => ['box-' + i, box] as const), ...bankFrames.map((box, i) => ['frames-' + i, box] as const)].filter((_, i) => i % 2 === half - 1);
      for (const [host, [what, , out]] of all) {
        await page.goto('https://' + host + '.example/');
        await pause(1800);
        // The sign and the camera ask the same question, and the sign answers at once.
        const title = await (await worker(context)).evaluate(async () => chrome.action.getTitle({ tabId: (await chrome.tabs.query({ active: true }))[0]!.id! }));
        if (title !== (out ? 'No pictures of this page.' : 'Pictures are on. Click to see them.')) wrong.push(what + (out ? ' would be pictured' : ' would be left out'));
      }
      equal(wrong, []);
      return all.length + ' pages';
    });
  }
  

  /** How many minutes wait on the laptop. */
  const waiting = (): Promise<number> => worker(context).then((w) => w.evaluate(() => new Promise<number>((done) => {
    const open = indexedDB.open('leftajar');
    open.onsuccess = () => { const all = open.result.transaction('waiting').objectStore('waiting').count(); all.onsuccess = () => { open.result.close(); done(all.result); }; };
  })));
  /** Home goes, and a minute waits. */
  const homeGone = async (hurry: Receiver | null = null): Promise<void> => {
    await page.goto('https://news.example/');
    await receiver.stop();
    await minuteNow(context, hurry);
  };
  /** A help site is in front for a minute, and leaves a gap. */
  const gapWaits = async (hurry: Receiver | null = null): Promise<string> => {
    await page.goto('https://www.childline.org.uk/');
    await someoneThere(context);
    await minuteNow(context, hurry);
    const held = await until('a gap waits', 25, async () => { const text = await everythingKept(context); return text.includes('not-pictured') ? text : null; });
    await page.goto('https://news.example/');
    return held;
  };
  if (wants('offline')) {
    // ---- Home is out of reach ----
    await homeGone(receiver);
    await check('with the server gone, a minute waits on the laptop', () => until('one waiting', 20, async () => await waiting() === 1));
    await check('and so does a gap for a help site, which nothing held on the laptop names', async () => {
      if ((await gapWaits(receiver)).includes('childline')) throw new Error('it was saved on the laptop');
    });
    await check('and the child can still see it', async () => {
      const mine = await context.newPage();
      await mine.goto(home + 'day.html');
      await mine.getByText('still waiting to go home').waitFor({ timeout: 25_000 });
      await mine.getByText('Your grown-ups cannot see new ones just now.').waitFor();
      await mine.getByRole('heading', { name: 'Today', exact: true }).waitFor({ timeout: 5000 });
      const waited = mine.getByRole('button', { name: /, Page at news.example$/ });
      const said = await waited.getAttribute('aria-label') ?? await waited.innerText();
      const times = [0, 1, 2, 3].map((ago) => new Date(Date.now() + receiver.ahead - ago * 60_000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: server.timeZone }));
      if (!times.some((t) => said.includes(t))) throw new Error('"' + said + '" is not the household\'s time, ' + times[0]);
      await waited.click();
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
            const change = open.result.transaction(['minutes', 'waiting', 'gaps']);
            const found: Record<string, unknown> = {};
            for (const name of ['minutes', 'waiting', 'gaps']) { const all = change.objectStore(name).getAll(); all.onsuccess = () => { found[name] = all.result; }; }
            change.oncomplete = () => { open.result.close(); done(found); };
          };
        }),
      }));
      writeFileSync(path(keep, 'left.json'), JSON.stringify(left, null, 2));
    }
    await receiver.start();
  }
  if (wants('restart')) {
    await homeGone();
    await until('one waiting', 20, async () => await waiting() === 1);
    await context.close();
    context = await openBrowser(out, profile);
    page = context.pages()[0]!;
    await page.goto('https://docs.example/castles');
    await check('after a browser restart it is still joined and the timer runs by itself', async () => {
      const w = await worker(context);
      const alarm = await until('alarm', 10, () => w.evaluate(async () => (await chrome.alarms.get('minute')) ?? null));
      if (alarm.scheduledTime > Date.now() + 61_000) throw new Error('the alarm is too far off');
      return until('two waiting', 75, async () => await waiting() === 2);
    });

    await receiver.start();
  }
  if (wants('newer')) {
    const place = structuredClone(server.places);
    const online = server.minutes.length;
    await homeGone();
    await until('one waiting', 20, async () => await waiting() === 1);
    await gapWaits();
    await buildExtension({ out, updateUrl: null, version: '0.1.1' });
    await (await worker(context)).evaluate(() => { chrome.runtime.reload(); }).catch(() => undefined);
    await pause(3000);
    await receiver.start();
    await check('after moving to a new version it is still joined, runs by itself and sends what was waiting', async () => {
      const w = await worker(context);
      equal(await w.evaluate(() => chrome.runtime.getManifest().version), '0.1.1');
      if (!await w.evaluate(async () => (await chrome.alarms.get('minute')) ?? null)) throw new Error('no alarm');
      await until('all sent', 80, () => server.minutes.length >= online + 2);
      equal([server.places, server.heartbeats.at(-1)!.version], [place, '0.1.1']);
      if (![...server.gaps.values()].some((g) => g.reason === 'not-pictured')) throw new Error('the gap that waited never came');
      equal(await waiting(), 0);
    });
  }
  if (wants('undo')) {
    await page.goto('https://news.example/');
    await check('after an undo past a newer database, what waited is sent, and so are new ones', async () => {
      await receiver.stop();
      await minuteNow(context);
      await until('one waiting', 20, async () => await waiting() === 1);
      // What a newer version would have done to the laptop's own database.
      await (await worker(context)).evaluate(() => new Promise<void>((done, no) => {
        const open = indexedDB.open('leftajar', 99);
        open.onupgradeneeded = () => { open.result.createObjectStore('rules', { keyPath: 'id' }); };
        open.onerror = () => { no(open.error); };
        open.onsuccess = () => { open.result.close(); done(); };
      }));
      await (await worker(context)).evaluate(() => { chrome.runtime.reload(); }).catch(() => undefined);
      await pause(3000);
      const before = server.minutes.length;
      await receiver.start();
      await minuteNow(context);
      await until('both sent', 80, async () => server.minutes.length >= before + 2 && await waiting() === 0);
    });
  }
  if (wants('day')) {
    await nextMinute(receiver);
    server.gaps.clear();
    await page.goto('https://www.childline.org.uk/');
    await someoneThere(context);
    await minuteNow(context, receiver);
    await until('a gap', 25, () => server.gaps.size > 0);
    await page.goto('https://news.example/');
    await nextMinute(receiver);
    // ---- The child's page ----
    const mine = await context.newPage();
    const errors: string[] = [];
    mine.on('pageerror', (e) => { errors.push(e.message); }).on('console', (m) => { if (m.type() === 'error' && !m.location().url.endsWith('/api/myNotes')) errors.push(m.text() + ' ' + new URL(m.location().url || 'about:blank').pathname); }); // this home is from before 0.2, and has none
    await mine.setViewportSize({ width: 1100, height: 900 });
    await mine.goto(home + 'day.html');
    await check('the child sees their day: pictures, gaps and the notice', async () => {
      await mine.getByRole('button', { name: /, Page at docs.example$/ }).first().waitFor({ timeout: 10_000 });
      await mine.waitForFunction(() => (document.querySelector<HTMLImageElement>('.frame img')?.naturalWidth ?? 0) > 0);
      await mine.getByRole('button', { name: /, Not pictured$/ }).first().waitFor();
      await mine.getByText('kept for 7 days').waitFor();
    });
    await check('the words are the size we meant, not the one Chrome gives an extension', async () => {
      equal(await mine.evaluate(() => [document.documentElement, document.body, document.querySelector('.hello p')!, document.querySelector('.told li')!].map((e) => getComputedStyle(e).fontSize)), ['16px', '16px', '16px', '16px']);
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
    await page.goto('https://docs.example/');
    await check('the real database passes the same checks as the stand-in', async () => {
      const code = await inBundle("import { checkShelf } from './test/shelf-spec.ts'; import { DatabaseShelf } from './src/shelf-database.ts'; const damage = (id: string) => new Promise<void>((done, no) => { const open = indexedDB.open('leftajar'); open.onerror = () => no(open.error); open.onsuccess = () => { const change = open.result.transaction('minutes', 'readwrite'); change.objectStore('minutes').delete(id); change.oncomplete = () => { open.result.close(); done(); }; }; }); export default () => checkShelf(new DatabaseShelf(), damage);");
      const passed = await page.evaluate<string[]>('(() => { ' + code.replace(/;made\.default$/, '; return made.default();') + ' })()');
      return passed.length + ' checks';
    });
    for (const name of readdirSync(path(here, 'test/stored'))) {
      await check('the real database opens what version ' + name.replace('.json', '') + ' left', async () => {
        await page.goto('https://news.example/' + name); // same rules, a fresh place
        await page.evaluate(() => new Promise<void>((done, no) => { const gone = indexedDB.deleteDatabase('leftajar'); gone.onsuccess = () => { done(); }; gone.onerror = gone.onblocked = () => { no(new Error('not deleted')); }; }));
        const left = JSON.parse(readFileSync(path(here, 'test/stored', name), 'utf8')) as { databaseVersion: number; local: { joined: { deviceId: string } }; minutes: { id: string }[]; waiting: object[]; gaps: object[] };
        await page.evaluate((old) => new Promise<void>((done, no) => {
          const open = indexedDB.open('leftajar', old.databaseVersion);
          open.onerror = () => { no(open.error); };
          open.onupgradeneeded = () => { for (const store of ['minutes', 'waiting', 'gaps'] as const) { const made = open.result.createObjectStore(store, { keyPath: 'id' }); for (const row of old[store]) made.put(row); } };
          open.onsuccess = () => { open.result.close(); done(); };
        }), left);
        const code = await inBundle("import { DatabaseShelf } from './src/shelf-database.ts'; export default async (id: string) => { const s = new DatabaseShelf(); return [await s.count(id), await s.nextMinute(id), await s.gaps(id, 9)]; };");
        const [count, minute, gaps] = await page.evaluate<[number, { id: string }, object[]]>('(() => { ' + code.replace(/;made\.default$/, '; return made.default(' + JSON.stringify(left.local.joined.deviceId) + ');') + ' })()');
        equal([count, minute, gaps], [left.minutes.length, left.minutes[0], (left.gaps as { gap: object }[]).map((g) => g.gap)]);
        if (left.minutes.length === 0 || left.gaps.length === 0) throw new Error('an empty queue proves nothing');
      });
    }
    await check('after an undo, the real database still opens when a newer version has added to it', async () => {
      await page.goto('https://news.example/undone');
      const code = await inBundle(`import { DatabaseShelf } from './src/shelf-database.ts'; import { minute } from './test/shelf-spec.ts';
        const request = (r) => new Promise((done, no) => { r.onsuccess = () => done(r.result); r.onerror = () => no(r.error); });
        export default async () => {
          await request(indexedDB.deleteDatabase('leftajar'));
          const first = new DatabaseShelf();
          await first.addMinute(minute(1), 'one');
          const newer = indexedDB.open('leftajar', 9);
          newer.onupgradeneeded = () => { newer.result.createObjectStore('rules', { keyPath: 'id' }).put({ id: 'kept' }); };
          (await request(newer)).close();
          const shelf = new DatabaseShelf();
          await shelf.addMinute(minute(2), 'one');
          const again = await request(indexedDB.open('leftajar'));
          const rules = await request(again.transaction('rules').objectStore('rules').getAll());
          again.close();
          return [await shelf.count('one'), rules.length];
        };`);
      equal(await page.evaluate('(() => { ' + code.replace(/;made\.default$/, '; return made.default();') + ' })()'), [2, 1]);
    });
  }
  if (wants('forgotten')) {
    await noTrouble();
    await check('a laptop that home has forgotten still leads to Childline', async () => {
      server.places = [];
      await page.goto('https://news.example/');
      await page.bringToFront();
      await minuteNow(context, receiver);
      await until('home refuses it', 60, async () => (await worker(context)).evaluate(async () => (await chrome.storage.local.get('refused'))['refused'] === true));
      // Nothing here can press the sign, so this opens what the sign opens.
      const lost = await context.newPage();
      await lost.goto(home + 'setup.html');
      await lost.getByText('Join this laptop').waitFor();
      if (keep) await lost.screenshot({ path: path(keep, 'setup-forgotten.png'), fullPage: true });
      await lost.getByText('Home has forgotten this laptop. It is not your fault.').waitFor({ timeout: 5000 });
      await lost.getByText('new code for Juniper.').waitFor({ timeout: 5000 });
      equal(await lost.getByText('Pictures start when the laptop joins').count(), 0);
      await lost.getByRole('button', { name: 'My pictures and Childline' }).click();
      await lost.getByRole('link', { name: 'Go to Childline' }).waitFor();
      // "It still takes pictures" is true: this one was taken after home forgot it.
      await lost.getByText('still waiting to go home').waitFor();
      await lost.getByRole('button', { name: /, Page at news.example$/ }).waitFor();
    });
  } else await noTrouble();
} finally {
  await context.close().catch(() => undefined);
  await receiver.stop().catch(() => undefined);
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? 'All passed' : failed + ' FAILED');
process.exit(failed === 0 ? 0 : 1);
