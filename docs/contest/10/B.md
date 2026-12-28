# Updates that cannot break the laptops: release, trial, undo

23 December 2026. Written against the `leftajar/` tree. Built and tried in a copy. The patch is at the end and `git apply --check` takes it.

**PROVEN**: I ran it, today. **SEEN**: in our ChromeOS test machine or install notes. **READ**: follows from our code. **DOCUMENTED**: vendor document or Chromium source, linked. **GUESS**: none of these.

## The answer

One promise: **whatever we send, the laptop still takes the next one, with nobody at it.**

Chrome's own updater is the floor. It looks at start-up and every few hours (DOCUMENTED [1]), whatever our code does. So, with the policy set right, a crashing version does not mean a visit or a wipe. What it costs is hours of no pictures and, today, a sign that lies. Four small things shorten that and guard the floor.

| | What | Why |
|---|---|---|
| **1** | **Lifeline**: `worker.js` becomes a file of about 60 lines that never changes. It loads the app. If the app cannot run, it tells home, tells the child, and asks Chrome for the next version | Today a version that fails on its first line sends nothing, and the pinned sign still says "Pictures are on". PROVEN |
| **2** | **Way back, signed with the release** (0.1.1 comes with 0.1.1.1). One server command puts it out: no release computer, no key, no history | An undo made on the bad night needs the release computer, the key and the history |
| **3** | The way back holds **only code a parent has called good** (`npm run good -- 0.1.1`), else the first release's | See the second trap below |
| **4** | Going back writes **one note the release computer never copies over** | See the first trap below |

Do 1 **before 0.1.0 is sent**: it protects only versions that have it. 2 to 4 can come later.

**Is the lifeline worth it?** It buys hours and a true sign, not survival. If a parent can live with "sign out and in, or wait five hours", leave it out. I would keep it: it is one small file, and a child is told the truth.

## Exact behaviour

**Release.** `npm run prove && npm run release`. As today, plus: the build is refused unless the package starts with the lifeline, byte for byte, and keeps the permissions it needs. It prints "The way back from it, 0.1.1.1, holds the code of 0.1.0." The first release has none.

**Trial.** Unchanged: copy `staged/` to the server, the trial laptop takes it, a parent uses it, then `npm run promote -- child-1`, any other child a day later. Before a real child, "ready" is what a parent sees: half an hour of use with a Google document open, one lid shut, one sign-out and in, every minute pictured or a listed gap. A written rule, not a lock: a lock would hold back a mend.

**A week later,** if all is well: `npm run good -- 0.1.1`. Forgetting it is safe: the way back is just older.

**A bad version.**

| Kind | Laptop by itself | Parent sees | Child sees |
|---|---|---|---|
| Runs, pictures fail | Goes on asking home | "Pictures are not working" after ten minutes (READ) | The same words |
| Cannot start | Lifeline asks home each minute | "Pictures have not worked for at least ten minutes" within about two (READ; "ten minutes" is then untrue) | "!" and "Pictures are not working. It is not your fault." PROVEN |
| Starts, never hears home | Lifeline steps in at its second look, 5 to 10 minutes | The same, if the server can still take it | "!" and "not working", if home answers the lifeline |
| Works wrongly (black pictures, a window missed) | Nothing. Software cannot tell | Only by looking | Nothing |

**Go back** (per child, so say each):

```sh
kubectl -n leftajar exec deployment/family -- node admin.mjs go-back child-1
```

It needs no release computer, key or history (PROVEN in a test with all of them deleted). It checks the spare is whole, then writes `releases/child-1/gone-back` holding "0.1.1.1". Both servers offer the spare while that note names it and `release.json` is not newer. A later 0.1.2 wins by itself. Pressing twice does no harm. (PROVEN against the real update server; the family server uses the same code, READ.) If the family pod is down, the note can be written by hand: a file named `gone-back`, holding `0.1.1.1`, in that child's release folder on the server. **It is over when the parent page shows 0.1.1.1 and a new picture.**

**How fast.** Once the bad version has installed, Chrome's wait is clear, so the next request is looked at (DOCUMENTED [2]). If anything has asked and found nothing since, Chrome answers "throttled" until about five hours have passed [2][3], and the cure is to sign out and in. For that reason the lifeline asks only when home's number is **higher**. A bad version already downloaded but waiting installs first, then fetches the way back (READ, `redteam/16.md` F).

## Two traps in the obvious design (both PROVEN)

The obvious way to do 2 is: go back by copying the spare over `release.json`, and build the spare from what the children have now. I built that first and wrote a test against each. Both fail, with real signing and the real update server:

1. **The next copy puts the bad version back.** The release computer does not know the server went back. A mend released to trial only copies `staged/`, which still says child-1 has bad 0.1.1. Result: `expected { version: '0.1.1', code: 'bad' } to deeply equal { version: '0.1.1.1', code: 'good' }`.
2. **The next way back holds the bad code.** `child-1` and `child-2` took 0.1.1, one went back on the server, the release computer still thinks they run 0.1.1. Result: the spare of 0.1.2 is `code: 'bad'`.

With the note and the "good" mark both pass.

## What the browser showed

Playwright's Chromium, a made-up page, the same script on today's tree and the patched one. The "install" is a reload of swapped files, so **this does not prove Chrome's fetch**.

| Version sent | Today | With the lifeline |
|---|---|---|
| Throws on its first line | 0 heartbeats in 130 s. Sign: "Pictures are on. Click to see them." | 2 heartbeats marked failing. Sign: "!" "Pictures are not working" |
| Cut in half (will not parse) | The same as above | The same as above |
| Throws after its listeners are on | not run | App went on picturing, sign normal. The lifeline also speaks |
| Starts, then cannot open what it saved | not run | 1 heartbeat marked failing in 630 s. Sign: "!" "Pictures are not working" |
| Then a good version | Pictures again, no re-join | Pictures again, no re-join |

**There and back** (PROVEN): 0.1, then the 0.2 build, then 0.1's code as 0.2.0.1, home off throughout, one profile. The database went to version 2. Five pictures waiting, five arrived, one laptop place, no server errors. So the old "undo stops every picture" fault (E4) is mended in today's code. Run it again before any release that changes saved data (script below; it is not yet a release gate).

**Tests** (PROVEN): the lifeline, worker, update, undo, release, way-back and update-server files pass, and `npm run typecheck` is clean. The extension browser suite passed (21 checks). The two-line change that sets the sign in the last row but one went in at about the same time, so for that line rely on the lifeline tests and that browser case. Parent browser tests were not run. The whole unit suite was not run.

## Every link, failing

| What fails | What happens | Way back |
|---|---|---|
| A test or the package check | Nothing is signed (READ) | Mend |
| The release computer is lost or away | Children unaffected | Go back still works. A new release needs the key's backup |
| `history.json` or `kept/` lost | Release and undo refuse (READ) | Go back needs neither |
| **Signing key lost** | **No version can ever be sent again** | None. Back it up before 0.1.0 (`tune/7.md`) |
| Half a copy, a damaged file | Refused, last good one stays (READ) | Copy again |
| The same, then a restart | Nothing offered (C8) | Go back: a broken front does not stop it (READ) |
| Updates server down, family up | The laptop's one look fails, then about five hours [2] | Sign out and in once it is up |
| **"Override update URL" off in the policy** | **Installs once, never updates** (SEEN, `INSTALL.md`) | Check `chrome://policy`, and prove one update on each laptop |
| `minimum_chrome_version` above a laptop | It quietly stays where it is (GUESS) | Do not raise it without looking |
| Five quick restarts | Chrome stops the extension until sign-in, lifeline too [4] | Go back, sign out and in |
| App loops for ever at start | Lifeline never gets a turn | Chrome's own look (GUESS) |
| App wipes what it saved | Lifeline has no token | Chrome's own look, then join again |
| A later server refuses the lifeline's heartbeat | The lifeline is deaf, in every old version | A test now pins the body it sends: a new required field fails |
| The lifeline has a fault of its own | It is in every version until changed on purpose | Chrome's own look is still under it |

## Cost

- About 175 lines of product code and 200 of tests. No new service, account or money.
- One habit: `npm run good` after a quiet week.
- A rule: change the lifeline only in a release that changes nothing else, with a week on trial.

## What it gives up

- **Going back is not "yesterday".** It is the last version marked good. It loses every mend made since, including one that protects the child. Mark good after such a mend.
- Back to 0.1's code from 0.2 drops every limit, and today's page would not say so (`redteam/16.md` A).
- **The release computer does not learn of a go-back.** `npm run status` still shows the bad version, and promoting it to another child is still possible.
- A version that half works (throws after its listeners are on) is reported as failing by the lifeline while the app says it is fine. The page may flicker (READ).
- Nothing here catches a version that works but wrongly.

## Not proven, and how to prove it

On the trial laptop, joined by policy, before a child relies on any of this (about an hour):

1. Take 0.1.1. Then `go-back trial`. Expect 0.1.1.1 and a new picture within a few minutes. Write down the minutes.
2. In the test machine only, serve a version whose `app.js` throws on its first line, then go back. Expect "!" at once, "not working" on the page, then mended with nobody touching it. **This is the one claim about Chrome that nothing has tried: that a lifeline's request installs on ChromeOS.** The browser here has no update address and answered "throttled".
3. Again, then sign out and in: the floor, with no help from us.

If 2 fails and 3 passes, keep the lifeline for its sign and report, and tell parents to sign out and in.

## Sources

All read 23 December 2026. Chromium is tag 160.0.8195.16.

1. Chrome, extension update lifecycle: https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle
2. Chromium, the update-request throttle, cleared by an installed update: https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.16/chrome/browser/extensions/api/runtime/chrome_runtime_api_delegate.cc
3. Chromium, five hours: https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.16/extensions/common/constants.h
4. Five quick restarts: source 2 as read in `redteam/16.md`, and its sixth restart seen in our test machine. I did not re-read that part.

## Patch

````diff
--- a/leftajar/extension/scripts/build.ts
+++ b/leftajar/extension/scripts/build.ts
@@ -32,7 +32,7 @@
   for (const size of [16, 32]) writeFileSync(join(out, `icons/off-${size}.png`), icon(size, 'off'));
   for (const size of [16, 32, 48, 128]) writeFileSync(join(out, `icons/on-${size}.png`), icon(size, 'on'));
   await build({
-    absWorkingDir: here, entryPoints: { worker: 'src/index.ts', setup: 'src/setup.ts', day: 'src/day.ts' },
+    absWorkingDir: here, entryPoints: { app: 'src/index.ts', setup: 'src/setup.ts', day: 'src/day.ts' },
     outdir: out, bundle: true, format: 'iife', platform: 'browser', target: 'chrome' + minimumChrome, charset: 'utf8', legalComments: 'none', logLevel: 'warning',
   });
   return { directory: out, version, minimumChrome };
--- a/leftajar/extension/src/state.ts
+++ b/leftajar/extension/src/state.ts
@@ -131,6 +131,8 @@
   /** Window ids, last used first. */
   windowOrder: number[];
   updateWaiting: { version: string; since: number };
+  /** The last heartbeat we had an answer to and could read. static/worker.js steps in when it is old. */
+  heard: number;
   /** answer: what Chrome said, or null if it never did. */
   updateAsked: { version: string; at: number; answer?: string | null };
 };
--- a/leftajar/extension/src/worker.ts
+++ b/leftajar/extension/src/worker.ts
@@ -100,7 +100,9 @@
     }
     await showState(state);
     try {
-      await askForUpdate(await heartbeat(worker), deps.now(), worker.problem);
+      const newest = await heartbeat(worker);
+      if (state.data.joined) await remember({ heard: deps.now() });
+      await askForUpdate(newest, deps.now(), worker.problem);
       if (!sending) {
         sending = true;
         try { await within(sendWaiting(worker), sendingMs); } finally { sending = false; }
--- /dev/null
+++ b/leftajar/extension/static/worker.js
@@ -0,0 +1,61 @@
+// THE LIFELINE. What gets a mended version onto this laptop when the rest of Leftajar is broken.
+// lifeline.test.ts holds its fingerprint: it is the same, byte for byte, in every version. It imports nothing but the app,
+// takes no pictures, and sends nothing while the app is well.
+'use strict';
+const aMinute = 60_000;
+let dead = null;
+
+// Listeners first, before anything that can fail.
+chrome.alarms.onAlarm.addListener(({ name }) => {
+  if (name === 'lifeline') look().catch((error) => { console.warn('Lifeline: ' + error); });
+  if (name === 'lifeline-install') chrome.runtime.reload();
+});
+chrome.runtime.onUpdateAvailable.addListener(() => {
+  if (dead) chrome.runtime.reload();
+  // The app picks the moment. If it never does, this does. Chrome drops the alarm when the update goes in.
+  else chrome.alarms.create('lifeline-install', { delayInMinutes: 120 });
+});
+
+try { importScripts('app.js'); } catch (error) { dead = String(error); }
+
+chrome.alarms.get('lifeline').then((found) => {
+  const periodInMinutes = dead ? 1 : 5;
+  if (found?.periodInMinutes !== periodInMinutes) return chrome.alarms.create('lifeline', { periodInMinutes });
+}).catch(() => undefined);
+
+/** By number, as Chrome does it: 0.10.0 is newer than 0.9.0, and 0.1.1.1 than 0.1.1. */
+function newer(found, ours) {
+  if (typeof found !== 'string') return false;
+  const [a, b] = [found, ours].map((v) => v.split('.').map(Number));
+  for (let i = 0; i < 4; i += 1) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
+  return false;
+}
+
+async function tellChild() {
+  await chrome.action.setBadgeText({ text: '!' });
+  await chrome.action.setTitle({ title: 'Pictures are not working. It is not your fault.' });
+}
+
+/** The app notes each heartbeat it has had an answer to. If two looks in a row find none that is fresh, ask in its place. */
+async function look() {
+  const { heard, unheard } = await chrome.storage.session.get(['heard', 'unheard']);
+  const well = Math.abs(Date.now() - heard) < 5 * aMinute;
+  await chrome.storage.session.set({ unheard: !well });
+  // One stale look is only a lid that was shut, or home away for a while. The app has a minute to put it right.
+  if (!dead && (well || !unheard)) return;
+  if (dead) await tellChild();
+  const { joined, lastOrigin } = await chrome.storage.local.get(['joined', 'lastOrigin']);
+  if (!joined?.token || !lastOrigin) return;
+  const { version } = chrome.runtime.getManifest();
+  const reply = await fetch(lastOrigin + '/api/heartbeat', {
+    method: 'POST', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(20_000),
+    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + joined.token },
+    body: JSON.stringify({ sentAt: new Date().toISOString(), version, waiting: 0, picturesFailing: true }),
+  });
+  const { newestVersion } = await reply.json();
+  // Home answers us and has not been heard by the app, so it is the app that is broken: the sign must not say all is well.
+  if (reply.ok && !dead) await tellChild();
+  // A look that finds nothing makes Chrome refuse for five hours, so only when home has something newer.
+  const answer = newer(newestVersion, version) ? (await chrome.runtime.requestUpdateCheck()).status : null;
+  await chrome.storage.session.set({ lifeline: { at: Date.now(), dead, newestVersion, answer } });
+}
--- /dev/null
+++ b/leftajar/extension/test/lifeline.test.ts
@@ -0,0 +1,94 @@
+import { createHash } from 'node:crypto';
+import { readFileSync } from 'node:fs';
+import { createContext, runInContext } from 'node:vm';
+import { Heartbeat } from '@leftajar/contract';
+import { expect, it } from 'vitest';
+import { lifeline, needsLifeline } from '../../release/src/workspace.ts';
+import { Laptop } from './laptop.ts';
+
+const source = readFileSync(new URL('../static/worker.js', import.meta.url), 'utf8');
+type Kept = Record<string, unknown>;
+
+/** Runs the real file with a pretend Chrome. app: what importing the app does. */
+function wake(session: Kept, app: () => void = () => undefined, reply: unknown = { newestVersion: '0.1.2', somethingNew: [1] }) {
+  const did = { asked: [] as { url: string; body: Record<string, unknown> }[], looks: 0, reloads: 0, badge: '', alarms: {} as Kept };
+  let alarm!: (a: { name: string }) => void; let update!: () => void;
+  const local: Kept = { joined: { token: 't'.repeat(40) }, lastOrigin: 'https://home.example' };
+  const store = (kept: Kept) => ({ get: async () => ({ ...kept }), set: async (more: Kept) => { Object.assign(kept, more); } });
+  runInContext(source, createContext({
+    console, AbortSignal, Date, importScripts: app,
+    fetch: async (url: string, init: { body: string }) => { did.asked.push({ url, body: JSON.parse(init.body) }); return { ok: true, json: async () => reply }; },
+    chrome: {
+      alarms: { onAlarm: { addListener: (f: typeof alarm) => { alarm = f; } }, get: async () => undefined, create: async (name: string, how: unknown) => { did.alarms[name] = how; } },
+      action: { setBadgeText: async ({ text }: { text: string }) => { did.badge = text; }, setTitle: async () => undefined },
+      storage: { local: store(local), session: store(session) },
+      runtime: { onUpdateAvailable: { addListener: (f: typeof update) => { update = f; } }, getManifest: () => ({ version: '0.1.1' }), reload: () => { did.reloads += 1; },
+        requestUpdateCheck: async () => { did.looks += 1; return { status: 'throttled' }; } },
+    },
+  }));
+  const settle = () => new Promise((done) => { setTimeout(done, 5); });
+  return { did, session, ring: async (name = 'lifeline') => { alarm({ name }); await settle(); }, updateArrives: () => { update(); }, settle };
+}
+const bad = (): void => { throw new Error('bad release'); };
+
+it('is the same file in every version', () => {
+  // If this fails you have changed the one part that mends all the others. Do that alone, in a release of its own, with a week on trial.
+  expect(createHash('sha256').update(source).digest('hex')).toBe(lifeline);
+});
+it('does nothing while the app is heard, after a night asleep, or before joining', async () => {
+  const session: Kept = { heard: Date.now() };
+  const well = wake(session);
+  for (let i = 0; i < 5; i += 1) await well.ring();
+  session['heard'] = Date.now() - 8 * 3_600_000; // the lid was shut
+  await well.ring();
+  session['heard'] = Date.now();
+  await well.ring();
+  expect([well.did.asked, well.did.looks, well.did.badge]).toEqual([[], 0, '']);
+});
+it('speaks for an app that cannot run: asks at once, reads a reply of any shape, and asks Chrome', async () => {
+  const l = wake({}, bad);
+  await l.ring();
+  expect(l.did.asked).toEqual([{ url: 'https://home.example/api/heartbeat', body: { sentAt: expect.any(String), version: '0.1.1', waiting: 0, picturesFailing: true } }]);
+  expect([l.did.looks, l.did.badge, l.did.alarms['lifeline']]).toEqual([1, '!', { periodInMinutes: 1 }]);
+  // The server must take these very fields for ever: every version ever sent has them. A new required field fails here.
+  expect(() => Heartbeat.parse(l.did.asked[0]!.body)).not.toThrow();
+  l.updateArrives();
+  expect(l.did.reloads).toBe(1);
+});
+it('speaks for an app that runs and is never heard, at the second look', async () => {
+  const l = wake({});
+  await l.ring();
+  expect(l.did.looks).toBe(0);
+  await l.ring();
+  expect([l.did.looks, l.did.badge]).toEqual([1, '!']); // home hears us and not the app, so the child is told
+});
+it('wastes no look when home has nothing else', async () => {
+  const l = wake({}, bad, { newestVersion: '0.1.1' });
+  await l.ring();
+  expect([l.did.asked.length, l.did.looks]).toEqual([1, 0]);
+});
+it('puts an update in after two hours if the app never does', async () => {
+  const l = wake({ heard: Date.now() });
+  l.updateArrives();
+  await l.settle();
+  expect([l.did.reloads, l.did.alarms['lifeline-install']]).toEqual([0, { delayInMinutes: 120 }]);
+  await l.ring('lifeline-install');
+  expect(l.did.reloads).toBe(1);
+});
+it('wastes no look when home has only something older, which Chrome would never take', async () => {
+  const l = wake({}, bad, { newestVersion: '0.1.0.5' });
+  await l.ring();
+  expect([l.did.asked.length, l.did.looks]).toEqual([1, 0]);
+});
+it('finds what it reads where the app really saves it', async () => {
+  const laptop = await new Laptop().joined();
+  expect(laptop.chrome.local.kept).toMatchObject({ joined: { token: expect.any(String) }, lastOrigin: expect.stringContaining('http') });
+});
+it('is refused at release if left out, changed, or cut off from what it needs', () => {
+  const manifest = { background: { service_worker: 'worker.js' }, permissions: ['alarms', 'storage'], host_permissions: ['<all_urls>'] };
+  const files = (m: object, w = source) => new Map([['manifest.json', Buffer.from(JSON.stringify(m))], ['worker.js', Buffer.from(w)]]);
+  expect(() => needsLifeline(files(manifest))).not.toThrow();
+  expect(() => needsLifeline(files(manifest, source + ' '))).toThrow('byte for byte');
+  expect(() => needsLifeline(files({ ...manifest, background: { service_worker: 'app.js' } }))).toThrow('byte for byte');
+  expect(() => needsLifeline(files({ ...manifest, permissions: ['alarms'] }))).toThrow('permission');
+});
--- a/leftajar/release/src/cli.ts
+++ b/leftajar/release/src/cli.ts
@@ -2,13 +2,14 @@
 import { join } from 'node:path';
 import { createKey } from './key.ts';
 import { NotStaged, Records, pathOf } from './records.ts';
-import { promote, release, restage, undo, type Made } from './release.ts';
+import { markGood, promote, release, restage, undo, type Made } from './release.ts';
 import { updateUrl } from './update-xml.ts';
 import { workspace } from './workspace.ts';
 
 const usage = `npm run release -- [patch | minor | major | 0.2.0]   test, build, sign and publish to the first channel
 npm run promote -- <channel>                         give a child what the first channel has now
 npm run undo -- <version> [channel ...]              publish an older version's code again, under a new number
+npm run good -- <version>                             a version has done well for a week: use it as the way back
 npm run status                                       what each channel has, and the address for its policy
 npm run restage                                      write staged/ again from history.json and kept/, or finish a command that could not
 npm run create-key                                   once, ever`;
@@ -39,6 +40,9 @@
     case 'release': {
       const made = release(home, workspace, given[0] ?? 'patch');
       say(made);
+      const spare = new Records(home);
+      const back = spare.history(spare.settings()).spares?.find((s) => s.version === made.release.version + '.1');
+      console.log(back ? `The way back from it, ${back.version}, holds the code of ${back.codeOf}.` : 'It has no way back.');
       if (!existsSync(join(contract, 'test/wire', `${made.release.version}.json`))) {
         console.log(`\nSTILL TO DO: contract/test/wire/${made.release.version}.json, a record of what this version sends. See README.md.`);
       }
@@ -46,6 +50,7 @@
     }
     case 'promote': if (!given[0]) throw new Error(usage); return say(promote(home, given[0]));
     case 'undo': if (!given[0]) throw new Error(usage); return say(undo(home, workspace, given[0], given.slice(1)));
+    case 'good': if (!given[0]) throw new Error(usage); return console.log(`The way back from every later release is now the code of ${markGood(home, given[0])}.`);
     case 'status': return status();
     case 'restage': {
       const { failed } = restage(home);
--- a/leftajar/release/src/records.ts
+++ b/leftajar/release/src/records.ts
@@ -35,6 +35,10 @@
   baseAddress: string | null;
   extensionId: string | null;
   releases: Past[];
+  /** The way back from each release, signed with it: codeOf says whose code it is. Numbered between it and the next. */
+  spares?: Past[];
+  /** The newest version a parent has called good. Every way back holds its code. Until then, the first release's. */
+  good?: string;
   /** What each channel has now, and since when. */
   channels: Record<string, { version: string; at: string }>;
 };
@@ -132,6 +136,12 @@
     mkdirSync(folder, { recursive: true });
     this.#replace(join(folder, release.file), crx);
     this.#replace(join(folder, 'update.xml'), updateXml(release, history.baseAddress!, channel));
+    const spare = history.spares?.find((s) => s.version === version + '.1');
+    rmSync(join(folder, 'back'), { recursive: true, force: true });
+    if (spare) {
+      this.#replace(join(folder, 'back', spare.file), this.package(spare));
+      this.#replace(join(folder, 'back', 'release.json'), JSON.stringify(Release.parse(spare), null, 2) + '\n');
+    }
     this.#replace(join(folder, 'release.json'), JSON.stringify(release, null, 2) + '\n');
     for (const file of readdirSync(folder)) {
       const old = /^leftajar-([0-9.]+)\.crx$/.exec(file)?.[1];
--- a/leftajar/release/src/release.ts
+++ b/leftajar/release/src/release.ts
@@ -166,6 +166,7 @@
   });
   const at = now.toISOString();
   records.add(made, crx);
+  if (codeOf === null) packWayBack(bench, version, at);
   history.baseAddress = settings.baseAddress;
   history.extensionId = settings.extensionId;
   const past: Past = { ...made, at, codeOf };
@@ -174,6 +175,39 @@
   records.save(history);
   records.noteLastVersion(settings, version);
   return stage(bench, past, channels);
+}
+
+/**
+ * The undo, signed before anybody needs it. It holds the code last called good with "npm run good", or the first
+ * release's. Never what a channel has now: the server may have gone back without this computer knowing. Its number, 0.1.1.1
+ * for 0.1.1, is above this release and below the next, so the server can put it out with no key, no history and no release computer,
+ * and the next release still wins.
+ */
+function packWayBack({ records, settings, history, key, names }: Bench, version: string, at: string): void {
+  const wanted = history.good ?? history.releases[0]?.version;
+  if (wanted === undefined) return; // the very first release has nothing behind it
+  const good = find(history, wanted);
+  const number = Version.parse(version + '.1');
+  const crx = signCrx(zip(withManifest(trusted(records, good, settings), { version: number, update_url: manifestUpdateUrl })), key);
+  const opened = openCrx(crx);
+  const problems = problemsIn(opened.files, number, { baseAddress: settings.baseAddress, names });
+  if (problems.length > 0) throw new Error('The way back must not go out:\n' + problems.join('\n'));
+  const spare = Release.parse({
+    extensionId: opened.extensionId, version: number, file: `leftajar-${number}.crx`, sha256: opened.sha256,
+    minimumChrome: readManifest(opened.files).minimum_chrome_version,
+  });
+  records.add(spare, crx);
+  (history.spares ??= []).push({ ...spare, at, codeOf: good.codeOf ?? good.version });
+}
+
+/** A parent says this version has done well on a child's laptop. Every way back from now on holds its code. */
+export function markGood(home: string, version: string): string {
+  const { records, history } = open(home);
+  const past = find(history, Version.parse(version));
+  if (history.good !== undefined && !isNewer(past.version, history.good)) throw new Error(`${history.good} is already marked good`);
+  history.good = past.codeOf ?? past.version;
+  records.save(history);
+  return history.good;
 }
 
 function find(history: History, version: string): Past {
--- a/leftajar/release/src/workspace.ts
+++ b/leftajar/release/src/workspace.ts
@@ -1,3 +1,4 @@
+import { createHash } from 'node:crypto';
 import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
 import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
 import { tmpdir } from 'node:os';
@@ -38,10 +39,26 @@
     try {
       const out = join(holder, 'extension');
       check(spawnSync(process.execPath, ['scripts/build.ts', '--out', out, '--update-url', manifestUpdateUrl], { cwd: join(root, 'extension'), encoding: 'utf8' }), 'Building the extension');
-      return new Map(filesIn(out).map((name) => [name, readFileSync(join(out, name))]));
+      const files = new Map(filesIn(out).map((name) => [name, readFileSync(join(out, name))]));
+      needsLifeline(files);
+      return files;
     } finally { rmSync(holder, { recursive: true }); }
   },
 };
+
+/** The lifeline's fingerprint. Change it only in a release that changes nothing else, with a week on trial. */
+export const lifeline = '673e5ce20ace7c5582bcff45b3c9216938a97a80e9ddf43dae6f2a711f827ed5';
+/** A build that leaves the lifeline out, or changes it by accident, must never be signed. */
+export function needsLifeline(files: ReadonlyMap<string, Buffer>): void {
+  const manifest = JSON.parse(files.get('manifest.json')!.toString('utf8')) as { background?: { service_worker?: string }; permissions?: string[]; host_permissions?: string[] };
+  const worker = files.get('worker.js');
+  if (manifest.background?.service_worker !== 'worker.js' || !worker || createHash('sha256').update(worker).digest('hex') !== lifeline) {
+    throw new Error('The package does not start with the lifeline, byte for byte');
+  }
+  if (!['alarms', 'storage'].every((p) => manifest.permissions?.includes(p)) || !manifest.host_permissions?.includes('<all_urls>')) {
+    throw new Error('The package has lost a permission the lifeline needs');
+  }
+}
 
 /** Changes the version and not one other character. */
 export function withVersion(packageJson: string, version: string): string {
--- a/leftajar/release/test/release.test.ts
+++ b/leftajar/release/test/release.test.ts
@@ -137,8 +137,8 @@
   test('keeps the package before, for a laptop half way through fetching it, and no older', () => {
     const work = new Fake();
     for (let i = 0; i < 3; i += 1) release(home, work, 'patch');
-    expect(readdirSync(join(home, 'staged/trial')).sort()).toEqual(['leftajar-0.1.1.crx', 'leftajar-0.1.2.crx', 'release.json', 'update.xml']);
-    expect(readdirSync(join(home, 'kept'))).toHaveLength(3);
+    expect(readdirSync(join(home, 'staged/trial')).sort()).toEqual(['back', 'leftajar-0.1.1.crx', 'leftajar-0.1.2.crx', 'release.json', 'update.xml']);
+    expect(readdirSync(join(home, 'kept'))).toHaveLength(5); // three, and a way back from the second and third
   });
 
   test('staged/ can be lost and written again', () => {
--- a/leftajar/server/src/admin.ts
+++ b/leftajar/server/src/admin.ts
@@ -6,6 +6,7 @@
 import { all, databaseFile, openDatabase, run, type Db } from './db.ts';
 import { newPictureKey } from './seal.ts';
 import { hashPassphrase } from './secrets.ts';
+import { goBack } from './release.ts';
 import { need } from './settings.ts';
 
 /** What the contract has no call for yet. Being able to run this on the server is what proves you may. */
@@ -13,6 +14,7 @@
 node admin.mjs passphrase               type one, get the passphraseHash for the household file
 node admin.mjs laptops                  every laptop, removed ones too
 node admin.mjs remove-laptop <id>       a lost laptop: its token stops at once, its pictures stay until their days are up
+node admin.mjs go-back <channel>        take a bad version off those laptops, such as child-1
 node admin.mjs record [days]            who looked at what, newest last (kept ${recordDays} days)`;
 
 const [command, argument] = process.argv.slice(2);
@@ -30,6 +32,10 @@
     }
     console.log('Removed. It can only come back with a new pairing code.');
   }); break;
+  case 'go-back': {
+    const { version } = await goBack(need(process.env, 'LEFTAJAR_RELEASE_DIR'), argument ?? '');
+    console.log(`Laptops on ${argument} are now offered ${version}, which is the version before under a new number.`);
+  } break;
   case 'record': withDatabase((db) => {
     const days = Number(argument ?? recordDays);
     if (!(days > 0)) throw new Error('days must be a number');
--- a/leftajar/server/src/release.ts
+++ b/leftajar/server/src/release.ts
@@ -1,7 +1,7 @@
 import { createHash } from 'node:crypto';
-import { readFile, stat } from 'node:fs/promises';
+import { readFile, rename, stat, writeFile } from 'node:fs/promises';
 import { join } from 'node:path';
-import { Release } from '@leftajar/contract';
+import { Release, isNewer } from '@leftajar/contract';
 
 export type Ready = { release: Release; crx: Uint8Array<ArrayBuffer>; /** The one it replaced: a laptop may be about to fetch it. */ before: Ready | null };
 export type Watch = () => Promise<Ready | null>;
@@ -32,7 +32,12 @@
   };
 
   async function look(): Promise<Ready | null> {
-    const path = join(directory, 'release.json');
+    let path = join(directory, 'release.json');
+    let from = directory;
+    // goBack's note, naming a version in back/. It holds against any copy of release.json that is not newer still.
+    const gone = await readFile(join(directory, 'gone-back'), 'utf8').catch(() => null);
+    // Trimmed, so that echo by hand will do.
+    if (gone !== null && await wins(directory, gone.trim())) { from = join(directory, 'back'); path = join(from, 'release.json'); }
     const info = await stat(path).catch((error: NodeJS.ErrnoException) => {
       if (error.code === 'ENOENT') return null;
       throw error;
@@ -42,10 +47,10 @@
       seen = '';
       return (good = null);
     }
-    const mark = `${info.ino} ${info.size} ${info.mtimeMs}`;
+    const mark = `${path} ${info.ino} ${info.size} ${info.mtimeMs}`;
     if (mark === seen) return good;
     try {
-      const next = await load(directory, path);
+      const next = await load(from, path);
       good = { ...next, before: good && { ...good, before: null } };
       seen = mark;
       reported = '';
@@ -57,6 +62,14 @@
   return () => (looking ??= look().finally(() => { looking = null; }));
 }
 
+/** Is the way back that was asked for still there, and newer than what the front of the folder says? */
+async function wins(directory: string, gone: string): Promise<boolean> {
+  const version = async (folder: string): Promise<string | null> => readFile(join(folder, 'release.json'), 'utf8')
+    .then((text) => Release.parse(JSON.parse(text)).version, () => null);
+  const [front, back] = [await version(directory), await version(join(directory, 'back'))];
+  return back === gone && (front === null || isNewer(back, front));
+}
+
 async function load(directory: string, path: string): Promise<Omit<Ready, 'before'>> {
   let json: unknown;
   try { json = JSON.parse(await readFile(path, 'utf8')); } catch { throw new Error('release.json is not JSON, or is still being copied'); }
@@ -67,4 +80,20 @@
   if (createHash('sha256').update(crx).digest('hex') !== release.sha256) throw new Error(`${release.file} does not match its sha256`);
   if (Buffer.from(crx.subarray(0, 4)).toString('latin1') !== 'Cr24' || crx[4] !== 3) throw new Error(`${release.file} is not a CRX3 file`);
   return { release, crx };
+}
+
+/**
+ * Puts out the way back that was signed with the release a channel has now. Needs no key and no release computer. Nothing is changed
+ * unless the spare is whole. All it writes is a note: the release computer copies release.json and the packages, never the note, so a
+ * later copy cannot put the bad version back. Both servers notice by themselves.
+ */
+export async function goBack(root: string, channel: string): Promise<Release> {
+  if (!isChannel(channel)) throw new Error('No such channel');
+  const folder = join(root, channel);
+  await stat(join(folder, 'back', 'release.json')).catch(() => { throw new Error(`There is no way back in ${channel}. The first release has none.`); });
+  const { release } = await load(join(folder, 'back'), join(folder, 'back', 'release.json'));
+  if (!await wins(folder, release.version)) throw new Error(`${channel} already has ${release.version} or newer`);
+  await writeFile(join(folder, 'gone-back.tmp'), release.version);
+  await rename(join(folder, 'gone-back.tmp'), join(folder, 'gone-back'));
+  return release;
 }
--- /dev/null
+++ b/leftajar/server/test/way-back.test.ts
@@ -0,0 +1,114 @@
+import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
+import { tmpdir } from 'node:os';
+import { join } from 'node:path';
+import { isNewer } from '@leftajar/contract';
+import { createKey } from '../../release/src/key.ts';
+import { markGood, promote, release, undo, type Workspace } from '../../release/src/release.ts';
+import { openCrx } from '../../release/src/verify.ts';
+import { expect, test } from 'vitest';
+import { goBack } from '../src/release.ts';
+import { createUpdates } from '../src/updates.ts';
+
+function family(): { home: string; served: string; work: Workspace & { code: string }; send: () => void; offered: (channel: string) => Promise<{ version: string; code: string }>; ask: (path: string) => Promise<Response> } {
+  const home = mkdtempSync(join(tmpdir(), 'leftajar-back-'));
+  const extensionId = createKey(join(home, 'test.pem'));
+  writeFileSync(join(home, 'names.txt'), 'Bartholomew\n');
+  writeFileSync(join(home, 'settings.json'), JSON.stringify({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1', 'child-2'], extensionId, signingKey: join(home, 'test.pem'), neverShip: join(home, 'names.txt') }));
+  let at = '0.1.0';
+  const work = {
+    code: 'good', version: () => at, setVersion: (v: string) => { at = v; }, test: () => undefined,
+    build: () => new Map([['manifest.json', Buffer.from(JSON.stringify({ manifest_version: 3, name: 'Leftajar', minimum_chrome_version: '140', background: { service_worker: 'w.js' }, version: at }))], ['w.js', Buffer.from(work.code)]]),
+  };
+  const served = join(home, 'served');
+  const send = (): void => { cpSync(join(home, 'staged'), served, { recursive: true }); };
+  const answer = createUpdates({ origin: 'https://jar.home.example', releaseDir: served, onProblem: () => undefined });
+  const ask = (path: string): Promise<Response> => answer(new Request('https://jar.home.example/update/' + path));
+  const offered = async (channel: string) => {
+    const xml = await (await ask(channel + '/update.xml')).text();
+    const [url, version] = ['codebase', 'version'].map((n) => new RegExp("<updatecheck[^>]*\\b" + n + "='([^']*)'").exec(xml)![1]!) as [string, string];
+    const opened = openCrx(Buffer.from(await (await answer(new Request(url))).arrayBuffer()));
+    expect(opened.extensionId).toBe(extensionId);
+    expect(JSON.parse(opened.files.get('manifest.json')!.toString()).version).toBe(version);
+    return { version, code: opened.files.get('w.js')!.toString() };
+  };
+  return { home, served, work, send, offered, ask };
+}
+
+test('the way back goes out with the release computer, the key, the history and every kept package gone, and the next release still wins', async () => {
+  const f = family();
+  release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); promote(f.home, 'child-2'); f.send();
+  expect(existsSync(join(f.served, 'trial/back'))).toBe(false); // nothing behind the first
+  f.work.code = 'bad';
+  release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); f.send();
+  expect([await f.offered('child-1'), await f.offered('child-2')]).toEqual([{ version: '0.1.1', code: 'bad' }, { version: '0.1.0', code: 'good' }]);
+  expect((await f.ask('child-1/back/leftajar-0.1.1.1.crx')).status).toBe(404); // not on offer until asked for
+  const spareCopy = mkdtempSync(join(tmpdir(), 'copy-')); cpSync(f.home, spareCopy, { recursive: true });
+  for (const gone of ['test.pem', 'test.last-version', 'history.json', 'kept', 'staged']) rmSync(join(f.home, gone), { recursive: true });
+
+  await goBack(f.served, 'child-1');
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.1.1', code: 'good' });
+  expect(await f.offered('child-2')).toEqual({ version: '0.1.0', code: 'good' });
+  expect((await f.ask('child-1/leftajar-0.1.1.crx')).status).toBe(200); // a laptop half way through
+  expect((await goBack(f.served, 'child-1')).version).toBe('0.1.1.1'); // pressing it twice does no harm
+
+  // The release computer comes back and knows nothing of it. Its next number is higher all the same.
+  cpSync(spareCopy, f.home, { recursive: true });
+  writeFileSync(join(f.home, 'settings.json'), readFileSync(join(f.home, 'settings.json'), 'utf8').replaceAll(f.home, f.home));
+  f.work.code = 'mended';
+  const next = release(f.home, f.work, 'patch').release.version;
+  expect([next, isNewer(next, '0.1.1.1')]).toEqual(['0.1.2', true]);
+  promote(f.home, 'child-1'); f.send();
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.2', code: 'mended' });
+  // Two bad ones running: the way back is still what the children had, not the first bad one. child-2 never left 0.1.0.
+  await goBack(f.served, 'child-1');
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.2.1', code: 'good' });
+});
+
+test('a damaged way back changes nothing, and the ordinary undo is still there', async () => {
+  const f = family();
+  release(f.home, f.work, 'patch'); promote(f.home, 'child-1');
+  f.work.code = 'bad'; release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); f.send();
+  const spare = join(f.served, 'child-1/back/leftajar-0.1.1.1.crx');
+  const bytes = readFileSync(spare); bytes[bytes.length - 9]! ^= 1; writeFileSync(spare, bytes);
+  await expect(goBack(f.served, 'child-1')).rejects.toThrow('sha256');
+  await expect(goBack(f.served, '../child-1')).rejects.toThrow('No such channel');
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.1', code: 'bad' });
+  expect(undo(f.home, f.work, '0.1.0').release.version).toBe('0.1.2'); f.send();
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.2', code: 'good' });
+});
+
+test('a later copy from the release computer does not undo the way back', async () => {
+  const f = family();
+  release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); f.send();
+  f.work.code = 'bad'; release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); f.send();
+  await goBack(f.served, 'child-1');
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.1.1', code: 'good' });
+  // By hand over SSH, with echo's newline, and after a restart of the servers.
+  writeFileSync(join(f.served, 'child-1/gone-back'), '0.1.1.1\n');
+  const restarted = createUpdates({ origin: 'https://jar.home.example', releaseDir: f.served, onProblem: () => undefined });
+  expect(await (await restarted(new Request('https://jar.home.example/update/child-1/update.xml'))).text()).toContain("version='0.1.1.1'");
+  // The mend goes to trial only. The release computer knows nothing of go-back, and its copy holds every folder.
+  f.work.code = 'mended'; release(f.home, f.work, 'patch'); f.send();
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.1.1', code: 'good' });
+});
+
+test('the way back never holds code nobody called good, even when every child had the bad one', async () => {
+  const f = family();
+  release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); promote(f.home, 'child-2'); f.send();
+  f.work.code = 'bad'; release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); promote(f.home, 'child-2'); f.send();
+  await goBack(f.served, 'child-1');
+  f.work.code = 'mended but also bad'; release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); f.send();
+  await goBack(f.served, 'child-1');
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.2.1', code: 'good' });
+});
+
+test('once a parent calls a version good, later ways back hold its code', async () => {
+  const f = family();
+  release(f.home, f.work, 'patch'); promote(f.home, 'child-1');
+  f.work.code = 'better'; release(f.home, f.work, 'patch'); promote(f.home, 'child-1');
+  expect(markGood(f.home, '0.1.1')).toBe('0.1.1');
+  f.work.code = 'bad'; release(f.home, f.work, 'patch'); promote(f.home, 'child-1'); f.send();
+  await goBack(f.served, 'child-1');
+  expect(await f.offered('child-1')).toEqual({ version: '0.1.2.1', code: 'better' });
+  expect(() => markGood(f.home, '0.1.0')).toThrow('already marked good');
+});
````

## Scripts used

`node there-and-back.ts <today's tree> <newer tree>`

````ts
// 0.1 -> the 0.2 build -> 0.1's code again, in one profile, with home switched off throughout. Then home comes back.
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
const now = process.argv[2]!, next = process.argv[3]!;
const { buildExtension: buildNow } = await import(now + '/extension/scripts/build.ts');
const { buildExtension: buildNext } = await import(next + '/extension/scripts/build.ts');
const { Receiver, openBrowser, join, worker, until } = await import(now + '/extension/scripts/rig.ts');
const work = mkdtempSync(path(tmpdir(), 'lj-tab-'));
const live = path(work, 'live');
await buildNow({ out: path(work, 'a'), updateUrl: null, version: '0.1.0' });
await buildNext({ out: path(work, 'b'), updateUrl: null, version: '0.2.0' });
await buildNow({ out: path(work, 'c'), updateUrl: null, version: '0.2.0.1' });
const receiver = new Receiver(); await receiver.start(); const { server } = receiver;
cpSync(path(work, 'a'), live, { recursive: true });
const context = await openBrowser(live, path(work, 'profile'));
const page = context.pages()[0]!;
const admin = await context.newPage(); await admin.goto('chrome://extensions/');
const id = new URL((await worker(context)).url()).host;
const put = async (from: string, version: string): Promise<void> => {
  rmSync(live, { recursive: true }); cpSync(path(work, from), live, { recursive: true });
  await admin.evaluate('chrome.developerPrivate.reload(' + JSON.stringify(id) + ', { failQuietly: true })').catch(() => undefined);
  await until(version + ' runs', 30, async () => await (await worker(context)).evaluate(() => chrome.runtime.getManifest().version).catch(() => '') === version);
};
const shelf = async (): Promise<{ version: number; stores: string[]; waiting: string[] }> => (await worker(context)).evaluate(() => new Promise((done, no) => {
  const open = indexedDB.open('leftajar'); open.onerror = () => { no(open.error); };
  open.onsuccess = () => { const db = open.result; const all = db.transaction('waiting').objectStore('waiting').getAllKeys(); all.onsuccess = () => { const got = { version: db.version, stores: [...db.objectStoreNames], waiting: all.result as string[] }; db.close(); done(got); }; };
}));
const more = async (n: number): Promise<void> => { const had = (await shelf()).waiting.length; await until(n + ' more waiting', 75 * n + 30, async () => (await shelf().catch(() => ({ waiting: [] as string[] }))).waiting.length >= had + n); };
await join(context, receiver);
await page.goto('https://docs.example/castles');
await page.bringToFront(); // or chrome://extensions stays in front, which is never pictured
await until('a first picture', 90, () => server.minutes.length > 0);
await receiver.stop();
await more(2); console.log('0.1.0   ', JSON.stringify(await shelf()));
await put('b', '0.2.0'); await page.reload();
await more(2); console.log('0.2.0   ', JSON.stringify(await shelf()));
await put('c', '0.2.0.1');
await more(1); const at = await shelf(); console.log('0.2.0.1 ', JSON.stringify(at));
await receiver.start();
await until('the queue empties', 150, async () => (await shelf()).waiting.length === 0);
const here = new Set(server.minutes.map((m: { id: string }) => m.id));
const lost = at.waiting.filter((w) => !here.has(w));
const saved = await (await worker(context)).evaluate(async () => chrome.storage.local.get(['schema', 'problems', 'refused']));
console.log(JSON.stringify({ waited: at.waiting.length, arrived: at.waiting.length - lost.length, lost, joinedPlaces: server.places.length, beat: server.heartbeats.at(-1), serverProblems: server.problems.map(String), schema: saved.schema, problems: saved.problems }));
console.log(lost.length === 0 ? 'PASS there and back' : 'FAIL');
await context.close(); await receiver.stop(); rmSync(work, { recursive: true, force: true });
````

`node dead.ts <tree> [case numbers]`

````ts
// usage: node dead.ts <tree> ; what is left when a version cannot run
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
const tree = process.argv[2]!;
const { buildExtension } = await import(tree + '/extension/scripts/build.ts');
const { Receiver, openBrowser, join, worker, until, pause } = await import(tree + '/extension/scripts/rig.ts');
const work = mkdtempSync(path(tmpdir(), 'lj-dead-'));
const good = path(work, 'good'), better = path(work, 'better'), live = path(work, 'live');
await buildExtension({ out: good, updateUrl: null, version: '0.1.0' });
await buildExtension({ out: better, updateUrl: null, version: '0.1.2' });
const receiver = new Receiver(); await receiver.start();
const { server } = receiver;
const main = readFileSync(path(good, 'worker.js'), 'utf8').includes('LIFELINE') ? 'app.js' : 'worker.js';
const breaks: Record<string, (code: string) => string> = {
  'throws on its first line': (c) => 'throw new Error("bad release");' + c,
  'is cut short (does not parse)': (c) => c.slice(0, c.length >> 1),
  'throws after its listeners are on': (c) => c + ';throw new Error("bad release");',
  'cannot load what it saved': (c) => c.replace(/chrome\.storage\.local\.setAccessLevel\(/, '(()=>{throw new Error("bad release")})('),
  'cannot read the heartbeat reply': (c) => c.replace(/newestVersion:/g, 'newestVersion_: string(), newestVersion:'),
};
cpSync(good, live, { recursive: true });
const context = await openBrowser(live, path(work, 'profile'));
const page = context.pages()[0]!;
const admin = await context.newPage(); await admin.goto('chrome://extensions/');
const id = new URL((await worker(context)).url()).host;
const put = async (from: string, version: string, change?: (c: string) => string): Promise<void> => {
  rmSync(live, { recursive: true }); cpSync(from, live, { recursive: true });
  const m = JSON.parse(readFileSync(path(live, 'manifest.json'), 'utf8')); m.version = version; writeFileSync(path(live, 'manifest.json'), JSON.stringify(m));
  if (change) { const f = path(live, main), old = readFileSync(f, 'utf8'), now = change(old); if (now === old) throw new Error('nothing was broken'); writeFileSync(f, now); }
  await admin.evaluate('chrome.developerPrivate.reload(' + JSON.stringify(id) + ', { failQuietly: true })').catch(() => undefined);
};
await join(context, receiver);
await page.goto('https://docs.example/castles');
await page.bringToFront(); // or chrome://extensions stays in front, which is never pictured
await until('a first picture', 90, () => server.minutes.length > 0);
let n = 0; const only = (process.argv[3] ?? '12345');
for (const [what, change] of Object.entries(breaks)) {
  n += 1; if (!only.includes(String(n))) continue;
  const bad = '0.1.1.' + n;
  if (what.startsWith('cannot read')) { if (!/newestVersion:/.test(readFileSync(path(good, main), 'utf8'))) { console.log('skipped ' + what); continue; } }
  server.newestVersion = '0.1.2'; const before = server.heartbeats.length; const pics = server.minutes.length;
  await put(good, bad, what.startsWith('cannot read') ? (c) => c.replace(/newestVersion:/g, 'neverSent:') : change);
  await pause(/^cannot/.test(what) ? 630_000 : 130_000);
  const beats = server.heartbeats.slice(before).filter((h: { version: string }) => h.version === bad);
  let left: unknown = 'no worker answers';
  try {
    left = await Promise.race([(async () => { const found = context.serviceWorkers().filter((w: { url(): string }) => w.url().includes(id)); for (const w of found.toReversed()) { const got = await Promise.race([w.evaluate(async () => ({ v: chrome.runtime.getManifest().version, ...(await chrome.storage.session.get(['lifeline', 'updateAsked'])), badge: await chrome.action.getBadgeText({}), title: await chrome.action.getTitle({}) })).catch(() => null), pause(2000)]); if (got) return got; } return 'no worker answers'; })(), pause(8000)]);
  } catch (e) { left = String(e); }
  // What the child's pinned sign says, read from one of our own pages, which works with no worker.
  const own = await context.newPage(); let sign: unknown = 'unread';
  try { await own.goto('chrome-extension://' + id + '/day.html'); sign = await own.evaluate(async () => [await chrome.action.getBadgeText({}), await chrome.action.getTitle({})]); } catch (e) { sign = String(e).slice(0, 80); }
  await own.close(); await page.bringToFront();
  console.log(JSON.stringify({ what, sign, heartbeats: beats.length, failing: beats.at(-1)?.picturesFailing ?? null, pictures: server.minutes.length - pics, left }));
}
const was = server.minutes.length;
await put(better, '0.1.2');
await until('the mended version pictures again, still joined', 100, () => server.minutes.length > was);
console.log('mended: 0.1.2 pictures again without joining, heartbeat says ' + server.heartbeats.at(-1)!.version);
await context.close(); await receiver.stop(); rmSync(work, { recursive: true, force: true });
````
