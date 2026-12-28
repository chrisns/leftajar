# Asking for more time or a site: from the tap to the answer

23 December 2026. Base: `leftajar-next/trial/` (the same files as the builders' base) plus `docs/swarm/patches/two-NE5.patch`. 0.2 only: 0.1 has no asking.

**PROVEN**: run here, on a stand-in for Chrome or in Chromium on a desktop computer, or found by searching our code. **DOCUMENTED**: a source says so. **READ**: follows from our code, not run. **GUESS**: nobody has checked. No child, parent or Chromebook took part.

## 1. The answer

**The answer belongs on the screen where the child tapped.** A pop-up is not enough, and waiting must never look like refusal or like a phone that is ringing.

1. Tap once. The covering screen says the question is saved, whether home has it, and that no phone rings. The button goes, so there is no second tap to be refused.
2. A parent answers. The same screen says who, what, when and their words.
3. Nobody answers. It is never a yes and never a no. The child reads that nobody answered, and the button comes back.
4. A parent's "Give 15 min" should answer the waiting time question, so one wish is one gift. `two-T15_1.patch` already builds that: take theirs, not a second copy.

No new permission, server route, stored field or message to anybody. 45 lines added and 13 removed in 7 extension files. No server or parent page change.

## 2. What is wrong today

All against the base. Steps for the first: give a child 1 minute of fun, open a YouTube page, wait, tap "Ask for 15 more minutes", say no as a parent with "After tea".

1. **The answer never reaches the covering screen (PROVEN, Chromium 151).** 8 and 20 seconds after the no, it still read "Asked. The answer will pop up here.", with the ask button, and a screenshot at 8 seconds showed no pop-up. Already found and mended by `two-T17_2.patch`: our notes were drawn under the cover. With that patch the pop-up still goes after 12 seconds (`corner.ts`, READ), leaving the old line and button.
2. **After a no, the page still says "Nobody has said no" (PROVEN, test 2).** Unlisted sites on "Ask first": ask for a site, say no, open its address again. The design already wants better (`topics/child-ux.md` `block.no`; `spec/9.md`: a no reads "Alex said no" on every page). I found no queued patch that changes this cover.
3. **Waiting looks like not having asked (PROVEN, browser and test 1).** The button stays. A second tap is refused: "You have asked already" (`home.test.ts`). `tune/13.md` wants the button off while a time question waits. I found no queued patch that does it.
4. **A yes can open nothing (PROVEN, test 3).** With no fun minutes left, the server takes "yes, open it, as fun". The page stays shut and nothing on it mentions the yes. Near `redteam/24.md` (stopped), NC3 (closer rule) and `tune/15.md` change 2 (closing time).
5. **"Give 15 min" leaves a waiting question open (PROVEN, parent page).** One press is sent and no answer, so a second yes gives 15 more. Known (`redteam/24.md`), and built in `two-T15_1.patch`.
6. **Nothing tells a parent (PROVEN by search: no push, mail or webhook in the code).** Known: `tune/15.md`.

## 3. Exactly what happens

On the covering screen, and on our page that stands in for a page that is not open. Times are home's clock. "X" is the parent.

| State | The child reads (the new line, bold on the covering screen) | Button |
|---|---|---|
| Tapped, home out of reach | "15 more minutes: asked at 18:01. It has not reached your grown-ups yet. Go and tell them." | Gone |
| Home has it | "15 more minutes: asked at 18:01. No answer yet. It does not ring their phones, so go and tell them." | Gone |
| Yes, and the page may open | The cover goes by itself. The existing pop-up and "What you asked for" say who | None |
| Yes, but still shut | "hamsters.example: X said yes at 18:03." under the reason it is still shut | What the reason offers |
| No | "hamsters.example: X said not this time at 18:03. “After tea”". "Nobody has said no." is taken off | Back |
| Nobody answered | "15 more minutes: nobody answered, and nobody said no. You can ask again, or go and find them." | Back |
| Never left the laptop (READ) | "... it did not reach your grown-ups in time. You can ask again, or go and find them." | Back |
| Yes while the child is away, page opens (READ) | Only the 12 second pop-up and "What you asked for". Whether it shows later is T17.3's ground | None |
| Yes to time, then those minutes run out too (READ) | "... X said yes at 18:03." stays under "used up" until 04:00 | Back |

A question about a site shows only on that site's cover. A question about time shows where fun has run out, shut for the night or been stopped. Help sites are never covered and cannot be asked for (unchanged, `my-time.ts` `keepAsk`). Listed homework is never shut by fun running out or stopping, so it does not wait on an answer. A new site waits on one only if a parent chose "Ask first" for unlisted sites.

### How long

| Step | When | Mark |
|---|---|---|
| Cover changes after the tap | At once | PROVEN, Chromium: there when read 4 seconds later |
| Question reaches home | At once. Out of reach, tried again at each 30 second look | READ, `worker.ts`, `link.ts` |
| A parent sees it | Within 60 seconds if their page is open and showing, and when they bring it back. Otherwise whenever they next look | READ, `parent-page.ts` |
| Answer reaches a laptop in use | About a second: the check-in is held open for 25 seconds and let go when a parent answers | READ, `news.ts`; PROVEN, Chromium: there when read 8 seconds later |
| Laptop untouched for over 2 minutes | At the next 30 second look | READ, `worker.ts` `talkSoon` |
| Laptop asleep or shut | When it wakes | DOCUMENTED, an alarm does not wake a device [2] |
| Time question, nobody answers | Waits until 04:00. The line then says nobody answered, until 3 days after the asking | PROVEN that the next day says so (test 4). How long it stays: READ, `two-NE5` |
| Site question, nobody answers | Waits 7 days, then the same line, until 9 days after the asking | READ, `two-NE5` |

The 25 second hold is under Chrome's 30 second limit for a reply to an extension's worker [1]. "Untouched" is Chrome's own idle state [3].

## 4. The parent's side

- **They are never answered for.** Software says neither yes nor no, and silence gives no minutes.
- **First answer wins.** The other is told it was already answered (existing, `server/test/control/asks.test.ts`).
- **One wish, one gift** is `two-T15_1.patch`. It also tells the parent who was second (READ). I had written the same change to the "Give 15 min" button, but mine could end silently for that second parent, so it is not in my patch.
- **Nothing new rings them.** `tune/15.md` already decided: count two weeks of questions first (`TUNE-QUEUE.md` M8.7). I agree. Telling the child plainly that nothing rings is what makes silent questions bearable.
- **What they promise:** "We answer when we see it, or you come and find us. We will not be cross that you asked."

## 5. Not doing, and why

| Idea | Why not |
|---|---|
| Minutes by themselves if nobody answers | A yes by silence. It pays a child to ask when nobody is looking |
| A phone notice now | Unmeasured. It needs a way out of a server that may call nobody (`leftajar/deploy/network-policy.yaml`) or a job in a home automation system, if a household has one, and a parent rung all evening soon stops looking |
| A wait after a no (`block.no` says 7 days with no button) | Nothing rings, so asking again costs nobody anything. This takes a side on open question 7 in `spec/18-promise.md`: a parent decides |
| A "Why?" box on the covering screen | Our page and "My time" have one. A box over a page is one more thing to guard |
| "Asked, seen by X" | Tells a child they are being ignored when somebody is cooking |

## 6. How to prove it

Run with one worker.

| Command | Before (base + `two-NE5`) | After |
|---|---|---|
| `npx vitest run extension/test/enforce/answer.test.ts --maxWorkers=1` | 4 of 4 fail | 4 of 4 pass |
| `npx vitest run extension/ --maxWorkers=1` | not run | 153 of 154; the one failure was my changed status word, then mended |
| `... answer.test.ts mended.test.ts`, after that mend | | 37 of 37 pass |
| `npm run typecheck -- extension parent proof` | not run | all ok |

In the second-to-last run `mended.test.ts` wanted the word "Asked". The status now starts with it again. The browser runs were made before that one word changed; the status line is wiped when the cover redraws, and no screen they read shows it. The "after" runs were made with my parent page change still in the copy; it touches no extension file.

The parent page fault was measured with one added check in `control-browser.ts` (tap "Give 15 min" with a time question on show): the base sent 0 answers and 1 press. `two-T15_1` carries its own check.

The covering screen in real Chromium, same script on both builds:

| Moment | Before | After |
|---|---|---|
| 4 s after the tap | button, "Asked. The answer will pop up here." | "15 more minutes: asked at 18:01. No answer yet. It does not ring their phones, so go and tell them." No button |
| 8 s and 20 s after the no | the same as after the tap | "15 more minutes: Alex said not this time at 18:01. “After tea”", with the button back |

The script is in the patch: `node extension/scripts/answer-browser.ts --keep <folder>` saves the three screens.

**Still to do on a Chromebook (nothing here has run on one):** ask with home off and on; say no while a game is covered and read the screen aloud with the child; leave the laptop 3 minutes, say yes, touch a key and time it; ask at 18:00 and look next morning.

## 7. What it gives up

- **No phone rings.** A child can still wait all evening if they do not go and find someone.
- **Answering works only where the parent's phone reaches home** (no tunnel yet), and the laptop must reach home to hear it.
- **A yes can still open nothing** (no minutes, stopped, shut for the night). The child is now told truthfully, but the parent is not warned on the site sheet. That warning is the next small thing to build. `tune/15.md` change 2 covers minutes after closing time.
- **The list at the foot of our page** still says "no answer yet" for a question that has not left the laptop. The line at the top says it truly; `two-T13_2.patch` mends the list.
- **The wording is not yet the project's.** `two-T13_2` says "Alex said no"; my line says "said not this time". Change one word in `askedLine` (and its test) if theirs goes in.
- **The button is gone while waiting,** so no words can be added afterwards, and there is no "stop asking".
- **All YouTube videos share one address** once the video number is dropped, so a no for one shows on another's cover (the same rule already stops a second question while one waits, READ, `keepAsk`).
- **The words have not been read by a child.** GUESS that they are short enough for a young child.

## 8. Cost and order

- 45 lines added and 13 removed in 7 extension files, one test file of 82 lines, one browser script of 157 lines.
- No new permission, call, server code, stored field or contract change. The cover's new line is worked out each time from what the laptop already holds.
- The parent's note now also appears on the covering screen, inside our closed box, as pop-ups already do.
- One more look at the pages after a question reaches home.

Order: `two-NE5.patch`, then this. Tried with `patch --dry-run` only, never run together: `two-T17_2` then applies; `two-T15_1` leaves one hunk of `worker.ts` to join by hand; `two-T13_2` leaves hunks in `our-page.ts`, `view.ts`, `words.ts` and `worker.ts`.

## Sources

All opened 23 December 2026. None showed a date in what was read.

1. Chrome, extension service worker lifecycle: https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
2. Chrome, alarms: https://developer.chrome.com/docs/extensions/reference/api/alarms
3. Chrome, idle: https://developer.chrome.com/docs/extensions/reference/api/idle

## 9. The patch

From the package root, after `two-NE5.patch`: `patch -p1`.

````diff
diff --git a/extension/scripts/answer-browser.ts b/extension/scripts/answer-browser.ts
new file mode 100644
--- /dev/null
+++ b/extension/scripts/answer-browser.ts
@@ -0,0 +1,157 @@
+// Usage: node scripts/enforce-browser.ts [--keep directory]     About six minutes. Not between 23:00 and 04:00: fun is shut then in any rules.
+// The joined extension in Playwright's Chromium, with the real family server and made-up sites, all on this computer.
+// --keep writes pictures of what a child sees.
+import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
+import type { AddressInfo } from 'node:net';
+import { tmpdir } from 'node:os';
+import { join as path } from 'node:path';
+import { parseArgs } from 'node:util';
+import { exampleRules } from '@leftajar/contract/example';
+import { createHttpServer } from '@leftajar/server';
+import { chromium, type BrowserContext, type Page, type Worker } from 'playwright';
+import { draftOf, openHome } from '../test/enforce/home.ts';
+import { buildExtension } from './build.ts';
+import { cloudgamePage, openSites, pressOurs, reads } from './made-up.ts';
+
+const { keep } = parseArgs({ options: { keep: { type: 'string' } } }).values;
+if (keep) mkdirSync(keep, { recursive: true });
+const work = mkdtempSync(path(tmpdir(), 'leftajar-enforce-browser-'));
+const [out, profile] = [path(work, 'built'), path(work, 'profile')];
+const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
+async function until<T>(what: string, seconds: number, look: () => T | Promise<T>): Promise<NonNullable<T>> {
+  for (const end = Date.now() + seconds * 1000; ;) {
+    const found = await look();
+    if (found) return found;
+    if (Date.now() > end) throw new Error('Never happened: ' + what);
+    await pause(200);
+  }
+}
+let failed = 0;
+async function check(what: string, job: () => unknown): Promise<void> {
+  try { const found = await job(); if (found === false) throw new Error('was false'); console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : '')); }
+  catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).split('\n')[0]); }
+}
+const equal = (found: unknown, wanted: unknown): void => { if (JSON.stringify(found) !== JSON.stringify(wanted)) throw new Error('found ' + JSON.stringify(found) + ', wanted ' + JSON.stringify(wanted)); };
+
+// ---- The sites ----
+const plain = `<video id=v muted autoplay playsinline width=320></video><script>const c=document.createElement('canvas'),d=c.getContext('2d');let n=0;setInterval(()=>{d.fillStyle='hsl('+(n++%360)+' 70% 45%)';d.fillRect(0,0,300,150)},40);v.srcObject=c.captureStream(25);v.play()</script>`;
+const essay = '<h1>My work</h1><textarea id=t rows=6 cols=60></textarea>';
+const sites = await openSites(work, (host) => (host.startsWith('cloudgame.') ? cloudgamePage : host.endsWith('youtube.com') ? plain : essay));
+
+// ---- Home ----
+const home = await openHome(Date.now);
+const heard: { name: string; at: number }[] = [];
+/** Everything the laptop sent, as it came. Pictures are left out: in base64 they could spell anything. */
+const bodies: string[] = [];
+const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: async (request) => {
+  heard.push({ name: new URL(request.url).pathname.slice(5), at: Date.now() });
+  bodies.push(decodeURIComponent(request.url) + ' ' + (await request.clone().text()).replace(/"(full|small)":"[^"]*"/g, ''));
+  return home.family.fetch(request);
+} });
+await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
+const origin = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
+const alex = await home.parent();
+const control = async () => (await alex('control', {})).children[0]!;
+const all = { funOpens: '04:00', laptopOpens: null };
+let version = 0;
+/** All day long, with this many minutes of fun. */
+async function rules(funMinutes: number): Promise<void> {
+  const day = { ...all, funMinutes };
+  const night = { funCloses: '23:59', laptopCloses: null };
+  await alex('saveRules', { childId: 'child-1', basedOn: version, from: 'today', draft: { ...draftOf(exampleRules.juniper), days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } });
+  version += 1;
+}
+let orders = 0;
+const press = (what: Parameters<typeof alex<'press'>>[1]['press']) => alex('press', { childId: 'child-1', id: 'order-' + (orders += 1), press: what }).then(() => 'order-' + orders);
+const [stopNow, takeBack] = [() => press({ kind: 'stop-fun', inMinutes: 0, forMinutes: 30 }), (orderId: string) => alex('takeBack', { childId: 'child-1', orderId })];
+
+// ---- The browser ----
+const open = async (): Promise<BrowserContext> => {
+  const context = await chromium.launchPersistentContext(profile, {
+    channel: 'chromium', headless: true, viewport: null, ignoreHTTPSErrors: true,
+    args: ['--disable-extensions-except=' + out, '--load-extension=' + out, '--ignore-certificate-errors', '--screen-info={0,0 1366x768}', '--window-size=1366,768',
+      `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}`],
+  });
+  context.on('page', (page) => { page.on('dialog', (dialog) => { asked += 1; void dialog.dismiss().catch(() => undefined); }); });
+  return context;
+};
+let asked = 0;
+async function worker(): Promise<Worker> {
+  return until('the worker', 15, async () => {
+    for (const found of context.serviceWorkers().toReversed()) if (await Promise.race([found.evaluate(() => typeof chrome.alarms).catch(() => ''), pause(500)]) === 'object') return found;
+    return null;
+  });
+}
+const saved = async <T>(key: string): Promise<T> => (await worker()).evaluate(async (k) => (await chrome.storage.local.get(k))[k], 'enforce.' + key) as Promise<T>;
+/** Chrome would call a child with a controller idle, so the script says which. */
+const somebodyThere = async (state: 'active' | 'idle'): Promise<void> => (await worker()).evaluate((s) => chrome.storage.session.set({ testIdle: s }), state);
+/** Fun seconds so far: those home knows and those still here. */
+async function fun(as: 'fun' | 'school' = 'fun'): Promise<number> {
+  const [used, unsent, notes] = [await saved<{ funSeconds: number }[]>('used'), await saved<{ as: string; seconds: number }[]>('unsent'), await saved<{ as: string; ms: number }[]>('notes')];
+  const here = (unsent ?? []).filter((m) => m.as === as).reduce((s, m) => s + m.seconds, 0) + (notes ?? []).filter((m) => m.as === as).reduce((s, m) => s + m.ms / 1000, 0);
+  return here + (as === 'fun' ? used?.at(-1)?.funSeconds ?? 0 : 0);
+}
+/** What was added in this many seconds, looking at both ends. */
+async function costOf(seconds: number, as: 'fun' | 'school' = 'fun'): Promise<number> {
+  const look = async (): Promise<void> => { await (await worker()).evaluate(() => chrome.alarms.create('enforce-next', { when: Date.now() + 50 })); await pause(2000); };
+  await look();
+  const before = await fun(as);
+  await pause(seconds * 1000 - 2000);
+  await look();
+  return Math.round(await fun(as) - before);
+}
+const near = (found: number, wanted: number): string => { if (Math.abs(found - wanted) > 3) throw new Error(`${found} s, wanted about ${wanted}`); return found + ' s'; };
+
+const cover = (page: Page): Promise<string> => reads(page, 'leftajar-cover');
+const shot = async (page: Page, name: string): Promise<void> => { if (keep) await page.screenshot({ path: path(keep, name + '.png') }); };
+const go = async (page: Page, url: string): Promise<string> => { await page.goto(url).catch(() => undefined); await pause(700); return page.url(); };
+const isNotOpen = (url: string): boolean => url.includes('/not-open.html#');
+
+const [cloudgame, doc, hamsters, tube, bitesize, childline] = ['https://cloudgame.example/game/race', 'https://docs.google.com/document/d/castles/edit', 'https://hamsters.example/care', 'https://www.youtube.com/', 'https://www.bbc.co.uk/bitesize/', 'https://www.childline.org.uk/'];
+await buildExtension({ out, updateUrl: null });
+const before = 'chrome.idle.queryState = async () => (await chrome.storage.session.get("testIdle")).testIdle ?? "active";'
+  // Chrome ends a worker that hangs and starts another. This one hangs again each time.
+  + 'chrome.storage.local.get("testDead").then((s) => { if (s.testDead) for (;;); });';
+writeFileSync(path(out, 'worker.js'), before + '\n' + readFileSync(path(out, 'worker.js'), 'utf8'));
+let context = await open();
+try {
+  console.log('Chromium ' + (context.browser()?.version() ?? '?'));
+  const base = new URL('.', (await worker()).url()).href;
+  const page = context.pages()[0]!;
+  await check('0.1 joins with our worker beside it, and before there are rules nothing is stopped', async () => {
+    const { code } = await alex('makePairingCode', { childId: 'child-1' });
+    const setup = await context.newPage();
+    await setup.goto(base + 'setup.html');
+    await setup.getByLabel('Server address').fill(origin);
+    await setup.getByLabel('A name for this laptop').fill('Blue laptop');
+    await setup.getByLabel('Code from the parent page').fill(code);
+    await setup.getByRole('button', { name: 'We have read this' }).click();
+    await setup.getByText('This laptop has joined').waitFor();
+    for (const extra of context.pages()) if (extra !== page) await extra.close();
+    equal([await go(page, cloudgame), await reads(page, 'leftajar-strip')], [cloudgame, '']);
+  });
+  await rules(60);
+  // ---- One question, from the tap to the answer, on the page they tapped ----
+  await rules(1);
+  await go(page, tube);
+  const words = async (): Promise<string> => (await cover(page)).replace(/\s+/g, ' ');
+  await check('the fun minute runs out and the page is covered', () => until('the cover', 150, async () => (await words()).includes('used up')).then(words));
+  await check('tap: Ask for 15 more minutes. Cover 4 s later', async () => { await pressOurs(page, 'leftajar-cover', 'Ask for 15 more minutes'); await pause(4000); return words(); });
+  await shot(page, 'asked');
+  await check('a parent says no. Cover 8 s later', async () => {
+    const ask = await until('it reaches home', 10, async () => (await control()).asks[0]?.ask);
+    await alex('answerAsk', { askId: ask.id, says: 'no', note: 'After tea', minutes: null, open: null });
+    await pause(8000);
+    await shot(page, 'answered');
+    return words() ;
+  });
+  await check('20 s after the no', async () => { await pause(12_000); await shot(page, 'later'); return words(); });
+} finally {
+  await context.close().catch(() => undefined);
+  http.closeAllConnections();
+  http.close();
+  await sites.close?.();
+  await home.close();
+  rmSync(work, { recursive: true, force: true });
+  process.exit(failed ? 1 : 0);
+}
diff --git a/extension/src/enforce/messages.ts b/extension/src/enforce/messages.ts
--- a/extension/src/enforce/messages.ts
+++ b/extension/src/enforce/messages.ts
@@ -1,7 +1,7 @@
 import type { Ask, AskAnswer, Button, Claim, Order, Rules, Used } from '@leftajar/contract';
 
 /** What is drawn over a page that must stop. */
-export type Cover = { title: string; body: string; ask: 'time' | 'site' | null; buttons: Button[]; /** Our own fault: a page still inside the time it was given carries on. */ fault: boolean };
+export type Cover = { title: string; body: string; ask: 'time' | 'site' | null; /** What became of a question asked about this page, or about time. */ asked?: string; buttons: Button[]; /** Our own fault: a page still inside the time it was given carries on. */ fault: boolean };
 /** The small strip in the corner of a page that could be either, or that uses fun time. */
 export type Strip = { time: string; buttons: Button[]; claim: { button: Button; words: string | null } | null };
 export type Say = { id: string; text: string };
diff --git a/extension/src/enforce/my-time.ts b/extension/src/enforce/my-time.ts
--- a/extension/src/enforce/my-time.ts
+++ b/extension/src/enforce/my-time.ts
@@ -1,7 +1,9 @@
-import { isHelpSite, playDay, type Ask, type Claim } from '@leftajar/contract';
+import { isHelpSite, playDay, reportableUrl, type Ask, type Claim } from '@leftajar/contract';
 import { usedNow } from '@leftajar/rules';
-import type { MyTime } from './messages.ts';
+import type { Why } from './cover-words.ts';
+import type { Cover, MyTime } from './messages.ts';
 import type { Asked, Data } from './state.ts';
+import { askedLine } from './words.ts';
 
 const day = 24 * 60 * 60_000;
 const week = 7 * day;
@@ -17,6 +19,23 @@ export function asksToShow(data: Data, now: number, zone: string): (Asked & { la
   const over = all.filter((a) => (a.answer ? playDay(a.answer.at, zone) === today : a.lapsed && now - Date.parse(a.ask.at) < (a.ask.kind === 'time' ? 3 * day : week + 2 * day))).slice(-5);
   return all.filter((a) => (a.answer === null && !a.lapsed) || over.includes(a));
 }
+/** The answer belongs where the child tapped. So the cover itself says what became of the question, and stays right after any pop-up has gone. */
+export function withAsk(cover: Cover, why: Why, data: Data, url: string, now: number): Cover {
+  if (why === 'fault' || why === 'laptop-closed') return cover;
+  const zone = data.rules[0]?.timeZone ?? 'Europe/London';
+  const page = reportableUrl(url);
+  // More time matters where fun has run out or been stopped. A site matters on that page only.
+  const mine = asksToShow(data, now, zone).filter(({ ask }) => (ask.kind === 'site' ? ask.url === page : why !== 'ask' && why !== 'closed'));
+  const waiting = mine.find((a) => a.answer === null && !a.lapsed && a.ask.kind === cover.ask);
+  const when = (a: Asked): number => Date.parse(a.answer?.at ?? a.ask.at);
+  const last = waiting ?? [...mine].sort((a, b) => when(a) - when(b)).at(-1);
+  if (!last) return cover;
+  return {
+    ...cover, ask: waiting ? null : cover.ask, asked: askedLine(last, now, zone),
+    // Somebody has now said no, so the cover must stop saying that nobody has.
+    body: last.answer?.says === 'no' ? cover.body.replace(/^Nobody has said no\. /, '') : cover.body,
+  };
+}
 /** For the child's own page. parent/ draws it with the words a grown-up sees. */
 export function myTime(data: Data, now: number): MyTime {
   const at = new Date(now).toISOString();
diff --git a/extension/src/enforce/our-page.ts b/extension/src/enforce/our-page.ts
--- a/extension/src/enforce/our-page.ts
+++ b/extension/src/enforce/our-page.ts
@@ -69,13 +69,13 @@ async function show(): Promise<void> {
   const parts: (HTMLElement | null | false)[] = [
     wanted ? p(new URL(wanted).hostname.replace(/^www\./, ''), 'p', 'site') : null,
     p(v.cover?.title ?? (!wanted ? 'My time' : mayGo ? 'This page should be open now' : 'This page cannot open just now'), 'h1'),
-    v.cover ? p(v.cover.body) : null, v.opens ? p('It opens at ' + v.opens + '.') : null,
+    v.cover ? p(v.cover.body) : null, v.cover?.asked ? p(v.cover.asked) : null, v.opens ? p('It opens at ' + v.opens + '.') : null,
     v.fun === null ? p('No limits have been set.') : p(`Fun left today: ${v.fun}. Free time for finding out: ${v.trust}.`),
     ...(v.cover?.buttons ?? []).map((b) => button(buttonWords[b], async () => { const said = String(await send({ what: 'press', button: b })); void show(); return said; }, status)),
     wants && why, wants && button(wants === 'site' ? 'Ask for this site' : 'Ask for 15 more minutes', () => send({ what: 'ask', for: wants, words: why.value || null }).then((said) => { why.value = ''; return String(said); }), status),
     mayGo ? button('Open it', async () => { sessionStorage.clear(); location.replace(wanted!); return 'Opening.'; }, status) : null,
     status,
-    v.asks.length > 0 ? p('What you asked for', 'h2') : null, ...v.asks.map((a) => p(`${a.text}: ${a.answer ?? 'no answer yet'}`)),
+    v.asks.length > 0 ? p('What you asked for', 'h2') : null, ...v.asks.map((a) => p(`${a.text}: ${a.answer ?? 'no answer yet. It does not ring their phones, so go and tell them.'}`)),
     v.news.length > 0 ? p('What has changed', 'h2') : null, ...v.news.map((n) => p(n)),
     alone ? p('Leftajar is not answering, so nothing new can open. Homework still works. Please tell a grown-up: turning the laptop off and on may mend it.', 'p', 'soft') : null,
     childline,
diff --git a/extension/src/enforce/page/curtain.ts b/extension/src/enforce/page/curtain.ts
--- a/extension/src/enforce/page/curtain.ts
+++ b/extension/src/enforce/page/curtain.ts
@@ -50,7 +50,7 @@ export class Curtain {
     card.setAttribute('aria-label', cover.title);
     const status = statusLine();
     const words = this.#typed.words();
-    card.append(el('h1', cover.title, 'font-size:1.8rem;line-height:1.2;margin:0 0 .6rem'), el('p', cover.body, 'margin:.4rem 0'), el('p', 'This page is still here underneath, just as you left it.', 'margin:.4rem 0'));
+    card.append(el('h1', cover.title, 'font-size:1.8rem;line-height:1.2;margin:0 0 .6rem'), el('p', cover.body, 'margin:.4rem 0'), ...(cover.asked ? [el('p', cover.asked, 'margin:.8rem 0;font-weight:600')] : []), el('p', 'This page is still here underneath, just as you left it.', 'margin:.4rem 0'));
     for (const b of cover.buttons) card.append(button(buttonWords[b], () => this.#act({ what: 'press', button: b }), status));
     if (cover.ask) { const what = cover.ask; card.append(button(what === 'time' ? 'Ask for 15 more minutes' : 'Ask for this site', () => this.#act({ what: 'ask', for: what, words: null }), status)); }
     card.append(status);
diff --git a/extension/src/enforce/view.ts b/extension/src/enforce/view.ts
--- a/extension/src/enforce/view.ts
+++ b/extension/src/enforce/view.ts
@@ -1,7 +1,7 @@
 import type { Decide } from '@leftajar/contract';
 import { opensAt } from '@leftajar/rules';
 import { judgeAt } from './judge.ts';
-import { asksToShow } from './my-time.ts';
+import { asksToShow, withAsk } from './my-time.ts';
 import type { View } from './messages.ts';
 import type { State } from './state.ts';
 import { coverFor } from './cover-words.ts';
@@ -19,7 +19,7 @@ export function viewOf(state: State, now: number, decide: Decide, url: string |
   // Tomorrow never comes for a site that is closed.
   const opens = about?.shut && about.question && about.shut !== 'closed' && about.shut !== 'ask' ? opensAt(about.question, data.rules) : null;
   return {
-    url, cover: about?.shut ? coverFor(about.shut, about.buttons) : null, opens: opens && whenAt(opens, at, zone),
+    url, cover: about?.shut && url !== null ? withAsk(coverFor(about.shut, about.buttons), about.shut, data, url, now) : null, opens: opens && whenAt(opens, at, zone),
     fun: pot?.question ? minutes(pot.funLeft) : null, trust: pot?.question ? minutes(pot.trustLeft) : null,
     asks: asksToShow(data, now, zone)
       .map(({ ask, unsent, answer, lapsed }) => ({ text: asked(ask), answer: lapsed ? lapsedWords(!unsent) : answer && `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.${answer.note ? ' ' + answer.note : ''}` })),
diff --git a/extension/src/enforce/words.ts b/extension/src/enforce/words.ts
--- a/extension/src/enforce/words.ts
+++ b/extension/src/enforce/words.ts
@@ -1,4 +1,5 @@
 import { clockAt, localDate, type Ask, type Order } from '@leftajar/contract';
+import type { Asked } from './state.ts';
 import type { WarnedOf } from '@leftajar/rules';
 
 /** With cover-words.ts, every word the child reads from here. A person is named when a person decided. */
@@ -38,5 +39,13 @@ export function news({ by, what }: Order, now: string, timeZone: string): string
   }
 }
 export const asked = (ask: Ask): string => (ask.kind === 'time' ? `${ask.minutes} more minutes` : new URL(ask.url).hostname.replace(/^www\./, ''));
+/** One question and where it has got to. Never more than is known: nothing here rings a grown-up's phone. */
+export function askedLine({ ask, unsent, answer, lapsed }: Asked & { lapsed: boolean }, now: number, timeZone: string): string {
+  const at = (instant: string): string => whenAt(instant, new Date(now).toISOString(), timeZone);
+  const what = asked(ask) + ': ';
+  if (answer) return what + `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'} at ${at(answer.at)}.${answer.note ? ` “${answer.note}”` : ''}`;
+  if (lapsed) return what + lapsedWords(!unsent);
+  return what + `asked at ${at(ask.at)}. ` + (unsent ? 'It has not reached your grown-ups yet. Go and tell them.' : 'No answer yet. It does not ring their phones, so go and tell them.');
+}
 /** Silence is never a no, and an ask that never left this laptop was not ignored. Follows "15 more minutes: ". */
 export const lapsedWords = (sent: boolean): string => (sent ? 'nobody answered, and nobody said no.' : 'it did not reach your grown-ups in time.') + ' You can ask again, or go and find them.';
diff --git a/extension/src/enforce/worker.ts b/extension/src/enforce/worker.ts
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -7,7 +7,7 @@ import { judgeAt, type Judge, type Judged } from './judge.ts';
 import { askTheTime, sendAsks, sendClaims, talk, type Line } from './link.ts';
 import { isUsed, look, type OpenTab, type Seen } from './look.ts';
 import type { Act, ForPage, FromOurs, FromPage, Reply, Say, View } from './messages.ts';
-import { keepAsk, keepClaim, myTime } from './my-time.ts';
+import { keepAsk, keepClaim, myTime, withAsk } from './my-time.ts';
 import { apply, compile } from './network.ts';
 import { notOpen } from './network-name.ts';
 import { plain, within } from './small.ts';
@@ -124,7 +124,9 @@ export function startEnforcing(deps: Deps): Enforcer {
       const j = judged.get(tab.id)!;
       const until = noticeFor(data, tab, j, now, passed);
       if (until !== null && until - now > doubtMs) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: warning((until - now) / 1000, 'fun-closed') }]);
-      return [tab.id, forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until)] as const;
+      const order = forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until);
+      if (order.cover && j.shut) order.cover = withAsk(order.cover, j.shut, data, tab.url, now);
+      return [tab.id, order] as const;
     }));
     const heard = await deliver(s, seen, wanted(judge, seen, orders), pagesTold);
     for (const n of data.news) if (!n.said && [...heard].some((id) => say.get(id)?.some((x) => x.id === n.id))) n.said = true;
@@ -263,7 +265,7 @@ export function startEnforcing(deps: Deps): Enforcer {
         break;
       case 'finish': if (j.claim) finish(j.claim, now); said = 'Finished.'; break;
       case 'words': if (j.claim) sayWhatFor(j.claim, what.words); said = 'Thank you.'; break;
-      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).catch(() => undefined)); said = 'Asked. The answer will pop up here.'; break;
+      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).then(lookSoon, () => undefined)); said = 'Asked. Now go and tell a grown-up.'; break;
     }
     await review(s);
     return said;
@@ -285,7 +287,9 @@ export function startEnforcing(deps: Deps): Enforcer {
     const j = judge.of(url);
     const { grace } = s.data;
     const kept = grace?.tab === tab.id && grace?.url === url && now < grace.until ? grace.until : null;
-    return forPage(judge, { url, showing: tab.active }, j, now, s.data.clock!.offsetMs, [], kept);
+    const order = forPage(judge, { url, showing: tab.active }, j, now, s.data.clock!.offsetMs, [], kept);
+    if (order.cover && j.shut) order.cover = withAsk(order.cover, j.shut, s.data, url, now);
+    return order;
   }
   async function fromPage(message: FromPage, sender: chrome.runtime.MessageSender): Promise<unknown> {
     const { tab } = sender;
@@ -304,7 +308,7 @@ export function startEnforcing(deps: Deps): Enforcer {
     if (what.what === 'keep-ask' || what.what === 'keep-claim') {
       await queue((s) => { if (what.what === 'keep-ask') keepAsk(s.data, Ask.parse(what.ask), timeOf(s.data.clock ?? { ...read(), offsetMs: 0 })); else keepClaim(s.data, Claim.parse(what.claim)); });
       // Saved is enough for the child. It goes home now if it can, and otherwise with the next talk.
-      background((what.what === 'keep-ask' ? sendAsks(tools) : sendClaims(tools)).catch(() => undefined));
+      background((what.what === 'keep-ask' ? sendAsks(tools) : sendClaims(tools)).then(lookSoon, () => undefined));
       return null;
     }
     return queue((s) => act(s, url ?? 'about:blank', '', what));
diff --git a/extension/test/enforce/answer.test.ts b/extension/test/enforce/answer.test.ts
new file mode 100644
--- /dev/null
+++ b/extension/test/enforce/answer.test.ts
@@ -0,0 +1,82 @@
+import { exampleRules } from '@leftajar/contract/example';
+import { expect, onTestFinished, test } from 'vitest';
+import { draftOf, openHome } from './home.ts';
+import { hamsters, Laptop, cloudgame, told } from './laptop.ts';
+
+const juniper = draftOf(exampleRules.juniper);
+type Cover = { title: string; body: string; ask: string | null; asked?: string };
+async function joined(draft: Partial<typeof juniper> = {}) {
+  const laptop = new Laptop({});
+  const home = await openHome(() => laptop.time);
+  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
+  const place = await home.join();
+  laptop.line = async () => place;
+  const alex = await home.parent();
+  const asks = async () => (await alex('control', {})).children[0]!.asks;
+  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...juniper, ...draft } });
+  await laptop.boot();
+  const cover = (tab: Parameters<typeof told>[0]) => told(tab)?.cover as Cover | null | undefined;
+  const notOpen = async (url: string) => {
+    const r = await laptop.chrome.send({ kind: 'leftajar-ours', url, do: { what: 'view' } });
+    return (r !== 'ignored' && r.ok ? r.value : null) as { cover: Cover | null };
+  };
+  /** From our own page, which stands where a page that is not open would be. */
+  const askFor = async (url: string): Promise<void> => {
+    await laptop.chrome.send({ kind: 'leftajar-ours', url, do: { what: 'ask', for: 'site', words: null } });
+    await laptop.enforcer.settled();
+  };
+  return { laptop, home, alex, asks, cover, notOpen, askFor };
+}
+
+test('1. the cover they tapped says where the question is, and offers no second tap', async () => {
+  const { laptop, home, cover } = await joined();
+  const game = laptop.chrome.open(cloudgame);
+  await laptop.pass(61 * 60);
+  expect(cover(game)).toMatchObject({ title: "Today's fun time is used up", ask: 'time' });
+  home.net.online = false;
+  await laptop.act({ what: 'ask', for: 'time', words: null }, game);
+  await laptop.pass(5);
+  expect(cover(game)).toMatchObject({ ask: null, asked: expect.stringContaining('not reached your grown-ups yet') });
+  home.net.online = true;
+  await laptop.pass(60);
+  expect(cover(game)).toMatchObject({ ask: null, asked: expect.stringContaining('does not ring their phones') });
+});
+
+test('2. after a no, the screen they asked from never says nobody has said no', async () => {
+  const { laptop, alex, asks, notOpen, askFor } = await joined({ unlisted: 'ask' });
+  await askFor(hamsters);
+  await laptop.pass(30);
+  const { ask } = (await asks())[0]!;
+  await alex('answerAsk', { askId: ask.id, says: 'no', note: 'After tea', minutes: null, open: null });
+  await laptop.pass(60);
+  const { cover } = await notOpen(hamsters);
+  expect(cover?.body).not.toContain('Nobody has said no');
+  expect(cover?.asked).toMatch(/^hamsters\.example: Alex said not this time at \d\d:\d\d\. .After tea./);
+  expect(cover?.ask).toBe('site');
+});
+
+test('3. a yes that opens nothing is said beside the reason it is still shut', async () => {
+  const { laptop, alex, asks, notOpen, askFor } = await joined({ unlisted: 'ask' });
+  laptop.chrome.open(cloudgame);
+  await laptop.pass(61 * 60);
+  await askFor(hamsters);
+  await laptop.pass(30);
+  const { ask } = (await asks())[0]!;
+  // The server takes this yes although there is no fun time left.
+  await alex('answerAsk', { askId: ask.id, says: 'yes', note: null, minutes: null, open: { site: { domain: 'hamsters.example', path: null }, as: 'just-play', until: '2026-12-08T21:00:00Z' } });
+  await laptop.pass(60);
+  const { cover } = await notOpen(hamsters);
+  expect(cover).toMatchObject({ title: "Today's fun time is used up", ask: 'time' });
+  expect(cover?.asked).toMatch(/^hamsters\.example: Alex said yes at \d\d:\d\d\./);
+});
+
+test('4. nobody answers: the cover says so the next day, and the button is back', async () => {
+  const { laptop, cover } = await joined();
+  const game = laptop.chrome.open(cloudgame);
+  await laptop.pass(61 * 60);
+  await laptop.act({ what: 'ask', for: 'time', words: null }, game);
+  await laptop.pass(30);
+  await laptop.sleep(22 * 60);
+  await laptop.pass(61 * 60);
+  expect(cover(game)).toMatchObject({ ask: 'time', asked: expect.stringContaining('nobody answered, and nobody said no') });
+});
````
