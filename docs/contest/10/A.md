# Updates that cannot break the laptops

23 December 2026. Marks: **PROVEN** = run here, or read in our own code. **DOCUMENTED** = a linked page or source file. **GUESS** = needs the test named. Paths are under `leftajar/`.

## The answer

A bad release can always break the pictures. It must not be able to break **the way back**. Four changes, all before 0.1.0:

1. **A 41-line file, `start.js`, that Chrome runs first and whose only job is updating.** It reads the update list itself, asks Chrome to fetch, restarts into what arrives, then loads everything else inside a `try`. Releases do not change it: a test pins its hash.
2. **An undo goes only to code that child's channel has had**, and a package that restarts itself, or starts a missing file, is refused.
3. **An undo rehearsal inside every release:** the version a child has, the new one, then the old code again, in a real Chromium with pictures waiting.
4. **A laptop that could never update may not join.**

The extension gets **smaller** (`update.ts` goes; net about 14 lines fewer). No new server code, Google row, service or dependency. A patch is at the end. Nothing in `leftajar/` was edited.

The patch is against an earlier copy of 0.1. The newer state of `leftajar/`, where 0.1 fixes were still being joined on 23 December, has moved: the patch does not apply there cleanly and needs rebasing by hand. Read there, undo still has no "has had it" filter, join has no check and Chrome still starts `worker.js` (PROVEN by reading).

## What is wrong with today's 0.1

| Fault | Mark and evidence |
|---|---|
| A release whose worker fails on its first line: nothing in the laptop looks for the mend, **and the sign still says "Pictures are on"** | PROVEN, run 2 below. Chrome's own check (about 5 hours, DOCUMENTED) or a sign-in should still mend it (GUESS) |
| `undo -- 0.1.0` with a child on 0.2.1 who has only had 0.2 code gives them 0.1's code: once 0.2 has limits, limits off with no warning | PROVEN: `release/test/undo-reach.test.ts` (in the patch) fails on today's code |
| The laptop is only prompted to update from a heartbeat reply (`askForUpdate(await heartbeat(worker), …)`). If the family program is broken, no prompt | PROVEN by reading `extension/src/worker.ts` |
| With `override_update_url` missed, the laptop installs, joins and never updates | PROVEN by reading that join checks nothing; the manifest holds a placeholder address. INSTALL.md step 4 warns of it in bold |

## Exactly what happens

**Release.** `npm run release` as now: tests, browser runs, sign, trial channel only. The browser runs now begin with the rehearsal. New refusals: a file that `importScripts` names is missing, or any file but `start.js` calls `runtime.reload`. Before the first `promote` the rehearsal says there is nothing to go back to, and passes.

**Trial.** Copy `staged` to the server. Look at the parent page: the trial laptop must show the new number and a new picture, and somebody must have used it. Then `npm run promote -- child-1`, any other child after a good day. A written rule, not code: with more than one child, one then another is the gradual rollout.

**Arrival.** Every 5 minutes `start.js` reads the same `update.xml` Chrome would, at the address in the policy. Only when it offers a higher number does it call `requestUpdateCheck()`. When Chrome has the package it restarts at once, not twice within an hour for the same number. So a new version should be running within about 5 minutes plus the download (GUESS with this file; the VM saw the same Chrome calls take about 2.5 minutes with today's code). It can cost the picture being taken at that moment.

**Undo.** `npm run undo -- 0.1.0`, copy `staged`. The old code goes out under a higher number, only to channels that have had that code. The others are named and left alone. It arrives like any update, even if the bad worker will not parse.

**Join.** A policy-installed copy whose update address is still the placeholder `.invalid` one refuses: "This laptop would never get a new version. In Google Admin, set Update URL to 'Installation URL', then sign out and in." A copy loaded by hand is not affected.

**The child.** If the rest will not load, the icon shows `!` and "Leftajar has gone wrong. It is not your fault. Tell a grown-up."

## The platform facts it rests on

All read 23 December 2026.

| Fact | Mark | Source |
|---|---|---|
| `management.getSelf().updateUrl` is the **policy's** address when `override_update_url` is set, not the manifest's. Same code at 140, 150 and 160 for the first file, 140 and 160 for the second | DOCUMENTED (source) | [management_api.cc](https://chromium.googlesource.com/chromium/src/+/refs/tags/140.0.7339.0/extensions/browser/api/management/management_api.cc), [extension_management.cc, GetEffectiveUpdateURL](https://chromium.googlesource.com/chromium/src/+/refs/tags/140.0.7339.0/chrome/browser/extensions/extension_management.cc) |
| `getSelf` needs no permission; `installType` "admin" means installed by policy | DOCUMENTED | [chrome.management](https://developer.chrome.com/docs/extensions/reference/api/management) |
| Each real check starts a wait of hours ("throttled"). Installing an update clears it, so the undo after a bad install is not refused | DOCUMENTED (source) | [chrome_runtime_api_delegate.cc at 160](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.16/chrome/browser/extensions/api/runtime/chrome_runtime_api_delegate.cc) |
| Reloads less than 10 s apart count as fast, and enough of them switch the extension off | PROVEN in the VM earlier | `docs/vm-platform-tests.md` test 5, same source file |
| If we do nothing about a fetched update, it waits for our worker to stop | DOCUMENTED | [chrome.runtime](https://developer.chrome.com/docs/extensions/reference/api/runtime) |

## What was run

All on a desktop computer, desktop Chromium, made-up pages, throwaway key. **No Chromebook and no VM.** An extension loaded by hand cannot be updated by Chrome, so the swap in runs 1, 4 and 5 is files changed and a reload.

| # | Run | Result |
|---|---|---|
| 0 | `npx vitest run extension release` on the patched tree; `npm run typecheck` | 129 of 129 pass; every package ok |
| 0b | The new `undo-reach.test.ts` on today's code | It fails: `undo -- 0.1.0` sends 0.1's code to `child-1` too. (Its second test covers rules only the new layout needs) |
| 1 | Rehearsal as a release would run it: the package in `release/kept`, then a new build, then the old code again, one picture waiting from each | **PASS**, 4 of 4 arrived, still one device. 161 s. The database version did not change in this run |
| 2 | A worker that throws on its first line, **today's layout** | No alarm, no badge, sign says "Pictures are on. Click to see them.", update list not read (watched 15 s) |
| 3 | The same, **new layout**; then a `worker.js` that will not parse | Both: sign says it has gone wrong, `!`, alarm set, list read and `requestUpdateCheck` called. Chrome answered `no_update`, expected for an extension loaded by hand. The alarm was brought forward rather than waiting 5 minutes |
| 4 | Rehearsal from today's 0.1 to a build of the 0.3 tree and back | **PASS**, 4 of 4 |
| 5 | Run 4 with 0.1's "newer database" line cut out (negative control) | **FAIL**, 0 of 4 arrived: "The requested version (1) is less than the existing version (2)". The rehearsal does catch this way of stranding a laptop |

Run 1 needs a release in `release/kept`; without one, give `there-and-back.ts` `--old <build> --new <build>`. For runs 4 and 5 the old build is today's `extension/scripts/build.ts --out` and the new one the same script in `leftajar-next/trial/`; for run 5, in a copy of the old `worker.js`, replace `error2.name === "VersionError"` with `false`. Runs 2 and 3: `node proof/scripts/dead-start.ts <path to an extension/scripts/build.ts> 0.25`, with `"function ("` as a third word for the parse case.

## To prove before a real child (VM, about 35 minutes, not run)

Policy install, throwaway key, no developer tools attached.

1. Publish 0.1.1 with `throw new Error('x')` first in `worker.js`. Wait for `!`. Publish the undo. **Pass: mended within 10 minutes with nobody signing out.** `docs/swarm/TEST-PLAN.md` V41 expects today's code to need a sign-in.
2. The same with `worker.js` that will not parse.
3. Set `override_update_url` false and try to join. Pass: refused with the words above. Set it true: joins.
4. Publish a good version while typing. Pass: running within 7 minutes, words still on the page, at most one minute not pictured.

If 1 fails, keep changes 2 to 4 and drop `start.js`.

## What it costs

- About 41 lines that can never be changed casually. A change means running the VM test again.
- One small request to the update program every 5 minutes per laptop (under 300 a day each).
- Every release takes longer by the rehearsal, under 3 minutes here.
- A laptop no longer waits for a quiet moment before restarting. The VM already saw Chrome put updates in mid-use with no minute lost (`docs/ship-vm-run.md`).
- One wrong tick in Google Admin now stops joining, on purpose.
- To write: `extension/README.md` lines on updates, and the matching words in INSTALL.md.

## What can still go wrong

- **A `worker.js` that loops for ever while loading** starves `start.js` too. Left: Chrome's own check and a sign-out.
- **A bad `start.js`.** The hash test stops a change by accident, not a careless one.
- **The restart ban is a text search.** `chrome['runtime'].reload()` gets through it.
- **A version that needs a newer Chrome**, or a download that fails after Chrome agreed to fetch: the next prompt can be refused for hours, and the mend waits for Chrome's own check.
- **Undo to 0.1 after a later database change** works only because 0.1 already copes with a newer database, and only while later changes add and never alter. The rehearsal tests one minute of the new version's data, not a week's.
- **0.2's blocking rules stay in Chrome when the code that set them is dead.** `start.js` does not lift them. Decide before 0.2 whether its `catch` should, so that a broken release never shuts homework.
- **Limits cannot be taken off by undoing to code a child never had.** Send a mended version, or remove Leftajar in Google Admin.
- The rehearsal uses the children's version, not the trial's, and needs `release/kept` and `history.json`.
- Away from home nothing updates, and only the release computer with the key can release. Server updates are not covered at all.

## Not worth doing

Automatic undo (software deciding on thin evidence), an urgent flag through both servers, staged percentages for a few laptops, a timed hold before promote (it would hold back the mend too), and two copies of the code inside one package (more to go wrong, and `start.js` already fetches the mend).

If a few hours of missing pictures after a bad release is acceptable, change 1 is the one to drop: then keep today's code and a note saying "sign out and in". Changes 2 to 4 are worth having either way. I would keep change 1: it removes more code than it adds, and it is the one meant to mend a broken laptop in minutes with nobody at it.

## The patch

In a copy of that earlier 0.1: `patch -p1 -E < updates.patch` (`-E` removes `update.ts`). It applied cleanly to it.

````diff
--- a/extension/src/update.ts
+++ /dev/null
@@ -1,44 +0,0 @@
-import { isNewer } from '@leftajar/contract';
-import { within, words } from './small.ts';
-import { recall, remember, type State } from './state.ts';
-
-/**
- * Chrome looks for a new version every five hours or so. The server knows sooner, so we ask Chrome to look.
- * From Chromium's source: after any look Chrome answers 'throttled' for about five hours, until an update installs.
- * An answer of 'throttled' costs nothing and does not lengthen the wait, so asking hourly gets the next look when it is due.
- */
-const askAgainMs = 60 * 60_000;
-/** An update waits for the child to stop, but not for ever. */
-const longestWaitMs = 60 * 60_000;
-const tryAgainMs = 24 * 60 * 60_000;
-/** Seen in the VM: when the update address does not answer, Chrome says nothing for 40 seconds or more. Pictures wait behind this. */
-const answerMs = 10_000;
-
-/** Called with the server's answer. Does nothing unless there is something newer. */
-export async function askForUpdate(newest: string | null, now: number, problem: (what: string) => void): Promise<void> {
-  if (!newest || !isNewer(newest, chrome.runtime.getManifest().version) || await recall('updateWaiting')) return;
-  const asked = await recall('updateAsked');
-  if (asked?.version === newest && now >= asked.at && now - asked.at < askAgainMs) return;
-  await remember({ updateAsked: { version: newest, at: now } });
-  // Chrome goes on looking after we stop waiting, and tells us through onUpdateAvailable if it finds one.
-  const status = await within(chrome.runtime.requestUpdateCheck(), answerMs).then((r) => r.status, (error: unknown) => { problem('Asking Chrome for an update: ' + words(error)); return null; });
-  await remember({ updateAsked: { version: newest, at: now, answer: status } });
-  if (status === 'no_update') problem('The server has version ' + newest + ' but Chrome found no update.');
-}
-
-export async function updateArrived(version: string, now: number): Promise<void> {
-  await remember({ updateWaiting: { version, since: now } });
-}
-
-/** Restarts into a waiting update. Call only between minutes with nothing being sent. */
-export async function applyUpdate(state: State, now: number): Promise<void> {
-  const waiting = await recall('updateWaiting');
-  if (!waiting) return;
-  const last = state.data.restartedFor;
-  // Chrome stops an extension that restarts again and again. If this did not work, leave it to Chrome.
-  if (last?.version === waiting.version && now - last.at < tryAgainMs) return;
-  const waitedMs = now - waiting.since;
-  if (waitedMs < longestWaitMs && await chrome.idle.queryState(60) === 'active') return;
-  await state.change((d) => { d.restartedFor = { version: waiting.version, at: now }; });
-  chrome.runtime.reload();
-}
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -9,7 +9,6 @@
 import { showState, showTab } from './sign.ts';
 import { newId, within, words } from './small.ts';
 import { recall, remember, State, type Saved } from './state.ts';
-import { applyUpdate, askForUpdate, updateArrived } from './update.ts';
 
 export type Deps = {
   fetch: (request: Request) => Promise<Response>;
@@ -31,12 +30,11 @@
 export function startWorker(deps: Deps): { settled: () => Promise<void> } {
   const jobs = new Set<Promise<void>>();
   const ready = start();
-  // If even that fails, say so on the sign. The only cure is a new version, so take one at once (below).
+  // If even that fails, say so on the sign. The only cure is a new version, which start.js looks for whatever happens here.
   ready.catch(() => chrome.action.setBadgeText({ text: '!' }));
   /** The minute being pictured. One given up finds another here, or none, and then saves nothing. */
   let picturing: { at: number } | null = null;
   let sending = false;
-  const busy = (): boolean => sending || (picturing !== null && Math.abs(deps.now() - picturing.at) < stuckMs);
 
   /** In turn: two events can come at once, and each change to what we remember starts from the last. */
   let ordering = Promise.resolve();
@@ -81,7 +79,7 @@
   async function everyMinute(worker: Worker): Promise<void> {
     const { state } = worker;
     await Promise.all([keepTime(state), ordering]);
-    if (!state.data.joined) return restartIfQuiet(worker);
+    if (!state.data.joined) return;
     await dropOld(worker);
     if (picturing && Math.abs(deps.now() - picturing.at) < stuckMs) {
       // The alarm can also follow close on the minute taken at joining, and then nothing was missed.
@@ -100,7 +98,9 @@
     }
     await showState(state);
     try {
-      await askForUpdate(await heartbeat(worker), deps.now(), worker.problem);
+      await heartbeat(worker);
+      const asked = await recall('updateAsked');
+      if (asked && asked.answer !== 'update_available') worker.problem(`Version ${asked.version} is ready, but Chrome said ${asked.answer}.`);
       if (!sending) {
         sending = true;
         try { await within(sendWaiting(worker), sendingMs); } finally { sending = false; }
@@ -111,7 +111,6 @@
       if (!offline) worker.problem('Sending: ' + words(error));
     }
     await showState(state);
-    await restartIfQuiet(worker);
   }
 
   /** Whatever the laptop is doing, so that nothing here outlives the days the child was told. */
@@ -121,10 +120,6 @@
     if (dropped > 0) problem('Some pictures waited too long to be sent, so they were dropped.');
   }
 
-  async function restartIfQuiet({ state }: Worker): Promise<void> {
-    if (!busy()) await applyUpdate(state, deps.now());
-  }
-
   async function oneMinute(worker: Worker, at: number, current: () => boolean): Promise<void> {
     const { state, stamp, problem } = worker;
     const { joined } = state.data;
@@ -185,6 +180,8 @@
     if (state.data.joined && !state.data.refused) throw new Error('This laptop has already joined.');
     const managed = (await managedSettings()).serverUrl;
     const typed = managed ? null : tidyOrigin(message.address ?? '');
+    const { installType, updateUrl } = await chrome.management.getSelf();
+    if (installType === 'admin' && updateUrl?.includes('.invalid/')) throw new Error('This laptop would never get a new version. In Google Admin, set Update URL to "Installation URL", then sign out and in.');
     const code = tidyCode(message.code);
     if (!PairingCode.safeParse(code).success) throw new Error('The code is 8 letters and numbers. Check it and try again.');
     const laptopName = message.laptopName.trim();
@@ -234,11 +231,6 @@
   chrome.runtime.onInstalled.addListener(({ reason }) => {
     run('Installing', async (worker) => { if (reason === 'install' && !worker.state.data.joined) await openOurPage(worker); });
   });
-  chrome.runtime.onUpdateAvailable.addListener(({ version }) => {
-    ready.catch(() => { chrome.runtime.reload(); });
-    run('Update', async (worker) => { await updateArrived(version, deps.now()); await restartIfQuiet(worker); });
-  });
-  chrome.idle.onStateChanged.addListener((now) => { if (now !== 'active') run('Quiet', restartIfQuiet); });
   chrome.action.onClicked.addListener(() => { run('Opening', openOurPage); });
   chrome.windows.onFocusChanged.addListener((id) => { run('Window', () => inTurn(() => windowUsed(id))); });
   chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) pageChanged(tabId, deps.now()); });
--- a/extension/src/state.ts
+++ b/extension/src/state.ts
@@ -34,8 +34,6 @@
   gapsToShelve: z.array(z.object({ gap: Gap, deviceId: Id })).catch([]),
   /** Minutes in a row in which the page in use, or every page, should have been pictured and was not. */
   failedInARow: z.number().int().min(0).catch(0),
-  /** So a version that will not install cannot make us restart for ever. */
-  restartedFor: z.object({ version: z.string(), at: Millis }).nullable().catch(null),
   /** For a grown-up mending this. Never says which page. */
   problems: z.array(z.object({ at: Millis, what: z.string() })).catch([]),
 });
@@ -130,9 +128,8 @@
   timerLost: boolean;
   /** Window ids, last used first. */
   windowOrder: number[];
-  updateWaiting: { version: string; since: number };
-  /** answer: what Chrome said, or null if it never did. */
-  updateAsked: { version: string; at: number; answer?: string | null };
+  /** Written by start.js: what Chrome said when last asked for a version that is ready. */
+  updateAsked: { version: string; at: number; answer: string };
 };
 export async function recall<K extends keyof Session>(key: K): Promise<Session[K] | undefined> {
   return (await chrome.storage.session.get(key))[key] as Session[K] | undefined;
--- a/extension/static/manifest.json
+++ b/extension/static/manifest.json
@@ -3,7 +3,7 @@
   "name": "Leftajar",
   "description": "Takes a picture of this laptop's Chrome windows once a minute. The child who uses it can see them all.",
   "minimum_chrome_version": "140",
-  "background": { "service_worker": "worker.js" },
+  "background": { "service_worker": "start.js" },
   "action": { "default_title": "Pictures are on. Click to see them.", "default_icon": { "16": "icons/on-16.png", "32": "icons/on-32.png" } },
   "icons": { "16": "icons/on-16.png", "32": "icons/on-32.png", "48": "icons/on-48.png", "128": "icons/on-128.png" },
   "permissions": ["alarms", "idle", "scripting", "storage", "system.display", "tabs", "unlimitedStorage", "webNavigation"],
--- /dev/null
+++ b/extension/static/start.js
@@ -0,0 +1,41 @@
+'use strict';
+// Chrome runs this file first. Its one job is to fetch a mended Leftajar, however broken the rest is.
+// Every ordinary update comes this way too, so it is never untried. DO NOT CHANGE IT without the machine test for it.
+const minutes = 5;
+
+const newer = (theirs, ours) => {
+  const [a, b] = [theirs, ours].map((version) => version.split('.').map(Number));
+  const i = a.findIndex((n, at) => n !== (b[at] ?? 0));
+  return i >= 0 && a[i] > (b[i] ?? 0);
+};
+
+/** Reads the very list Chrome will read, at the address in the policy. Chrome is asked only when it has something to find. */
+async function look() {
+  const { updateUrl } = await chrome.management.getSelf();
+  const list = await (await fetch(updateUrl, { cache: 'no-store', signal: AbortSignal.timeout(20_000) })).text();
+  const version = /<updatecheck\b[^>]*\sversion=['"]([\d.]+)['"]/.exec(list)?.[1];
+  if (!version || !newer(version, chrome.runtime.getManifest().version)) return;
+  const { status } = await chrome.runtime.requestUpdateCheck();
+  await chrome.storage.session.set({ updateAsked: { version, at: Date.now(), answer: status } });
+}
+
+chrome.alarms.onAlarm.addListener(({ name }) => { if (name === 'look') look().catch(() => undefined); });
+// At once. Left alone, Chrome waits until we sleep and no page of ours is open, which may be never. It can cost one picture.
+// Not twice in an hour for one version: if it will not go in, Chrome would turn us off for restarting over and over.
+chrome.runtime.onUpdateAvailable.addListener(async ({ version }) => {
+  const last = await chrome.storage.local.get('restartedFor').then((found) => found.restartedFor, () => undefined);
+  if (last?.version === version && Date.now() >= last.at && Date.now() - last.at < 3_600_000) return;
+  // A disk too full to note it must not stop the mend.
+  await chrome.storage.local.set({ restartedFor: { version, at: Date.now() } }).catch(() => undefined);
+  chrome.runtime.reload();
+});
+// Not made again if it is there, or a worker that starts each minute would put it off for ever.
+chrome.alarms.get('look').then((alarm) => {
+  if (!alarm || alarm.scheduledTime > Date.now() + minutes * 60_000) return chrome.alarms.create('look', { periodInMinutes: minutes });
+}).catch(() => undefined);
+
+try { importScripts('worker.js'); } catch (error) {
+  console.error(error);
+  chrome.action.setBadgeText({ text: '!' });
+  chrome.action.setTitle({ title: 'Leftajar has gone wrong. It is not your fault. Tell a grown-up.' });
+}
--- /dev/null
+++ b/extension/test/start.test.ts
@@ -0,0 +1,83 @@
+import { createHash } from 'node:crypto';
+import { readFileSync } from 'node:fs';
+import { runInNewContext } from 'node:vm';
+import { expect, it } from 'vitest';
+import { Laptop, moment } from './laptop.ts';
+
+const source = readFileSync(new URL('../static/start.js', import.meta.url), 'utf8');
+const list = (version: string): string => `<gupdate protocol='2.0'><app appid='a'><updatecheck codebase='https://x/leftajar-${version}.crx' version='${version}' prodversionmin='140' /></app></gupdate>`;
+
+/** start.js with a stand-in Chrome. `rest` is what worker.js does. */
+async function start(offered: string | null, rest: () => void = () => undefined) {
+  const made = { alarm: null as null | { scheduledTime: number }, fires: [] as ((a: { name: string }) => void)[], told: [] as ((d: { version: string }) => void)[], disk: {} as Record<string, unknown>, full: false, asked: 0, read: [] as string[], badge: '', reloads: 0, kept: {} as Record<string, unknown>, answer: 'update_available' };
+  const run = (): void => { runInNewContext(source, {
+    console: { error: () => undefined }, Date, AbortSignal, importScripts: rest,    fetch: async (url: string) => { made.read.push(url); if (offered === null) throw new TypeError('Failed to fetch'); return new Response(offered); },
+    chrome: {
+      management: { getSelf: async () => ({ updateUrl: 'https://home.example/update/child-1/update.xml' }) },
+      runtime: { getManifest: () => ({ version: '0.1.9' }), requestUpdateCheck: async () => { made.asked += 1; return { status: made.answer }; }, reload: () => { made.reloads += 1; }, onUpdateAvailable: { addListener: (f: (d: { version: string }) => void) => { made.told.push(f); } } },
+      storage: { local: { get: async () => ({ ...made.disk }), set: async (v: object) => { if (made.full) throw new Error('full'); Object.assign(made.disk, v); } }, session: { set: async (v: object) => { Object.assign(made.kept, v); } } },
+      alarms: { onAlarm: { addListener: (f: (a: { name: string }) => void) => { made.fires.push(f); } }, get: async () => made.alarm ?? undefined, create: async (_n: string, { periodInMinutes }: { periodInMinutes: number }) => { made.alarm = { scheduledTime: Date.now() + periodInMinutes * 60_000 }; } },
+      action: { setBadgeText: ({ text }: { text: string }) => { made.badge = text; }, setTitle: () => undefined },
+    },
+  }); };
+  run();
+  await moment();
+  return { made, run, look: async () => { made.fires.forEach((f) => { f({ name: 'look' }); }); await moment(); } };
+}
+
+it.each([['0.1.10', 1], ['0.2.0', 1], ['1.0.0', 1], ['0.1.9', 0], ['0.1.8', 0], ['0.0.99', 0]])('with %s on offer to 0.1.9, asks Chrome %i times', async (version, times) => {
+  const { made, look } = await start(list(version));
+  await look();
+  expect([made.asked, made.read]).toEqual([times, ['https://home.example/update/child-1/update.xml']]);
+});
+it.each([[null], [''], ['<html>Sign in</html>'], ["<?xml version='9.9'?><gupdate protocol='2.0'></gupdate>"]])('never spends Chrome\'s one look on %s', async (answer) => {
+  const { made, look } = await start(answer);
+  await look();
+  expect(made.asked).toBe(0);
+});
+it('works the same when the rest throws on its first line, and shows it', async () => {
+  const { made, look } = await start(list('0.2.0'), () => { throw new Error('x'); });
+  await look();
+  expect([made.asked, made.badge]).toEqual([1, '!']);
+});
+it('keeps its alarm when started again each minute, and mends one left far ahead by a clock put back', async () => {
+  const { made, run } = await start(null);
+  const first = made.alarm;
+  run();
+  await moment();
+  expect(made.alarm).toBe(first);
+  made.alarm = { scheduledTime: Date.now() + 3_600_000 };
+  run();
+  await moment();
+  expect(made.alarm.scheduledTime).toBeLessThan(Date.now() + 301_000);
+});
+it('restarts as soon as a new version is there, even when the rest is dead', async () => {
+  const { made } = await start(null, () => { throw new Error('x'); });
+  made.told.forEach((f) => { f({ version: '0.2.0' }); });
+  await moment();
+  expect(made.reloads).toBe(1);
+});
+it('restarts once for a version that will not go in, again for the next, and even on a full disk', async () => {
+  const { made } = await start(null);
+  const told = async (version: string): Promise<number> => { made.told.forEach((f) => { f({ version }); }); await moment(); return made.reloads; };
+  expect([await told('0.2.0'), await told('0.2.0'), await told('0.2.1')]).toEqual([1, 1, 2]);
+  made.full = true;
+  expect(await told('0.2.2')).toBe(3);
+});
+it('has not changed since it was last tried here: a change needs the test in the machine', () => {
+  expect(createHash('sha256').update(source).digest('hex')).toBe('73882bdcaf73ab8d78dfdd0e7e2d49369f8c711de7938ddd85d5d10119054fb0');
+});
+
+it('says in the notes when Chrome will not fetch a version that is ready', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.session.kept['updateAsked'] = { version: '0.1.1', at: 1, answer: 'throttled' };
+  await l.pass(3);
+  expect(l.saved.problems.filter((p) => p.what.includes('0.1.1') && p.what.includes('throttled'))).toHaveLength(1);
+});
+it.each([['https://leftajar.invalid/update.xml', false], ['https://home.example/update/child-1/update.xml', true]])('a laptop whose updates come from %s may join: %s', async (updateUrl, ok) => {
+  const l = new Laptop();
+  l.chrome.self = { installType: 'admin', updateUrl };
+  l.boot();
+  expect(await l.chrome.join()).toMatchObject({ ok });
+  expect(l.server.places).toHaveLength(ok ? 1 : 0);
+});
--- a/extension/test/fake-chrome.ts
+++ b/extension/test/fake-chrome.ts
@@ -44,6 +44,7 @@
   /** null: the update address does not answer, and nor does Chrome. */
   updateAnswer: string | null = 'update_available';
   reloads = 0;
+  self: { installType: string; updateUrl?: string } = { installType: 'development' };
   /** Fetched, and going in as soon as the worker stops, whatever the child is doing. Seen on ChromeOS. */
   waitingUpdate: string | null = null;
   #next = 1;
@@ -71,6 +72,7 @@
       requestUpdateCheck: async () => { this.updateChecks.push(this.now()); return this.updateAnswer === null ? new Promise(() => undefined) : { status: this.updateAnswer }; },
       reload: () => { this.reloads += 1; },
     },
+    management: { getSelf: async () => this.self },
     storage: { local: this.local, session: this.session, managed: this.managed },
     alarms: {
       onAlarm: this.events.onAlarm, get: async (name: string) => (this.alarm?.name === name ? copy(this.alarm) : undefined),
--- a/extension/test/parts.test.ts
+++ b/extension/test/parts.test.ts
@@ -57,6 +57,6 @@
   expect(manifest).not.toHaveProperty('key');
   const places = [...text.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)].map((m) => m[1]);
   expect(new Set(places)).toEqual(new Set(['json-schema.org', 'www.childline.org.uk', 'updates.invalid']));
-  expect(text).not.toMatch(/chrome\.management|juniper|rowan|\b192\.168|\/Users\//i);
+  expect(text).not.toMatch(/chrome\.management\.(?!getSelf\b)|juniper|rowan|\b192\.168|\/Users\//i);
   await expect(buildExtension({ out: tmpdir(), updateUrl: null })).rejects.toThrow('Not touching it');
 });
--- a/extension/test/undo.test.ts
+++ b/extension/test/undo.test.ts
@@ -73,12 +73,11 @@
   expect(l.saved.joined?.deviceId).toBe('laptop-1');
 });
 
-it('still reports in, shows trouble and takes a mended version when nothing can be saved', async () => {
+it('still reports in and shows trouble when nothing can be saved', async () => {
   const l = await new Laptop().joined();
   l.chrome.open(homework);
   await l.pass(2);
   l.server.heartbeats = [];
-  l.server.newestVersion = '0.1.1';
   l.chrome.local.set = async () => { throw new Error('IO error: No space left on device'); };
   l.server.gaps.clear();
   const before = l.server.minutes.length;
@@ -86,12 +85,7 @@
   expect(l.server.heartbeats).toHaveLength(5);
   expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
   expect(l.chrome.badge).toBe('!');
-  expect(l.chrome.updateChecks).toHaveLength(1);
   // Pictures have their own store, so these still arrive, and no gap is made up beside them.
   expect(l.server.minutes).toHaveLength(before + 5);
   expect(l.gapTimes).toEqual([]);
-  l.chrome.idle = 'locked';
-  l.chrome.fetchUpdate('0.1.1');
-  await l.worker.settled();
-  expect(l.chrome.reloads).toBe(1);
 });
--- a/extension/test/update.test.ts
+++ b/extension/test/update.test.ts
@@ -1,60 +1,9 @@
 import { readdirSync, readFileSync } from 'node:fs';
-import { expect, it, onTestFinished, vi } from 'vitest';
+import { expect, it } from 'vitest';
 import type { Gap, MinuteUpload } from '@leftajar/contract';
 import { migrate, migrations, schema } from '../src/state.ts';
 import { homework, Laptop } from './laptop.ts';
 
-const hour = 60;
-
-it('asks Chrome to look only when the server has something newer, and not every minute', async () => {
-  const l = await new Laptop().joined();
-  l.server.newestVersion = '0.1.0';
-  await l.pass(5);
-  l.server.newestVersion = '0.0.9';
-  await l.pass(5);
-  expect(l.chrome.updateChecks).toEqual([]);
-  l.server.newestVersion = '0.1.1';
-  l.chrome.updateAnswer = 'no_update';
-  await l.pass(10, { kill: true });
-  expect(l.chrome.updateChecks).toHaveLength(1);
-  expect(l.saved.problems.at(-1)!.what).toContain('0.1.1');
-  expect(l.chrome.session.kept['updateAsked']).toMatchObject({ version: '0.1.1', answer: 'no_update' });
-  l.chrome.updateAnswer = 'throttled';
-  await l.pass(5 * hour);
-  expect(l.chrome.updateChecks).toHaveLength(6);
-  l.server.newestVersion = '0.1.2';
-  await l.pass(2);
-  expect(l.chrome.updateChecks).toHaveLength(7);
-});
-
-it('goes on sending pictures when Chrome never answers about an update', async () => {
-  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
-  onTestFinished(() => { vi.useRealTimers(); });
-  const l = await new Laptop().joined();
-  l.chrome.open(homework);
-  l.server.newestVersion = '0.1.1';
-  l.chrome.updateAnswer = null;
-  const minute = l.pass(1);
-  await vi.advanceTimersByTimeAsync(11_000);
-  await minute;
-  expect(l.chrome.updateChecks).toHaveLength(1);
-  expect(l.server.minutes).toHaveLength(1);
-  expect(l.shelf.minutes.size).toBe(0);
-});
-
-it('restarts when the child stops, not while they work', async () => {
-  const l = await new Laptop().joined();
-  l.chrome.open(homework);
-  l.chrome.fetchUpdate('0.1.1');
-  await l.worker.settled();
-  await l.pass(10); // the worker is never stopped here, or Chrome would not wait: see the next test
-  expect(l.chrome.reloads).toBe(0);
-  l.chrome.idle = 'idle';
-  l.chrome.events.onStateChanged.emit('idle');
-  await l.worker.settled();
-  expect(l.chrome.reloads).toBe(1);
-});
-
 it('carries on when Chrome puts the update in as soon as the worker stops, in the middle of use', async () => {
   const l = await new Laptop().joined();
   l.chrome.open(homework);
@@ -82,39 +31,6 @@
   expect(l.server.heartbeats.at(-1)!.version).toBe('0.1.1');
 });
 
-it('restarts after an hour of steady use, if the worker never stopped', async () => {
-  const l = await new Laptop().joined();
-  l.chrome.open(homework);
-  l.chrome.fetchUpdate('0.1.1');
-  await l.worker.settled();
-  await l.pass(58);
-  expect(l.chrome.reloads).toBe(0);
-  await l.pass(3);
-  expect(l.chrome.reloads).toBe(1);
-});
-
-it('never restarts again and again for a version that will not install', async () => {
-  const l = await new Laptop().joined();
-  l.chrome.idle = 'locked';
-  for (let i = 0; i < 5; i += 1) {
-    l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
-    await l.worker.settled();
-    l.chrome.restartExtension();
-    l.boot();
-    await l.pass(1);
-  }
-  expect(l.chrome.reloads).toBe(1);
-});
-
-it('updates before it has joined', async () => {
-  const l = new Laptop();
-  l.boot();
-  l.chrome.idle = 'idle';
-  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
-  await l.worker.settled();
-  expect(l.chrome.reloads).toBe(1);
-});
-
 it('keeps the queue, the place and the timer through an update', async () => {
   const l = await new Laptop().joined();
   l.chrome.open(homework);
@@ -169,17 +85,6 @@
   expect(migrations).toHaveLength(schema - 1);
 });
 
-it('can still be mended by an update when it cannot start', async () => {
-  const l = new Laptop();
-  l.chrome.local.get = async () => { throw new Error('The disk is broken'); };
-  l.boot();
-  await expect(l.worker.settled()).rejects.toThrow('broken');
-  expect(l.chrome.badge).toBe('!');
-  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
-  await new Promise((done) => { setTimeout(done, 10); });
-  expect(l.chrome.reloads).toBe(1);
-});
-
 it('loses only the part that is damaged', async () => {
   const l = await new Laptop().joined();
   const { joined } = structuredClone(l.saved);
--- a/extension/test/worker.test.ts
+++ b/extension/test/worker.test.ts
@@ -300,7 +300,7 @@
   expect(l.chrome.badge).toBe('');
 });
 
-it('still reports in, says pictures are failing and hears of updates when its database is broken', async () => {
+it('still reports in, and says pictures are failing when its database is broken', async () => {
   const l = await new Laptop().joined();
   l.chrome.open(homework);
   await l.pass(1);
@@ -308,12 +308,10 @@
   l.chrome.killWorker();
   l.boot();
   l.server.heartbeats = [];
-  l.server.newestVersion = '0.1.1';
   await l.pass(12);
   expect(l.server.heartbeats.length).toBeGreaterThanOrEqual(11);
   expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
   expect(l.chrome.badge).toBe('!');
-  expect(l.chrome.updateChecks).toHaveLength(1);
 });
 
 it('keeps everything while offline and sends it later with its true times, oldest first', async () => {
--- a/release/src/release.ts
+++ b/release/src/release.ts
@@ -97,7 +97,7 @@
   }
   const past = find(history, tried.version);
   trusted(records, past, settings);
-  history.channels[channel] = { version: past.version, at: now.toISOString() };
+  give(history, channel, past, now.toISOString());
   records.save(history);
   return stage(bench, past, [channel]);
 }
@@ -116,10 +116,14 @@
   const good = find(history, Version.parse(to));
   const code = good.codeOf ?? good.version;
   const codeIn = (channel: string): string => { const current = find(history, history.channels[channel]!.version); return current.codeOf ?? current.version; };
-  const channels = Object.entries(history.channels)
+  const wanted = Object.entries(history.channels)
     .filter(([name, has]) => isNewer(has.version, good.version) && (only.length === 0 || only.includes(name)))
     .filter(([name]) => codeIn(name) !== code)
     .map(([name]) => name);
+  // Code it never had is not an undo: to a child with limits, 0.1's code would be the end of them.
+  const channels = wanted.filter((name) => history.channels[name]!.had.includes(code));
+  const never = wanted.filter((name) => !channels.includes(name)).map((name) => `${name} never had the code of ${code}. It stays as it is.`);
+  if (never.length > 0 && channels.length === 0) throw new Error(never.join('\n'));
   if (channels.length === 0) {
     const unfinished = Object.keys(history.channels).filter((name) => (only.length === 0 || only.includes(name)) && codeIn(name) === code && !records.isStaged(history, name));
     if (unfinished.length === 0) throw new Error(`No channel is running anything newer than the code of ${code}`);
@@ -130,7 +134,7 @@
   try {
     const made = publish(bench, files, version, code, channels, now);
     workspace.setVersion(version);
-    return made;
+    return { ...made, warnings: [...never, ...made.warnings] };
   } catch (error) {
     if (error instanceof NotStaged) workspace.setVersion(version);
     throw error;
@@ -170,12 +174,16 @@
   history.extensionId = settings.extensionId;
   const past: Past = { ...made, at, codeOf };
   history.releases.push(past);
-  for (const channel of channels) history.channels[channel] = { version, at };
+  for (const channel of channels) give(history, channel, past, at);
   records.save(history);
   records.noteLastVersion(settings, version);
   return stage(bench, past, channels);
 }
 
+function give(history: History, channel: string, { version, codeOf }: Past, at: string): void {
+  history.channels[channel] = { version, at, had: [...new Set([...history.channels[channel]?.had ?? [], codeOf ?? version])] };
+}
+
 function find(history: History, version: string): Past {
   const past = history.releases.find((r) => r.version === version);
   if (!past) throw new Error(`There has been no version ${version}. There have been: ${history.releases.map((r) => r.version).join(', ') || 'none'}`);
--- a/release/src/check-package.ts
+++ b/release/src/check-package.ts
@@ -42,6 +42,12 @@
   if (manifest['update_url'] !== manifestUpdateUrl) problems.push('update_url in manifest.json is not the agreed one');
   if ('key' in manifest) problems.push('manifest.json must not hold a key: the signature gives the ID');
   for (const name of filesNamedBy(manifest)) if (!files.has(name)) problems.push(`manifest.json names ${name}, which is not in the package`);
+  for (const [name, data] of files) if (name.endsWith('.js')) {
+    const text = data.toString('utf8');
+    for (const [, wanted] of text.matchAll(/\bimportScripts\('([^']+)'\)/g)) if (!files.has(wanted!)) problems.push(`${name} starts ${wanted}, which is not in the package`);
+    // Restarting in a loop makes Chrome shut us off. Only the file that is never changed may do it.
+    if (name !== 'start.js' && /\bruntime\s*\.\s*reload\b/.test(text)) problems.push(`${name} restarts Leftajar. Only start.js may`);
+  }
 
   const host = new URL(hidden.baseAddress).hostname;
   const domain = host.split('.').slice(1).join('.');
--- a/release/src/records.ts
+++ b/release/src/records.ts
@@ -36,7 +36,7 @@
   extensionId: string | null;
   releases: Past[];
   /** What each channel has now, and since when. */
-  channels: Record<string, { version: string; at: string }>;
+  channels: Record<string, { version: string; at: string; /** Every version whose code it has been given. An undo may go only to one of these. */ had: string[] }>;
 };
 
 /** The history says a channel has a version that its folder does not. Nothing is undone: the version exists, and staging is to be finished. */
--- a/release/src/cli.ts
+++ b/release/src/cli.ts
@@ -19,7 +19,7 @@
 function say({ release: made, channels, warnings }: Made): void {
   console.log(`\nVersion ${made.version} is ready for: ${channels.join(', ')}`);
   console.log(`Extension ${made.extensionId}\nCopy ${join(home, 'staged')} to the server. Nothing has left this computer.`);
-  if (warnings.length > 0) console.log(`\nWARNING: these other channels could not be written again. They stay as they were:\n${warnings.map((w) => '  - ' + w).join('\n')}`);
+  if (warnings.length > 0) console.log(`\nWARNING: these other channels stay as they were:\n${warnings.map((w) => '  - ' + w).join('\n')}`);
 }
 
 function status(): void {
--- a/release/src/index.ts
+++ b/release/src/index.ts
@@ -2,6 +2,6 @@
 export * from './release.ts';
 export { manifestUpdateUrl, withManifest } from './check-package.ts';
 export { createKey, extensionIdOf, readKey } from './key.ts';
-export { NotStaged } from './records.ts';
+export { NotStaged, Records } from './records.ts';
 export { workspace } from './workspace.ts';
 export { openCrx } from './verify.ts';
--- /dev/null
+++ b/release/test/undo-reach.test.ts
@@ -0,0 +1,39 @@
+import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join } from 'node:path';
+import { afterEach, beforeEach, expect, test } from 'vitest';
+import { problemsIn, manifestUpdateUrl } from '../src/check-package.ts';
+import { createKey } from '../src/key.ts';
+import { promote, release, undo, type Workspace } from '../src/release.ts';
+
+let home: string;
+beforeEach(() => {
+  home = mkdtempSync(join(tmpdir(), 'leftajar-reach-'));
+  const extensionId = createKey(join(home, 'test.pem'));
+  writeFileSync(join(home, 'names.txt'), 'Bartholomew\n');
+  writeFileSync(join(home, 'settings.json'), JSON.stringify({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1', 'child-2'], extensionId, signingKey: join(home, 'test.pem'), neverShip: join(home, 'names.txt') }));
+});
+afterEach(() => rmSync(home, { recursive: true }));
+const at = (channel: string): string => (JSON.parse(readFileSync(join(home, 'staged', channel, 'release.json'), 'utf8')) as { version: string }).version;
+const work = (): Workspace => { let v = '0.1.0'; return { version: () => v, setVersion: (n) => { v = n; }, test: () => undefined, build: () => new Map([['manifest.json', Buffer.from(JSON.stringify({ manifest_version: 3, name: 'L', minimum_chrome_version: '140', version: v, background: { service_worker: 'b.js' } }))], ['b.js', Buffer.from('1')]]) }; };
+
+test('an undo never gives a child code that child has never had', () => {
+  const w = work();
+  release(home, w, 'patch');            // 0.1.0: pictures only, trial alone
+  release(home, w, 'minor');            // 0.2.0: limits
+  promote(home, 'child-1');
+  release(home, w, 'patch');            // 0.2.1, the bad one
+  promote(home, 'child-1');
+  const made = undo(home, w, '0.1.0');
+  expect([made.channels, made.warnings, at('child-1')]).toEqual([['trial'], [expect.stringContaining('child-1 never had')], '0.2.1']);
+  expect(() => undo(home, w, '0.1.0', ['child-1'])).toThrow('child-1 never had');
+  expect(undo(home, w, '0.2.0').channels.toSorted()).toEqual(['child-1', 'trial']);
+  expect(undo(home, w, '0.2.1', ['child-1']).channels).toEqual(['child-1']); // it has had that one
+});
+test('only start.js may restart Leftajar, and what it starts must be there', () => {
+  const look = (more: [string, string][]): string[] => problemsIn(new Map([['manifest.json', Buffer.from(JSON.stringify({ manifest_version: 3, version: '0.1.0', minimum_chrome_version: '140', update_url: manifestUpdateUrl, background: { service_worker: 'start.js' } }))], ...more.map(([n, t]): [string, Buffer] => [n, Buffer.from(t)])]), '0.1.0', { baseAddress: 'https://jar.home.example', names: ['Bartholomew'] });
+  const start = "importScripts('worker.js'); chrome.runtime.reload()";
+  expect(look([['start.js', start], ['worker.js', '1']])).toEqual([]);
+  expect(look([['start.js', start]])).toEqual(['start.js starts worker.js, which is not in the package']);
+  expect(look([['start.js', start], ['worker.js', 'chrome.runtime.reload()']])).toEqual(['worker.js restarts Leftajar. Only start.js may']);
+});
--- /dev/null
+++ b/proof/scripts/there-and-back.ts
@@ -0,0 +1,72 @@
+// Would an undo work? The version the children have, then the new one, then the old code again, on one laptop with pictures waiting.
+// Usage: node there-and-back.ts [--old directory --new directory]     About three minutes. By itself it takes the package the
+// children have from release/kept, checks its hash, and builds the new one. Before the first promote there is nothing to go back to.
+import assert from 'node:assert/strict';
+import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { dirname, join as path } from 'node:path';
+import { parseArgs } from 'node:util';
+import { buildExtension } from '@leftajar/extension/build';
+import { join, minuteNow, openBrowser, pause, Receiver, until, worker } from '@leftajar/extension/rig';
+import { openCrx, Records } from '@leftajar/release';
+
+const given = parseArgs({ options: { old: { type: 'string' }, new: { type: 'string' } } }).values;
+const work = mkdtempSync(path(tmpdir(), 'leftajar-back-'));
+const [old, next] = [given.old ?? path(work, 'old'), given.new ?? path(work, 'new')];
+if (!given.old) {
+  const records = new Records(new URL('../../release', import.meta.url).pathname);
+  const history = records.history(records.settings());
+  const has = history.channels['child-1'] ?? history.channels['child-2'];
+  if (!has) { console.log('No child has a version yet, so there is nothing to go back to.'); process.exit(0); }
+  for (const [name, body] of openCrx(records.package(history.releases.find((r) => r.version === has.version)!)).files) { mkdirSync(dirname(path(old, name)), { recursive: true }); writeFileSync(path(old, name), body); }
+}
+if (!given.new) await buildExtension({ out: next, updateUrl: null });
+const files = path(work, 'extension');
+/** What Chrome does itself on a laptop. Only the number is changed, as an undo does. */
+function put(from: string, version: string): void {
+  rmSync(files, { recursive: true, force: true });
+  cpSync(from, files, { recursive: true });
+  const manifest = path(files, 'manifest.json');
+  const said = JSON.parse(readFileSync(manifest, 'utf8')) as { background: { service_worker: string } };
+  writeFileSync(manifest, JSON.stringify({ ...said, version }));
+  // So that we can tell which code is running, and not only which number.
+  const first = path(files, said.background.service_worker);
+  writeFileSync(first, `globalThis.codeOf = '${version}';\n` + readFileSync(first, 'utf8'));
+}
+const receiver = new Receiver();
+await receiver.start();
+const { server } = receiver;
+put(old, '1.0.0');
+const context = await openBrowser(files, path(work, 'profile'));
+const last = async (): Promise<number> => (await worker(context)).evaluate(async () => ((await chrome.storage.local.get('lastMinute')) as { lastMinute?: number }).lastMinute ?? 0);
+const kept = async (): Promise<string> => (await worker(context)).evaluate(async () => JSON.stringify(((await chrome.storage.local.get('problems')) as { problems?: { what: string }[] }).problems?.map((p) => p.what)));
+const minute = async (): Promise<void> => { const before = await last(); await minuteNow(context); await until('a minute', 40, async () => await last() > before); await pause(4000);
+  console.log('  database ' + await (await worker(context)).evaluate(async () => (await indexedDB.databases()).map((d) => d.version).join())); };
+async function move(from: string, version: string): Promise<void> {
+  put(from, version);
+  await (await worker(context)).evaluate(() => { chrome.runtime.reload(); }).catch(() => undefined);
+  await until(version + ' runs', 20, async () => await (await worker(context)).evaluate(() => chrome.runtime.getManifest().version).catch(() => '') === version);
+  console.log('  ' + await (await worker(context)).evaluate(async () => `number ${chrome.runtime.getManifest().version}, code ${String((globalThis as { codeOf?: string }).codeOf)}`));
+}
+let ok = false;
+try {
+  await join(context, receiver);
+  await context.pages()[0]!.goto('https://docs.example/castles');
+  await minute();
+  await until('the old version pictures', 40, () => server.minutes.length > 0);
+  await pause(3000);
+  const [online, places] = [server.minutes.length, server.places.length];
+  await receiver.stop();
+  await minute(); console.log('old, home away: one waits');
+  await move(next, '1.0.1'); await minute(); console.log('new, home away: another waits');
+  await move(old, '1.0.2'); await minute(); console.log('old code again, home away: a third');
+  await receiver.start();
+  await minute();
+  await until('all four arrive', 60, () => server.minutes.length >= online + 4).catch(() => undefined);
+  console.log('Arrived ' + (server.minutes.length - online) + ' of 4. Places ' + server.places.length + '. Notes: ' + await kept());
+  assert.deepEqual([server.minutes.length - online, server.places.length], [4, places]);
+  ok = true;
+} finally {
+  console.log(ok ? 'PASS  an undo would work' : 'FAIL  after an undo the laptop would not go on. DO NOT RELEASE');
+  await context.close(); await receiver.stop().catch(() => undefined); rmSync(work, { recursive: true, force: true });
+}
--- /dev/null
+++ b/proof/scripts/dead-start.ts
@@ -0,0 +1,33 @@
+// A version whose worker fails on its first line, in a real Chromium. Usage: node dead-start.ts <build.ts to use> <minutes to watch>
+import { createServer } from 'node:http';
+import type { AddressInfo } from 'node:net';
+import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join as path } from 'node:path';
+import { openBrowser, pause } from '@leftajar/extension/rig';
+const { buildExtension } = await import(process.argv[2]!);
+const watch = Number(process.argv[3]) * 60_000;
+const fault = process.argv[4] ?? 'throw new Error("a bad release");';
+const work = mkdtempSync(path(tmpdir(), 'leftajar-dead-'));
+const asked: string[] = [];
+const began = Date.now();
+const http = createServer((q, a) => { asked.push(Math.round((Date.now() - began) / 1000) + 's ' + q.url); a.setHeader('content-type', 'text/xml'); a.end("<?xml version='1.0'?><gupdate protocol='2.0'><app appid='x'><updatecheck codebase='http://127.0.0.1/none.crx' version='0.1.2'/></app></gupdate>"); });
+await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
+const out = path(work, 'built');
+await buildExtension({ out, updateUrl: `http://127.0.0.1:${(http.address() as AddressInfo).port}/update/child-1/update.xml`, version: '0.1.1' });
+writeFileSync(path(out, 'worker.js'), fault + '\n' + readFileSync(path(out, 'worker.js'), 'utf8'));
+const context = await openBrowser(out, path(work, 'profile'));
+try {
+  await pause(4000);
+  const settings = await context.newPage();
+  await settings.goto('chrome://extensions/');
+  const id = await settings.evaluate('chrome.developerPrivate.getExtensionsInfo().then((all) => all[0].id)') as string;
+  const page = await context.newPage();
+  await page.goto(`chrome-extension://${id}/setup.html`);
+  const see = () => page.evaluate(async () => ({ sign: await chrome.action.getTitle({}), badge: await chrome.action.getBadgeText({}), alarms: (await chrome.alarms.getAll()).map((a) => a.name), self: (await chrome.management.getSelf()).updateUrl, ...await chrome.storage.session.get('updateAsked') }));
+  console.log('Chromium', context.browser()?.version(), '\nat the start', JSON.stringify(await see()), 'list read:', asked);
+  // Its own alarm, brought forward: the wait itself is Chrome's.
+  await page.evaluate(async () => { if (await chrome.alarms.get('look')) await chrome.alarms.create('look', { when: Date.now() + 500, periodInMinutes: 5 }); });
+  await pause(watch);
+  console.log('after', process.argv[3], 'minutes', JSON.stringify(await see()), 'list read:', asked);
+} finally { await context.close(); http.close(); rmSync(work, { recursive: true, force: true }); }
--- a/package.json
+++ b/package.json
@@ -17,7 +17,7 @@
     "test": "vitest run",
     "typecheck": "node scripts/typecheck.mjs",
     "check": "npm run typecheck && npm test",
-    "browser": "node extension/scripts/browser.ts && node parent/test/browser.ts && node parent/test/with-server.ts",
+    "browser": "node proof/scripts/there-and-back.ts && node extension/scripts/browser.ts && node parent/test/browser.ts && node parent/test/with-server.ts",
     "prove": "npm run check && node proof/scripts/prove.ts"
   },
   "devDependencies": {
````
