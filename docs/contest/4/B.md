# One picture a minute

Entry for job 4. 23 December 2026.

Marks: **PROVEN (stand-in)** = run here against the project's pretend Chrome, database and server. **DOCUMENTED** = vendor source or a named page. **GUESS** = not checked. **Nothing here has run on a Chromebook or in the ChromeOS test machine.**

## 1. The answer

1. Keep one picture of every window on show, once a minute, on a fixed beat. No random moments, no extra pictures, no change detection.
2. The better thing to build is not more pictures. It is losing fewer of the ones already due. In the current 0.1 tree, one refused picture call loses that window (the whole minute if it is the only one), a stuck step or a full disk loses the minute, and a wrong date can delete everything waiting.
3. Four small changes to the extension mend that: about 50 lines in four source files, no contract or server change, no new permission.

## 2. Exact behaviour

### When

| Rule | Value | In the tree today? |
|---|---|---|
| Beat | One alarm a minute. A missed one rings once on waking | Yes |
| In use | Unlocked, and touched in the last 120 s, or a page playing, or a tab making sound | Yes |
| What | One JPEG (quality 60, then 30 if too big) for each window on show, front first, at most 8, at least 550 ms apart, no new window after 40 s | Yes |
| Page still changing | One short wait and one more try, then an honest gap | Yes |
| Left out | Help sites, banks, sign-ins, password boxes. Never says which | Yes |

"Yes" and "Existing code" mean I read it in the code. "Existing tests" means the tree's own tests, run here as part of section 6.

### When something goes wrong

| Fault | What the laptop does | Proof | New? |
|---|---|---|---|
| Chrome refuses one capture, for any reason | Waits 1.1 s and asks once more | F1 | **New** (today only "too many per second" is retried) |
| Both tries fail | Window listed as not pictured, or the minute is a "failed" gap. Ten in a row tells the parent | Existing tests | No |
| Making the small copy never ends | 5 s, then keep the full picture with no small copy | F2 | **New** |
| The laptop cannot save the minute (full or broken) | Sends it straight home, once, 15 s limit. Still counted as a fault | F3 | **New** (proposed in `redteam/20.md`, not built) |
| Saving never ends | 10 s, then as above | F4 | **New** |
| The laptop is joined to the other child while a picture is going straight home | The picture is not sent | F6 (fails without the guard) | **New**, needed by the row above |
| Cannot save and cannot reach home | Counted, and the parent is told once home is reached | F5 (passes before and after) | No |
| Home down | Pictures wait, oldest sent first | Existing tests | No |
| Clock put back, away from home | Carries on from the last minute | C1 (-30 days), C2 (pass before and after) | No |
| Clock put on, after a restart, away from home | Deletes nothing **for its age** until home has answered once. Limits on number and size still apply | C1 (+8 days) | **Not yet in the tree** (rule from `patches/one-TU4`, using the `NaN` noted in `one-RT19.md`) |
| Pictures stamped with a time that never came | Dropped when home answers | Existing tests | No |
| Alarms stop | The watchdog restarts the extension | Existing tests only, real Chrome still owed | No |
| Chrome will not let us look inside an ordinary page | Not pictured. 30 such minutes raise the alarm | Existing code | No |

The four slow steps between the look at the page and a kept picture now each have a limit: capture 5 s a try (two tries), small copy 5 s, save 10 s, direct send 15 s. A limit for each is not a limit for the minute: see section 4. The second capture sits inside the same before-and-after look as the first, so a page that changes meanwhile is still thrown away (code, not separately tested).

## 3. Change detection: none

- **It saves nothing that is short.** For a family with two children, say, at two hours a day, kept 7 days: 0.12 to 0.36 GB on the server (`tune/1.md`, sizes measured on a desktop computer, use assumed).
- **It fails silently.** A detector that wrongly says "same" throws away the only record, and nobody can tell.
- **The still page is the case that matters.** An unchanged shared document with a cruel line in it is what the parent asked to see.
- If the parent page ever feels repetitive, fold look-alike strips **on screen** and delete nothing. Not worth building for 0.1.

## 4. Cost

| | |
|---|---|
| Extra pictures, storage or bytes when nothing is wrong | None |
| When a capture fails | One more call and 1.1 s |
| Worst minute (several steps stuck) | **Can pass 90 s.** Past 60 s it costs the next beat. Past 90 s a later beat gives it up. A direct send already under way may still arrive, so that minute can show both a picture and a "failed" gap (code reading, not tested) |
| Sizes | About 70 KB a window at 1366 wide, 103 KB at 1920 (desktop computer, `tune/1.md`) |
| Room on the laptop | 4,000 pictures, 600 million characters, 7 days (`shelf.ts`) |
| Battery | Unchanged. Not measured on any laptop |

## 5. What is still missed

- **Glances.** A page on show for 10 s is caught about 1 time in 6, 30 s about 1 in 2 (sum, not a measurement).
- **Silent reading.** After 120 s with no touch and nothing playing, homework reading is recorded as "Not in use".
- Android apps, Files, Settings, floating video, the unused half of a split window, covered windows, background tabs (`knowledge/1.md`).
- Protected films may be black. More than 8 windows. The first minute or so after the lid opens. Time when Leftajar is not running.
- Every page left out on purpose.
- A dead server disk loses everything: there is no copy.

## 6. Evidence

**Tree.** A copy of `leftajar/` as it then stood. It was still being changed, so re-run before trusting. The patch also applied to a later copy, to which a test had been added; the suite was not re-run on that.

**Before** (the two new test files copied into an unchanged tree; F6 was written later):
`npx vitest run extension/test/failures.test.ts extension/test/clock-faults.test.ts --maxWorkers=1`

```
× F1 keeps the minute when Chrome fails to take one picture, once          expected 1 to be 2
× F2 keeps the picture when making the small copy never ends               expected 1 to be greater than or equal to 4
× F3 sends the picture straight home when the laptop cannot save it        expected 1 to be 6
× F4 sends the picture straight home when saving never ends                expected 1 to be greater than or equal to 4
× C1 deletes nothing that waits when the clock is changed by 8 days ...    expected 2 to be greater than or equal to 12
Tests  5 failed | 3 passed (8)
```

**F6** was run against this patch with the guard taken out: it failed, the first child's minute having been filed under the second child's laptop.

**After** (patch in section 9): `vitest run extension/test`: **10 files, 143 tests passed**. `npm run typecheck`: all 11 projects ok. The older test "keeps nothing longer than the household does" (1, 7 and 30 days) still passes. PROVEN (stand-in).

**Real browser, as a check that nothing broke.** `node extension/scripts/browser.ts` (Chromium on a desktop computer, the final patched build): **"All passed"**. It causes none of the faults above, so it proves none of the fixes. An earlier run under heavy load had four timeouts; the unpatched copy also failed two checks (different ones) under load; the rerun was clean.

**Why a second try is worth having.** At Chrome 158.0.8127.138 the capture can be refused for passing reasons: no active page or a tab strip that cannot be edited (`kTabStripNotEditableError`) in [tabs_api.cc](https://raw.githubusercontent.com/chromium/chromium/158.0.8127.138/chrome/browser/extensions/api/tabs/tabs_api.cc), and view invisible or an empty read-back in [web_contents_capture_client.cc](https://raw.githubusercontent.com/chromium/chromium/158.0.8127.138/extensions/browser/api/web_contents_capture_client.cc) (both opened 23 December 2026 through a page reader that summarises). DOCUMENTED. **How often these happen on a child's laptop is not known.** GUESS that a second try saves most.

**F2 and F4 are stand-in faults.** I have never seen real Chrome hang making a small copy or saving. GUESS. The limits cost a few lines.

## 7. How to prove it on the test machine

| # | Do | Pass |
|---|---|---|
| 1 | Fill the disk, 10 minutes online | Pictures keep arriving. A note says they went straight home |
| 2 | Drag and resize a window across 20 beats, with and without the patch | Count "failed" minutes. If neither has any, the retry is unproven, not wrong |
| 3 | 10 pictures waiting, restart offline, clock on 8 days, 2 minutes, network on | All arrive. Today they are deleted |
| 4 | One real evening | Every awake minute is a picture, a gap with a reason, or "No word" |

## 8. What it gives up

- **Condition on merging the direct send: change the words with it.** After ten minutes a full laptop that is online tells the child "Pictures are not working" while pictures are still being taken and sent. A child must not be told that. `redteam/20.md` has words ("Pictures may still be taken"). They are not in this patch.
- **A laptop restarted on a trip longer than 7 days keeps pictures longer than 7 days,** until home answers. The child is told 7. A parent should agree this (`one-RT19.md` advised leaving it out).
- **One road to losing a queue stays open:** after about four hours asleep offline the clock can be set without a restart (DOCUMENTED in `redteam/19.md`, not checked here).
- The server still says "thank you" and discards a minute older than the kept days.
- Three older tests assumed a full disk loses the picture even at home. In two I made the server refuse as well, so they still test what they did. In the third (`worker.test.ts`, "drops the oldest when full") **the expected result changed**: four "no room" gaps and a sixth minute, not five gaps.
- It does nothing for glances, silent reading or anything outside Chrome.

**Questions for the parents.** (1) The trip rule above. (2) Should "nobody there" start after 5 minutes rather than 2, so that reading is pictured? The cost is up to 3 more pictures of an unattended screen.

## 9. The patch

From the root of the tree: `patch -p1`.

```diff
--- a/extension/src/minute.ts
+++ b/extension/src/minute.ts
@@ -11,6 +11,8 @@
 /** Well inside a minute, so one never runs into the next. */
 const mostMs = 40_000;
 const idleSeconds = 120;
+/** A full-width picture is worth having without its small copy. */
+const shrinkMs = 5000;
 
 export type Tools = {
   now: () => number;
@@ -128,7 +130,7 @@
       tools.problem('The address of a page could not be used');
       return null;
     }
-    const small = await tools.shrink(full);
+    const small = await within(tools.shrink(full), shrinkMs).catch(() => null);
     this.#characters += full.length + (small?.length ?? 0);
     if (this.#characters > limits.minute) return null;
     this.taken += 1;
@@ -149,8 +151,8 @@
       if (!base64) throw new Error('it was empty');
       return base64;
     };
-    try { return await once(); } catch (error) {
-      if (!String(error).includes('PER_SECOND')) throw error;
+    // Chrome can fail for a moment: too many calls, a window being dragged, a view not yet drawn. One more try, whatever it says.
+    try { return await once(); } catch {
       await this.#tools.wait(1100);
       return once();
     }
--- a/extension/src/send.ts
+++ b/extension/src/send.ts
@@ -1,4 +1,4 @@
-import { ApiError, createClient, routes, type Call, type Gap } from '@leftajar/contract';
+import { ApiError, createClient, routes, type Call, type Gap, type MinuteUpload } from '@leftajar/contract';
 import { connection } from './address.ts';
 import type { Shelf } from './shelf.ts';
 import { within } from './small.ts';
@@ -42,7 +42,7 @@
   if (!to) return null;
   // Broken storage must not stop this. The failing pictures are reported below.
   const waiting = await within(shelf.count(to.deviceId), 5000).catch(() => 0);
-  const answered = (homeAnswered: boolean): Promise<void> => remember({ homeAnswered }).catch(() => undefined);
+  const answered = (homeAnswered: boolean): Promise<void> => remember(homeAnswered ? { homeAnswered, heardHome: true } : { homeAnswered }).catch(() => undefined);
   await answered(false);
   const began = now();
   const reply = await noting(link, to.call('heartbeat', {
@@ -58,6 +58,17 @@
   });
   await answered(true);
   return reply.newestVersion;
+}
+
+/** For a minute this laptop cannot keep: straight home, once. From docs/swarm/redteam/20.md. */
+export async function sendNow(link: Link, minute: MinuteUpload, deviceId: string): Promise<boolean> {
+  try {
+    const to = await caller(link);
+    // A parent may have joined this laptop to another child while we waited. Then this picture does not go.
+    if (!to || link.state.data.joined?.deviceId !== deviceId) return false;
+    await noting(link, to.call('sendMinute', minute, AbortSignal.timeout(15_000)));
+    return true;
+  } catch { return false; }
 }
 
 /**
--- a/extension/src/state.ts
+++ b/extension/src/state.ts
@@ -131,6 +131,8 @@
   timerLost: boolean;
   /** The last try to reach home worked. Until it does, a jump in the time may be the clock and not sleep. */
   homeAnswered: boolean;
+  /** Home has answered since Chrome or the extension started. Until then the date may be anything. */
+  heardHome: boolean;
   /** Window ids, last used first. */
   windowOrder: number[];
   updateWaiting: { version: string; since: number };
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -4,7 +4,7 @@
 import type { JoinMessage, JoinReply } from './messages.ts';
 import { takeMinute, type Outcome } from './minute.ts';
 import { pageChanged, tabGone, tabTurned } from './page.ts';
-import { heartbeat, sendWaiting, type Link } from './send.ts';
+import { heartbeat, sendNow, sendWaiting, type Link } from './send.ts';
 import { minuteMs, room, type Shelf } from './shelf.ts';
 import { showState, showTab, signs } from './sign.ts';
 import { newId, within, words } from './small.ts';
@@ -23,6 +23,8 @@
 const tooSoonMs = 30_000;
 /** Longer than this since the last minute and the clock may have been changed, so home is asked the time first. */
 const jumpMs = 90_000;
+/** Longer than this and the database is not going to answer in this minute. */
+const saveMs = 10_000;
 /** A minute that Chrome has left hanging for this long is given up, and the next one starts. */
 const stuckMs = 90_000;
 const sendingMs = 5 * minuteMs;
@@ -169,6 +171,8 @@
 
   /** Whatever the laptop is doing, so that nothing here outlives the days the child was told. */
   async function dropOld({ state, problem }: Worker): Promise<void> {
+    // A restart away from home is when the date can be set, and a wrong date would delete everything that waits.
+    if (!await recall('heardHome')) return;
     const days = Math.min(room.days, state.data.keptDays ?? room.days);
     const dropped = await within(deps.shelf.dropOld(deps.now() + state.data.clockOffsetMs, days), 5000).catch((error: unknown) => { problem('Clearing old pictures: ' + words(error)); return 0; });
     if (dropped > 0) problem('Some pictures waited too long to be sent, so they were dropped.');
@@ -212,8 +216,17 @@
       ordinary = outcome.ordinary;
       if ('gap' in outcome) reason = outcome.gap;
       else {
-        const dropped = await deps.shelf.addMinute(outcome.minute, deviceId, at + state.data.clockOffsetMs);
-        if (dropped > 0) problem('Too many pictures were waiting, so the oldest were dropped.');
+        // NaN: no date to judge age by, so only the limits on number and size drop anything.
+        const today = await recall('heardHome') ? at + state.data.clockOffsetMs : NaN;
+        try {
+          const dropped = await within(deps.shelf.addMinute(outcome.minute, deviceId, today), saveMs);
+          if (dropped > 0) problem('Too many pictures were waiting, so the oldest were dropped.');
+        } catch (error) {
+          // A full or broken disk must not cost a picture while home can take it.
+          if (!current() || !await sendNow(worker, outcome.minute, deviceId)) throw error;
+          ordinary = 'failed'; // still a fault: away from home the next one would be lost
+          problem('A picture could not be saved, so it went straight home: ' + words(error));
+        }
       }
     } catch (error) {
       const full = /quota/i.test(String(error));
--- a/extension/test/minutes.test.ts
+++ b/extension/test/minutes.test.ts
@@ -111,11 +111,13 @@
 it('keeps the true reason through twenty minutes of a broken database', async () => {
   const l = await ready();
   const { addMinute, addGap } = l.shelf;
+  l.server.refuse = () => new ApiError('internal', 'Broke'); // or each picture would go straight home
   Object.assign(l.shelf, { addMinute: async () => { throw new Error('Internal error opening backing store'); }, addGap: async () => { throw new Error('Internal error'); } });
   await l.pass(20, { kill: true });
   expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
   expect(l.chrome.title).toBe(signs.bad);
   Object.assign(l.shelf, { addMinute, addGap });
+  l.server.refuse = () => null;
   await l.pass(2, { kill: true });
   expect(l.gaps).toEqual(['failed 20']);
   expect(l.saved.gapsToShelve).toEqual([]);
@@ -125,6 +127,7 @@
 it('says a full disk is no room, on the sign too', async () => {
   const l = await ready();
   l.shelf.full = true;
+  l.server.refuse = () => new ApiError('internal', 'Broke'); // or each picture would go straight home
   await l.pass(12);
   expect([l.chrome.title, l.server.heartbeats.at(-1)!.picturesFailing]).toEqual([signs.bad, true]);
   expect(l.gaps).toEqual(['no-room 12']);
--- a/extension/test/worker.test.ts
+++ b/extension/test/worker.test.ts
@@ -602,7 +602,8 @@
   expect(l.gaps.filter((g) => g === 'no-room 1')).toHaveLength(4);
   l.shelf.full = true;
   await l.pass(1);
-  expect(l.gaps.filter((g) => g.startsWith('no-room'))).toHaveLength(5);
+  expect(l.server.minutes).toHaveLength(6); // it cannot be saved, so it goes straight home
+  expect(l.gaps.filter((g) => g.startsWith('no-room'))).toHaveLength(4);
 });
 
 it('keeps what the server refuses, and is not held up by it', async () => {
```

New file `extension/test/failures.test.ts`:

```ts
import { expect, it, onTestFinished, vi } from 'vitest';
import { homework, Laptop, moment } from './laptop.ts';

/** Time passing while something never answers: our own time limits have to end it. */
async function stuck(l: Laptop, minutes: number): Promise<void> {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  onTestFinished(() => { vi.useRealTimers(); });
  for (let n = 0; n < minutes; n += 1) {
    const rung = l.ringOn(); // it waits 20 ms itself, so the clock below has to move for it
    await vi.advanceTimersByTimeAsync(60_000);
    await rung;
  }
}

it('F1 keeps the minute when Chrome fails to take one picture, once', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  const good = l.chrome.capture;
  let left = 1;
  l.chrome.capture = async (tab) => { if (left-- > 0) throw new Error('Failed to capture tab: image readback failed'); return good(tab); };
  await l.pass(1);
  expect(l.server.minutes.length).toBe(before + 1);
  expect(l.gaps.filter((g) => g.startsWith('failed'))).toEqual([]);
});

it('F2 keeps the picture when making the small copy never ends', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  l.shrink = () => new Promise(() => undefined);
  await stuck(l, 3);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 3);
});

it('F3 sends the picture straight home when the laptop cannot save it', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  l.shelf.full = true;
  await l.pass(5);
  expect(l.server.minutes.length).toBe(before + 5);
});

it('F4 sends the picture straight home when saving never ends', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  l.shelf.addMinute = () => new Promise(() => undefined);
  await stuck(l, 3);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 3);
});

it('F5 says so when a full laptop is also away from home, and tells the parent once it is back', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.shelf.full = true;
  l.online = false;
  await l.pass(11);
  expect(l.saved.failedInARow).toBeGreaterThanOrEqual(10);
  l.online = true;
  await l.pass(1);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
});

it('F6 never sends one child\'s picture as another\'s, when the laptop is joined again just as it goes straight home', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  // Only a laptop the server no longer knows may be joined again.
  const first = l.server.places[0]!.deviceId;
  l.server.places[0]!.token = 'forgotten';
  await l.pass(1);
  expect(l.saved.refused).toBe(true);
  const save = l.shelf.addMinute.bind(l.shelf);
  const settings = l.chrome.managed.get;
  let unsaved = '';
  l.shelf.addMinute = async (minute) => {
    l.shelf.addMinute = save;
    unsaved = minute.id;
    // The next time Chrome is asked for the settings is on the way home. A parent joins the other child just then.
    l.chrome.managed.get = async (key) => {
      l.chrome.managed.get = settings;
      await l.chrome.join({ code: 'WXYZ6789' });
      return settings(key);
    };
    throw new Error('QuotaExceededError');
  };
  await l.pass(1);
  expect(unsaved).not.toBe('');
  expect(l.saved.joined!.childName).toBe('Rowan');
  expect(l.server.minutes.filter((m) => m.id === unsaved && m.deviceId !== first)).toEqual([]);
});
```

New file `extension/test/clock-faults.test.ts`:

```ts
import { expect, it } from 'vitest';
import { homework, Laptop } from './laptop.ts';

/** Away from home, Chrome restarted, and a clock that is wrong. */
async function away(): Promise<Laptop> {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.online = false;
  await l.pass(10);
  l.chrome.restartBrowser();
  l.boot();
  return l;
}

for (const days of [8, -30]) {
  it('C1 deletes nothing that waits when the clock is changed by ' + days + ' days away from home', async () => {
    const l = await away();
    const waiting = l.shelf.minutes.size;
    l.wrongBy = days * 86_400_000;
    await l.ring();
    await l.pass(2);
    expect(l.shelf.minutes.size).toBeGreaterThanOrEqual(waiting + 2);
  });
}

it('C2 files nothing before what came earlier when the clock is put back 5 hours away from home', async () => {
  const l = await away();
  l.wrongBy = -5 * 3_600_000;
  await l.ring();
  await l.pass(3);
  l.online = true;
  await l.pass(2);
  const times = [...l.server.minutes].toSorted((a, b) => a.arrived - b.arrived).map((m) => Date.parse(m.at));
  expect(times.length).toBeGreaterThanOrEqual(14);
  expect(Math.min(...times.slice(1).map((t, i) => t - times[i]!))).toBeGreaterThan(0);
});
```
