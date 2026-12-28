# Away from home: working and updating with no route to the home server

Written 22 December 2026. **PROVEN** = run by me today, in a copy, and the steps are below. **DOCUMENTED** = the maker's page or source code, read today. **GUESS** = judgement. No real Chromebook was used.

## The answer

**Never open home. The only thing a laptop needs from outside is one signed file, so put that file on a plain public file host, and let the laptop look for it by itself.**

1. **Updates:** three small files a child, on Cloudflare's free file hosting. No tunnel, no program, no home machine involved. If the house has no power, updates still work.
2. **The laptop looks for itself.** Today it asks Chrome for an update only when home tells it to. So a public address alone, by tunnel or any other way, does not make a laptop away from home ask. This is the fault to mend first. The patch is about 35 lines, needs no new Chrome permission and no new setting, and is at the end.
3. **Pictures wait on the laptop,** as now, for up to 7 days. They never pass through anybody else.
4. **Limits (0.2) already work from the laptop's own copy.** If "Stop fun" from afar is ever truly needed, home can send it out as a locked note through Google's push service. Home still accepts nothing from outside. Tested in part. **Do not build it yet.**

Items 1 and 2 are the work. Item 2 is worth taking even if a parent says no to item 1, because it also stops a wasted look at home.

## Exact behaviour

| Where the laptop is | Pictures | Update | Limits (0.2) |
|---|---|---|---|
| **Home** | Sent each minute | Home's word makes the laptop read the public file at once. It asks Chrome only if the file has the new version | Orders arrive |
| **Good Wi-Fi elsewhere** | Taken and kept | Chrome looks by itself at every sign-in. We also read the file once an hour and ask Chrome if it is newer | The laptop's copy holds. No new orders |
| **Wi-Fi sign-in page not filled in** | Taken and kept | A jump or a web page is not a version, so Chrome is not asked. Tried again each minute | The same |
| **No internet** | Taken and kept | Nothing asked. Read within a minute or two of getting online | The same |
| **Home again** | Sent, oldest first | As at home | New orders, then normal |

- **Install moment:** unchanged. When the child stops for a minute, or after an hour (`applyUpdate`). The queue and the laptop's place survive it (existing tests, still passing).
- **What the reading gives away:** the child's channel (`child-1`), the network's address and the time. No cookie or token goes with it: PROVEN. Chrome's own check already gives as much.
- **A stranger** who guesses the address gets the signed package: code, no names, no home address. The release tool already refuses a package with those. The same is true of a tunnel.
- **A thief in the Cloudflare account** can hold updates back. They cannot make Chrome take another package as ours without our key. Turn on two-step sign-in (`docs/platform/33.md`).

## Why the laptop must look for itself

- **PROVEN, today's code.** `worker.ts` calls `askForUpdate(await heartbeat(worker), ...)`. Away, `heartbeat` throws, so the ask never runs. My test puts 0.1.1 on a public address and takes home away: 90 minutes, **no ask**. With the patch: asked within about an hour, every picture kept.
- **PROVEN, the same code at home.** If home names 0.1.1 before the file is out, today's laptop asks at once. Chrome then refuses our next ask for about 5 hours, seen in the VM (`docs/vm-platform-tests.md`, test 3). With the patch the laptop reads the very file Chrome will read, so it does not ask too soon.
- **DOCUMENTED, Chrome's own looks.** Chrome checks all extensions each time it starts, then every 5 hours give or take 20%, and keeps no memory of the last look [1]. So with a public file, a sign-in on good Wi-Fi should be enough **without any patch**. The patch covers what is left: a laptop signed in before the Wi-Fi was up, or left signed in for days. That is the usual hotel case (GUESS).
- **DOCUMENTED, the 5 hour refusal** applies to our asks only, not Chrome's own, and starts again after any ask that installs nothing [2]. That is why we never ask on a guess.
- **No new setting.** `chrome.management.getSelf()` gives the address set by policy [3][4], so each child's laptop reads its own channel, and moving the address stays one change in Google's policy. It needs no permission: DOCUMENTED [5], and PROVEN in Chromium 151. That it returns the *policy's* address was read in the source, not seen.

## Setting up the public file

**The parent does this once, about 20 minutes (GUESS).** It needs a Cloudflare sign-in, so no agent can.

1. **Before the first release,** set `baseAddress` in `release/settings.json` to `https://leftajar-updates.example.com`. That is the name `DEPLOY-PLAN.md` already picked. It is fixed at the first release.
2. Make a release. The new `publish()` writes `release/public/`: for each channel its `update.xml`, the package and the one before, plus two small files for the host. Calling it from `say()` in `cli.ts` is one more line, not in the patch.
3. In Cloudflare: Workers & Pages, Create application, **Drag and drop your files**, and drop `public` [6]. Then give the site that name. If the domain's DNS is there too, the certificate is theirs to look after.
4. In Google's policy, the Update URL is `https://leftajar-updates.example.com/update/trial/update.xml`, and later `child-1` and `child-2`.

**Each release after that:** Create a new deployment, drop the folder, then open the address **on mobile data** and see the new version.

**Three traps.** DOCUMENTED [7][8][9]. The first two are handled in the patch, but not yet tried on the real host.
- This host adds `nosniff` to every file. Chrome's page on hosting packages warns against exactly that. `_headers` removes it and names the right type.
- Without a `404.html` it answers a missing file with the front page.
- Extra cache rules on the domain can serve an old file. Add none for this name.

**Do not do fix R13** in `FIX-QUEUE.md`, which deletes the ready-made `update.xml` because nothing serves it. Here it is the thing served. PROVEN: a plain file server gives Chrome the same ID, version, address, minimum Chrome and fingerprint as our own update program, for both channels tried.

**What goes away, once this is proven on a laptop:** the `updates` program at home and the planned tunnel. That is 63 lines of server code and 175 lines of cluster files (`updates.yaml`, `cloudflared*.yaml`), with the tunnel's secret, its outgoing rules, its path rule and its start-up trap (`docs/platform/33.md`). Keep copying `staged/` home as well, or the parent page cannot say "the newest".

## Trips: the parent goes to the laptop

A parent on the trip is beside the child. They do not need the picture sent home and back.

- **0 to 7 days:** nothing is lost by age. Heavy use can fill the room sooner, about 4.5 days with two windows at 4 hours a day. Take the two numbers in `redteam/18.md` (4,000 pictures, 600 million characters) before the first trip.
- **Over 7 days:** the oldest go, as the child was told.
- **To see them while away:** open *My pictures* on the laptop, together. It shows only the newest 30 unsent, so once an evening misses most of the day. Showing a whole waiting day there would mend that. I have not built it: a day may be tens of megabytes, reloaded each minute, and must be measured on a small laptop first. GUESS.
- **Releases and trips:** a bad version can now arrive on holiday too. So promote nothing to a child's channel in the days before or during a trip, except a mend tried on `trial` first.

## In reserve: "Stop fun" from afar, with home still shut

**Build only if** a parent has wanted it twice, on 0.2, with the laptop elsewhere. A phone call needs no building.

- **How:** at joining, the laptop hands home a push address made for it. Home locks a note with the laptop's own key and posts it to Google, which passes it on. Google sees when and how big, not what. The laptop obeys by the same code as an ordinary order, so a note that comes twice counts once. The note carries a short life, so an old one does not land late [10].
- **PROVEN:** in Chromium 151 a note woke a stopped extension worker, showed the child no notice, and was stored. The browser's test tools delivered it, **not Google**. Locking it takes about 12 lines of Node with no library and matches the standard's own example exactly. Twelve orders make 2,315 bytes. The limit is 3,993 [11].
- **DOCUMENTED:** a silent note is allowed for extensions from Chrome 121, but needs the `notifications` permission [12].
- **Not known:** delivery to a managed child account on a Chromebook, and how late it can be.
- **Costs:** one more permission, one more key, and one way out of home to one Google address. The laptop has no way to answer home, so the parent must read "Sent. We cannot tell if it arrived". Changed limits (the full rules) would still wait for home: I did not measure whether they fit.
- **A parent on the trip** must first reach home to press the button, which needs the private phone link in `docs/future/tunnel-privacy/PLAN.md`.

## What it costs

| | |
|---|---|
| Money | £0. Reads of plain files are free and without limit on the free plan [13] |
| New code | About 35 lines in the laptop, 18 in the release tool, the rest tests |
| Traffic | One read of under 1 KB an hour for each laptop in use |
| The parent's time | 20 minutes once, then a couple of minutes a release (GUESS) |
| Collisions | `worker.ts` and `update.ts` are touched by other queued patches, and 0.2's copies differ. Merge by hand. One existing test bans all of `chrome.management` from the package. The patch lets `getSelf` through and nothing else |

## What it gives up

- **Pictures do not reach a parent at home until the laptop does.** If a parent must see them the same day, this is the wrong answer, and somebody else's machine has to carry them.
- **One company more in the update path.** If Cloudflare ends the free plan, move the name to any other file host. No laptop changes.
- **Laptops at home need the internet to update.** Pictures do not.
- **A person must drop a folder.** It could be scripted, but only with a powerful Cloudflare key kept somewhere. Not worth it for a few releases a year.
- **A child asking for more time still cannot reach home.** Before a trip, change "Ask first".
- **It changes the project's "one name for everything".** See the question below.

## How to prove it

**Done today,** in a copy of 0.1:

| Test | Result |
|---|---|
| New `away.test.ts` against **today's** code | 4 of 5 fail |
| All extension and release tests with the patch | 122 of 122 pass. Types pass |
| The real built extension in Chromium 151 on a desktop computer: joined, home switched off | Hotel jump: not asked. Hotel page: not asked. New version: Chrome asked, home never heard from |

Chrome did not install anything in that last test: an extension loaded by hand cannot update. The step from "asked" to "installed" took about 0.4 seconds in the ChromeOS VM in an earlier test (`docs/vm-platform-tests.md`).

**Still to do, in order. Stop at the first failure.**

1. **ChromeOS VM, 1 to 2 hours.** Extension forced by policy, 0.1.0. Let the VM reach the file host and block home. Put out 0.1.1 while signed in, touch nothing. **Pass:** 0.1.1 runs within 2 hours and every waiting picture is still there. Then put out 0.1.2, sign out and in. **Pass:** it runs within a few minutes, plus the wait for the child to stop.
2. **The real host, 10 minutes, parent.** On mobile data, `curl -sI` the `.crx`. **Pass:** `application/x-chrome-extension`, no `nosniff`. Ask for a file that is not there. **Pass:** 404.
3. **A real Chromebook at a café, pretend child, 2 hours.** Sign in before joining the Wi-Fi. Fill in the page. **Pass:** the waiting version arrives and no fault note is written.

## Question for the parents

**May the update file live at its own public name, on Cloudflare's free file hosting?** *Recommended: yes, chosen before the first release.* It holds our signed program and nothing about you. No picture goes there. If no: keep the one home name, take only the laptop's patch, and updates wait until the laptop is home.

## Sources

Opened 22 December 2026. Where the page gave a date, it is shown.

1. Chrome's updater, `Start` and `ScheduleNextCheck`: https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/chrome/browser/extensions/updater/extension_updater.cc (lines 209 to 257). `Start` is the same at tag 158.0.8127.138
2. The refusal, `CheckForUpdates` and `UpdateCheckComplete`: https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/chrome/browser/extensions/api/runtime/chrome_runtime_api_delegate.cc
3. `getSelf` uses the address in force: https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/extensions/browser/api/management/management_api.cc
4. The policy's address wins: https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/chrome/browser/extensions/extension_management.cc (line 331)
5. `getSelf` needs no permission: https://developer.chrome.com/docs/extensions/reference/api/management (no date seen)
6. Drag and drop, up to 1,000 files of 25 MiB: https://developers.cloudflare.com/pages/get-started/direct-upload/ (30 November 2026)
7. Headers the host adds, missing files, caching: https://developers.cloudflare.com/pages/configuration/serving-pages/ (30 November 2026)
8. Changing those headers: https://developers.cloudflare.com/pages/configuration/headers/ (22 December 2026)
9. Hosting a package, and `nosniff`: https://developer.chrome.com/docs/extensions/how-to/distribute/host-on-linux (no date seen)
10. Push, life of a note (5.2): https://www.rfc-editor.org/rfc/rfc8030
11. Push, locking, size and worked example: https://www.rfc-editor.org/rfc/rfc8291
12. Silent push for extensions: https://developer.chrome.com/docs/extensions/how-to/integrate/web-push (no date seen)
13. Free and unlimited: https://developers.cloudflare.com/pages/functions/pricing/ (3 December 2026)

## Appendix 1. The patch, with its tests

Applies to `leftajar/` as it stood on 22 December. To check it, in a scratch folder:

```sh
cp -Rc /path/to/leftajar leftajar && cd leftajar && git init -q .
sed -n '/^~~~~diff/,/^~~~~$/p' /path/to/docs/contest/9/D.md | sed '1d;$d' > ../away.patch
git apply ../away.patch
npx vitest run extension/test release/test --maxWorkers=1
```

To see today's code fail, put back only `extension/src` and run `extension/test/away.test.ts`.
For the Chromium run: `node extension/scripts/away-browser.ts <folder of Appendix 2>`, a few minutes.

~~~~diff
diff --git a/extension/scripts/away-browser.ts b/extension/scripts/away-browser.ts
new file mode 100644
--- /dev/null
+++ b/extension/scripts/away-browser.ts
@@ -0,0 +1,80 @@
+import { createServer } from 'node:http';
+import { mkdtempSync, rmSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join as path } from 'node:path';
+import { buildExtension } from './build.ts';
+import { join, minuteNow, openBrowser, Receiver, until, worker } from './rig.ts';
+
+const work = mkdtempSync(path(tmpdir(), 'leftajar-away-'));
+let failed = 0;
+async function check(what: string, look: () => unknown): Promise<void> {
+  try { const found = await look(); if (found === false) throw new Error('was false'); console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : '')); } catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).slice(0, 400)); }
+}
+let version = '0.1.0';
+let kind = '';
+let id = '';
+const reads: string[] = [];
+const shelf = createServer((q, a) => {
+  reads.push(q.url! + ' cookie=' + String(q.headers.cookie) + ' auth=' + String(q.headers.authorization));
+  if (kind === 'portal') { a.writeHead(302, { location: '/login' }).end(); return; }
+  if (kind === 'page') { a.writeHead(200, { 'content-type': 'text/html' }).end('<html><form version="0.9.9">Hotel</form>'); return; }
+  a.end(`<?xml version='1.0'?><gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'><app appid='${id}'><updatecheck codebase='http://127.0.0.1/none.crx' version='${version}' /></app></gupdate>`);
+});
+await new Promise<void>((done) => { shelf.listen(0, '127.0.0.1', done); });
+const updateUrl = 'http://127.0.0.1:' + (shelf.address() as { port: number }).port + '/update/child-1/update.xml';
+const receiver = new Receiver();
+await receiver.start();
+const out = path(work, 'built');
+await buildExtension({ out, updateUrl });
+const push = process.argv[2]!;
+const context = await openBrowser(out + ',' + push, path(work, 'profile'));
+const session = async (): Promise<Record<string, unknown>> => (await worker(context)).evaluate(() => chrome.storage.session.get(null));
+try {
+  console.log('Chromium ' + (context.browser()?.version() ?? '?'));
+  id = new URL((await worker(context)).url()).hostname;
+  await check('getSelf works in the worker with no "management" permission, and gives the update address', async () => {
+    const [self, asks] = await (await worker(context)).evaluate(async () => [(await chrome.management.getSelf()).updateUrl, chrome.runtime.getManifest().permissions] as const);
+    if (self !== updateUrl || asks!.includes('management')) throw new Error(JSON.stringify([self, asks]));
+    return JSON.stringify(asks);
+  });
+  await join(context, receiver);
+  await until('home heard from', 20, () => receiver.server.heartbeats.length > 0);
+  await receiver.stop();
+  const beats = receiver.server.heartbeats.length;
+  for (const k of ['portal', 'page']) await check('home gone, the update address answers like hotel Wi-Fi (' + k + '): Chrome is not asked', async () => {
+    kind = k; version = '0.9.9'; await (await worker(context)).evaluate(() => chrome.storage.session.remove('shelfRead'));
+    const n = reads.length; await minuteNow(context); await until('the address was read', 40, () => reads.length > n);
+    await new Promise((r) => { setTimeout(r, 1500); });
+    if ((await session())['updateAsked']) throw new Error('asked');
+  });
+  await check('home gone, a new version is out: Chrome is asked, with home never heard from', async () => {
+    kind = ''; await minuteNow(context);
+    const asked = await until('asked', 40, async () => (await session())['updateAsked'] as { version: string; answer?: string } | undefined);
+    if (asked.version !== '0.9.9' || receiver.server.heartbeats.length !== beats) throw new Error(JSON.stringify(asked));
+    return JSON.stringify(asked);
+  });
+  await check('nothing that says who we are goes with the read', () => reads.every((r) => r.endsWith('cookie=undefined auth=undefined')) && reads.at(-1)!);
+
+  // ---- The reserve lane: a silent push to a stopped worker ----
+  await check('a push wakes a stopped worker, shows nothing, and is stored', async () => {
+    const found = context.serviceWorkers().find((w) => w.url().endsWith('/w.js'));
+    const base = new URL('.', (found ?? await context.waitForEvent('serviceworker', { predicate: (w) => w.url().endsWith('/w.js'), timeout: 10_000 })).url()).href;
+    const page = await context.newPage();
+    await page.goto(base + 'p.html');
+    const born = (): Promise<{ born: number; got?: { born: number; text: string; notices: number }[] }> => page.evaluate(() => chrome.runtime.sendMessage('x'));
+    const first = (await born()).born;
+    const cdp = await context.newCDPSession(page);
+    let registrationId = '';
+    cdp.on('ServiceWorker.workerRegistrationUpdated', ({ registrations }) => { registrationId = registrations.find((r) => r.scopeURL === base)?.registrationId ?? registrationId; });
+    await cdp.send('ServiceWorker.enable');
+    await until('registration', 5, () => registrationId);
+    await cdp.send('ServiceWorker.stopAllWorkers');
+    await new Promise((r) => { setTimeout(r, 1500); });
+    const data = JSON.stringify({ orders: [{ kind: 'stop-fun' }] });
+    await cdp.send('ServiceWorker.deliverPushMessage', { origin: base.slice(0, -1), registrationId, data });
+    const now = await until('push stored', 10, async () => { const s = await born(); return s.got ? s : null; });
+    if (now.got![0]!.text !== data || now.got![0]!.born === first || now.got![0]!.notices !== 0) throw new Error(JSON.stringify([first, now]));
+    return JSON.stringify(now.got);
+  });
+} finally { await context.close(); shelf.closeAllConnections(); shelf.close(); rmSync(work, { recursive: true, force: true }); }
+console.log(failed + ' failed');
diff --git a/extension/src/state.ts b/extension/src/state.ts
--- a/extension/src/state.ts
+++ b/extension/src/state.ts
@@ -133,6 +133,8 @@ export type Session = {
   updateWaiting: { version: string; since: number };
   /** answer: what Chrome said, or null if it never did. */
   updateAsked: { version: string; at: number; answer?: string | null };
+  /** When the update address last gave a proper answer, and the version in it. */
+  shelfRead: { version: string; at: number };
 };
 export async function recall<K extends keyof Session>(key: K): Promise<Session[K] | undefined> {
   return (await chrome.storage.session.get(key))[key] as Session[K] | undefined;
diff --git a/extension/src/update.ts b/extension/src/update.ts
--- a/extension/src/update.ts
+++ b/extension/src/update.ts
@@ -1,4 +1,4 @@
-import { isNewer } from '@leftajar/contract';
+import { isNewer, Version } from '@leftajar/contract';
 import { within, words } from './small.ts';
 import { recall, remember, type State } from './state.ts';
 
@@ -14,8 +14,34 @@ const tryAgainMs = 24 * 60 * 60_000;
 /** Seen in the VM: when the update address does not answer, Chrome says nothing for 40 seconds or more. Pictures wait behind this. */
 const answerMs = 10_000;
 
-/** Called with the server's answer. Does nothing unless there is something newer. */
-export async function askForUpdate(newest: string | null, now: number, problem: (what: string) => void): Promise<void> {
+/** The version in the file Chrome itself would read, or null for anything else, such as a Wi-Fi sign-in page. */
+async function onTheShelf(fetch: (request: Request) => Promise<Response>): Promise<string | null> {
+  // Needs no permission. The policy's address, so it is right for this child and moves when the policy does.
+  const { updateUrl } = await chrome.management.getSelf();
+  if (!updateUrl) return null;
+  const response = await fetch(new Request(updateUrl, { cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(answerMs) }));
+  const app = (await response.text()).split('<app ').find((part) => part.includes(`appid='${chrome.runtime.id}'`) || part.includes(`appid="${chrome.runtime.id}"`));
+  const found = Version.safeParse(/<updatecheck\s(?:[^>]*\s)?version=(["'])([^"'>]*)\1/.exec(app ?? '')?.[2]);
+  return response.ok && found.success ? found.data : null;
+}
+
+/**
+ * Runs wherever the laptop is. Home may say there is something new (a hint, to look sooner), but Chrome is asked only when
+ * the file it will read already has it. So a look is never wasted, and home need not be there.
+ */
+export async function lookForUpdate(fetch: (request: Request) => Promise<Response>, hint: string | null, now: number, problem: (what: string) => void): Promise<void> {
+  const read = await recall('shelfRead');
+  const fresh = read && now >= read.at && now - read.at < askAgainMs;
+  let version = fresh ? read.version : null;
+  if (!fresh || (hint && isNewer(hint, read.version))) {
+    version = await onTheShelf(fetch).catch(() => null); // no internet is ordinary. The next minute tries again
+    if (version) await remember({ shelfRead: { version, at: now } });
+  }
+  await askForUpdate(version, now, problem);
+}
+
+/** Does nothing unless this is newer than what is running. */
+async function askForUpdate(newest: string | null, now: number, problem: (what: string) => void): Promise<void> {
   if (!newest || !isNewer(newest, chrome.runtime.getManifest().version) || await recall('updateWaiting')) return;
   const asked = await recall('updateAsked');
   if (asked?.version === newest && now >= asked.at && now - asked.at < askAgainMs) return;
@@ -23,7 +49,7 @@ export async function askForUpdate(newest: string | null, now: number, problem:
   // Chrome goes on looking after we stop waiting, and tells us through onUpdateAvailable if it finds one.
   const status = await within(chrome.runtime.requestUpdateCheck(), answerMs).then((r) => r.status, (error: unknown) => { problem('Asking Chrome for an update: ' + words(error)); return null; });
   await remember({ updateAsked: { version: newest, at: now, answer: status } });
-  if (status === 'no_update') problem('The server has version ' + newest + ' but Chrome found no update.');
+  if (status === 'no_update') problem('There is a version ' + newest + ' but Chrome found no update.');
 }
 
 export async function updateArrived(version: string, now: number): Promise<void> {
diff --git a/extension/src/worker.ts b/extension/src/worker.ts
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -9,7 +9,7 @@ import { minuteMs, room, type Shelf } from './shelf.ts';
 import { showState, showTab } from './sign.ts';
 import { newId, within, words } from './small.ts';
 import { recall, remember, State, type Saved } from './state.ts';
-import { applyUpdate, askForUpdate, updateArrived } from './update.ts';
+import { applyUpdate, lookForUpdate, updateArrived } from './update.ts';
 
 export type Deps = {
   fetch: (request: Request) => Promise<Response>;
@@ -99,8 +99,13 @@ export function startWorker(deps: Deps): { settled: () => Promise<void> } {
       } finally { if (current()) picturing = null; }
     }
     await showState(state);
+    let newest: string | null = null;
+    let away: unknown = null;
+    try { newest = await heartbeat(worker); } catch (error) { away = error; }
+    // Before sending, which can take minutes, and whether or not home answered: this is how a mended version gets here.
+    await lookForUpdate(deps.fetch, newest, deps.now(), worker.problem).catch((error: unknown) => { worker.problem('Looking for an update: ' + words(error)); });
     try {
-      await askForUpdate(await heartbeat(worker), deps.now(), worker.problem);
+      if (away) throw away;
       if (!sending) {
         sending = true;
         try { await within(sendWaiting(worker), sendingMs); } finally { sending = false; }
diff --git a/extension/test/away.test.ts b/extension/test/away.test.ts
new file mode 100644
--- /dev/null
+++ b/extension/test/away.test.ts
@@ -0,0 +1,66 @@
+import { expect, it } from 'vitest';
+import { homework, Laptop, shelfXml } from './laptop.ts';
+
+const hour = 60;
+const away = async (): Promise<Laptop> => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  await l.pass(2);
+  l.atHome = false;
+  return l;
+};
+
+it('finds a new version on the public shelf within the hour when home cannot be reached, and keeps every picture', async () => {
+  const l = await away();
+  await l.pass(5);
+  l.updateShelf = () => new Response(shelfXml('0.1.1'));
+  await l.pass(1.5 * hour, { kill: true });
+  expect(l.chrome.updateChecks.length).toBeGreaterThanOrEqual(1);
+  expect(l.chrome.updateChecks[0]! - Date.parse('2026-12-08T17:07:00Z')).toBeLessThan(62 * 60_000);
+  expect(l.shelf.minutes.size).toBeGreaterThanOrEqual(94);
+  expect(l.saved.problems).toEqual([]);
+});
+
+it('never uses up Chrome\'s one look in five hours on nothing: no internet, a Wi-Fi sign-in page, an old shelf, a broken shelf', async () => {
+  const l = await away();
+  l.online = false;
+  await l.pass(hour);
+  l.online = true;
+  for (const answer of [
+    () => new Response('<html version="9.9">Welcome to the hotel <form>'), () => new Response(shelfXml('0.1.0')), () => new Response('gone', { status: 404 }),
+    () => new Response(shelfXml('0.1.1').replace("appid='fake'", "appid='another'")), () => new Response(shelfXml('0.1.1; drop')), (): Response => { throw new TypeError('redirect'); },
+  ]) { l.updateShelf = answer; await l.pass(2 * hour); }
+  expect(l.chrome.updateChecks).toEqual([]);
+  l.updateShelf = () => new Response(shelfXml('0.1.1'));
+  await l.pass(30);
+  expect(l.chrome.updateChecks).toHaveLength(1);
+});
+
+it('gets online at the hotel after hours without, and looks at once', async () => {
+  const l = await away();
+  l.online = false;
+  l.updateShelf = () => new Response(shelfXml('0.1.1'));
+  await l.pass(3 * hour);
+  l.online = true;
+  await l.pass(2);
+  expect(l.chrome.updateChecks).toHaveLength(1);
+});
+
+it('at home, waits until the file is really out before asking Chrome, though home already speaks of it', async () => {
+  const l = await new Laptop().joined();
+  l.server.newestVersion = '0.1.1';
+  l.updateShelf = () => new Response(shelfXml('0.1.0'));
+  await l.pass(10);
+  expect(l.chrome.updateChecks).toEqual([]);
+  l.updateShelf = () => new Response(shelfXml('0.1.1'));
+  await l.pass(2);
+  expect(l.chrome.updateChecks).toHaveLength(1);
+});
+
+it('reads the shelf about once an hour, sends nothing with it, and still sends pictures when it never answers', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  await l.pass(3 * hour);
+  expect(l.shelfReads).toBeLessThanOrEqual(4);
+  expect(l.server.minutes.length).toBeGreaterThan(170);
+});
diff --git a/extension/test/fake-chrome.ts b/extension/test/fake-chrome.ts
--- a/extension/test/fake-chrome.ts
+++ b/extension/test/fake-chrome.ts
@@ -40,6 +40,7 @@ export class FakeChrome {
   tabSigns = new Map<number, string>();
   captures: { windowId: number; at: number }[] = [];
   capture: (tab: FakeTab) => Promise<string> = async (tab) => btoa('picture of ' + tab.url);
+  updateUrl = 'https://updates.example/update/child-1/update.xml';
   updateChecks: number[] = [];
   /** null: the update address does not answer, and nor does Chrome. */
   updateAnswer: string | null = 'update_available';
@@ -71,6 +72,8 @@ export class FakeChrome {
       requestUpdateCheck: async () => { this.updateChecks.push(this.now()); return this.updateAnswer === null ? new Promise(() => undefined) : { status: this.updateAnswer }; },
       reload: () => { this.reloads += 1; },
     },
+    // Needs no permission, and gives the policy's address, not the package's.
+    management: { getSelf: async () => ({ id: 'fake', updateUrl: this.updateUrl }) },
     storage: { local: this.local, session: this.session, managed: this.managed },
     alarms: {
       onAlarm: this.events.onAlarm, get: async (name: string) => (this.alarm?.name === name ? copy(this.alarm) : undefined),
diff --git a/extension/test/laptop.ts b/extension/test/laptop.ts
--- a/extension/test/laptop.ts
+++ b/extension/test/laptop.ts
@@ -8,6 +8,12 @@ import { TestServer } from './server.ts';
 export const homework = 'https://docs.google.com/document/d/castles/edit';
 export const help = 'https://www.childline.org.uk/get-support/';
 
+export const shelfXml = (version: string): string => `<?xml version='1.0' encoding='UTF-8'?>
+<gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'>
+  <app appid='fake'>
+    <updatecheck codebase='https://updates.example/update/child-1/leftajar-${version}.crx' prodversionmin='140' version='${version}' hash_sha256='00' />
+  </app>
+</gupdate>`;
 export const moment = (): Promise<void> => new Promise((done) => { setTimeout(done, 20); });
 
 /** A laptop, a child and a server, with a clock the test moves. */
@@ -21,6 +27,11 @@ export class Laptop {
   readonly server = new TestServer(() => this.time);
   shelf = new MemoryShelf();
   online = true;
+  /** On the internet but somewhere else: only the update address answers. */
+  atHome = true;
+  shelfReads = 0;
+  /** What anybody gets from the update address. Usually the same version home speaks of. */
+  updateShelf: () => Response = () => new Response(shelfXml(this.server.newestVersion ?? this.chrome.version));
   worker!: ReturnType<typeof startWorker>;
   constructor() { vi.stubGlobal('chrome', this.chrome.api); }
   shrink: () => Promise<string | null> = async () => 'c21hbGw=';
@@ -28,7 +39,12 @@ export class Laptop {
   boot(): void {
     this.worker = startWorker({
       now: this.now, wait: async (ms) => { this.time += ms; }, shelf: this.shelf, shrink: () => this.shrink(),
-      fetch: async (request) => { if (!this.online) throw new TypeError('Failed to fetch'); return this.server.fetch(request); },
+      fetch: async (request) => {
+        if (!this.online) throw new TypeError('Failed to fetch');
+        if (request.url === this.chrome.updateUrl) { this.shelfReads += 1; return this.updateShelf(); }
+        if (!this.atHome) throw new TypeError('Failed to fetch');
+        return this.server.fetch(request);
+      },
     });
   }
   async joined(): Promise<this> {
diff --git a/extension/test/parts.test.ts b/extension/test/parts.test.ts
--- a/extension/test/parts.test.ts
+++ b/extension/test/parts.test.ts
@@ -57,6 +57,6 @@ it('builds a package that says nothing about us', async () => {
   expect(manifest).not.toHaveProperty('key');
   const places = [...text.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)].map((m) => m[1]);
   expect(new Set(places)).toEqual(new Set(['json-schema.org', 'www.childline.org.uk', 'updates.invalid']));
-  expect(text).not.toMatch(/chrome\.management|juniper|rowan|\b192\.168|\/Users\//i);
+  expect(text).not.toMatch(/chrome\.management(?!\.getSelf\b)|juniper|rowan|\b192\.168|\/Users\//i);
   await expect(buildExtension({ out: tmpdir(), updateUrl: null })).rejects.toThrow('Not touching it');
 });
diff --git a/release/src/records.ts b/release/src/records.ts
--- a/release/src/records.ts
+++ b/release/src/records.ts
@@ -140,6 +140,24 @@ export class Records {
       if (old && old !== version && old !== before) rmSync(join(folder, file));
     }
   }
+  /**
+   * staged/ as a plain file host wants it: public/update/<channel>/, with nothing else in it. Put out whole, so the version
+   * and the file it names arrive together.
+   */
+  publish(): string {
+    const out = join(this.home, 'public');
+    rmSync(out, { recursive: true, force: true });
+    for (const channel of readdirSync(join(this.home, 'staged'))) {
+      for (const file of readdirSync(join(this.home, 'staged', channel)).filter((name) => name === 'update.xml' || /^leftajar-[0-9.]+\.crx$/.test(name))) {
+        this.#replace(join(out, 'update', channel, file), readFileSync(join(this.home, 'staged', channel, file)));
+      }
+    }
+    // Cloudflare Pages adds nosniff, which Chrome's page on hosting a .crx warns against, and answers a missing file with
+    // index.html unless there is a 404.html.
+    writeFileSync(join(out, '_headers'), '/update/*\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n/update/*.crx\n  ! X-Content-Type-Options\n  ! Content-Type\n  Content-Type: application/x-chrome-extension\n');
+    writeFileSync(join(out, '404.html'), 'Not found\n');
+    return out;
+  }
   #replace(path: string, content: string | Buffer): void { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path + '.tmp', content); renameSync(path + '.tmp', path); }
 }
 
diff --git a/release/test/public.test.ts b/release/test/public.test.ts
new file mode 100644
--- /dev/null
+++ b/release/test/public.test.ts
@@ -0,0 +1,47 @@
+import { spawn } from 'node:child_process';
+import { createHash } from 'node:crypto';
+import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join } from 'node:path';
+import { createUpdates } from '../../server/src/updates.ts';
+import { afterAll, beforeAll, expect, test } from 'vitest';
+import { createKey } from '../src/key.ts';
+import { Records } from '../src/records.ts';
+import { promote, release } from '../src/release.ts';
+
+const origin = 'https://updates.example';
+let home: string;
+const work = { at: '0.1.0', version() { return this.at; }, setVersion(v: string) { this.at = v; }, test() {}, build() {
+  return new Map([['manifest.json', Buffer.from(JSON.stringify({ manifest_version: 3, name: 'Leftajar', minimum_chrome_version: '140', background: { service_worker: 'b.js' }, version: this.at }))], ['b.js', Buffer.from('1')]]);
+} };
+beforeAll(() => {
+  home = mkdtempSync(join(tmpdir(), 'leftajar-public-'));
+  writeFileSync(join(home, 'names.txt'), 'Bartholomew\n');
+  const extensionId = createKey(join(home, 'test.pem'));
+  writeFileSync(join(home, 'settings.json'), JSON.stringify({ baseAddress: origin, channels: ['trial', 'child-1', 'child-2'], extensionId, signingKey: join(home, 'test.pem'), neverShip: join(home, 'names.txt') }));
+  release(home, work, 'patch'); promote(home, 'child-1'); release(home, work, 'patch');
+});
+afterAll(() => { rmSync(home, { recursive: true }); });
+
+const facts = (xml: string) => Object.fromEntries(['codebase', 'version', 'prodversionmin', 'hash_sha256', 'appid'].map((name) => [name, new RegExp(`\\s${name}=["']([^"']*)`).exec(xml.replace(/<\?xml.*?\?>/, ''))?.[1]]));
+
+test('a plain file server tells Chrome exactly what our own update program does', async () => {
+  const out = new Records(home).publish();
+  expect(readdirSync(out, { recursive: true }).map(String).filter((f) => /\./.test(f)).sort()).toEqual([
+    '404.html', 'update/child-1/leftajar-0.1.0.crx', 'update/child-1/update.xml', 'update/trial/leftajar-0.1.0.crx', 'update/trial/leftajar-0.1.1.crx', 'update/trial/update.xml']);
+  const port = 47123;
+  const plain = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', out], { stdio: 'ignore' });
+  try {
+    for (let i = 0; i < 50; i += 1) { if (await fetch(`http://127.0.0.1:${port}/`).then(() => true, () => false)) break; await new Promise((r) => { setTimeout(r, 100); }); }
+    const ours = createUpdates({ origin, releaseDir: join(home, 'staged'), onProblem: (m) => { throw new Error(m); } });
+    for (const channel of ['trial', 'child-1']) {
+      const path = `/update/${channel}/update.xml?x=id%3Dabc`; // Chrome adds a query
+      const [a, b] = await Promise.all([fetch(`http://127.0.0.1:${port}${path}`), ours(new Request(origin + path))]);
+      expect(a.status).toBe(200);
+      const [fa, fb] = [facts(await a.text()), facts(await b.text())];
+      expect(fa).toEqual(fb);
+      const crx = Buffer.from(await (await fetch(`http://127.0.0.1:${port}` + new URL(fa['codebase']!).pathname)).arrayBuffer());
+      expect(createHash('sha256').update(crx).digest('hex')).toBe(fa['hash_sha256']);
+    }
+  } finally { plain.kill(); }
+});
~~~~

## Appendix 2. The push probe

A folder with a nearly empty `p.html` and these two files:

```json
{"manifest_version":3,"name":"Push probe","version":"1.0","background":{"service_worker":"w.js"},"permissions":["notifications","storage"]}
```
```js
const born = Math.random();
self.addEventListener('push', (e) => { e.waitUntil((async () => {
  const { got = [] } = await chrome.storage.local.get('got');
  await chrome.storage.local.set({ got: [...got, { born, text: e.data.text(), notices: (await registration.getNotifications()).length }] });
})()); });
chrome.runtime.onMessage.addListener((m, s, reply) => { chrome.storage.local.get(null).then((all) => reply({ born, ...all })); return true; });
```

Locking a note:

```js
import { createCipheriv, createECDH, hkdfSync, randomBytes } from 'node:crypto';
const u = (s) => Buffer.from(s, 'base64url');
const hkdf = (secret, salt, info, n) => Buffer.from(hkdfSync('sha256', secret, salt, info, n));
/** RFC 8291 and 8188: one record, for one laptop. Google carries it and cannot open it. */
export function seal(text, to, { salt = randomBytes(16), mine = createECDH('prime256v1') , fixed } = {}) {
  const us = fixed ? (mine.setPrivateKey(fixed), mine.getPublicKey()) : mine.generateKeys();
  const ikm = hkdf(mine.computeSecret(u(to.p256dh)), u(to.auth), Buffer.concat([Buffer.from('WebPush: info\0'), u(to.p256dh), us]), 32);
  const c = createCipheriv('aes-128-gcm', hkdf(ikm, salt, 'Content-Encoding: aes128gcm\0', 16), hkdf(ikm, salt, 'Content-Encoding: nonce\0', 12));
  const head = Buffer.alloc(5); head.writeUInt32BE(4096); head[4] = us.length;
  return Buffer.concat([salt, head, us, c.update(text), c.update(Buffer.from([2])), c.final(), c.getAuthTag()]);
}
const got = seal(u('V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24'), { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' }, { salt: u('DGv6ra1nlYgDCS1FRnbzlw'), fixed: u('yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw') }).toString('base64url');
console.log('RFC 8291 example matches:', got === 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
```
