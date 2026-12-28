# T5.1. Count a try before sending, and send even if the count cannot be saved

22 December 2026. **Built.** The base did not have it. Patch: `one-T5_1.patch`, 2 files, 3 lines added and 1 taken away in `extension/src/send.ts`, 3 tests in `extension/test/worker.test.ts`. No server, contract or storage change.

## What was wrong

Waiting minutes go in order of fewest tries, then oldest. A try was counted only after a failed send, and only for some failures. A cut connection (`TypeError`) left before the count, and so did Chrome stopping the worker half way. So the same minute went first every time, and held up every other picture until it was 7 days old or the queue was full.

## The change

The try is counted before the minute goes. If the count fails, or takes over 5 seconds, the minute is sent anyway.

One difference from `tune/5.md` A: that patch covers a count that fails, not one that never answers. Moving the count in front of the send would have made a silent database stop a picture that goes today. `within(..., 5000)` is what the rest of the extension already uses for this.

## Proof

All PROVEN, run on `extension/test` (5 files, 75 tests). This is the pretend Chrome and the in-memory shelf, not a real Chromebook.

Before, tests only:

```
× is not held up by a minute that breaks the connection every time
  AssertionError: expected [ …(6) ] to deeply equal [ Array(1) ]
× is not held up by a minute during which Chrome stops the worker every time
  AssertionError: expected [ …(7) ] to deeply equal [ Array(1) ]
Tests  2 failed | 73 passed (75)
```

After: `Tests  75 passed (75)`. Type check: `extension/tsconfig.json: ok`, `extension/tsconfig.tools.json: ok`.

The third test, "still sends when the disk is too full to count the try, or never answers", passes on the base too. It guards the new line, so I broke that line in two ways:

| Broken | Result |
|---|---|
| Count with no guard | Fails: `expected 3 to be +0`, nothing sent |
| Guard errors but not silence | Fails: `to have a length of 4 but got 3` |

The patch applies to a fresh clone and gives the same two files.

## Risks

- One more tiny write for each minute sent. Its time on a Chromebook is not measured (M2 in `tune/5.md`).
- A minute cut off by a real outage now goes after its neighbours. The day is drawn by time, so nobody sees it.
- If the count can never be saved **and** the same minute is cut every time, it still blocks the rest, as today. Not worth more code.
- A minute that never gets through is tried last each time and becomes a gap after 7 days, as before.
- Not run: real Chromium, or a slow line on ChromeOS (M3 in `tune/5.md`).

## Clashes

- **RT16** edits the lines just above in `send.ts`. This patch goes on cleanly after RT16, and all 76 extension tests pass with both. The other order was not tried.
- **TU1** also edits `send.ts`, higher up. Applies cleanly after it. Tests not run together.
- Many patches add tests to `worker.test.ts`. Any clash there is only "keep both".
- **`leftajar-next/trial`** has the same fault in `sendMinutes`. If the merge does not carry this across, make the same move there.
