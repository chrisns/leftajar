# A laptop that undoes a bad release by itself

23 December 2026. Contest item 10: updates that cannot break the laptops.

## The answer

Do not wait for the server or for Chrome to undo a bad release. Put two copies of the service worker in every package: the new code, and the code a child was running before it. A small starter, which never changes, runs the new one and watches it. If it cannot run, or stops finishing minutes, the laptop switches to the old one itself: in seconds to ten minutes, with no new package, no Google Admin change and no network.

This adds to the trial-first release channels. It does not replace them.

"Cannot break" is too strong for any design. This one covers the service worker code, which is where pictures, limits and blocking live. It does not cover the manifest, the pages or the starter itself.

## Why it is worth doing

Today, with a one-line fault (the worker throws on its first line), no picture and no heartbeat arrived in 150 s of watching, and nothing on the laptop can put it right (the silence is PROVEN, first row below). The only cure is a newer package. Chrome takes only a higher version (DOCUMENTED, [manifest version](https://developer.chrome.com/docs/extensions/reference/manifest/version), 23 December), so "undo" means publishing old code under a new number, and broken code cannot ask Chrome to look. Chrome's own look comes every 5 hours (DOCUMENTED, [kDefaultUpdateFrequency in Chromium](https://github.com/chromium/chromium/blob/main/extensions/common/constants.h), 23 December).

## Exact behaviour

Package: `starter.js` (the manifest's service worker), `new.js`, `old.js`. Each copy is today's bundle wrapped in a function, so loading it runs nothing. All of it is in the signed package: no remote code.

The starter runs `new.js` unless one of these happens. "Trial" means the first 600 finished minutes of this package, about 10 hours of use.

| What happens | When | Acts |
|---|---|---|
| `new.js` will not load | any time | at once |
| It throws while starting | any time | at once |
| A parent presses "Go back", naming this version | any time | at the next heartbeat |
| The worker starts again within 10 s, twice running | trial | at once |
| The last start never came back (a hang) | trial | next start |
| 5 minutes awake with no minute finished | trial | 5 minutes |
| Pictures have failed 10 times running, or nothing can be saved | trial | 10 minutes, or at once |
| The starter cannot save its own counts | trial | at once |

- A minute is **finished** when the server answers the heartbeat, or cannot be reached, or returns an error, or the laptop has not joined. So being away from home never counts against a release.
- One switch for each package, and never back. Only a newer package tries new code again.
- After the trial only the first three rows act: a fault months later is more likely the world's than the release's.
- The laptop keeps its version number and adds `codeOf` (the older version it is running) to each heartbeat. The parent page must show that.
- The starter registers Chrome's listeners itself and passes events to whichever copy runs. It also answers "an update is ready" if no copy is running, so a laptop with both copies broken still takes a fix as soon as Chrome finds one.

## Rules for a release

1. `old.js` is the code of the newest release that was given to a child and not withdrawn. Never a release that was only on trial or was undone. The first release has none.
2. A release that fixes a privacy or safety fault (for example, a help site was pictured) puts its own code in both places. Otherwise an automatic switch would bring the fault back.
3. Saved data is only added to, never renamed or reshaped (already the rule).
4. `starter.js` is frozen. A change to it gets the full laptop test.
5. A copy that listens to a new Chrome event lists it, and a test checks the list.
6. The child's pages must work with the old worker.

## Evidence

Real Chromium (Playwright 1.62.1) on a desktop computer, the real 0.1 extension, a stand-in server, unpacked reload as the "update". Times are from the reload.

| New code | Result | Pictures again | Label |
|---|---|---|---|
| Today's package, throws on line one | nothing for 150 s | none | PROVEN |
| Syntax error | old code at 11 s | 34 s, 93 s | PROVEN |
| Throws on line one | old code at 1 s | 58 s, 117 s | PROVEN |
| Reloads itself in a loop | old code at 2 s | 60 s, 120 s | PROVEN |
| Hangs while loading its state | old code at 300 s | 302 s, 362 s | PROVEN |
| Cannot read the server's reply | old code at 301 s | the 6 held minutes all arrived at 360 s | PROVEN |
| Picture call always throws | old code at 600 s | 660 s, 720 s; the lost time shows as "failed" | PROVEN |
| Sound code, worker stopped 20 times in 390 s | stays on new | every 60 s | PROVEN |
| Parent asks to go back | old code at 46 s | 108 s | PROVEN |
| Fails to load its saved state | old code at 301 s | 302 s, 362 s | PROVEN |
| Upgrades the saved data (database version 2), then the parent asks to go back | old code at 181 s, on the upgraded data | 240 s | PROVEN |
| Sound code, server unreachable for 390 s | stays on new | all 7 held minutes arrived at 420 s | PROVEN |

- 14 checks of the starter against a stand-in for Chrome pass, among them: 300 healthy minutes, 40 quick sign-ins, a clock set back, a full disk, a kill part way through starting, and the rules after the trial (PROVEN, stand-in only).
- The 93 extension and contract tests still pass with the change, plus 2 new ones, and types check (PROVEN).
- The first five laptop trials after "today's package" (syntax, line one, loop, hang, go back) ran before the last edit, which limits the unsure rules to the trial. All of them happen inside the trial.
- An update really does load the new `old.js` and `new.js`, not cached ones: Chrome removes the worker registration when it unloads the old extension and registers again when the version differs (DOCUMENTED, [service_worker_task_queue.cc](https://github.com/chromium/chromium/blob/main/extensions/browser/service_worker/service_worker_task_queue.cc), read 23 December). Not yet seen with a signed package.

## What it costs

- Written and tried: `starter.js`, 88 lines, 5,025 bytes. About 35 changed lines in the worker, the sender, the entry file, the contract and the manifest. Patch below.
- Not written: wrapping the two copies in the build, choosing `old.js` in the release tool, the server's "Go back" and the line on the parent page. About 100 lines in all (GUESS).
- Package: one more copy, 263,766 bytes, 56,999 gzipped.
- Each worker start reads both copies. Node on a desktop computer compiles one in under 4 ms. Not measured on a Chromebook.
- It must be in the first package a child gets, or be added later with a full test.

## How to prove the rest

In a ChromeOS test machine, with no child's account:

1. Force-install a signed 0.1.0 by policy from a test update address.
2. Publish, one at a time: a sound 0.1.1, then releases that fail to parse, hang, and cannot read the reply. Pass: pictures return within 6 minutes each time, the heartbeat names the older code, and the next sound release goes back to new code.
3. Run a sound release overnight with sleep, lid shut and a restart. Pass: no switch.
4. Repeat 2 on one real Chromebook before any child relies on 0.2.

## What it gives up

- It cannot save a bad manifest, a new permission that goes wrong, a broken page, or a bug in the starter.
- Code that runs and finishes minutes but does the wrong thing (half the windows, the wrong site blocked) is not noticed. A parent must press "Go back" or publish a fix.
- A sound release can be left for no good reason. Proven case: in the trial, 5 minutes of the server answering 200 with something unreadable counts as no finished minute, so the laptop drops to old code until the next package. A shutdown in the few milliseconds of a start would do the same (GUESS about how rare).
- 5 minutes of pictures can be lost (10 when picture-taking itself breaks).
- A hang that never gives the worker back (an endless loop) is not tried: it would have tied up the computer the tests ran on. The rule for it is tried only against the stand-in (GUESS in a real browser).
- The starter passes listeners without their filters. Version 0.2 needs that mended first if it wants filtered events.
- Things Chrome keeps for itself, such as blocking rules in 0.2, survive a switch. The older code must clear what it does not know, or 0.2 must not use this to undo rules.
- Not tried on ChromeOS or with a signed package.

## Patch

Against `leftajar/` as it stood on 22 December. The trial scripts and the stand-in checks are not included here.

`extension/static/starter.js` (new file):

```js
'use strict';
// Runs one of two copies of Leftajar: "new", which this package brought, or "old", the one before it. FROZEN: see README.
const made = {}, missing = {};
let loading;
const seat = (run, about) => { made[loading] = { run, ...about }; };
for (loading of ['new', 'old']) try { importScripts(loading + '.js'); } catch (error) { delete made[loading]; missing[loading] = String(error); }

const { version } = chrome.runtime.getManifest();
const mostMisses = 5, mostQuick = 2, quickMs = 10_000, trialMinutes = 600;
let book, running = null, ordering = Promise.resolve();
const inTurn = (job) => (ordering = ordering.then(job, job));
const save = () => chrome.storage.local.set({ starter: book });

// Chrome wakes us only for listeners added at once, before we can know which copy to run. So events wait here for it.
const ears = {}, held = [];
const deliver = (path, args) => {
  const answers = [...ears[path]].map((ear) => { try { return ear(...args); } catch (error) { console.warn(error); } });
  return path === 'runtime.onMessage' && answers.includes(true);
};
for (const path of new Set(['alarms.onAlarm', 'runtime.onUpdateAvailable', ...(made.new?.wants ?? []), ...(made.old?.wants ?? [])])) {
  ears[path] = new Set();
  const [space, event] = path.split('.');
  chrome[space]?.[event]?.addListener((...args) => {
    if (path === 'alarms.onAlarm' && args[0].name === 'starter') { void inTurn(tick); return; }
    if (path === 'runtime.onUpdateAvailable' && (!running || book.misses > 1)) { chrome.runtime.reload(); return; } // nobody else will
    if (running) return deliver(path, args);
    held.push([path, args]);
    return path === 'runtime.onMessage';
  });
}
/** What a copy sees as `chrome`: the real one, but its listeners are ours. */
const bound = (real, extra) => new Proxy({}, { get: (_, name) => extra(name) ?? (typeof real[name] === 'function' ? real[name].bind(real) : real[name]), has: (_, name) => name in real });
const shown = bound(chrome, (space) => chrome[space] && bound(chrome[space], (event) => {
  const own = ears[space + '.' + String(event)];
  return own && { addListener: (ear) => { own.add(ear); }, removeListener: (ear) => { own.delete(ear); }, hasListener: (ear) => own.has(ear) };
}));

/**
 * One switch for each package, and never back: only a newer package tries new code again.
 * After the trial only a sure sign switches (it cannot run, or a parent asks): a fault months later is more likely the world's.
 */
const leave = (why, sure) => {
  if (book.seat !== 'new' || !made.old || (!sure && book.done > trialMinutes)) return false;
  Object.assign(book, { seat: 'old', why, misses: 0, left: Date.now() });
  return true;
};
const step = async (why, sure) => { if (!leave(why, sure)) return; await save(); chrome.runtime.reload(); };
/** A minute in which the laptop was awake. The copy that runs must finish one now and then. */
async function tick() {
  if (!book) return; // counted in begin()
  book.misses += 1;
  await save();
  if (book.misses >= mostMisses) await step('finished no minute');
}
async function begin() {
  const now = Date.now();
  let kept = true;
  try {
    const { starter: found } = await chrome.storage.local.get('starter');
    const alarm = await chrome.alarms.get('starter');
    book = found?.version === version ? found : { version, seat: 'new', misses: 0, quick: 0, done: 0, at: 0, why: null };
    // An alarm due by now is a minute gone by, whether or not it has reached us yet.
    if (!alarm || alarm.scheduledTime > now + 65_000) await chrome.alarms.create('starter', { delayInMinutes: 1, periodInMinutes: 1 });
    book.starts = (book.starts ?? 0) + 1;
    book.quick = Math.abs(now - book.at) < quickMs ? book.quick + 1 : 0;
    book.at = now;
    if (!made.new) leave('would not load: ' + missing.new, true);
    if (book.quick >= mostQuick) leave('kept restarting');
    if (book.midway) leave('hung as it started');
    book.midway = true; // until copy.run() below has come back
    await save();
  } catch (error) { kept = false; console.warn(error); book ??= { version, seat: 'new', misses: 0, quick: 0, done: 0, at: now, why: null }; leave('could not keep count'); }
  const copy = made[book.seat] ?? made.old ?? made.new;
  if (!copy) return;
  const tell = {
    /** Null, or the older code this package is running. */
    codeOf: book.seat === 'old' ? copy.code : null, why: book.why,
    done: () => inTurn(async () => { book.misses = 0; book.done += 1; if (kept) await save(); }),
    failing: () => inTurn(() => step('pictures failed')),
    goBack: (which) => inTurn(async () => { if (which === version) await step('a parent asked', true); }),
  };
  try { copy.run(shown, tell); } catch (error) { console.warn(error); book.midway = false; await step('stopped at once: ' + String(error), true); return; }
  running = copy;
  book.midway = false;
  if (kept) await save();
  for (const [path, args] of held.splice(0)) if (!deliver(path, args) && path === 'runtime.onMessage') args[2]();
}
void inTurn(begin);
```

The rest:

```diff
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -4,14 +4,17 @@
 import type { JoinMessage, JoinReply } from './messages.ts';
 import { takeMinute } from './minute.ts';
 import { pageChanged, tabGone, tabTurned } from './page.ts';
-import { heartbeat, sendWaiting, type Link } from './send.ts';
+import { failing, heartbeat, sendWaiting, type Link } from './send.ts';
 import { minuteMs, room, type Shelf } from './shelf.ts';
 import { showState, showTab } from './sign.ts';
 import { newId, within, words } from './small.ts';
 import { recall, remember, State, type Saved } from './state.ts';
 import { applyUpdate, askForUpdate, updateArrived } from './update.ts';
 
+/** The starter, which holds the copy of Leftajar before this one. */
+export type Tell = { codeOf: string | null; done(): void; failing(): void; goBack(version: string): void };
 export type Deps = {
+  tell?: Tell;
   fetch: (request: Request) => Promise<Response>;
   now: () => number;
   wait: (ms: number) => Promise<void>;
@@ -81,7 +84,7 @@
   async function everyMinute(worker: Worker): Promise<void> {
     const { state } = worker;
     await Promise.all([keepTime(state), ordering]);
-    if (!state.data.joined) return restartIfQuiet(worker);
+    if (!state.data.joined) { deps.tell?.done(); return restartIfQuiet(worker); }
     await dropOld(worker);
     if (picturing && Math.abs(deps.now() - picturing.at) < stuckMs) {
       // The alarm can also follow close on the minute taken at joining, and then nothing was missed.
@@ -99,8 +102,14 @@
       } finally { if (current()) picturing = null; }
     }
     await showState(state);
+    if (failing(state)) deps.tell?.failing();
+    let answered = false;
     try {
-      await askForUpdate(await heartbeat(worker), deps.now(), worker.problem);
+      const { newest, goBack } = await heartbeat(worker, deps.tell?.codeOf ?? null);
+      answered = true;
+      deps.tell?.done();
+      if (goBack) deps.tell?.goBack(goBack);
+      await askForUpdate(newest, deps.now(), worker.problem);
       if (!sending) {
         sending = true;
         try { await within(sendWaiting(worker), sendingMs); } finally { sending = false; }
@@ -108,6 +117,8 @@
     } catch (error) {
       // Being offline is ordinary and would fill the notes. Anything else is worth one.
       const offline = error instanceof TypeError || (error instanceof Error && error.name === 'TimeoutError');
+      // An answer this copy cannot read is its own fault: that minute is not finished.
+      if (!answered && (offline || error instanceof ApiError)) deps.tell?.done();
       if (!offline) worker.problem('Sending: ' + words(error));
     }
     await showState(state);
--- a/extension/src/send.ts
+++ b/extension/src/send.ts
@@ -32,15 +32,15 @@
 }
 
 /** Gives the newest version the server has, or null. Throws if the server cannot be reached. */
-export async function heartbeat(link: Link): Promise<string | null> {
+export async function heartbeat(link: Link, codeOf: string | null): Promise<{ newest: string | null; goBack: string | null }> {
   const { state, shelf, now, stamp } = link;
   const to = await caller(link);
-  if (!to) return null;
+  if (!to) return { newest: null, goBack: null };
   // Broken storage must not stop this. The failing pictures are reported below.
   const waiting = await within(shelf.count(to.deviceId), 5000).catch(() => 0);
   const began = now();
   const reply = await noting(link, to.call('heartbeat', {
-    sentAt: stamp(began), version: chrome.runtime.getManifest().version, waiting, picturesFailing: failing(state),
+    sentAt: stamp(began), version: chrome.runtime.getManifest().version, waiting, picturesFailing: failing(state), ...(codeOf ? { codeOf } : {}),
   }, AbortSignal.timeout(20_000)));
   const offset = Date.parse(reply.serverTime) - (began + now()) / 2;
   await state.change((d) => {
@@ -49,7 +49,7 @@
     d.keptDays = reply.keptDays;
     if (reply.timeZone) d.timeZone = reply.timeZone;
   });
-  return reply.newestVersion;
+  return { newest: reply.newestVersion, goBack: reply.goBack ?? null };
 }
 
 /** Sends what is waiting, for up to 50 seconds. A thing leaves the shelf only when the server has it or can never take it. */
--- a/extension/src/index.ts
+++ b/extension/src/index.ts
@@ -1,7 +1,8 @@
 // The service worker. Everything here runs again each time Chrome wakes it, so it only wires the real browser in.
 import { shrink } from './shrink.ts';
 import { DatabaseShelf } from './shelf-database.ts';
-import { startWorker } from './worker.ts';
+import { startWorker, type Tell } from './worker.ts';
 import { ourFetch, wait } from './small.ts';
 
-startWorker({ fetch: ourFetch, now: () => Date.now(), wait, shelf: new DatabaseShelf(), shrink });
+declare const tell: Tell | undefined;
+startWorker({ ...(typeof tell === 'undefined' ? {} : { tell }), fetch: ourFetch, now: () => Date.now(), wait, shelf: new DatabaseShelf(), shrink });
--- a/contract/src/laptop.ts
+++ b/contract/src/laptop.ts
@@ -133,6 +133,7 @@
   waiting: Count,
   /** Ordinary pages have failed for ten minutes. Pages we leave out must never set this. */
   picturesFailing: z.boolean(),
+  codeOf: Version.optional(),
 });
 export type Heartbeat = z.infer<typeof Heartbeat>;
 /** The one reply every old version must always be able to read, or it can never be told to update. */
@@ -144,5 +145,6 @@
   keptDays: Count,
   /** The household's, so that the child's page has the right times when the server cannot be reached. */
   timeZone: ShortText.optional(),
+  goBack: Version.nullable().optional(),
 });
 export type HeartbeatReply = z.infer<typeof HeartbeatReply>;
--- a/extension/static/manifest.json
+++ b/extension/static/manifest.json
@@ -3,7 +3,7 @@
   "name": "Leftajar",
   "description": "Takes a picture of this laptop's Chrome windows once a minute. The child who uses it can see them all.",
   "minimum_chrome_version": "140",
-  "background": { "service_worker": "worker.js" },
+  "background": { "service_worker": "starter.js" },
   "action": { "default_title": "Pictures are on. Click to see them.", "default_icon": { "16": "icons/on-16.png", "32": "icons/on-32.png" } },
   "icons": { "16": "icons/on-16.png", "32": "icons/on-32.png", "48": "icons/on-48.png", "128": "icons/on-128.png" },
   "permissions": ["alarms", "idle", "scripting", "storage", "system.display", "tabs", "unlimitedStorage", "webNavigation"],```
