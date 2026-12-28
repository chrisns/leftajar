# Updates that cannot break the laptops: release, trial, undo

Written 23 December 2026. All links read that day. Words used: **PROVEN** = run, and the output seen. **DOCUMENTED** = a vendor page, standard or source says so. **GUESS** = neither.

## The answer

Keep today's release tool, channels and "undo is a new higher number". Add four small things. All are written, as a patch to a copy of `leftajar/` (appendix).

1. **A starter that does not change.** `worker.js` becomes a 73-line file and the rest becomes `main.js`. If `main.js` cannot run, or home has not answered it for five minutes, the starter asks home itself, tells the child the truth, and asks Chrome for the mended version.
2. **A real-browser trip before every release.** A real Chromium installs the package, takes the new version by itself, then takes the undo by itself. A picture must arrive after each.
3. **Two trial gates.** A version waits a day on trial before a child gets it (a mend may skip the day, a changed starter may not). A version that uses more of Chrome, or changes what the child is told, waits until a parent says the child has been told.
4. **One floor.** No child goes back below a named version unless both parents say `--even-so`.

## What happens today if a bad version gets through

PROVEN in headless desktop Chromium, with the signed package and Chrome's own updater, 23 December. The bad version throws on its first line, so its worker cannot start at all.

| | Today | With the starter |
|---|---|---|
| Sign on the child's laptop | "Pictures are on. Click to see them." No badge | "Pictures are not working. It is not your fault." and "!" |
| Home hears | Nothing (0 heartbeats, no gap) | A heartbeat from the bad version and a "failed" gap |
| The mend is published, nobody touches the laptop | Not there after 160 s | Installed 7 s later (the test publishes just before the one-minute alarm: expect up to about a minute) |
| After the browser is restarted | There in 5 s | Not needed |

So today, when the worker cannot start at all, a laptop left awake keeps telling its child that pictures are on until Chrome next looks by itself or the laptop restarts. Chrome looks on start and every few hours ([Chrome: update lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle); 5 hours in [constants.h](https://raw.githubusercontent.com/chromium/chromium/main/extensions/common/constants.h), DOCUMENTED). I did not wait 5 hours.

The milder fault, saved state that will not load, is only a little better today (PROVEN): a "!" appears, but the title still says "Pictures are on. Click to see them.", home hears nothing, and the mend did not land in 160 s. It landed 5 s after a restart.

## Exact behaviour

### Release, trial, child

| Command | Does | Refuses when |
|---|---|---|
| `npm run release` | As now: tests, builds, signs, stages to `trial` only | As now |
| `node proof/scripts/trip.ts [each .crx a child has]` | Run by hand before copying `staged/` to the server | The new version or the undo does not arrive, does not picture, shows "!", loses typed words or needs joining again |
| `npm run promote -- child-1` | Gives the child the very package trial has | Trial has had it under 24 hours. Or it uses a new permission or page match. Or a line of what the child is told is new or gone |
| `… --mend` | Skips the 24 hours | Inside the 24 hours, if `worker.js` differs from what the child has |
| `… --told` | A parent's word that the child has been told. The tool cannot check it | |
| `npm run undo -- 0.2.1` | As now: old code, new higher number, no tests, no waiting | A child channel would go below `lowest` in `settings.json`, without `--even-so`. Trial may always go back |

What the child is told comes from the same `notice()` that the laptop's own page shows. The build writes it to `told.txt` in the package, so the tool compares like with like.

Set `lowest` to the first release that has the starter, and raise it when a release mends something that protects a child (a help page pictured, say). An undo below the starter release would take the starter away.

### The starter, rule by rule

| Case | What it does |
|---|---|
| `main.js` well, home answering | Looks every 5 minutes, sends nothing, asks nothing |
| `main.js` will not parse, throws while loading, or cannot load its saved state (or takes over 25 s) | Sign says it is not the child's fault. Every minute: a "failed" gap and a heartbeat to the address the laptop joined with. Parent is told "failing" after 10 minutes. Restarts as soon as an update is downloaded |
| `main.js` runs but home has answered none of its heartbeats for 5 minutes | Sends its own heartbeat every 5 minutes and asks for any newer version. After home has been reachable this way for 10 minutes it says pictures are failing, so that its own heartbeat cannot make all look well |
| Home names a newer version | Asks Chrome, at most once an hour. Never asks when there is nothing newer |
| Away from home | The sign still tells the truth. Nothing can be asked, so the mend waits until the laptop can reach the update address |
| Never joined | The sign still tells the truth. It does not ask: the mend waits for Chrome's own check |
| Any page | Nothing. It never looks at tabs, takes no picture and records no address, so help sites stay as private as before |

Why ask only for something newer: after a check Chrome answers "throttled" for about 5 hours, and installing an update clears that ([runtime_api_delegate.cc](https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/api/runtime/chrome_runtime_api_delegate.cc), DOCUMENTED; seen in this project's ChromeOS test machine). So the bad version's own arrival leaves the starter one free question, unless the bad version spent it first.

### What the child sees

- A good update or an undo: nothing happens to their own pages. Words typed there are still there and the page is not reloaded (PROVEN, headless desktop Chromium).
- One exception, a cost: if "My pictures" is open it closes when the version changes (PROVEN with the patch, `mypage.ts`, laptop idle). It does not hold the update back.
- A broken version: a truthful sign, no blame, nothing to do. Homework carries on: 0.1 blocks nothing.
- A version that watches more: they hear first, from a parent.

### What the undo already gets right (kept, not mine)

- Chrome installs only a newer number ([Chrome: self-hosting](https://developer.chrome.com/docs/extensions/how-to/distribute/host-on-linux), DOCUMENTED), and undo gives one.
- Older code can open a newer database: `shelf-database.ts` catches `VersionError` ([IndexedDB](https://w3c.github.io/IndexedDB/#open-a-database)). PROVEN by the project's browser check, run today with the patch: "after an undo, the real database still opens when a newer version has added to it". The starter opens the database with no number and never creates it.
- In the ChromeOS test machine a new version and an undo arrived by themselves in 1 to 2.5 minutes (`leftajar/INSTALL.md`, "Proven, and not"). That was without the starter.

## Evidence for the patch

All on 23 December 2026, one at a time, on a desktop computer. "Home" in the browser runs is the project's stand-in server, which checks every request against the real contract.

| Claim | Mark | How, and what was seen |
|---|---|---|
| The starter and both gates behave as written | PROVEN | `vitest run extension release`: 134 tests in 7 files pass. All type checks pass |
| The patch does not break the extension | PROVEN | `extension/scripts/browser.ts` (Chromium 151): "All passed", new version and database checks included |
| This build takes a new version and then an undo, unattended | PROVEN | `trip.ts`: each arrives by itself about a minute after publishing and sends a picture. Same laptop, joined once, typed words kept. "Good to go out." |
| From today's worker (no starter) to the starter and back | PROVEN | `trip.ts old.crx`: the same, starting from a signed package built from today's `leftajar/` |
| The trip refuses a bad version | PROVEN | `SPOIL=1`: the new version spoke to home, then "This version must not go out: a picture taken by the new version arrives" |
| A throw on the first line is mended with nobody touching, and pictures start again | PROVEN | `mend.ts starter`: a picture taken after the mend arrived about a minute after it first spoke |
| Saved state that will not load is mended the same way | PROVEN, up to the mended version speaking with a happy sign | `mend.ts starter load`. A picture afterwards was not waited for |
| Today's worker is mended neither way without a restart (in 160 s) | PROVEN | `mend.ts plain` and `plain load` on an unpatched copy |
| A real build of the patched package passes the release tool's package check | PROVEN | `problemsIn` on a build holding `main.js`, `worker.js` and `told.txt`: no problems. `npm run release` itself was not run |
| The "runs but home never hears it" rule | PROVEN in unit tests only | Not run in a browser |
| Any of the starter on ChromeOS, by policy | Not tried | |

The two runs that matter most, as printed (times in seconds, lines shortened):

```
today, throw on the first line
  75.6  PUBLISHED 0.1.1, the bad one
 161.3  0.1.1 is in
 166.0  sign: "Pictures are on. Click to see them.", badge ""
 246.0  heartbeats from 0.1.1: 0, gaps told: []
 246.1  PUBLISHED 0.1.2, the undo
 406.4  NOT within 160 s: 0.1.2 arrives with nobody doing anything
 412.8  MENDED 5 s after the restart

with the starter, the same throw
  73.8  PUBLISHED 0.1.1, the bad one
 124.0  0.1.1 is in
 128.8  sign: "Pictures are not working. It is not your fault.", badge "!"
 208.8  heartbeats from 0.1.1: 1, gaps told: [["failed","60 s"]]
 208.9  PUBLISHED 0.1.2, the undo
 215.9  MENDED 7 s after publishing, nobody touched it
 218.6  0.1.2 speaks, still joined as 1 laptop, sign "Pictures are on."
 277.7  a picture taken after the mend has arrived
```

A fault in the first draft of the starter, found by the browser and not by unit tests: it set its alarm in two places, the slow one won, and home heard nothing for five minutes. It now sets it in one place, with a test.

## What it costs

- 73 lines that must be left alone, and one renamed file (`main.js`). A change to the starter is possible, but takes a full day on trial and a fresh trip.
- One extra alarm every 5 minutes on a worker that already wakes every minute.
- A day's wait for every release that is not a mend, and somebody has to have a laptop on `trial`.
- About 7 minutes of computer time per old version for the trip.
- Once: the first starter release counts as a changed starter, so it cannot be hurried, and a child already on an older package needs `--told`. Do it before any child is on Leftajar.
- Still to write: `lowest` in `settings.json`, and the new promote rules in `INSTALL.md`.

## How to prove it

1. `npx vitest run extension release --maxWorkers=1`, `node scripts/typecheck.mjs`, `node extension/scripts/browser.ts`.
2. `node proof/scripts/trip.ts` must pass, and with `SPOIL=1` in front (a throw planted in the new `main.js`) must refuse. A gate that cannot fail proves nothing.
3. `node proof/scripts/mend.ts starter` and `… starter load`. For "today", copy `proof/scripts/` into an unpatched copy and run `mend.ts plain` and `plain load`.

   Put `WORK=<a scratch folder>` in front of any browser script, or its throwaway files go to `/tmp`.

   From today's package to the starter and back (`$W` is that scratch folder):

   ```
   # in an unpatched copy
   node extension/scripts/build.ts --out $W/old-build --update-url https://leftajar.invalid/update.xml
   # in the patched copy
   node proof/scripts/mk-old.ts $W/old-build $W/old.crx
   WORK=$W node proof/scripts/trip.ts $W/old.crx
   ```
4. **Still to do, on ChromeOS:** install by policy in the test machine, publish a `main.js` that throws, then the undo. Pass: the sign changes, home shows "failing", the undo lands within 3 minutes with no sign-out. Then once more after a night asleep, on a real Chromebook.

## What it gives up, and does not cover

- **A broken starter.** Nothing inside an extension can mend that. It is small, unchanging, tested and tried first; if it still breaks, the mend waits for a restart or Chrome's own look.
- **A version that runs and reports, but pictures wrongly** (black, stale, a help page). The starter is blind to it. Only the trip, the day on trial and a parent's eyes catch it.
- **A `main.js` that loops for ever** while loading. The starter never gets to run.
- **A throttled Chrome.** If the bad version used up the check, the mend waits up to about 5 hours or a restart.
- **A laptop asleep, away from home or not joined.** It gets the mend when it can reach the update address, on Chrome's timetable.
- **A clock set back** stops alarms, the starter's too.
- **Only the project's extension browser check was run**, not the parent page's two (`npm run release` runs all three), nor the server and parent unit tests. The patch changes no server or page code.
- **The trip tests a build of the source**, not the signed bytes in `kept/`, and in desktop Chromium installed from a file, not ChromeOS by policy.
- **`npm run release` was never run on the patched build.** Its parts were, except the two parent page checks.
- **A start slower than 25 s is called broken** for that wake, with a false "failed" gap. Not tried on a slow laptop.
- **The words are only in the sign's hover title.** What a click on the sign shows while broken was not tried.
- **`--even-so` is on trust**, like `--told`: the tool cannot know that both parents agreed.
- **All browser runs were headless**, on a desktop computer.
- **The 24 hours measure time, not use.** If no laptop is on `trial`, the day proves nothing.
- **"Told" is on trust.** The tool stops you forgetting, not fibbing. Changed behaviour that changes no permission and no told line passes.
- **For 0.2:** if blocking rules can outlive a dead `main.js`, the starter must lift them, or a child is shut out of homework by our bug. Decide this before the starter goes out. Not built.

## Not worth doing

- Staged percentages or automatic roll-back by the server: a household has only a few laptops, and one release computer holds the key.
- A second extension as a watchdog: another thing to install, update and break.
- Any code fetched from the server: [Manifest V3 forbids it](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/basics), and it would undo the point of signing.
- A pop-up on the child's screen for every update.

## Appendix: the patch

Apply to a copy of `leftajar/`. The files under "New files" are whole. The browser scripts put their throwaway files in `$WORK`, or `/tmp`.

### Changed files

```diff
--- a/leftajar/extension/src/index.ts
+++ b/leftajar/extension/src/index.ts
@@ -1,7 +1,10 @@
-// The service worker. Everything here runs again each time Chrome wakes it, so it only wires the real browser in.
+// The worker's own code, loaded by static/worker.js. Everything here runs again each time Chrome wakes it, so it only wires the real browser in.
 import { shrink } from './shrink.ts';
 import { DatabaseShelf } from './shelf-database.ts';
 import { startWorker } from './worker.ts';
 import { ourFetch, wait } from './small.ts';
 
-startWorker({ fetch: ourFetch, now: () => Date.now(), wait, shelf: new DatabaseShelf(), shrink });
+/** Missing in a test that loads this alone. */
+const starter = (globalThis as { leftajar?: { started: Promise<unknown> | null; heard: () => void } }).leftajar;
+const { ready } = startWorker({ fetch: ourFetch, now: () => Date.now(), wait, shelf: new DatabaseShelf(), shrink, heard: () => { starter?.heard(); } });
+if (starter) starter.started = ready;
--- a/leftajar/extension/src/worker.ts
+++ b/leftajar/extension/src/worker.ts
@@ -17,6 +17,8 @@
   wait: (ms: number) => Promise<void>;
   shelf: Shelf;
   shrink: (base64: string) => Promise<string | null>;
+  /** Home has answered a heartbeat, and we could read it. static/worker.js asks home itself when this stops. */
+  heard?: () => void;
 };
 const timer = 'minute';
 /** Chrome fires a late alarm late, never early, so half a period tells a repeat from the next one. */
@@ -28,7 +30,7 @@
 const ours = ({ lastOrigin, joined }: Saved): string[] => [lastOrigin, joined?.typedOrigin].filter((o) => typeof o === 'string');
 
 /** Listeners go on at once, before anything is awaited, or Chrome would not wake us for them again. */
-export function startWorker(deps: Deps): { settled: () => Promise<void> } {
+export function startWorker(deps: Deps): { ready: Promise<unknown>; settled: () => Promise<void> } {
   const jobs = new Set<Promise<void>>();
   const ready = start();
   // If even that fails, say so on the sign. The only cure is a new version, so take one at once (below).
@@ -100,7 +102,9 @@
     }
     await showState(state);
     try {
-      await askForUpdate(await heartbeat(worker), deps.now(), worker.problem);
+      const newest = await heartbeat(worker);
+      deps.heard?.();
+      await askForUpdate(newest, deps.now(), worker.problem);
       if (!sending) {
         sending = true;
         try { await within(sendWaiting(worker), sendingMs); } finally { sending = false; }
@@ -252,7 +256,7 @@
     return true;
   });
 
-  return { settled: async () => { await ready; while (jobs.size > 0) await Promise.all(jobs); } };
+  return { ready, settled: async () => { await ready; while (jobs.size > 0) await Promise.all(jobs); } };
 }
 
 /** What a parent at the laptop reads when joining fails. */
--- a/leftajar/extension/scripts/build.ts
+++ b/leftajar/extension/scripts/build.ts
@@ -5,6 +5,7 @@
 import { fileURLToPath } from 'node:url';
 import { parseArgs } from 'node:util';
 import { Version } from '@leftajar/contract';
+import { notice } from '@leftajar/parent/words';
 import { build } from 'esbuild';
 import { icon } from './icons.ts';
 
@@ -31,8 +32,10 @@
   writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
   for (const size of [16, 32]) writeFileSync(join(out, `icons/off-${size}.png`), icon(size, 'off'));
   for (const size of [16, 32, 48, 128]) writeFileSync(join(out, `icons/on-${size}.png`), icon(size, 'on'));
+  // What the child is told, so that release/ can see when a version changes it.
+  writeFileSync(join(out, 'told.txt'), notice(null).join('\n') + '\n');
   await build({
-    absWorkingDir: here, entryPoints: { worker: 'src/index.ts', setup: 'src/setup.ts', day: 'src/day.ts' },
+    absWorkingDir: here, entryPoints: { main: 'src/index.ts', setup: 'src/setup.ts', day: 'src/day.ts' },
     outdir: out, bundle: true, format: 'iife', platform: 'browser', target: 'chrome' + minimumChrome, charset: 'utf8', legalComments: 'none', logLevel: 'warning',
   });
   return { directory: out, version, minimumChrome };
--- a/leftajar/parent/package.json
+++ b/leftajar/parent/package.json
@@ -6,7 +6,8 @@
   "exports": {
     ".": "./src/index.ts",
     "./build": "./scripts/build.ts",
-    "./style.css": "./src/style.css"
+    "./style.css": "./src/style.css",
+    "./words": "./src/words.ts"
   },
   "dependencies": {
     "@leftajar/contract": "0.0.0"
--- a/leftajar/release/src/records.ts
+++ b/leftajar/release/src/records.ts
@@ -14,10 +14,13 @@
   signingKey: string;
   /** A file of names that must not be in the package. Kept outside the project, as it holds the names. */
   neverShip: string;
+  /** No child is taken back to code older than this: below it there are no limits, or a mend that protects them is missing. */
+  lowest?: { version: string; why: string } | undefined;
 };
 
 function readSettings(given: Partial<Record<keyof Settings, unknown>>): Settings {
   const { baseAddress, channels, extensionId, signingKey, neverShip } = given;
+  const lowest = given.lowest as Settings['lowest'];
   const need = (ok: boolean, what: string): void => { if (!ok) throw new Error('settings.json: ' + what); };
   const url = typeof baseAddress === 'string' ? URL.parse(baseAddress) : null;
   need(url?.protocol === 'https:' && url.origin === baseAddress, 'baseAddress must be like https://name.example, with nothing after it');
@@ -25,7 +28,8 @@
   need(Array.isArray(channels) && channels.length > 1 && new Set(channels).size === channels.length && channels.every((c) => typeof c === 'string' && /^[a-z0-9-]{1,20}$/.test(c)), 'channels must list two or more, such as trial and child-1');
   need(Release.shape.extensionId.safeParse(extensionId).success, 'extensionId is not set. It comes from create-key.');
   need(typeof signingKey === 'string' && typeof neverShip === 'string', 'signingKey and neverShip must be paths');
-  return { baseAddress, channels, extensionId, signingKey, neverShip } as Settings;
+  need(lowest === undefined || (Version.safeParse(lowest.version).success && typeof lowest.why === 'string'), 'lowest must have a version and a why');
+  return { baseAddress, channels, extensionId, signingKey, neverShip, lowest } as Settings;
 }
 
 const Past = Release.extend({ at: Instant, /** Set by an undo: the version whose code this is. */ codeOf: Version.nullable() });
--- a/leftajar/release/src/release.ts
+++ b/leftajar/release/src/release.ts
@@ -81,8 +81,28 @@
   }
 }
 
-/** Give a channel exactly the package the first channel has now. Nothing is built again. */
-export function promote(home: string, channel: string, now = new Date()): Made {
+const dayMs = 24 * 60 * 60_000;
+/** Said by a person: this mends something, so do not wait a day; the child has been told what is new; undo below the lowest. */
+export type Said = { mend?: boolean; told?: boolean; evenSo?: boolean };
+
+/** What the new package may do or tells the child that the old one did not. Chrome asks nobody when a policy installs it. */
+function newToTheChild(before: Files, after: Files): string[] {
+  const asks = (files: Files): string[] => {
+    const { permissions, optional_permissions, host_permissions, content_scripts } = readManifest(files);
+    const scripts = (content_scripts ?? []) as { matches?: string[] }[];
+    return [permissions, optional_permissions, host_permissions, scripts.flatMap((s) => s.matches ?? [])].flatMap((list) => (list ?? []) as string[]).map((p) => 'may use: ' + p);
+  };
+  const told = (files: Files): string[] => (files.get('told.txt')?.toString('utf8') ?? '').split('\n').filter((line) => line !== '');
+  const had = new Set([...asks(before), ...told(before)]);
+  const [has, says] = [asks(after), new Set(told(after))];
+  return [...[...new Set(has)].filter((a) => !had.has(a)), ...[...says].filter((t) => !had.has(t)), ...told(before).filter((t) => !says.has(t)).map((t) => 'no longer said: ' + t)];
+}
+
+/**
+ * Give a channel exactly the package the first channel has now. Nothing is built again. Refused in its first day on trial
+ * unless it is a mend, and refused if it changes what a child is told or what it may do, until they have been told.
+ */
+export function promote(home: string, channel: string, now = new Date(), said: Said = {}): Made {
   const bench = open(home);
   const { records, settings, history } = bench;
   needsHistory(bench);
@@ -96,7 +116,14 @@
     return stage(bench, find(history, has.version), [channel]); // the last try recorded it and got no further
   }
   const past = find(history, tried.version);
-  trusted(records, past, settings);
+  const files = trusted(records, past, settings);
+  const triedMs = now.getTime() - Date.parse(tried.at);
+  const old = has && trusted(records, find(history, has.version), settings);
+  // worker.js is what saves a laptop from a bad version, so a changed one always has its day.
+  const sameStarter = !old || (old.get('worker.js') ?? Buffer.alloc(0)).equals(files.get('worker.js') ?? Buffer.alloc(0));
+  if (triedMs < dayMs && !(said.mend && sameStarter)) throw new Error(`${first} has had ${tried.version} for only ${Math.floor(triedMs / 3_600_000)} hours. Use it there for a day first.${sameStarter ? ` If it mends what a child has now: npm run promote -- ${channel} --mend` : ' The starter has changed, so not even a mend may skip that.'}`);
+  const fresh = old ? newToTheChild(old, files) : [];
+  if (fresh.length > 0 && !said.told) throw new Error(`${tried.version} is different for the child. Tell them first, then: npm run promote -- ${channel} --told\n${fresh.map((f) => '  - ' + f).join('\n')}`);
   history.channels[channel] = { version: past.version, at: now.toISOString() };
   records.save(history);
   return stage(bench, past, [channel]);
@@ -108,7 +135,7 @@
  * Asked again after it was recorded but not staged, it finishes that.
  * The project's tests are not run: they are about today's code, and an undo must not wait for them.
  */
-export function undo(home: string, workspace: Workspace, to: string, only: readonly string[] = [], now = new Date()): Made {
+export function undo(home: string, workspace: Workspace, to: string, only: readonly string[] = [], now = new Date(), said: Said = {}): Made {
   const bench = open(home);
   const { records, settings, history } = bench;
   for (const name of only) if (!settings.channels.includes(name)) throw new Error(`"${name}" is not one of: ${settings.channels.join(', ')}`);
@@ -125,6 +152,11 @@
     if (unfinished.length === 0) throw new Error(`No channel is running anything newer than the code of ${code}`);
     return stage(bench, find(history, history.channels[unfinished[0]!]!.version), unfinished);
   }
+  const { lowest } = settings;
+  const children = channels.filter((name) => name !== settings.channels[0]);
+  if (lowest && isNewer(lowest.version, code) && children.length > 0 && !said.evenSo) {
+    throw new Error(`${code} is older than ${lowest.version}. ${lowest.why}. Send a mended version, or go back to ${lowest.version} or later. If both parents agree: add --even-so`);
+  }
   const version = nextVersion('patch', workspace.version(), last(bench));
   const files = withManifest(trusted(records, good, settings), { version });
   try {
--- a/leftajar/release/src/cli.ts
+++ b/leftajar/release/src/cli.ts
@@ -7,8 +7,8 @@
 import { workspace } from './workspace.ts';
 
 const usage = `npm run release -- [patch | minor | major | 0.2.0]   test, build, sign and publish to the first channel
-npm run promote -- <channel>                         give a child what the first channel has now
-npm run undo -- <version> [channel ...]              publish an older version's code again, under a new number
+npm run promote -- <channel> [--mend] [--told]       give a child what the first channel has now
+npm run undo -- <version> [channel ...] [--even-so]  publish an older version's code again, under a new number
 npm run status                                       what each channel has, and the address for its policy
 npm run restage                                      write staged/ again from history.json and kept/, or finish a command that could not
 npm run create-key                                   once, ever`;
@@ -34,7 +34,11 @@
   }
 }
 
-function main([command, ...given]: string[]): void {
+function main([command, ...all]: string[]): void {
+  const [flags, given] = [all.filter((a) => a.startsWith('--')), all.filter((a) => !a.startsWith('--'))];
+  const allowed = { promote: ['--mend', '--told'], undo: ['--even-so'] }[command ?? ''] ?? [];
+  if (flags.some((f) => !allowed.includes(f))) throw new Error(usage);
+  const said = { mend: flags.includes('--mend'), told: flags.includes('--told'), evenSo: flags.includes('--even-so') };
   switch (command) {
     case 'release': {
       const made = release(home, workspace, given[0] ?? 'patch');
@@ -44,8 +48,8 @@
       }
       return;
     }
-    case 'promote': if (!given[0]) throw new Error(usage); return say(promote(home, given[0]));
-    case 'undo': if (!given[0]) throw new Error(usage); return say(undo(home, workspace, given[0], given.slice(1)));
+    case 'promote': if (!given[0]) throw new Error(usage); return say(promote(home, given[0], new Date(), said));
+    case 'undo': if (!given[0]) throw new Error(usage); return say(undo(home, workspace, given[0], given.slice(1), new Date(), said));
     case 'status': return status();
     case 'restage': {
       const { failed } = restage(home);
--- a/leftajar/release/test/release.test.ts
+++ b/leftajar/release/test/release.test.ts
@@ -9,11 +9,13 @@
 import { signCrx } from '../src/crx.ts';
 import { createKey, extensionIdOf, readKey } from '../src/key.ts';
 import { NotStaged } from '../src/records.ts';
-import { promote, release, restage, undo, type Workspace } from '../src/release.ts';
+import { promote as promoteAsked, release, restage, undo, type Said, type Workspace } from '../src/release.ts';
 import { openCrx } from '../src/verify.ts';
 import { withVersion, workspace } from '../src/workspace.ts';
 import { zip } from '../src/zip.ts';
 
+/** Most tests here are not about waiting. */
+const promote = (where: string, channel: string, now = new Date(), said: Said = { mend: true }) => promoteAsked(where, channel, now, said);
 let home: string;
 beforeEach(() => {
   home = mkdtempSync(join(tmpdir(), 'leftajar-release-'));
@@ -266,6 +268,73 @@
   });
 });
 
+describe('a child is not the one who tries it', () => {
+  const [monday, tuesday] = [new Date('2027-01-04T10:00:00Z'), new Date('2027-01-05T10:00:01Z')];
+  const told = { permissions: ['tabs'], host_permissions: ['<all_urls>'] };
+  let work: Fake;
+  let words: string;
+  beforeEach(() => {
+    work = new Fake();
+    work.extra = told;
+    words = 'It takes a picture once a minute.\n';
+    const build = work.build.bind(work);
+    work.build = () => new Map([...build(), ['told.txt', Buffer.from(words)]]);
+    release(home, work, 'patch', monday);
+    promoteAsked(home, 'child-1', tuesday);
+  });
+
+  test('a version waits a day on trial, unless it is a mend', () => {
+    release(home, work, 'patch', tuesday);
+    const before = everything();
+    expect(() => promoteAsked(home, 'child-1', new Date(+tuesday + 5 * 3_600_000))).toThrow('only 5 hours');
+    expect(everything()).toBe(before);
+    promoteAsked(home, 'child-1', new Date(+tuesday + 5 * 3_600_000), { mend: true });
+    expect(inChannel('child-1').version).toBe('0.1.1');
+  });
+
+  test('a changed starter has its day, whatever anybody says', () => {
+    const build = work.build.bind(work);
+    work.build = () => new Map([...build(), ['worker.js', Buffer.from('new')]]);
+    release(home, work, 'patch', monday);
+    expect(() => promoteAsked(home, 'child-1', new Date(+monday + 3_600_000), { mend: true, told: true })).toThrow('not even a mend');
+    promoteAsked(home, 'child-1', tuesday);
+    expect(inChannel('child-1').version).toBe('0.1.1');
+  });
+
+  test.each([
+    ['watches more', () => { words += 'It copies comments.\n'; }, '  - It copies comments.'],
+    ['says less than before', () => { words = 'It takes pictures.\n'; }, 'no longer said: It takes a picture once a minute.'],
+    ['may use more of Chrome', () => { work.extra = { ...told, permissions: ['tabs', 'history'] }; }, 'may use: history'],
+    ['runs in pages', () => { work.extra = { ...told, content_scripts: [{ matches: ['https://*/*'], js: ['background.js'] }] }; }, 'may use: https://*/*'],
+  ])('one that %s waits until they are told, even a mend', (_what, change, why) => {
+    change();
+    release(home, work, 'patch', monday);
+    const before = everything();
+    expect(() => promoteAsked(home, 'child-1', tuesday, { mend: true })).toThrow(why);
+    expect(everything()).toBe(before);
+    promoteAsked(home, 'child-1', tuesday, { told: true });
+    expect(inChannel('child-1').version).toBe('0.1.1');
+  });
+
+  test('no child is taken back below the lowest, but the trial can be, and there and back needs no new command', () => {
+    setSettings({ lowest: { version: '0.1.1', why: 'Below it there are no limits' } });
+    work.code = 'limits';
+    release(home, work, 'patch', monday);                       // 0.1.1
+    promoteAsked(home, 'child-1', tuesday);
+    work.code = 'more limits';
+    release(home, work, 'patch', tuesday);                      // 0.1.2
+    const before = everything();
+    expect(() => undo(home, work, '0.1.0', ['child-1'])).toThrow('Below it there are no limits');
+    expect(everything()).toBe(before);
+    expect(undo(home, work, '0.1.1', ['trial']).release.version).toBe('0.1.3'); // back
+    expect(undo(home, work, '0.1.2', ['trial']).release.version).toBe('0.1.4'); // and forward again
+    promoteAsked(home, 'child-1', new Date(Date.now() + 25 * 3_600_000));
+    expect(openCrx(readFileSync(join(home, 'staged/child-1/leftajar-0.1.4.crx'))).files.get('background.js')!.toString()).toBe('more limits');
+    expect(undo(home, work, '0.1.1', ['child-1']).release.version).toBe('0.1.5');
+    expect(undo(home, work, '0.1.0', ['child-1'], new Date(), { evenSo: true }).release.version).toBe('0.1.6');
+  });
+});
+
 describe('when a disk or a person gets in the way', () => {
   let work: Fake;
   beforeEach(() => { work = new Fake(); });
```

### New files

#### `extension/static/worker.js`

```js
// The service worker, and all of it that Chrome starts by itself. Everything else is in main.js, which this loads.
// If main.js cannot run, or home has not answered it for five minutes, this asks home itself. So a bad version still
// hears of the one that mends it, with nobody signing out. KEEP THIS FILE THE SAME from release to release.
'use strict';
const minute = 60_000;
/** main.js sets started, a promise, and calls heard() each time home has answered a heartbeat it could read. */
self.leftajar = { started: null, heard: () => chrome.storage.session.set({ heardAt: Date.now() }) };

let broken = false;
const breaks = () => {
  broken = true;
  chrome.action.setTitle({ title: 'Pictures are not working. It is not your fault.' });
  chrome.action.setBadgeText({ text: '!' });
  return askEvery(1);
};
/** One place, one after the other: made in two, the slow alarm once won and a broken version said nothing for five minutes. */
const askEvery = async (minutes) => {
  if ((await chrome.alarms.get('home'))?.periodInMinutes !== minutes) await chrome.alarms.create('home', { delayInMinutes: minutes === 1 ? 0.5 : minutes, periodInMinutes: minutes });
};
chrome.alarms.onAlarm.addListener((alarm) => { if (alarm.name === 'home') void askHome().catch(() => undefined); });
// main.js waits for a quiet moment. A broken one has nothing to wait for.
chrome.runtime.onUpdateAvailable.addListener(() => { setTimeout(() => { if (broken) chrome.runtime.reload(); }, 1000); });

try { importScripts('main.js'); } catch (error) { console.error(error); }
const settled = Promise.race([self.leftajar.started ?? Promise.reject(new Error('main.js did not start')), new Promise((_, no) => { setTimeout(() => no(new Error('main.js took too long')), 25_000); })])
  .then(() => askEvery(5), breaks);

/** Says nothing about any page, on a help site as anywhere else. */
async function askHome() {
  await settled;
  const { heardAt, brokenSince, asked } = await chrome.storage.session.get(['heardAt', 'brokenSince', 'asked']);
  const now = Date.now();
  if (!broken && !heardAt) return self.leftajar.heard(); // Chrome has only just started: give main.js its five minutes
  if (!broken && Math.abs(now - heardAt) < 5 * minute) return void await chrome.storage.session.remove('brokenSince');
  const { joined, lastOrigin, clockOffsetMs = 0 } = await chrome.storage.local.get(['joined', 'lastOrigin', 'clockOffsetMs']);
  if (!joined || !lastOrigin) return;
  // One gap that grows, and a new one after sleep: a night with the lid shut is not our fault.
  const since = brokenSince && now - brokenSince.last < (broken ? 3 : 7) * minute ? { ...brokenSince, last: now } : { id: crypto.randomUUID(), at: now - minute, last: now };
  await chrome.storage.session.set({ brokenSince: since });
  const stamp = (ms) => new Date(ms + clockOffsetMs).toISOString();
  const version = chrome.runtime.getManifest().version;
  const tell = async (name, body) => {
    const reply = await fetch(lastOrigin + '/api/' + name, { method: 'POST', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(20_000),
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + joined.token }, body: JSON.stringify(body) });
    return reply.ok ? reply.json() : null;
  };
  // Only when it cannot run at all: otherwise main.js knows better than this what it pictured.
  if (broken) await tell('sendGaps', { gaps: [{ id: since.id, from: stamp(since.at), to: stamp(now), reason: 'failed' }] }).catch(() => null);
  // main.js runs but home, which we can reach, has had nothing from it for ten minutes: do not let our word make all look well.
  const failing = broken ? now - since.at >= 10 * minute : since.reached !== undefined && now - since.reached >= 10 * minute;
  const answer = await tell('heartbeat', { sentAt: stamp(now), version, waiting: await waiting(), picturesFailing: failing });
  if (answer && since.reached === undefined) await chrome.storage.session.set({ brokenSince: { ...since, reached: now } });
  const { newestVersion } = answer ?? {};
  // An early question costs Chrome's next five hours, so ask only for something newer, and once an hour.
  if (!newer(newestVersion, version) || (asked?.version === newestVersion && now - asked.at < 60 * minute)) return;
  await chrome.storage.session.set({ asked: { version: newestVersion, at: now } });
  await chrome.runtime.requestUpdateCheck();
}
function newer(a, b) {
  const [x, y] = [a, b].map((v) => String(v ?? 0).split('.').map(Number));
  for (let i = 0; i < 4; i += 1) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}
/** How many minutes still wait here. Never makes the database: an empty one would lose every picture after it. */
const waiting = () => new Promise((done) => {
  const open = indexedDB.open('leftajar');
  open.onupgradeneeded = () => open.transaction.abort();
  open.onerror = () => done(0);
  open.onsuccess = () => {
    const end = (n) => { open.result.close(); done(n); };
    try { const all = open.result.transaction('waiting').objectStore('waiting').count(); all.onsuccess = () => end(all.result); all.onerror = () => end(0); } catch { end(0); }
  };
});
```

#### `extension/test/starter.test.ts`

```ts
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const text = readFileSync(new URL('../static/worker.js', import.meta.url), 'utf8');
type Sent = { to: string; body: Record<string, unknown> };
/** Runs the starter as Chrome would, with a main.js that does as told. */
function boot(main: (self: { leftajar: { started: Promise<unknown> | null; heard: () => void } }) => void, options: { newest?: string | null; local?: object; session?: Record<string, unknown>; answer?: () => Response } = {}) {
  const session: Record<string, unknown> = options.session ?? {};
  const seen = { title: '', badge: '', asked: 0, reloads: 0, sent: [] as Sent[], alarms: {} as Record<string, object> };
  const on = { alarm: [] as ((a: { name: string }) => void)[], update: [] as (() => void)[] };
  const local = options.local ?? { joined: { token: 't'.repeat(32) }, lastOrigin: 'https://home.example' };
  const chrome = {
    action: { setTitle: ({ title }: { title: string }) => { seen.title = title; }, setBadgeText: ({ text: t }: { text: string }) => { seen.badge = t; } },
    alarms: { get: async (name: string) => seen.alarms[name], create: async (name: string, how: object) => { seen.alarms[name] = how; }, onAlarm: { addListener: (f: (a: { name: string }) => void) => { on.alarm.push(f); } } },
    runtime: { getManifest: () => ({ version: '0.1.1' }), reload: () => { seen.reloads += 1; }, requestUpdateCheck: async () => { seen.asked += 1; return { status: 'update_available' }; }, onUpdateAvailable: { addListener: (f: () => void) => { on.update.push(f); } } },
    storage: { local: { get: async () => local }, session: { get: async () => ({ ...session }), set: async (v: object) => { Object.assign(session, v); }, remove: async (k: string) => { delete session[k]; } } },
  };
  const fetch = async (to: string, { body }: { body: string }): Promise<Response> => {
    seen.sent.push({ to, body: JSON.parse(body) as Record<string, unknown> });
    return options.answer?.() ?? Response.json({ newestVersion: options.newest ?? null });
  };
  const self = {} as Parameters<typeof main>[0];
  const indexedDB = { open: () => { const o = {} as { onerror?: () => void }; setTimeout(() => o.onerror?.()); return o; } };
  new Function('self', 'chrome', 'importScripts', 'fetch', 'indexedDB', 'console', text)(self, chrome, () => { main(self); }, fetch, indexedDB, { error: () => undefined });
  const tick = async (): Promise<void> => { for (const f of on.alarm) f({ name: 'home' }); await new Promise((d) => { setTimeout(d, 20); }); };
  return { seen, session, tick, offerUpdate: async () => { for (const f of on.update) f(); await new Promise((d) => { setTimeout(d, 1100); }); } };
}
const dead = (): never => { throw new SyntaxError('Unexpected token'); };
const well = (self: { leftajar: { started: Promise<unknown> | null } }): void => { self.leftajar.started = Promise.resolve(); };

it('says so, tells home and asks for the mend when main.js cannot run', async () => {
  const l = boot(dead, { newest: '0.1.2' });
  await l.tick();
  // Seen in Chromium: with two alarms made at once, the slow one won and home heard nothing for five minutes.
  expect(l.seen.alarms['home']).toMatchObject({ delayInMinutes: 0.5, periodInMinutes: 1 });
  expect(l.seen).toMatchObject({ badge: '!', title: 'Pictures are not working. It is not your fault.', asked: 1 });
  expect(l.seen.sent.map((s) => s.to)).toEqual(['https://home.example/api/sendGaps', 'https://home.example/api/heartbeat']);
  expect(l.seen.sent[0]!.body['gaps']).toMatchObject([{ reason: 'failed' }]);
  expect(l.seen.sent[1]!.body).toMatchObject({ version: '0.1.1', picturesFailing: false });
  await l.tick(); // once an hour is enough
  expect(l.seen.asked).toBe(1);
  await l.offerUpdate();
  expect(l.seen.reloads).toBe(1);
});
it('does the same when the saved state will not load', async () => {
  const l = boot((self) => { self.leftajar.started = Promise.reject(new Error('no')); }, { newest: '0.1.2' });
  await l.tick();
  expect(l.seen).toMatchObject({ badge: '!', asked: 1 });
});
it('never wastes the question when home has nothing newer', async () => {
  for (const newest of [null, '0.1.1', '0.1.0', '0.0.99']) { const l = boot(dead, { newest }); await l.tick(); expect(l.seen.asked).toBe(0); }
  const ten = boot(dead, { newest: '0.1.10' }); await ten.tick(); expect(ten.seen.asked).toBe(1);
});
it('keeps out of the way of a version that works', async () => {
  const l = boot(well, { newest: '0.1.2', session: { heardAt: Date.now() } });
  await l.tick();
  await l.offerUpdate();
  expect(l.seen).toMatchObject({ badge: '', asked: 0, sent: [], reloads: 0 });
});
it('asks home itself when main.js runs but has heard nothing for five minutes, and reports no lost pictures', async () => {
  const l = boot(well, { newest: '0.1.2', session: { heardAt: Date.now() - 6 * 60_000 } });
  await l.tick();
  expect(l.seen).toMatchObject({ badge: '', asked: 1 });
  expect(l.seen.sent.map((s) => s.to)).toEqual(['https://home.example/api/heartbeat']);
});
it('does not let its own word make a deaf main.js look well for long', async () => {
  const heardAt = Date.now() - 20 * 60_000;
  const first = boot(well, { session: { heardAt } });
  await first.tick();
  expect(first.seen.sent.at(-1)!.body).toMatchObject({ picturesFailing: false }); // just back in reach: no alarm yet
  expect(first.session['brokenSince']).toMatchObject({ reached: expect.any(Number) });
  const now = Date.now();
  const later = boot(well, { session: { heardAt, brokenSince: { id: 'a', at: now - 16 * 60_000, last: now - 5 * 60_000, reached: now - 15 * 60_000 } } });
  await later.tick();
  expect(later.seen.sent.at(-1)!.body).toMatchObject({ picturesFailing: true });
});
it('gives a working version its five minutes after Chrome starts', async () => {
  const l = boot(well, { newest: '0.1.2' });
  await l.tick();
  expect(l.seen).toMatchObject({ sent: [], asked: 0 });
});
it('tells the parent after ten minutes, as the words on their page say', async () => {
  const l = boot(dead, { session: { brokenSince: { id: 'a', at: Date.now() - 11 * 60_000, last: Date.now() - 60_000 } } });
  await l.tick();
  expect(l.seen.sent.at(-1)!.body).toMatchObject({ picturesFailing: true });
});
it('does not call a night with the lid shut our fault', async () => {
  const l = boot(dead, { session: { brokenSince: { id: 'a', at: Date.now() - 600 * 60_000, last: Date.now() - 590 * 60_000 } } });
  await l.tick();
  const [gap] = l.seen.sent[0]!.body['gaps'] as { id: string; from: string; to: string }[];
  expect(gap!.id).not.toBe('a');
  expect(Date.parse(gap!.to) - Date.parse(gap!.from)).toBe(60_000);
});
it('is silent on a laptop that has not joined, and survives an answer it cannot read', async () => {
  const l = boot(dead, { local: {} }); await l.tick(); expect(l.seen.sent).toEqual([]);
  const odd = boot(dead, { answer: () => new Response('<h1>Bad gateway</h1>') }); await odd.tick(); expect(odd.seen.asked).toBe(0);
});
it('is the starter that every laptop has been tried with', () => {
  // Changed it? Run proof/scripts/trip.ts, then put the new number here.
  expect(createHash('sha256').update(text).digest('hex').slice(0, 12)).toBe('e91808c97970');
});
```

#### `proof/scripts/real.ts`

```ts
// A real Chromium that installs the signed package and updates it by itself. No tool is attached to the worker.
import { spawn, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createKey, readKey } from '@leftajar/release';
import { signCrx } from '../../release/src/crx.ts';
import { zip } from '../../release/src/zip.ts';
import { buildExtension } from '../../extension/scripts/build.ts';
import { filesOf } from './files-of.ts';

export const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
export const began = Date.now();
export const say = (what: string): void => { console.log(((Date.now() - began) / 1000).toFixed(1).padStart(6) + ' s  ' + what); };
export type Files = Map<string, Buffer>;
export type Change = (files: Files) => void;
export const edit = (name: string, how: (text: string) => string): Change => (files) => { files.set(name, Buffer.from(how(files.get(name)!.toString()))); };

/** Signs packages and serves them as the update server would. */
export class Shop {
  readonly dir: string; id = ''; port = 0;
  offered: { version: string; crx: Buffer } | null = null;
  readonly asked: { at: number; what: string }[] = [];
  #base: Files | null = null;
  #http = createServer((request, reply) => {
    const { pathname } = new URL(request.url!, 'http://x');
    this.asked.push({ at: Date.now(), what: pathname });
    say('Chrome asks for ' + pathname + (pathname.endsWith('.xml') ? ', offered ' + (this.offered?.version ?? 'nothing') : ''));
    if (pathname === '/homework') return void reply.writeHead(200, { 'content-type': 'text/html' }).end("<!doctype html><title>Homework</title><textarea id=t></textarea><video autoplay muted width=2 height=2></video><script>{window.mark=1;const v=document.querySelector('video'),k=document.createElement('canvas'),d=k.getContext('2d');let n=0;setInterval(()=>{d.fillStyle=n++%2?'#000':'#111';d.fillRect(0,0,300,150)},200);v.srcObject=k.captureStream(5);v.play()}</script>");
    if (!this.offered) return void reply.writeHead(404).end();
    const { version, crx } = this.offered;
    if (pathname === '/update.xml') return void reply.writeHead(200, { 'content-type': 'text/xml', 'cache-control': 'no-store' }).end(`<?xml version='1.0'?><gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'><app appid='${this.id}'><updatecheck codebase='http://127.0.0.1:${this.port}/${version}.crx' version='${version}' hash_sha256='${createHash('sha256').update(crx).digest('hex')}' size='${crx.length}'/></app></gupdate>`);
    if (pathname === '/' + version + '.crx') return void reply.writeHead(200, { 'content-type': 'application/x-chrome-extension' }).end(crx);
    reply.writeHead(404).end();
  });
  constructor(dir: string) { this.dir = dir; }
  async open(): Promise<void> {
    this.id = createKey(join(this.dir, 'throwaway.pem'));
    await new Promise<void>((done) => { this.#http.listen(0, '127.0.0.1', done); });
    this.port = (this.#http.address() as AddressInfo).port;
    await buildExtension({ out: join(this.dir, 'built'), updateUrl: 'http://127.0.0.1:' + this.port + '/update.xml' });
    this.#base = filesOf(join(this.dir, 'built'));
  }
  pack(version: string, ...changes: Change[]): { version: string; crx: Buffer; path: string } {
    const files = new Map(this.#base!);
    for (const change of changes) change(files);
    const manifest = JSON.parse(files.get('manifest.json')!.toString()) as object;
    files.set('manifest.json', Buffer.from(JSON.stringify({ ...manifest, version })));
    const crx = signCrx(zip(files), readKey(join(this.dir, 'throwaway.pem')));
    const path = join(this.dir, version + '.crx');
    writeFileSync(path, crx);
    return { version, crx, path };
  }
  close(): void { this.#http.closeAllConnections(); this.#http.close(); }
}

type Reply = { id?: number; result?: any; error?: { message: string }; sessionId?: string };
/** Attaches only to pages it opened itself. */
export class Laptop {
  #child: ChildProcess | null = null; #socket: WebSocket | null = null; #next = 1; #port = 0;
  readonly #waiting = new Map<number, { done: (r: any) => void; no: (e: Error) => void }>();
  readonly profile: string; readonly id: string; settings = '';
  constructor(profile: string, id: string) { this.profile = profile; this.id = id; }
  /** Chrome installs what this file names, as it would for a policy. */
  first(path: string, version: string): void {
    mkdirSync(join(this.profile, 'External Extensions'), { recursive: true });
    writeFileSync(join(this.profile, 'External Extensions', this.id + '.json'), JSON.stringify({ external_crx: path, external_version: version }));
  }
  async on(...more: string[]): Promise<void> {
    this.#child = spawn(chromium.executablePath(), ['--headless=new', '--user-data-dir=' + this.profile, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
      '--use-mock-keychain', '--password-store=basic', '--disable-component-update', '--disable-sync', '--screen-info={0,0 1366x768}', '--window-size=1366,768', '--autoplay-policy=no-user-gesture-required',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', ...more, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
    const address = await new Promise<string>((done, no) => {
      let text = '';
      this.#child!.stderr!.on('data', (part: Buffer) => { text += part.toString(); const found = /ws:\/\/\S+/.exec(text); if (found) done(found[0]); });
      this.#child!.once('exit', () => { no(new Error('Chromium stopped: ' + text.slice(-2000))); });
      setTimeout(() => { no(new Error('Chromium did not start: ' + text.slice(-2000))); }, 60_000);
    });
    this.#socket = new WebSocket(address);
    await new Promise((done) => { this.#socket!.onopen = done; });
    this.#socket.onmessage = ({ data }) => {
      const reply = JSON.parse(String(data)) as Reply;
      const waiting = reply.id === undefined ? undefined : this.#waiting.get(reply.id);
      if (waiting) { this.#waiting.delete(reply.id!); if (reply.error) waiting.no(new Error(reply.error.message)); else waiting.done(reply.result); }
    };
    this.settings = await this.tab('chrome://extensions/');
    await this.run(this.settings, 'new Promise(d => chrome.developerPrivate.updateProfileConfiguration({ inDeveloperMode: true }, d))').catch(() => undefined);
  }
  send(method: string, params: object = {}, sessionId?: string): Promise<any> {
    const id = this.#next++;
    return new Promise((done, no) => { this.#waiting.set(id, { done, no }); this.#socket!.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); setTimeout(() => { if (this.#waiting.delete(id)) no(new Error(method + ' had no answer')); }, 20_000); });
  }
  readonly #targets = new Map<string, string>();
  async tab(url: string): Promise<string> {
    const { targetId } = await this.send('Target.createTarget', { url });
    const { sessionId } = await this.send('Target.attachToTarget', { targetId, flatten: true });
    this.#targets.set(sessionId, targetId);
    await pause(700);
    return sessionId;
  }
  async shut(session: string): Promise<void> { await this.send('Target.closeTarget', { targetId: this.#targets.get(session)! }); }
  async run(session: string, code: string): Promise<any> {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }, session);
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  async info(): Promise<{ version: string; state: string; errors: string[]; workers: number } | null> {
    return this.run(this.settings, `chrome.developerPrivate.getExtensionInfo('${this.id}').then(i => ({ version: i.version, state: i.state, errors: [...i.runtimeErrors, ...i.manifestErrors].map(e => e.message), workers: i.views.filter(v => v.type === 'EXTENSION_SERVICE_WORKER_BACKGROUND').length }), () => null)`);
  }
  /** Chrome keeps an extension it was given by file switched off until somebody presses its switch. This is that switch. A policy has no such step. */
  async turnOn(): Promise<void> {
    await until('it is there', 40, () => this.info());
    await this.send('Runtime.evaluate', { expression: `new Promise(d => chrome.management.setEnabled('${this.id}', true, d))`, awaitPromise: true, userGesture: true }, this.settings);
    await until('it is on', 10, async () => (await this.info())?.state === 'ENABLED');
  }
  /** In a page of ours, which is then closed: an open one would hold an update back. */
  async inside(code: string): Promise<any> {
    const page = await this.tab(`chrome-extension://${this.id}/setup.html`);
    try { return await this.run(page, code); } finally { await this.shut(page); }
  }
  sign(): Promise<{ title: string; badge: string }> { return this.inside('(async () => ({ title: await chrome.action.getTitle({}), badge: await chrome.action.getBadgeText({}) }))()'); }
  targets(): Promise<{ targetInfos: { type: string; url: string; attached: boolean; targetId: string }[] }> { return this.send('Target.getTargets'); }
  async off(): Promise<void> {
    const child = this.#child!;
    const gone = new Promise((done) => { child.once('exit', done); });
    await this.send('Browser.close').catch(() => undefined);
    await Promise.race([gone, pause(10_000)]);
    if (child.exitCode === null) child.kill('SIGKILL');
    this.#socket?.close();
  }
}
export const newDirectory = (): string => mkdtempSync(join(process.env['WORK'] ?? '/tmp', 'real-'));
export const remove = (dir: string): void => { rmSync(dir, { recursive: true, force: true }); };
export async function until<T>(what: string, seconds: number, look: () => T | Promise<T>): Promise<NonNullable<T> | null> {
  const end = Date.now() + seconds * 1000;
  for (;;) { const found = await look(); if (found) return found as NonNullable<T>; if (Date.now() > end) { say('NOT within ' + seconds + ' s: ' + what); return null; } await pause(1000); }
}
```

#### `proof/scripts/trip.ts`

```ts
// Before a release: a real Chromium takes the new version, and then an undo, by itself. Six real minutes for each old version.
// node proof/scripts/trip.ts [kept/leftajar-0.1.0.crx ...]     the versions in use now. None: from this one to itself.
import { readFileSync } from 'node:fs';
import { openCrx } from '@leftajar/release';
import { Receiver } from '../../extension/scripts/rig.ts';
import { Laptop, Shop, edit, newDirectory, pause, remove, say, until, type Change } from './real.ts';

const spoil: Change = (files) => { if (process.env['SPOIL']) for (const f of ['main.js', 'worker.js']) if (files.has(f)) { files.set(f, Buffer.from('throw new Error("planted");' + files.get(f)!.toString())); return; } };
/** An old package as it was, but asking this test's address: a released one names an address that can never exist. */
const as = (crx: string): Change => (files) => {
  const { update_url } = JSON.parse(files.get('manifest.json')!.toString()) as { update_url: string };
  files.clear();
  for (const [name, body] of openCrx(readFileSync(crx)).files) files.set(name, body);
  edit('manifest.json', (text) => JSON.stringify({ ...JSON.parse(text) as object, update_url }))(files);
};
const need = (ok: unknown, what: string): void => { if (!ok) throw new Error('This version must not go out: ' + what); say('ok   ' + what); };

async function trip(old: string | null): Promise<void> {
  const dir = newDirectory(); const shop = new Shop(dir); await shop.open();
  const home = new Receiver(); await home.start(); const { server } = home;
  const laptop = new Laptop(dir + '/profile', shop.id);
  const before: Change[] = old ? [as(old)] : [];
  try {
    const one = shop.pack('1.0.0', ...before); shop.offered = one;
    laptop.first(one.path, one.version);
    await laptop.on(); await laptop.turnOn(); await pause(3000);
    await laptop.inside(`chrome.runtime.sendMessage({ kind: 'join', code: 'ABCD-2345', laptopName: 'Blue laptop', address: '${home.origin}' })`);
    for (const t of (await laptop.targets()).targetInfos) if (t.type === 'page' && t.url.startsWith('chrome-extension://')) await laptop.send('Target.closeTarget', { targetId: t.targetId });
    const page = await laptop.tab('http://127.0.0.1:' + shop.port + '/homework');
    await laptop.run(page, "t.value = 'The castle stood on a hill'");
    /** It runs, it speaks, and a picture taken by it arrives. */
    const works = async (version: string, name: string): Promise<void> => {
      need(await until(name + ' speaks', 240, () => server.heartbeats.some((h) => h.version === version)), name + ' arrives by itself and speaks to home');
      const from = Date.now();
      need(await until('a picture', 150, () => server.minutes.some((m) => Date.parse(m.at) > from)), 'a picture taken by ' + name + ' arrives');
      need((await laptop.sign()).badge === '', 'the sign is happy');
    };
    await works('1.0.0', old ? 'what a child has' : 'this version');
    shop.offered = shop.pack('1.0.1', spoil); server.newestVersion = '1.0.1';
    await works('1.0.1', 'the new version');
    shop.offered = shop.pack('1.0.2', ...before); server.newestVersion = '1.0.2';
    await works('1.0.2', 'the undo');
    need(server.places.length === 1, 'it is still the same laptop, joined once');
    need(await laptop.run(page, 't.value') === 'The castle stood on a hill', 'what the child had typed is still there, on a page never reloaded');
    need(server.problems.length === 0, 'home had nothing to complain of' + server.problems.map(String).join());
  } finally { await laptop.off().catch(() => undefined); await home.stop(); shop.close(); remove(dir); }
}
try { for (const old of process.argv.length > 2 ? process.argv.slice(2) : [null]) await trip(old); console.log('Good to go out.'); process.exit(0); }
catch (error) { console.log(String(error)); process.exit(1); }
```

#### `proof/scripts/mend.ts`

```ts
// node mend.ts plain|starter|both   The same bad evening, with today's worker or with the starter in front of it.
import { Receiver } from '../../extension/scripts/rig.ts';
import { Laptop, Shop, edit, newDirectory, pause, remove, say, until, type Change } from './real.ts';

const dies = (file: string): Change => edit(file, (text) => "throw new Error('planted: the first line fails');\n" + text);
const stateDies = (file: string): Change => edit(file, (text) => { const n = text.replace('static async load() {', "static async load() { throw new Error('planted: saved state will not load');"); if (n === text) throw new Error('no load()'); return n; });

export async function evening(kind: 'plain' | 'starter', bad: 'first line' | 'load', watch: number): Promise<void> {
  const file = kind === 'plain' ? 'worker.js' : 'main.js'; const base: Change[] = [];
  say('======== ' + kind + ', broken at: ' + bad);
  const dir = newDirectory(); const shop = new Shop(dir); await shop.open();
  const home = new Receiver(); await home.start();
  const laptop = new Laptop(dir + '/profile', shop.id);
  const version = async (): Promise<string | undefined> => (await laptop.info())?.version;
  const heard = (v: string): number => home.server.heartbeats.filter((h) => h.version === v).length;
  try {
    const one = shop.pack('0.1.0', ...base); shop.offered = one; home.server.newestVersion = '0.1.0';
    laptop.first(one.path, one.version);
    await laptop.on(); await laptop.turnOn();
    if (!await until('0.1.0 installed', 40, version)) { say(JSON.stringify((await laptop.targets()).targetInfos)); return; }
    say('installed ' + JSON.stringify(await laptop.info()));
    await pause(3000);
    say('join: ' + JSON.stringify(await laptop.inside(`chrome.runtime.sendMessage({ kind: 'join', code: 'ABCD-2345', laptopName: 'Blue laptop', address: '${home.origin}' })`)));
    for (const t of (await laptop.targets()).targetInfos) if (t.url.startsWith('chrome-extension://') && t.type === 'page') await laptop.send('Target.closeTarget', { targetId: t.targetId });
    await until('0.1.0 speaks', 90, () => heard('0.1.0') > 0); await pause(65_000);
    say('sign with 0.1.0: ' + JSON.stringify(await laptop.sign()));
    const page = await laptop.tab('http://127.0.0.1:' + shop.port + '/homework');
    await laptop.run(page, "t.value = 'The castle stood on a hill'");

    const two = shop.pack('0.1.1', ...base, bad === 'load' ? stateDies(file) : dies(file)); shop.offered = two; home.server.newestVersion = '0.1.1';
    say('PUBLISHED 0.1.1, the bad one');
    if (!await until('0.1.1 installed', 240, async () => await version() === '0.1.1')) return;
    say('0.1.1 is in');
    await pause(4000);
    say('sign with 0.1.1: ' + JSON.stringify(await laptop.sign()) + ', words typed on the page: ' + JSON.stringify(await laptop.run(page, '[t.value, window.mark]')));
    await pause(80_000);
    say('heartbeats from 0.1.1: ' + heard('0.1.1') + ', gaps told: ' + JSON.stringify([...home.server.gaps.values()].filter((g) => g.reason === 'failed').map((g) => [g.reason, (Date.parse(g.to) - Date.parse(g.from)) / 1000 + ' s'])));
    const three = shop.pack('0.1.2', ...base); shop.offered = three; home.server.newestVersion = '0.1.2';
    say('PUBLISHED 0.1.2, the undo'); const at = Date.now();
    const mended = await until('0.1.2 arrives with nobody doing anything', watch, async () => await version() === '0.1.2');
    if (mended) say('MENDED ' + Math.round((Date.now() - at) / 1000) + ' s after publishing, nobody touched it');
    else {
      say('sign: ' + JSON.stringify(await laptop.sign()) + '. Now the browser is shut and opened, as signing out and in does');
      await laptop.off(); const again = Date.now(); await laptop.on();
      if (await until('0.1.2 after a restart', 180, async () => await version() === '0.1.2')) say('MENDED ' + Math.round((Date.now() - again) / 1000) + ' s after the restart');
    }
    if (await until('0.1.2 speaks', 90, () => heard('0.1.2') > 0)) say('0.1.2 speaks, still joined as ' + new Set(home.server.places.map((p) => p.deviceId)).size + ' laptop, sign ' + JSON.stringify(await laptop.sign()));
    const from = Date.now();
    if (await until('a picture after the mend', 150, () => home.server.minutes.some((m) => Date.parse(m.at) > from))) say('a picture taken after the mend has arrived');
    say('problems at home: ' + JSON.stringify(home.server.problems.map(String)));
  } catch (error) { say('ERROR ' + String((error as Error).stack)); } finally { await laptop.off().catch(() => undefined); await home.stop(); shop.close(); remove(dir); }
}
const which = process.argv[2] ?? 'both';
await evening(which as 'plain' | 'starter', (process.argv[3] ?? 'first line') as 'first line' | 'load', 160);
process.exit(0);
```

#### `proof/scripts/files-of.ts`

```ts
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
export const filesOf = (dir: string): Map<string, Buffer> => new Map(readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => !e.isDirectory())
  .map((e) => join(e.parentPath, e.name).slice(dir.length + 1)).map((name) => [name, readFileSync(join(dir, name))]));
```

#### `proof/scripts/mk-old.ts`

```ts
// node mk-old.ts <built folder> <out.crx>   A package as released, from another build, under a throwaway key.
import { writeFileSync, unlinkSync } from 'node:fs';
import { createKey, readKey } from '@leftajar/release';
import { signCrx } from '../../release/src/crx.ts';
import { zip } from '../../release/src/zip.ts';
import { filesOf } from './files-of.ts';

const [from, out] = process.argv.slice(2) as [string, string];
createKey(out + '.pem');
writeFileSync(out, signCrx(zip(filesOf(from)), readKey(out + '.pem')));
unlinkSync(out + '.pem');
```

#### `proof/scripts/mypage.ts`

```ts
// Does an open "My pictures" hold an update back? And what becomes of that page?
import { Receiver } from '../../extension/scripts/rig.ts';
import { Laptop, Shop, newDirectory, pause, remove, say, until } from './real.ts';
const dir = newDirectory(); const shop = new Shop(dir); await shop.open(); const home = new Receiver(); await home.start();
const laptop = new Laptop(dir + '/profile', shop.id);
const version = async () => (await laptop.info())?.version;
const ours = async () => (await laptop.targets()).targetInfos.filter((t) => t.type === 'page' && t.url.startsWith('chrome-extension://')).map((t) => t.url.split('/').at(-1));
try {
  const one = shop.pack('0.1.0'); shop.offered = one; laptop.first(one.path, one.version);
  await laptop.on(); await laptop.turnOn(); await pause(3000);
  say('join: ' + JSON.stringify(await laptop.inside(`chrome.runtime.sendMessage({ kind: 'join', code: 'ABCD-2345', laptopName: 'Blue laptop', address: '${home.origin}' })`)));
  for (const t of (await laptop.targets()).targetInfos) if (t.url.startsWith('chrome-extension://') && t.type === 'page') await laptop.send('Target.closeTarget', { targetId: t.targetId });
  await laptop.tab('http://127.0.0.1:' + shop.port + '/homework');
  const mine = await laptop.tab(`chrome-extension://${shop.id}/day.html`);
  say('open pages of ours: ' + JSON.stringify(await ours()));
  shop.offered = shop.pack('0.1.1'); home.server.newestVersion = '0.1.1'; say('PUBLISHED 0.1.1 with My pictures open');
  await until('fetched', 120, () => shop.asked.some((a) => a.what === '/0.1.1.crx')); 
  const held = !await until('goes in while My pictures is open', 180, async () => await version() === '0.1.1');
  say('idle state: ' + await laptop.inside('chrome.idle.queryState(60)').catch(String) + ', waiting: ' + JSON.stringify(await laptop.inside("chrome.storage.session.get('updateWaiting')").catch(String)) + ', pages of ours: ' + JSON.stringify(await ours()));
  if (held) { await laptop.shut(mine); say('My pictures closed'); await until('goes in after it is closed', 120, async () => await version() === '0.1.1'); }
  say(JSON.stringify(await laptop.info()) + ' ' + JSON.stringify(await ours()));
} catch (error) { say('ERROR ' + String(error)); } finally { await laptop.off(); await home.stop(); shop.close(); remove(dir); process.exit(0); }
```
