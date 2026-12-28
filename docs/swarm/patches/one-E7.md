# E7. Saved storage cannot be written: already cured in the base

22 December 2026. **No patch.** The base already has the cure and a test for it. I broke the code as the item describes, saw that test fail, and put it back. An empty `one-E7.patch` would be refused by `git apply`, so there is none. No row in TUNE-QUEUE.md closes this item. T5.1 is near it but separate: it is about a failed write to the picture queue (`send.ts`), not to saved storage. The base does not have T5.1, and it still needs building. `leftajar/` has the same `state.ts` and the same test, so the fault is gone there too.

## What was wrong

When `storage.local.set` failed (a full disk), the error escaped the minute before the heartbeat. No picture, no "!", and no way to hear of a mended version. FIX-QUEUE.md describes that older code.

## What the base does

- `extension/src/state.ts`, `#save`: the change is made in memory. A failed save is caught, written once to the console, and sets `stuck`. Nothing is thrown, so the catch in `everyMinute` and `problem()` are both safe.
- `extension/src/send.ts`, `failing`: `stuck` puts "!" on the sign and tells the server pictures are failing, at once.
- `#written` changes only after a save works, and saves go one after another. By reading, that is E8's fix too, and `undo.test.ts` has "saves its place later if that write failed once". E8 is a separate item.
- The test is in `extension/test/undo.test.ts`, not `worker.test.ts`: "still reports in, shows trouble and takes a mended version when nothing can be saved". Every save fails and the worker is killed before each of 5 minutes. It expects 5 heartbeats, "!", one update check, all 5 pictures, no false gaps, and a restart into the update.

## Proof (PROVEN by running, in the clone)

| Code | Result |
|---|---|
| Base as it is, `undo.test.ts` | 6 passed |
| `#save` made to throw the error again | **1 failed**, 5 passed |
| Put back, all of `extension/test` | 72 passed (5 files) |

It fails for the right reason, no heartbeats at all:

```
Minute: IO error: No space left on device
 FAIL  extension/test/undo.test.ts > still reports in, shows trouble and takes a mended version when nothing can be saved
AssertionError: expected [] to have a length of 5 but got +0
> 86|   expect(l.server.heartbeats).toHaveLength(5);
```

Type check: all 11 projects ok. The clone matches the base again (`diff -rq`, leaving out node_modules).

## One more thing tried: a save that never answers

A throwaway test, not kept, with a stand-in clock. If Chrome neither saves nor refuses, each save is given up after 10 seconds. Over 3 minutes the heartbeat still went every time, about 30 seconds into each minute's work, saying pictures are failing, with "!" on the sign. Each minute's work took 70 seconds, so on a real laptop some would run into the next (a GUESS: the test rang each alarm only after the last minute had ended). No change is worth making unless a real laptop does this.

## What is left

- **The tests use a stand-in for Chrome.** What a really full Chromebook does is not tested here. Whether Chrome could still install an update on a full disk is a GUESS.
- **Trouble notes are in memory only** while saving fails, so they go when the worker stops. The server still hears that pictures are failing.
- **Storage that cannot be read** is a different fault. The worker cannot start, so there is no heartbeat, only "!" and a restart when Chrome itself finds an update. `update.test.ts` covers that restart.

## May clash with

Nothing to merge. Anyone changing `state.ts`, or `everyMinute` in `worker.ts` (`one-M1.patch` edits that file), should run `undo.test.ts` afterwards.
