# 23. Seeing problems before the parents do

23 December 2026. Complete, with the limits marked.

Marks: **PROVEN** (run or read by me today), **DOCUMENTED** (outside source, linked), **GUESS** (nobody has checked). Everything run used pretend Chrome and made-up data on a desktop computer. **No Chromebook, live server or outside service was touched.**

## 1. The answer

Three parts. Each one checks another from outside, on evidence and not on its say-so.

| | Part | What it does |
|---|---|---|
| A | **Count arrivals at home** | Every minute the server hears a laptop must be accounted for by a picture it has stored, or an honest reason. More than ten unaccounted and the page goes red |
| B | **The server proves it can still store** | Each hour it writes 1 MB where pictures go, checks the database, then touches a file |
| C | **One outside watcher, for home only** | Broken but answering: says so. Dead: says nothing, and silence is the alarm |

Server and one small script only. No laptop release, no contract change, no database change. No email about a child or a laptop.

## 2. What is wrong today (PROVEN)

The "With T23.1" column: `patch -p1 < late-T23_1.patch` on the snapshot refuses one of its two hunks in `server/src/laptops.ts` (`laptopViews` has since gained fields). I fitted it by hand: in that function `picturesFailing: row.pictures_failing === 1,` became `picturesFailing: row.pictures_failing === 1 || losing(core, row),`. Its own three tests then passed (19 of 19 with the fault file).

Real extension worker, real family server, pretend Chrome. 120 minutes of use for each fault. Code: the joined 0.1, a snapshot of `leftajar/`. "Red" is what the parent page reads (`picturesFailing`), with the minute it first showed.

| Pictures stop arriving because | Today | With `patches/late-T23_1.patch` | With part A |
|---|---|---|---|
| F1 Laptop cannot read its own store (saving still works) | **nothing** | **nothing** | red at 11 |
| F2 One unreadable saved record blocks the queue | **nothing** | red at 11 | red at 11 |
| F3 Home disk will not take pictures (real `chmod`) | **nothing** | red at 11 | red at 11 |
| F4 Only picture uploads fail (proxy 502) | **nothing** | red at 11 | red at 11 |
| F5 Home refuses every picture | **nothing** | red at 11 | red at 11 |
| F6 Every capture fails | red at 10 | red at 10 | red at 10 |
| F7 Laptop disk full | red at 10 | red at 10 | red at 10 |
| F8 As F4, used 7 minutes then shut, 8 times | **nothing** | red at 10 | red at 11 |

**Today six of the eight raise nothing**, with up to 120 minutes of pictures stuck on the laptop. The built but unjoined T23.1 fixes five. It misses F1 because the laptop sends `waiting: 0` when it cannot count its own store (`extension/src/send.ts`, `.catch(() => 0)`), and T23.1 trusts that number. How likely F1 is on a real laptop is a GUESS. A one-line laptop change would probably close it for T23.1 too (GUESS, not run), but needs a release.

Healthy runs, where red must never show:

| Run | Today | With T23.1 | With part A |
|---|---|---|---|
| H1 homework | quiet | quiet | quiet |
| H2 an hour on a help site | quiet | quiet | quiet |
| H3 help and homework turn about | quiet | quiet | quiet |
| H4 locked for an hour | quiet | quiet | quiet |
| H5 three hours away from home, then back | quiet | quiet | quiet |
| H6 away, lid shut overnight, opened at home | quiet | quiet | quiet |
| H7 home server restarts halfway | quiet | quiet | quiet |
| H8 three hours away, then every other picture send fails | quiet | quiet | quiet |
| H9 ten hours on a help site | not run | not run | quiet |
| H10 five hours locked, worker stopped before every minute | not run | not run | quiet |
| H11 five hours with only an Android app in front | not run | not run | quiet |
| H12 forty 3 minute sessions on a help site, lid shut between | not run | not run | quiet |
| H13 three hours each on help, locked and Android, one gap send in five fails | not run | not run | quiet, all three |
| H14 three hours of homework, one picture send in five fails | not run | not run | quiet |

My first version of part A (count up, clear on any honest minute heard of) **missed F8**, which T23.1 catches: the "not in use" gap for a night's sleep paid off the day's losses. My second repaid one minute per gap, so (by reading, not run) a gap that failed to send was never repaid. The rule below repays by time span.

## 3. Exact behaviour

### A. Arrivals (`server/src/arriving.ts`)

1. A heartbeat means one minute awake. Count at most one in 50 seconds, by the server's clock.
2. A **stored** picture clears the count.
3. A "not pictured", "not in use" or "other app" gap clears the minutes **inside its own span**, however late it comes. "Did not work" and "lost" gaps clear nothing.
4. More than 10 unaccounted: `picturesFailing`. The page shows its existing red words. Only a stored picture takes it back.
5. A shut or offline laptop sends no heartbeat, so it can never add to the count.
6. After a server restart a red line stays red. A part count below 11 is forgotten and starts again.

**Help sites.** A help visit reaches the server as "not pictured", the same as a bank or a new tab. The three honest reasons give the same output, minute for minute, over 90 mixed minutes (PROVEN, `arriving.test.ts`). Nothing is added, logged or emailed for them.

### B. Proof of storage (`server/src/well.ts`)

At start and after each hourly clean-up: write and sync 1 MB in `pictures/`, run `PRAGMA quick_check`, then write `well`, then delete the probe. Any failure leaves `well` old. `/health` is not changed, so a bad disk never causes a restart loop.

This differs from Part A of the reliability plan, which writes a few bytes to the data folder. **With the picture folder refusing writes, that version stays fresh while `/health` says ok and every picture is refused** (PROVEN, `well.test.ts`, its calls copied).

### C. The watcher (`deploy/leftajar-watch.sh`)

Hourly on the machine that holds the pictures, with a systemd timer (units not shown here).

| State | Sends (PROVEN with pretend `curl`, `openssl`, `df`, `timedatectl`; real `find`) |
|---|---|
| All sound | one "well" ping |
| Server answers, `well` over 130 minutes old or missing | `/fail` |
| Server does not answer; certificate under 10 days; disk 90% full; clock unsynchronised | nothing |

- `DATA` is a setting: the folder on that machine which holds the server's data (`deploy/family.yaml` uses `/var/lib/leftajar`, PROVEN by reading). A wrong path here sends `/fail` at once instead of staying quiet.
- A power cut does not send `/fail`: the server proves itself before it listens.
- Healthchecks.io: free plan, 20 checks ([pricing](https://healthchecks.io/pricing/), DOCUMENTED, 23 December 2026). Alerts go out when a check enters "Down" ([docs](https://healthchecks.io/docs/), DOCUMENTED, same day). `/fail` is meant to shorten the wait ([API](https://healthchecks.io/docs/http_api/), DOCUMENTED); how fast the email comes is a GUESS. Its source returns no grace start for a "new" check ([models.py](https://github.com/healthchecks/healthchecks/blob/master/hc/api/models.py), read in part), so **I guess a watcher that never once pinged never alarms.** The install drill below covers it.
- Period 1 hour, grace 11 hours. Each parent's address. A parent must say yes and open the account.

## 4. Every link, and how soon

| What fails | Who notices | Parent learns by | Within | Not caught |
|---|---|---|---|---|
| Capture, laptop store, upload, or server refusing | A | Red line | 11 to 12 minutes of use, **when they look** | Under 11 minutes of use. One picture in ten getting through |
| Picture folder or database broken, home answering | B and C; A too if heartbeats still save | Email; red line if a laptop is in use | Red as above. `/fail` 1 h 10 to 3 h 20 after the fault (sum of timers, not run) | A fault that comes and goes within the hour |
| Hourly deletion stops (the 7-day promise) | B, C | Email | As above. No proof follows a failed clean-up (PROVEN by reading, not run) | |
| Machine, cluster, router or line dead | C by silence | Email | About 11 to 12 hours (timer settings, not run) | A parent who looks sooner sees "Cannot reach home" first |
| Certificate near its end, disk 90% full, clock unsynchronised | C by silence | Email | About 12 hours | Which of them it is |
| Parent page cannot reach home | Page (built, T9.1) | Red line | 20 to 40 seconds (its own proof, not mine) | |
| Laptop silent: extension gone or dead, signed out, another account, token refused | **Nothing automatic** | "Last heard from", a sentence after 2 days, the weekly look on the laptop | Days | All of it. Silence looks like a shut lid |
| Every minute wrongly reported as an honest gap, or pictures black or frozen | **Nothing** here (the laptop's own "blind" count covers one case) | Looking at the pictures | | All of it |
| Watcher stops | C's own silence | Email | About 12 hours | A watcher that never started (see above) |
| The outside service or the email fails | **Nothing** | Each term's drill | A term | |

## 5. Cost

| | |
|---|---|
| Money | £0. No new machine |
| Code | Two new server files (73 lines with comments), 16 lines added elsewhere, a 14 line script |
| Running | One small list per laptop in memory. 1 MB written and deleted each hour, 24 MB a day |
| Replaces | `late-T23_1.patch` (do not apply both) and the reliability plan's Parts A and B. **T23.1 is better in one case:** it keeps its state in the database. Mine does not, so a server restarting more often than every 11 minutes of use would never turn red by part A, and each start writes a fresh `well`, so the watcher stays content (by reading, not run) |
| Parent's time | Ten minutes for the account, then the drill |

## 6. How to prove it

On a copy of `leftajar/`, save the patch in section 9 and the four test files, then:

```sh
git apply part.patch
npx vitest run extension/test/faults.test.ts server --maxWorkers=1 --testTimeout=120000
node scripts/typecheck.mjs server
sh deploy/leftajar-watch.test.sh
```

The fault file prints `ROW` lines and asserts little: read them. For the "Today" column run it before applying.

**What I ran (PROVEN).**

| Run | Result |
|---|---|
| Fault file and whole server suite on the patched copy (`--testTimeout=120000`) | All 8 faults red, all 16 healthy rows quiet. 135 of 136 tests passed. The one failure was a wrong expectation in my own new test |
| `arriving.test.ts` and `well.test.ts` after mending that test (product code unchanged) | 9 of 9 passed |
| Typecheck, server | both configs ok |
| Watcher script against stubs | 8 of 8 as in the table in 3C |

An earlier run on a heavily loaded computer with the usual 15 second limit timed out two sign-in tests in `access.test.ts`. They passed in the run with the longer limit. Extension, parent and contract suites were not run: their product code is untouched. No browser was run.

**Still unproven, with the drill that would prove it.** Do these on the test machine and the real server before a real child:

| Drill | Pass |
|---|---|
| On a test Chromebook, block `/api/sendMinute` at home for 15 minutes of use | Red within 12 minutes, gone after the next picture |
| Same, then an hour on Childline with nothing broken | Nothing |
| Install the watcher. **See the check turn "up"** | It left "new" |
| Make `pictures/` read-only on a throwaway copy | A real "down" email to each parent |
| Stop the watcher's timer for 13 hours | One "down", then one "up" |
| Run the script by hand on a Linux host | `df --output`, `timedatectl` and the certificate line work |

## 7. What it gives up

- **It does not reach out about a laptop.** The red line waits to be looked at. That follows the judged "no email about pictures". If a parent wants one, a second check could be failed when a red line is a day old; not built.
- **It cannot see a laptop that has gone quiet.** A network witness (the router seeing the laptop) would, but it adds credentials and presence tracking and is unproven on a sleeping Chromebook (GUESS). Not worth it for 0.1.
- **Red stays up after a mend until a picture lands**, even if the child only visits unpictured pages meanwhile.
- **A breakage of `/api/sendGaps` alone** shows red only in stretches with nothing pictured.
- **A restart forgets a part count.** See "Replaces" above.
- **The 5 and 30 second margins round a gap** in `arriving.ts` have never met a real Chrome's timing (GUESS).
- **I did not check that the free plan allows an 11 hour grace** (GUESS; the reliability plan says a check may wait up to 365 days).
- The red line's words say "Try restarting the laptop", which is wrong advice for a fault at home. Suggest adding "If it stays, the fault may be at home." Not built.
- The server's own words about a failed probe go only to its log.
- The child's sign still says pictures are on when only the server knows they are not.

## 8. Not worth doing

Dashboards, metrics or log shipping. A UPS. An email for a quiet laptop or a long run of gaps (a shut lid and a Childline visit both look like that). Any "all is well" tick. A probe that restarts the server: a bad disk would then loop.

## 9. The patch

Applies to the snapshot above. `git apply --check` is clean on an unchanged copy, and `patch -p1 --dry-run` is clean on a later copy of `leftajar/` (PROVEN).

```diff
diff --git a/deploy/leftajar-watch.sh b/deploy/leftajar-watch.sh
new file mode 100644
--- /dev/null
+++ b/deploy/leftajar-watch.sh
@@ -0,0 +1,14 @@
+#!/bin/sh
+# Run by a timer on the machine that holds the pictures. It tells an outside service "all well", "broken", or nothing.
+# Silence is the alarm for a dead machine or line. /fail is only for a server that answers and cannot prove itself.
+set -eu
+. "${WATCH_ENV:-/etc/leftajar-watch.env}" # HOST, PING and DATA (the folder on this machine that the server sees as /data)
+say() { curl -fsS -m 20 -o /dev/null "$1"; }
+
+test "$(curl -fsS -m 20 "https://$HOST/health")" = ok
+# It answers, so two hours without a proof is a fault that will not mend itself. After a power cut it proves itself before it answers.
+if test -z "$(find "$DATA/well" -mmin -130 2>/dev/null)"; then say "$PING/fail"; exit 1; fi
+echo | openssl s_client -connect "$HOST:443" -servername "$HOST" 2>/dev/null | openssl x509 -noout -checkend 864000 >/dev/null
+test "$(df --output=pcent "$DATA" | tail -1 | tr -dc 0-9)" -lt 90
+test "$(timedatectl show -p NTPSynchronized --value)" = yes
+say "$PING"
diff --git a/server/src/arriving.ts b/server/src/arriving.ts
new file mode 100644
--- /dev/null
+++ b/server/src/arriving.ts
@@ -0,0 +1,50 @@
+import type { GapReason } from '@leftajar/contract';
+import type { Core } from './core.ts';
+import { get } from './db.ts';
+
+/** Minutes awake with no picture and no plain reason for none. One more and the pictures are not arriving. */
+const most = 10;
+/** A laptop just woken calls twice in a few seconds. That is one minute awake, not two. */
+const sameMinuteMs = 50_000;
+/** A laptop's clock may be 2 seconds out, and it calls a little after its minute begins. */
+const early = 5000;
+const late = 30_000;
+/** Honest reasons for no picture. All three count the same, so this can never tell which page a child was on. */
+const honest: ReadonlySet<GapReason> = new Set(['not-in-use', 'not-pictured', 'other-app']);
+
+/** `due`: when, by our clock, we heard each minute that nothing has yet accounted for. */
+export type Owed = { due: number[]; counted: number };
+
+/** Kept in memory. After a restart it carries on from what we last said, so an alarm does not clear itself. */
+function owed(core: Core, laptopId: string): Owed {
+  let line = core.owed.get(laptopId);
+  if (!line) {
+    const row = get<{ pictures_failing: number }>(core.db, 'SELECT pictures_failing FROM laptops WHERE id = ?', laptopId);
+    core.owed.set(laptopId, line = { due: row?.pictures_failing ? Array<number>(most + 1).fill(0) : [], counted: 0 });
+  }
+  return line;
+}
+
+/** One heartbeat is one minute awake. Our clock only: the laptop's may be wrong. True when it is time to say so. */
+export function awake(core: Core, laptopId: string): boolean {
+  const line = owed(core, laptopId);
+  const now = core.now();
+  // Either way round, or a clock put back at home would stop the count.
+  if (Math.abs(now - line.counted) >= sameMinuteMs) {
+    line.counted = now;
+    if (line.due.length <= most) line.due.push(now);
+  }
+  return line.due.length > most;
+}
+
+/** Only a picture on our disk takes an alarm back. */
+export const arrived = (core: Core, laptopId: string): void => { owed(core, laptopId).due = []; };
+
+/**
+ * An honest gap accounts for the minutes inside it, however late it comes: one that could not be sent is covered when it
+ * comes again, grown. A night's sleep accounts for none of the minutes before it.
+ */
+export function explained(core: Core, laptopId: string, reason: GapReason, from: number, to: number): void {
+  const line = owed(core, laptopId);
+  if (line.due.length <= most && honest.has(reason)) line.due = line.due.filter((at) => at < from - early || at > to + late);
+}
diff --git a/server/src/core.ts b/server/src/core.ts
--- a/server/src/core.ts
+++ b/server/src/core.ts
@@ -1,2 +1,3 @@
+import type { Owed } from './arriving.ts';
 import type { Db } from './db.ts';
 import { run } from './db.ts';
@@ -9,4 +10,6 @@ export type Core = {
   /** Looks already written down, and when. Lost at a restart, which only means one line more. */
   looks: Map<string, number>;
+  /** See arriving.ts. */
+  owed: Map<string, Owed>;
 };
 
diff --git a/server/src/family-main.ts b/server/src/family-main.ts
--- a/server/src/family-main.ts
+++ b/server/src/family-main.ts
@@ -16,5 +16,5 @@ const family = await openFamily({
 });
 const hourly = setInterval(() => {
-  family.cleanUp().catch((error: unknown) => { logProblem('Old pictures were NOT all deleted. Trying again in an hour'); logError(error); });
+  family.cleanUp().catch((error: unknown) => { logProblem('The hourly job did not finish. Old pictures may NOT all be deleted. Trying again in an hour'); logError(error); });
 }, 3_600_000);
 serve('Family server', listen, family.fetch, async () => { clearInterval(hourly); await family.close(); });
diff --git a/server/src/family.ts b/server/src/family.ts
--- a/server/src/family.ts
+++ b/server/src/family.ts
@@ -11,4 +11,5 @@ import { loadParentPage } from './parent-page.ts';
 import { watchChannel } from './release.ts';
 import { checkKey, createSeal } from './seal.ts';
+import { prove } from './well.ts';
 import { identifyParent } from './sign-in.ts';
 
@@ -41,5 +42,5 @@ export async function openFamily(options: {
   mkdirSync(pictureDir, { recursive: true, mode: 0o700 });
   const db = openDatabase(join(dataDir, databaseFile));
-  const core: Core = { db, household: options.household, seal: createSeal(options.pictureKey), pictureDir, now: options.now ?? Date.now, looks: new Map() };
+  const core: Core = { db, household: options.household, seal: createSeal(options.pictureKey), pictureDir, now: options.now ?? Date.now, looks: new Map(), owed: new Map() };
   try {
     chmodSync(join(dataDir, databaseFile), 0o600);
@@ -50,4 +51,6 @@ export async function openFamily(options: {
     throw error;
   }
+  // A disk that will not take pictures must not stop a parent seeing those it has. The watcher finds no "well".
+  try { prove(core, dataDir); } catch (error) { onInternalError(error); }
 
   const channels = new Set(core.household.children.map((c) => c.updates));
@@ -86,5 +89,5 @@ export async function openFamily(options: {
   return {
     fetch: (request) => track(answer(request)),
-    cleanUp: () => track(cleanUp(core, strayAgeMs)),
+    cleanUp: () => track(cleanUp(core, strayAgeMs).then(() => { prove(core, dataDir); })),
     async close() {
       await Promise.allSettled(running);
diff --git a/server/src/laptops.ts b/server/src/laptops.ts
--- a/server/src/laptops.ts
+++ b/server/src/laptops.ts
@@ -3,4 +3,5 @@ import { iso, minuteMs, record, type Core, type Who } from './core.ts';
 import { all, get, run, transaction } from './db.ts';
 import { hash, newCode, newToken } from './secrets.ts';
+import { awake } from './arriving.ts';
 
 const codeLifeMs = 10 * minuteMs;
@@ -73,6 +74,8 @@ export function identifyLaptop(core: Core, request: Request): Laptop | null {
 
 export function heardFrom(core: Core, laptop: Laptop, beat: Input<'heartbeat'>): void {
+  // Always counted, whatever the laptop says of itself.
+  const missing = awake(core, laptop.deviceId);
   run(core.db, 'UPDATE laptops SET last_heard_at = ?, version = ?, waiting = ?, pictures_failing = ? WHERE id = ?',
-    core.now(), beat.version, beat.waiting, beat.picturesFailing ? 1 : 0, laptop.deviceId);
+    core.now(), beat.version, beat.waiting, beat.picturesFailing || missing ? 1 : 0, laptop.deviceId);
   if (beat.chrome) run(core.db, 'UPDATE laptops SET chrome = ?, chrome_since = ? WHERE id = ? AND chrome IS NOT ?', beat.chrome, core.now(), laptop.deviceId, beat.chrome);
 }
diff --git a/server/src/minutes.ts b/server/src/minutes.ts
--- a/server/src/minutes.ts
+++ b/server/src/minutes.ts
@@ -3,4 +3,5 @@ import { dayMs, iso, keptSince, minuteMs, type Core } from './core.ts';
 import { get, run, transaction } from './db.ts';
 import { removePictures, syncNames, writePicture } from './picture-files.ts';
+import { arrived, explained } from './arriving.ts';
 
 /** Twice the minutes in a day: room to catch up after a weekend away, not to fill the disk. */
@@ -44,4 +45,5 @@ export async function saveMinute(core: Core, laptop: Laptop, minute: MinuteUploa
     await syncNames(core);
     kept = transaction(core.db, () => insert(core, laptop, minute.id, at, sealed, files));
+    if (kept) arrived(core, laptop.deviceId);
   } finally {
     if (!kept) await removePictures(core, written);
@@ -95,4 +97,5 @@ export function saveGaps(core: Core, laptop: Laptop, gaps: readonly Gap[]): void
       const to = Math.min(Date.parse(gap.to), core.now() + clockSlackMs);
       if (to <= from || to <= keptSince(core)) continue;
+      explained(core, laptop.deviceId, gap.reason, from, to);
       if (run(core.db, 'UPDATE gaps SET to_at = MAX(to_at, ?) WHERE laptop_id = ? AND id = ?', to, laptop.deviceId, gap.id) > 0 || held >= mostGaps) continue;
       held += run(core.db, 'INSERT INTO gaps (laptop_id, id, child_id, from_at, to_at, reason) VALUES (?, ?, ?, ?, ?, ?)',
diff --git a/server/src/well.ts b/server/src/well.ts
new file mode 100644
--- /dev/null
+++ b/server/src/well.ts
@@ -0,0 +1,23 @@
+import { closeSync, fsyncSync, openSync, rmSync, writeFileSync } from 'node:fs';
+import { join } from 'node:path';
+import { iso, type Core } from './core.ts';
+import { get } from './db.ts';
+
+/**
+ * For the watcher on the machine, which looks only at how old the file "well" is. It is written only when the disk has
+ * just taken something as big as a minute of pictures, where pictures go, and the database reads as sound.
+ */
+export function prove(core: Core, dataDir: string): void {
+  const probe = join(core.pictureDir, 'probe');
+  try {
+    keep(probe, new Uint8Array(1_000_000));
+    const { quick_check: said } = get<{ quick_check: string }>(core.db, 'PRAGMA quick_check(1)')!;
+    if (said !== 'ok') throw new Error('The database is damaged');
+    keep(join(dataDir, 'well'), iso(core.now()));
+  } finally { rmSync(probe, { force: true }); }
+}
+
+function keep(path: string, what: Uint8Array | string): void {
+  const file = openSync(path, 'w', 0o600);
+  try { writeFileSync(file, what); fsyncSync(file); } finally { closeSync(file); }
+}
```

## 10. The tests

<details><summary>extension/test/faults.test.ts</summary>

```ts
import { randomBytes, randomUUID } from 'node:crypto';
import { chmodSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '@leftajar/contract';
import { expect, it, onTestFinished } from 'vitest';
import { hashPassphrase, openFamily } from '../../server/src/index.ts';
import { help, homework, Laptop } from './laptop.ts';

// Real extension worker, real family server, pretend Chrome. What is read is what the parent page reads.
const jpeg = '/9j/4AAQ';
const passphrase = randomUUID();
const passphraseHash = await hashPassphrase(passphrase);
const out = (line: string): void => { process.stdout.write('ROW ' + line + '\n'); };

async function world() {
  const dataDir = mkdtempSync(join(tmpdir(), 'leftajar-fault-'));
  const key = randomBytes(32);
  const l = new Laptop();
  l.chrome.capture = async () => jpeg;
  l.shrink = async () => jpeg;
  const open = () => openFamily({
    dataDir, releaseDir: dataDir, parentDir: null, pictureKey: key, now: () => l.time,
    household: { timeZone: 'Europe/London', keptDays: 7, parents: [{ name: 'Alex', passphraseHash }], children: [{ childId: 'juniper', name: 'Juniper', updates: 'trial' }] },
    onInternalError: () => undefined, onProblem: () => undefined,
  });
  let family = await open();
  const net = { broken: null as null | ((path: string) => Response | null) };
  Object.assign(l.server, { fetch: async (request: Request) => net.broken?.(new URL(request.url).pathname) ?? family.fetch(request) });
  onTestFinished(async () => { await l.worker.settled(); await family.close(); chmodSync(join(dataDir, 'pictures'), 0o700); rmSync(dataDir, { recursive: true, force: true }); });
  let cookie = '';
  const parent = createClient({ origin: 'https://home.example', token: null, fetch: async (request) => {
    request.headers.set('cookie', cookie);
    const reply = await family.fetch(request);
    cookie ||= reply.headers.get('set-cookie')?.split(';')[0] ?? '';
    return reply;
  } });
  await parent('signIn', { name: 'Alex', passphrase });
  const { code } = await parent('makePairingCode', { childId: 'juniper' });
  l.boot();
  const tab = l.chrome.open(homework);
  expect(await l.chrome.join({ code })).toEqual({ ok: true });
  await l.pass(5);

  let minutes = 0;
  let first: number | null = null;
  let red = false;
  const look = async (): Promise<void> => {
    const view = (await parent('overview', {})).children[0]!.laptops[0]!;
    red = view.picturesFailing;
    if (red && first === null) first = minutes;
  };
  /** Awake for so many minutes, the parent page read after each. */
  const use = async (n: number, each?: (i: number) => void): Promise<void> => {
    for (let i = 0; i < n; i += 1) { each?.(i); await l.pass(1); minutes += 1; await look(); }
  };
  return {
    l, tab, dataDir, net, use, look,
    restart: async () => { await family.close(); family = await open(); },
    reset: () => { minutes = 0; first = null; },
    result: () => ({ first, red, waiting: l.shelf.minutes.size }),
  };
}
type World = Awaited<ReturnType<typeof world>>;
const stored = async (w: World): Promise<number> => w.l.shelf.minutes.size;
const throws = async (): Promise<never> => { throw new Error('UnknownError: the database cannot be read'); };
const bad = (status: number, code: string) => Response.json({ error: { code, message: 'x' } }, { status });

const faults: [string, (w: World) => Promise<void>][] = [
  ['F1 laptop cannot read its own store (saving still works)', async (w) => { Object.assign(w.l.shelf, { count: throws, gaps: throws, nextMinute: throws }); await w.use(120); }],
  ['F2 one unreadable saved record blocks the queue', async (w) => { Object.assign(w.l.shelf, { nextMinute: throws }); await w.use(120); }],
  ['F3 the home disk will not take pictures (real chmod)', async (w) => { chmodSync(join(w.dataDir, 'pictures'), 0o500); await w.use(120); }],
  ['F4 only picture uploads fail on the way (proxy 502)', async (w) => { w.net.broken = (p) => (p === '/api/sendMinute' ? new Response('bad gateway', { status: 502 }) : null); await w.use(120); }],
  ['F5 home refuses every picture as bad-request', async (w) => { w.net.broken = (p) => (p === '/api/sendMinute' ? bad(400, 'bad-request') : null); await w.use(120); }],
  ['F6 every capture fails', async (w) => { w.l.chrome.capture = throws; await w.use(120); }],
  ['F7 laptop disk full', async (w) => { w.l.shelf.full = true; await w.use(120); }],
  ['F8 as F4, laptop used 7 minutes then shut, 8 times', async (w) => {
    w.net.broken = (p) => (p === '/api/sendMinute' ? new Response('bad gateway', { status: 502 }) : null);
    for (let i = 0; i < 8; i += 1) { await w.use(7); await w.l.sleep(60); }
  }],
];
const healthy: [string, (w: World) => Promise<void>][] = [
  ['H1 homework', async (w) => { await w.use(60); }],
  ['H2 an hour on a help site', async (w) => { w.tab.url = help; await w.use(60); }],
  ['H3 help and homework turn about', async (w) => { await w.use(60, (i) => { w.tab.url = i % 3 ? help : homework; }); }],
  ['H4 locked for an hour', async (w) => { w.l.chrome.idle = 'locked'; await w.use(60); }],
  ['H5 three hours away from home, then back', async (w) => { w.l.online = false; await w.use(180); w.l.online = true; await w.use(30); }],
  ['H6 away, lid shut overnight, opened at home', async (w) => { w.l.online = false; await w.use(40); await w.l.sleep(600); w.l.online = true; await w.use(30); }],
  ['H7 home server restarts halfway', async (w) => { await w.use(20); await w.restart(); await w.use(20); }],
  ['H8 away 3 hours then a slow line, one call in two fails', async (w) => {
    w.l.online = false; await w.use(180); w.l.online = true;
    let n = 0; w.net.broken = (p) => (p === '/api/sendMinute' && (n += 1) % 2 ? new Response('slow', { status: 503 }) : null);
    await w.use(40);
  }],
  ['H9 ten hours on a help site', async (w) => { w.tab.url = help; await w.use(600); }],
  ['H10 five hours locked, the worker stopped before every minute', async (w) => { w.l.chrome.idle = 'locked'; for (let i = 0; i < 300; i += 1) { await w.l.pass(1, { kill: true }); await w.look(); } }],
  ['H11 five hours with only an Android app in front', async (w) => { w.l.chrome.focus(null); w.l.chrome.windows.forEach((x) => { x.state = 'minimized'; }); await w.use(300); }],
  ['H12 forty short sessions on a help site, lid shut between', async (w) => { w.tab.url = help; for (let i = 0; i < 40; i += 1) { await w.use(3); await w.l.sleep(45); await w.look(); } }],
  ...([['help site', (w: World) => { w.tab.url = help; }], ['locked', (w: World) => { w.l.chrome.idle = 'locked'; }],
    ['Android app in front', (w: World) => { w.l.chrome.focus(null); w.l.chrome.windows.forEach((x) => { x.state = 'minimized'; }); }]] as const).map(
    ([what, set]): [string, (w: World) => Promise<void>] => ['H13 three hours, ' + what + ', one send of gaps in five fails', async (w) => {
      set(w); let n = 0; w.net.broken = (p) => (p === '/api/sendGaps' && (n += 1) % 5 === 0 ? new Response('no', { status: 503 }) : null); await w.use(180); }]),
  ['H14 homework, one picture send in five fails', async (w) => { let n = 0; w.net.broken = (p) => (p === '/api/sendMinute' && (n += 1) % 5 === 0 ? new Response('no', { status: 503 }) : null); await w.use(180); }],
];

it.each(faults)('%s', async (name, run) => {
  const w = await world();
  await run(w);
  out(JSON.stringify({ kind: 'fault', name, ...w.result(), stored: await stored(w) }));
}, 120_000);
it.each(healthy)('%s', async (name, run) => {
  const w = await world();
  await run(w);
  out(JSON.stringify({ kind: 'healthy', name, ...w.result() }));
}, 120_000);
```
</details>

<details><summary>server/test/arriving.test.ts</summary>

```ts
import type { Gap } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { beat, gap, minute, minuteAt, setUp, start } from './helpers.ts';

async function watched() {
  const world = await setUp();
  const child = await world.laptop();
  const { call } = await world.parent();
  let at = 0;
  return {
    ...world, child,
    alarm: async () => (await call('overview', {})).children[0]!.laptops[0]!.picturesFailing,
    /** One minute awake, as the laptop does it: it calls, then sends what it has. Says what the parent then sees. */
    async awake(what: 'picture' | 'nothing' | Gap['reason'] = 'nothing', waiting = 0) {
      const from = start + at * minute;
      at += 1;
      world.clock.now = from;
      await child.call('heartbeat', beat({ waiting }));
      if (what === 'picture') await child.call('sendMinute', minuteAt(from));
      else if (what !== 'nothing') await child.call('sendGaps', { gaps: [gap(from, from + minute, what)] });
      return this.alarm();
    },
  };
}
const times = async <T>(n: number, job: () => Promise<T>): Promise<T[]> => { const all: T[] = []; for (let i = 0; i < n; i += 1) all.push(await job()); return all; };

test('heard for ten minutes with nothing to show is fine, the eleventh is not, and only a picture takes it back', async () => {
  const w = await watched();
  expect(await times(10, () => w.awake())).not.toContain(true);
  expect(await w.awake()).toBe(true);
  expect(await times(3, () => w.awake('not-pictured'))).toEqual([true, true, true]);
  await w.awake('picture');
  expect(await w.awake('picture')).toBe(false);
});

test('which honest reason it was makes no difference to what a parent sees', async () => {
  const seen = async (reason: Gap['reason']) => {
    const w = await watched();
    const out: boolean[] = [];
    for (let i = 0; i < 30; i += 1) out.push(await w.awake(i % 7 < 4 ? 'picture' : reason));
    for (let i = 0; i < 30; i += 1) out.push(await w.awake(i % 2 ? reason : 'nothing'));
    for (let i = 0; i < 30; i += 1) out.push(await w.awake(reason));
    return out.join();
  };
  const hidden = await seen('not-pictured');
  expect(await seen('not-in-use')).toBe(hidden);
  expect(await seen('other-app')).toBe(hidden);
  // Pictures and honest minutes: never. Half the minutes lost after that: yes, and help pages do not take it back.
  expect(hidden.split(',').slice(0, 30)).not.toContain('true');
  expect(hidden.split(',').slice(60)).not.toContain('false');
}, 60_000);

test('a day of honest minutes raises nothing, and a night asleep pays for none of the minutes before it', async () => {
  const w = await watched();
  expect(await times(300, () => w.awake('not-pictured'))).not.toContain(true);
  await times(9, () => w.awake());
  w.clock.now += 600 * minute;
  await w.child.call('heartbeat', beat());
  // As the laptop sends it: from after the last minute it took, up to now.
  await w.child.call('sendGaps', { gaps: [gap(w.clock.now - 599 * minute, w.clock.now)] });
  // Nine lost before the night. The night paid for its own waking minute and no more, so two more are one too many.
  const after: boolean[] = [await w.alarm()];
  for (let i = 0; i < 2; i += 1) { w.clock.now += minute; await w.child.call('heartbeat', beat()); after.push(await w.alarm()); }
  expect(after).toEqual([false, false, true]);
}, 60_000);

test('lost pictures count, whatever the laptop says is waiting', async () => {
  const w = await watched();
  expect(await times(10, () => w.awake('failed'))).not.toContain(true);
  expect(await w.awake('no-room')).toBe(true);
});

test('two calls seconds apart are one minute awake, and a shut lid is none', async () => {
  const w = await watched();
  await times(9, () => w.awake());
  for (let i = 0; i < 20; i += 1) { w.clock.now += 2000; await w.child.call('heartbeat', beat()); }
  expect(await w.alarm()).toBe(false);
  w.clock.now += 20 * 3_600_000;
  expect(await w.alarm()).toBe(false);
  await w.child.call('heartbeat', beat());
  expect(await w.alarm()).toBe(false);
});

test('a restart of the server does not take an alarm back', async () => {
  const w = await watched();
  await times(12, () => w.awake());
  await w.close();
  const again = await setUp({ dataDir: w.dataDir, key: w.key, at: w.clock.now + minute });
  const { call } = await again.parent();
  await again.as(w.child.token)('heartbeat', beat());
  expect((await call('overview', {})).children[0]!.laptops[0]!.picturesFailing).toBe(true);
});
```
</details>

<details><summary>server/test/well.test.ts</summary>

```ts
import { closeSync, chmodSync, existsSync, fsyncSync, openSync, readFileSync, statSync, utimesSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, onTestFinished, test } from 'vitest';
import { openFamily } from '../src/index.ts';
import { household, minuteAt, setUp, start } from './helpers.ts';

const longAgo = new Date('2026-01-01T00:00:00Z');
const age = (dataDir: string): number => statSync(join(dataDir, 'well')).mtimeMs;
const refusing = (dataDir: string): void => {
  chmodSync(join(dataDir, 'pictures'), 0o500);
  onTestFinished(() => { chmodSync(join(dataDir, 'pictures'), 0o700); });
};

test('a sound server writes "well" at start and after the hourly job, and leaves no probe behind', async () => {
  const { dataDir, family } = await setUp();
  utimesSync(join(dataDir, 'well'), longAgo, longAgo);
  await family.cleanUp();
  expect(age(dataDir)).toBeGreaterThan(longAgo.getTime());
  expect(existsSync(join(dataDir, 'pictures', 'probe'))).toBe(false);
});

test('the picture folder refuses pictures: /health still says ok, the version from reliability-week stays fresh, ours goes stale', async () => {
  const { dataDir, family, laptop, onInternalError } = await setUp();
  const child = await laptop();
  refusing(dataDir);
  await expect(child.call('sendMinute', minuteAt(start))).rejects.toMatchObject({ code: 'internal' });
  onInternalError.mockClear();
  expect(await (await family.fetch(new Request('https://home.example/health'))).text()).toBe('ok');

  // The reliability plan's Part A: the same calls, after the same hourly job.
  const db = new DatabaseSync(join(dataDir, 'leftajar.sqlite'));
  const said = (db.prepare('PRAGMA quick_check(1)').get() as { quick_check: string }).quick_check;
  db.close();
  utimesSync(join(dataDir, 'well'), longAgo, longAgo);
  if (said === 'ok') {
    const file = openSync(join(dataDir, 'well'), 'w', 0o600);
    try { writeSync(file, new Date().toISOString()); fsyncSync(file); } finally { closeSync(file); }
  }
  expect([said, age(dataDir) > longAgo.getTime()]).toEqual(['ok', true]);

  utimesSync(join(dataDir, 'well'), longAgo, longAgo);
  await expect(family.cleanUp()).rejects.toThrow(/EACCES/);
  expect(age(dataDir)).toBe(longAgo.getTime());
});

test('a damaged page in the database: no new "well"', async () => {
  const { dataDir, key, laptop, close } = await setUp();
  await (await laptop()).call('sendMinute', minuteAt(start));
  await close();
  const path = join(dataDir, 'leftajar.sqlite');
  const db = new DatabaseSync(path);
  const { rootpage } = db.prepare("SELECT rootpage FROM sqlite_schema WHERE name = 'record'").get() as { rootpage: number };
  const { page_size: size } = db.prepare('PRAGMA page_size').get() as { page_size: number };
  db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  db.close();
  const file = openSync(path, 'r+');
  writeSync(file, new Uint8Array(size).fill(0x5a), 0, size, (rootpage - 1) * size);
  closeSync(file);
  utimesSync(join(dataDir, 'well'), longAgo, longAgo);
  const said: string[] = [];
  const opened = await openFamily({ dataDir, releaseDir: dataDir, parentDir: null, household, pictureKey: key, now: () => start,
    onInternalError: (error) => { said.push(String(error)); }, onProblem: () => undefined }).catch((error: unknown) => { said.push(String(error)); return null; });
  await opened?.close();
  expect(age(dataDir)).toBe(longAgo.getTime());
  expect(said.join()).toMatch(/damaged|malformed/);
  expect(readFileSync(path).length).toBeGreaterThan(0);
});
```
</details>

<details><summary>deploy/leftajar-watch.test.sh</summary>

```sh
#!/bin/sh
# Pretend curl, openssl, df and timedatectl. find and the script are real. Each line: what is broken, then what was sent out.
here=$(cd "$(dirname "$0")" && pwd)
t=$(mktemp -d); mkdir "$t/bin" "$t/data"
cat > "$t/bin/curl" <<'E'
#!/bin/sh
for a; do last=$a; done
case $last in
  */health) test "$HEALTH" = down && exit 7; printf ok ;;
  *) echo "$last" >> "$SENT" ;;
esac
E
printf '#!/bin/sh\ncase $1 in s_client) echo cert ;; x509) cat >/dev/null; test "$CERT" != old ;; esac\n' > "$t/bin/openssl"
printf '#!/bin/sh\necho Use%%; echo "  ${FULL:-40}%%"\n' > "$t/bin/df"
printf '#!/bin/sh\necho "${NTP:-yes}"\n' > "$t/bin/timedatectl"
chmod +x "$t"/bin/*
printf 'HOST=home.example\nPING=https://ping.example/abc\nDATA=%s\n' "$t/data" > "$t/env"
run() { # name, well (fresh|old|none), more variables
  name=$1; well=$2; shift 2; rm -f "$t/data/well" "$t/sent"; : > "$t/sent"
  test "$well" != none && : > "$t/data/well"
  test "$well" = old && touch -t 202601010000 "$t/data/well"
  env PATH="$t/bin:$PATH" WATCH_ENV="$t/env" SENT="$t/sent" "$@" sh "$here/leftajar-watch.sh" >/dev/null 2>&1; code=$?
  printf '%-38s exit %s  sent: %s\n' "$name" "$code" "$(sed 's|https://ping.example/abc|PING|' "$t/sent" | tr '\n' ' ')"
}
run 'all sound' fresh
run 'server does not answer' fresh HEALTH=down
run 'server does not answer, old proof' old HEALTH=down
run 'answers, proof older than 130 min' old
run 'answers, no proof file at all' none
run 'certificate has under 10 days' fresh CERT=old
run 'disk 95% full' fresh FULL=95
run 'clock not synchronised' fresh NTP=no
rm -rf "$t"
```
</details>
