# T5.2. The same note is not written twice

22 December 2026. **Already done in the base.** `one-T5_2.patch` adds one test and no shipped code. The 0.2 trial copy, `leftajar-next/trial`, still has the fault: its two-part patch is at the end of this file, tried on a copy.

T5.2 is the note half of FIX-QUEUE E14. `one-E14.patch` finishes the other half (finding the notes). Take both patches.

## What was wrong

`problem()` in `extension/src/worker.ts` kept the last 20 notes, repeats included. A fault that came back each minute pushed out the first cause in 20 minutes. The base (line 61) now drops an older note with the same words before adding the new one. `trial` (line 64) does not.

## Why one more test

E14's own test uses one repeated fault. By reading, the weaker cure (compare with the last note only) would pass it. The new test has two faults taking turns, 502 and 503, for half an hour with the worker killed each minute. It expects three notes: the first cause, and one of each fault, the last at the newest time.

## Proof (all PROVEN, run here)

| Code | `worker.test.ts` |
|---|---|
| Base as it is | 30 passed |
| Base, old line put back | 1 failed, 29 passed |
| Base, "same as the last note" cure | 1 failed, 29 passed |
| `trial` copy, before | 1 failed, 29 passed |

Each failure is the same:

```
× leaves one note for each fault when two take turns for half an hour, at its newest time, and keeps the first cause
AssertionError: expected [ …(20) ] to have a length of 3 but got 20
```

After, all of `extension/test`:

```
base + patch         Test Files  5 passed (5)    Tests   73 passed (73)
trial copy + patch   Test Files  11 passed (11)  Tests  146 passed (146)
```

Type check of `extension`: ok, both settings files (clone and patch). `trial` copy: ok, both settings files.

The broken lines were put back: `worker.ts` in the clone is the same as the base, byte for byte. The patch applies to a fresh copy of `extension/` from the base and gives the same file.

## Risks

- The list no longer says how often a fault happened, only when it last did.
- A note whose words change each time (a number or an id in an error) still repeats. Our own words do not change from minute to minute, but Chrome's own error words are passed on, so it could happen. GUESS.

## Clashes

- None found. Each of the 21 other saved patches that touch `worker.test.ts` applies after this one, tried one at a time. Later patches were not checked. Only the fit was tried, not the tests together. No saved patch changes the `problem()` line.
- T5.1 is separate (`one-T5_1.patch`).

## For `trial`

In `leftajar-next/trial`, `patch -p1`. Made against the file as it was on 22 December. Not applied.

```diff
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -61,7 +61,7 @@
   async function start(): Promise<Worker> {
     const state = await State.load();
     const stamp = (ms: number): string => new Date(ms + state.data.clockOffsetMs).toISOString();
-    const problem = (what: string): void => { void state.change((d) => { d.problems = [...d.problems, { at: deps.now(), what }].slice(-20); }); };
+    const problem = (what: string): void => { void state.change((d) => { d.problems = [...d.problems.filter((p) => p.what !== what), { at: deps.now(), what }].slice(-20); }); };
     await keepTime(state);
     // Stopped after the picture was safe and before we had noted so. It may have been sent by the next minute.
     const { unfinished } = state.data;
--- a/extension/test/worker.test.ts
+++ b/extension/test/worker.test.ts
@@ -54,6 +54,22 @@
   await l.pass(30, { kill: true });
   expect(l.server.minutes.length).toBeGreaterThanOrEqual(29);
   expect(spaces(l).every((s) => Math.abs(s - 60) < 5)).toBe(true);
+});
+
+it('leaves one note for each fault when two take turns for half an hour, at its newest time, and keeps the first cause', async () => {
+  const l = await new Laptop().joined();
+  l.chrome.open(homework);
+  l.chrome.capture = async () => { throw new Error('No graphics'); };
+  await l.pass(1);
+  l.chrome.capture = async () => 'QUJD';
+  let turn = 0;
+  Object.assign(l.server, { fetch: async () => new Response('Not our server', { status: turn++ % 2 ? 502 : 503 }) });
+  await l.pass(30, { kill: true });
+  const notes = l.saved.problems.map((p) => p.what);
+  expect(notes).toHaveLength(3);
+  expect(notes[0]).toContain('could not take a picture');
+  expect(notes.slice(1).map((n) => /HTTP (\d+)/.exec(n)?.[1]).toSorted()).toEqual(['502', '503']);
+  expect(l.time - l.saved.problems[2]!.at).toBeLessThan(60_000);
 });
 
 it('says asleep and locked are not in use, and starts again within a minute, with no burst', async () => {
```
