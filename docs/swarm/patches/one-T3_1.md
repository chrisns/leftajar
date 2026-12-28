# T3.1. One watchdog for a clock put back

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-T3_1.patch` (from the top of the 0.1 tree, `patch -p1`). It closes must-fix M1.

**This is the same cure as `one-M1.patch`, so use one, never both.** The base had no cure, but the M1 patch had already fitted `tune/3.md` change A by hand. I started from that patch. `worker.ts`, the README and the new tests are its own, unchanged. I checked it afresh and mended one fault in the test harness. **Use this one in place of `one-M1.patch`.**

## What was wrong

- Put the clock back and Chrome's alarms stop, so pictures stop. PROVEN in the VM: `docs/vm-platform-tests.md`, section 11. Only restarting the extension, with its alarm made again, brought them back.
- In `one-M1.patch`, each test left a real 20 second timer running, which then called into a later test's Chrome. On a busy machine that would make a good build fail now and then. PROVEN with a throwaway test that waits 21 seconds: "getPlatformInfo ... actually been called 1 times". With the mend, the same test passes. The mend is in `laptop.ts`: each test now stops its own worker when it ends.

## The cure

Every 20 seconds the worker adds one to a count. A minute that gets past its picture sets it to nothing. At ten (180 to 200 seconds) it asks home the time, for 25 seconds at most, and restarts the extension. It keeps itself awake only while the laptop is in use. Nothing new is saved.

## Proof

**Before.** New tests, base `worker.ts` with only an empty `stop` added so that the harness runs:

```
× restarts once when the clock is put back ... (worker stopped first: false)
× restarts once when the clock is put back ... (worker stopped first: true)
× restarts though home does not answer
× restarts when it hangs while starting ...
× restarts when every picture hangs, though the alarms still ring
    AssertionError: expected +0 to be 1      (restarts)
× keeps itself awake only while the laptop is in use
    expected "getPlatformInfo" to be called 2 times, but got 0 times
Tests  6 failed | 29 passed (35)
```

This includes "hangs while starting", which `one-M1.md` had not seen fail on the old code.

**After.**

```
npx vitest run extension --maxWorkers=1
Test Files  5 passed (5)
     Tests  78 passed (78)
npm run typecheck: all 11 ok
```

**Broken on purpose, one at a time:**

| Broken | Tests that fail |
|---|---|
| Home not asked the time first | 2: a picture is filed two hours early |
| No limit on asking | 1: hangs while starting |
| Count never set back | 2: restarts twice |
| No restart | 5 |
| Always awake | 1 |

The patch applies to a fresh clone and gives the same tree as mine.

## Joining with other patches

I joined it with RT20, E12 and E10, in that order, in a scratch copy: **89 extension tests pass, and all type checks.** RT20 and E12 go in by themselves. E10 needs two things by hand:

1. In `worker.ts` one piece is refused. Put `await checkClock(worker);` just before `await dropOld(worker);`.
2. In `fake-chrome.ts` its only piece is already here, word for word. Skip it.

Any other patch to `everyMinute`, to the end of `oneMinute` or to `startWorker`'s return may clash. Keep `silent = 0` beside `picturing = null`.

## Not proven

- **Real Chrome.** The VM proved the method with a test build at 45 seconds, not this code. Run the tuning queue M5.1 with V31. Expect a picture within **5** minutes, not V31's 2. If it fails, make the alarm again at every start and repeat.
- `extension/scripts/browser.ts` was not run. Run it once on the joined tree.
- Battery and processor cost: M6.6.

## Risks

- Three or four pictures are lost for each clock change. The server shows "no word".
- A restart closes our own pages. If the clock is corrected backwards while a parent sits on the joining page, it can close after about three minutes. Open it again.
- Kept awake, a laptop in use takes an update when nobody has touched it for a minute, or after an hour. It used to be about a minute. The README says so.
- If the worker had already stopped and nobody touches the laptop, nothing of ours runs until something wakes it.
- If starting always fails, it restarts about every three and a half minutes until an update mends it. Chrome's cut-off is about five restarts each within 10 seconds, so this is well clear.
- 0.2 (`leftajar-next/trial`) needs the same cure. It is not changed here.
