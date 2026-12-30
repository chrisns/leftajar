// The parts together, on this computer: node proof/scripts/prove.ts, or npm run prove for this and every other browser test. About ten minutes, because the minutes are real ones.
// The servers are the built programs, the extension is unpacked from a signed package that the update server handed over,
// and the parent signs in with a browser. The laptop is Playwright's Chromium: it cannot install by policy or update itself.
// The version is the extension's own, and the update after it.
// --part outage is the server killed for three minutes, and --part update is two windows and the next version. Each has a family and a laptop of
// its own, so that they can run side by side. Without it, one after the other.
// --keep directory   leaves pictures of what a parent and a child saw
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { loadavg, tmpdir } from 'node:os';
import { dirname, join as path } from 'node:path';
import { parseArgs } from 'node:util';
import type { DayView, Overview } from '@leftajar/contract';
import { everythingKept, join, noonZone, openBrowser, someoneThere, until, worker } from '@leftajar/extension/rig';
import { openCrx } from '@leftajar/release';
import { chromium } from 'playwright';
import { built, buildServers, freePort, pretendFamily, Program, stoppedCleanly } from './servers.ts';
import { throwawayReleases } from './throwaway.ts';
import { watch } from './watch.ts';

const { keep, part } = parseArgs({ options: { keep: { type: 'string' }, part: { type: 'string' } } }).values;
const parts = ['outage', 'update'];
if (part === undefined) {
  const passed = parts.map((name) => spawnSync(process.execPath, [import.meta.filename, '--part', name, ...(keep ? ['--keep', keep] : [])], { stdio: 'inherit' }).status === 0);
  process.exit(passed.every(Boolean) ? 0 : 1);
}
if (!parts.includes(part)) throw new Error('--part is one of: ' + parts.join(', '));
if (keep) mkdirSync(keep, { recursive: true });
const { version: ours } = JSON.parse(readFileSync(new URL('../../extension/package.json', import.meta.url), 'utf8')) as { version: string };
const [current, next] = [ours, ours.replace(/\d+$/, (patch) => String(Number(patch) + 1))];
const work = mkdtempSync(path(tmpdir(), 'leftajar-proof-'));
const began = Date.now();
/** This looks at one day, so it is noon for the pretend family whenever it runs. */
const timeZone = noonZone(began);
/** What went wrong on a page that a parent or a child was looking at. */
const faults: string[] = [];
/** Each step needs the one before, so the first failure ends it. */
async function step(what: string, job: () => unknown): Promise<void> {
  try {
    const found = await job();
    assert.deepEqual(faults, []);
    console.log(`ok    ${what}${typeof found === 'string' ? ': ' + found : ''}`);
  } catch (error) { console.log('FAIL  ' + what); throw error; }
}

console.log('Building the servers, the page and two signed releases');
buildServers(path(work, 'servers'));
const releases = await throwawayReleases({ directory: path(work, 'made'), key: path(work, 'throwaway.pem'), versions: [current, next], test: () => undefined });
const live = path(work, 'live');
cpSync(releases.of(current), live, { recursive: true });
const { settings, passphrase } = pretendFamily(work, timeZone);
const [familyPort, updatesPort] = [await freePort(), await freePort()];
const origin = 'http://127.0.0.1:' + familyPort;
const updatesOrigin = 'http://127.0.0.1:' + updatesPort;
const family = new Program('family', {
  ...settings, LEFTAJAR_ORIGIN: origin, LEFTAJAR_PORT: String(familyPort), LEFTAJAR_DATA_DIR: path(work, 'data'), LEFTAJAR_RELEASE_DIR: live,
  LEFTAJAR_PARENT_DIR: built.pages,
});
const updates = new Program('updates', { LEFTAJAR_UPDATE_ORIGIN: updatesOrigin, LEFTAJAR_PORT: String(updatesPort), LEFTAJAR_RELEASE_DIR: live });

/** Does what Chrome does with an update address, then unpacks what it was given. */
async function install(version: string, into: string): Promise<string> {
  const xml = await (await fetch(updatesOrigin + '/update/trial/update.xml')).text();
  const [appId, codebase, offered, hash] = ['appid', 'codebase', 'version', 'hash_sha256'].map((name) => new RegExp(`<(?:app|updatecheck)[^>]*\\b${name}='([^']*)'`).exec(xml)?.[1]);
  assert.deepEqual([appId, offered], [releases.extensionId, version]);
  const crx = Buffer.from(await (await fetch(codebase!)).arrayBuffer());
  assert.equal(createHash('sha256').update(crx).digest('hex'), hash);
  const opened = openCrx(crx); // throws unless the signature is sound
  assert.equal(opened.extensionId, appId);
  for (const [name, body] of opened.files) { mkdirSync(dirname(path(into, name)), { recursive: true }); writeFileSync(path(into, name), body); }
  return `${opened.files.size} files, ${Math.round(crx.length / 1024)} KB`;
}

const phoneBrowser = await chromium.launch();
const laptopFiles = path(work, 'extension');
let laptop: Awaited<ReturnType<typeof openBrowser>> | null = null;
/** All that the laptop held, at two moments. */
const held: string[] = [];
/** Why a step may have failed: a locked or busy computer looks just like a fault of ours. Printed only on failure. */
async function clues(): Promise<string> {
  if (!laptop) return 'The laptop never started';
  const seen = await (await worker(laptop)).evaluate(async () => JSON.stringify({
    locked: await chrome.idle.queryState(60), windows: (await chrome.windows.getAll({ populate: true })).map((w) => [w.state, w.focused, w.tabs?.map((t) => [t.active, t.status, t.url])]),
    ...await chrome.storage.session.get(null), ...await chrome.storage.local.get(['problems', 'openGap', 'gapsToShelve', 'failedInARow', 'blindMinutes', 'lastMinute']),
  }, null, 1));
  return seen + '\nLoad on this computer: ' + loadavg().map((n) => n.toFixed(1)).join(', ');
}
try {
  await family.start();
  await updates.start();
  await step('the update server hands over the signed ' + current, () => install(current, laptopFiles));

  const phone = await (await phoneBrowser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: 'en-GB', reducedMotion: 'reduce' })).newPage();
  phone.setDefaultTimeout(15_000);
  await watch(phone, 'the parent page', faults);
  const asParent = <T>(name: string, input: object): Promise<T> => phone.evaluate(async ([to, body]) =>
    (await fetch(to!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: body! })).json(), ['/api/' + name, JSON.stringify(input)]) as Promise<T>;
  const today = (): Promise<DayView> => asParent<DayView>('day', { childId: 'pretend', localDate: null });
  const shot = async (name: string): Promise<void> => { if (keep) await phone.screenshot({ path: path(keep, name + '.png') }); };

  laptop = await openBrowser(laptopFiles, path(work, 'profile'));
  const context = laptop;
  const onLaptop = async <T>(job: () => T | Promise<T>): Promise<T> => (await worker(context)).evaluate(job) as Promise<T>;
  if (await onLaptop(() => chrome.idle.queryState(60)) === 'locked') throw new Error('Unlock this computer first. A locked one counts as not in use, so nothing would be pictured.');
  const home = new URL('.', (await worker(context)).url()).href;
  const page = context.pages()[0]!;
  await page.goto('https://docs.example/castles?name=private');
  for (const extra of context.pages()) if (extra !== page) await extra.close();

  await step('a parent signs in, and the laptop joins with the code on their page', async () => {
    await phone.goto(origin);
    await phone.getByLabel('Your name').fill('Alex');
    await phone.getByLabel('Passphrase').fill(passphrase);
    await phone.getByRole('button', { name: 'Sign in' }).click();
    await phone.getByRole('button', { name: 'Join a laptop' }).click();
    await join(context, { origin }, await phone.locator('.code').innerText());
    await phone.getByRole('button', { name: 'Done' }).click();
    await phone.getByText(current + ', the newest').waitFor();
  });

  const lastMinute = (): Promise<{ at: number; ended: boolean } | null> => onLaptop(async () => ((await chrome.storage.session.get('minute')) as { minute?: { at: number; ended: boolean } }).minute ?? null);
  /** Waits for the laptop's own timer. Nothing here hurries it. */
  async function nextMinute(): Promise<number> {
    const before = await lastMinute();
    return until('the next minute', 80, async () => { const now = await lastMinute(); return now && now.at !== before?.at && now.ended ? now.at : null; });
  }
  const waiting = (): Promise<string[]> => onLaptop(() => new Promise<string[]>((done, no) => {
    const open = indexedDB.open('leftajar');
    open.onerror = () => { no(open.error); };
    open.onsuccess = () => { const all = open.result.transaction('waiting').objectStore('waiting').getAllKeys(); all.onsuccess = () => { open.result.close(); done(all.result as string[]); }; };
  }));
  const clock = (at: number): string => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone });
  const minutes = async (): Promise<DayView['laptops'][number]['minutes']> => (await today()).laptops.flatMap((l) => l.minutes);

  const first = await nextMinute();
  await step('a picture arrives by itself and is on the parent page', async () => {
    // The one from joining can be a minute older. The page asks home once a minute, so it is loaded again only when this minute's is there.
    await until('it arrives', 20, async () => (await minutes()).some((m) => clock(Date.parse(m.at)) === clock(first)));
    await phone.reload();
    // Pictures are at least 30 seconds apart, so the one after joining and the timer's own can both be from this minute.
    await phone.getByRole('button', { name: clock(first) + ', Page at docs.example' }).first().waitFor();
  });
  if (part === 'outage') {
    // ---- The server is gone, as in a power cut ----
    await family.stop('SIGKILL');
    const during: number[] = [];
    for (const site of ['news.example', 'www.childline.org.uk', 'game.example']) {
      await page.goto(`https://${site}/`);
      // With nobody at this computer, a page left out counts as "Not in use": we never look there for something playing.
      if (site === 'www.childline.org.uk') await someoneThere(context);
      during.push(await nextMinute());
    }
    let queued: string[] = [];
    await step('with the server killed for three minutes, what was pictured waits on the laptop', async () => {
      queued = await waiting();
      assert.equal(queued.length, 2);
    });
    held.push(await everythingKept(context)); // now, while the queue still has something in it
    await step('a child can still see what is waiting', async () => {
      const mine = await context.newPage();
      await watch(mine, "the child's page", faults);
      await mine.goto(home + 'day.html');
      await mine.getByText('still waiting to go home').waitFor({ timeout: 25_000 });
      await mine.getByRole('button', { name: clock(during[0]!) + ', Page at news.example' }).waitFor();
      await mine.getByRole('button', { name: clock(during[1]!) + ', Not pictured' }).waitFor();
      await mine.waitForFunction(() => document.querySelector<HTMLImageElement>('.frame img')!.naturalWidth > 0);
      await mine.waitForTimeout(400); // pictures fade in
      if (keep) await mine.screenshot({ path: path(keep, 'child-away.png') });
      await mine.close();
    });
    await step('the parent page says it cannot reach home', async () => { await phone.getByText('Cannot reach home').waitFor({ timeout: 70_000 }); await shot('parent-server-gone'); });

    await family.start();
    await page.goto('https://docs.example/castles');
    const back = await nextMinute();
    await step('when it is back, nothing is missing', async () => {
      await until('the queue empties', 60, async () => (await waiting()).length === 0 && (await minutes()).some((m) => Math.abs(Date.parse(m.at) - back) < 5000));
      const day = await today();
      const [only] = day.laptops;
      const here = new Set(only!.minutes.map((m) => m.id));
      assert.deepEqual(queued.filter((id) => !here.has(id)), []);
      // Every moment from the first picture to the last is a picture or a gap with a reason, and only the help site is a gap.
      const pieces = [...only!.minutes.map((m) => ({ from: Date.parse(m.at), to: Date.parse(m.at) + 60_000, reason: 'pictured' })),
        ...only!.gaps.map((g) => ({ from: Date.parse(g.from), to: Date.parse(g.to), reason: g.reason as string }))]
        .filter((p) => p.from >= first - 5000).toSorted((a, b) => a.from - b.from);
      pieces.slice(1).forEach((p, i) => { assert.ok(Math.abs(p.from - pieces[i]!.to) < 5000, 'a hole before ' + new Date(p.from).toISOString()); });
      assert.deepEqual(pieces.map((p) => p.reason), ['pictured', 'pictured', 'not-pictured', 'pictured', 'pictured']);
      assert.ok(Math.abs(pieces[2]!.from - during[1]!) < 5000);
      return pieces.map((p) => `${clock(p.from)} ${p.reason}`).join(', ');
    });

    await step('the parent page shows it all, the help site only as "Not pictured"', async () => {
      await phone.getByText('Cannot reach home').waitFor({ state: 'hidden', timeout: 70_000 });
      // The page asks home once a minute. If it asked while the laptop was still catching up, the rest comes with the next one.
      for (const [i, words] of [[0, 'Page at news.example'], [1, 'Not pictured'], [2, 'Page at game.example']] as const) {
        await phone.getByRole('button', { name: clock(during[i]!) + ', ' + words }).waitFor({ timeout: 70_000 });
      }
      await phone.locator('.day .strip').scrollIntoViewIfNeeded();
      await shot('parent-day');
      await phone.getByRole('button', { name: clock(during[0]!) + ', Page at news.example' }).click();
      const width = await (await phone.waitForFunction(() => { const i = document.querySelector<HTMLImageElement>('dialog[open] .stage img'); return i?.naturalWidth || null; })).jsonValue();
      await shot('parent-picture');
      await phone.getByRole('button', { name: 'Later' }).click();
      await phone.getByRole('heading', { name: 'Not pictured' }).waitFor();
      await shot('parent-gap');
      await phone.goBack();
      assert.ok(width! > 1300, 'the picture was only ' + width + ' wide');
      return 'the picture is ' + width + ' wide';
    });
    await step('the child sees the same day in the same words', async () => {
      const mine = await context.newPage();
      await watch(mine, "the child's page", faults);
      await mine.setViewportSize({ width: 1366, height: 680 });
      await mine.goto(home + 'day.html');
      await mine.getByRole('navigation', { name: 'Day' }).waitFor();
      await phone.reload();
      await phone.getByRole('navigation', { name: 'Day' }).waitFor();
      const words = '.day .rows';
      const [parents, childs] = await until('the same minutes on both', 10, async () => {
        const both = await Promise.all([phone.locator(words).innerText(), mine.locator(words).innerText()]);
        return both[0].split('\n').length === both[1].split('\n').length ? both : null;
      });
      assert.equal(childs, parents);
      if (keep) await mine.screenshot({ path: path(keep, 'child-day.png'), fullPage: true });
      await mine.close();
    });
    held.push(await everythingKept(context));
    await step('nothing anywhere names the help site or a query', async () => {
      const places = {
        // Not its script, which holds the list of help sites so as never to ask for one.
        'the parent page': await phone.evaluate(() => { const page = document.documentElement.cloneNode(true) as HTMLElement; for (const script of page.querySelectorAll('script')) script.remove(); return page.outerHTML; }), 'the server, unsealed': JSON.stringify([await today(), await asParent<Overview>('overview', {})]), 'the server output': family.output + updates.output,
        'the laptop': held.join(),
      };
      // Ordinary pages do turn up there, so the search is looking in the right place.
      assert.match(held[0]!, /news\.example/);
      for (const [where, text] of Object.entries(places)) assert.doesNotMatch(text, /childline|name=private/i, where);
    });
  }

  if (part === 'update') {
    await step('two windows side by side are both pictured', async () => {
      const [opened] = await Promise.all([context.waitForEvent('page'), onLaptop(async () => {
        const [left] = await chrome.windows.getAll();
        await chrome.windows.update(left!.id!, { left: 0, top: 0, width: 683, height: 768 });
        const right = await chrome.windows.create({ url: 'about:blank' });
        await chrome.windows.update(right!.id!, { left: 683, top: 0, width: 683, height: 768 });
      })]);
      await opened.goto('https://game.example/');
      const at = await nextMinute();
      const both = await until('it arrives', 20, async () => (await minutes()).find((m) => Math.abs(Date.parse(m.at) - at) < 5000));
      assert.deepEqual(both.windows.map((w) => w.pictured && w.page.url).toSorted(), ['https://docs.example/castles', 'https://game.example/']);
      await opened.close();
      await onLaptop(async () => { const [left] = await chrome.windows.getAll(); await chrome.windows.update(left!.id!, { width: 1366 }); });
    });

    // ---- The next version ----
    cpSync(releases.of(next), live, { recursive: true });
    await step('a new release needs no restart: the laptop is told, and asks Chrome', async () => {
      await phone.reload();
      await phone.getByText(`${current}, not the newest (${next})`).waitFor();
      await nextMinute();
      const asked = await until('Chrome answers', 30, () => onLaptop(async () => {
        const { updateAsked } = await chrome.storage.session.get('updateAsked') as { updateAsked?: { version: string; answer?: string | null } };
        return updateAsked && updateAsked.answer !== undefined ? updateAsked : null;
      }));
      assert.equal(asked.version, next);
      // Only a laptop with the policy has somewhere to look. What matters here is that Chrome was asked, and spoke.
      assert.ok(['no_update', 'throttled', 'update_available'].includes(asked.answer ?? ''), 'Chrome said ' + asked.answer);
      return 'Chrome said ' + asked.answer;
    });
    await step(`the signed ${next} carries on where ${current} left off`, async () => {
      const before = (await today()).laptops;
      await install(next, laptopFiles);
      // Chrome does this part itself on a laptop. Here the files are swapped by hand, and only the restart is real.
      await onLaptop(() => { chrome.runtime.reload(); }).catch(() => undefined);
      await until(next + ' runs', 20, async () => await onLaptop(() => chrome.runtime.getManifest().version).catch(() => '') === next);
      const at = await nextMinute();
      await until('its picture arrives', 30, async () => (await minutes()).some((m) => Math.abs(Date.parse(m.at) - at) < 5000));
      const after = (await today()).laptops;
      assert.deepEqual(after.map((l) => l.deviceId), before.map((l) => l.deviceId));
      await phone.reload();
      await phone.getByText(next + ', the newest').waitFor();
      assert.equal(await phone.getByText('Still to arrive').count(), 0);
      await phone.locator('.laptops').scrollIntoViewIfNeeded();
      await shot('parent-updated');
    });
  }

  const notes = await onLaptop(async () => ((await chrome.storage.local.get('problems')) as { problems: { what: string }[] }).problems.map((p) => p.what));
  console.log('Notes the laptop left for a grown-up: ' + (notes.join(' | ') || 'none'));
  await step("no faults on the parent page, the child's page or in either server", () => {
    assert.deepEqual(faults, []);
    assert.doesNotMatch(family.output + updates.output, /Internal error|NOT all deleted|refused/);
  });
  await step('both servers stop cleanly when asked', async () => {
    assert.deepEqual(await family.stop('SIGTERM'), stoppedCleanly, 'the family server');
    assert.deepEqual(await updates.stop('SIGTERM'), stoppedCleanly, 'the update server');
  });
  console.log(`All passed in ${Math.round((Date.now() - began) / 60_000)} minutes`);
} catch (error) {
  console.log(String(error instanceof Error ? error.stack : error) + '\nFaults on the pages: ' + (faults.join(' | ') || 'none') + '\nThe family server said:\n' + family.output);
  console.log('The laptop: ' + await clues().catch((e: unknown) => 'could not be asked: ' + String(e)));
  process.exitCode = 1;
} finally {
  await laptop?.close().catch(() => undefined);
  await phoneBrowser.close();
  await family.stop('SIGKILL');
  await updates.stop('SIGKILL');
  rmSync(work, { recursive: true, force: true });
}
