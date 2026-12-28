# E10. A wrong or corrected clock misdates or loses a picture

22 December 2026. Base: the base. Patch: `one-E10.patch` (from the top of the 0.1 tree, `patch -p1`). TUNE-QUEUE has no row for this item.

## What the base already had

- **First minute after joining:** mended. Joining now brings home's time. The old test looked only at the last stamp, so it is now stricter.
- **Queued minutes refused and deleted:** mended by S1. They wait until their time comes.

## What was still wrong

After the clock changed, the next minute used the old correction.

- 3 hours on: that minute was dated 3 hours ahead, and a false "not in use" of 3 hours was saved with it.
- 8 days on: that picture was deleted a minute later. So was everything still waiting from a spell offline.
- 3 hours back, then a browser restart: filed 3 hours early, at a time that looks real.

## The change

`checkClock` in `extension/src/worker.ts`, called before old pictures are cleared and before the picture. If the last minute was over 90 seconds ago, or is in the future, it asks home the time first, for 5 seconds at most. If the clock proves to have moved, no gap is made and the server shows "no word".

**One difference from FIX-QUEUE:** it compares with the last minute and not `performance.now()`. That count starts again whenever Chrome stops the worker, so it would miss most changes.

Test changes: `test/server.ts` has the real server's 10 minute rule. The fake Chrome's limit of two pictures a second no longer breaks when the clock goes back (the same line as in M1).

## Proof before (new tests, old `worker.ts`)

```
× files every minute at its true time ... 3 hours on, with the worker awake
× files every minute at its true time ... 3 hours on, with the worker stopped
× files every minute at its true time ... 8 days on, with the worker awake
× files every minute at its true time ... 3 hours back, with the worker restarted
× keeps what was waiting when home is back in reach and the clock has gone 8 days on
× waits five seconds and no more for home to say the time
Tests  6 failed | 30 passed (36)
```

Seconds late, as sent: 3 hours on `[-10800, -10800, 0, ...]`; 8 days on `[-691200, -691200, 0, 0, 0]`; 3 hours back `[10800, 0, 0, 0]`. All should be 0. The two joining tests passed before and after.

## Proof after

```
npx vitest run extension --maxWorkers=1
Test Files  5 passed (5)
     Tests  79 passed (79)
npm run typecheck: every package ok
```

Then each part was broken in turn and put back:

| Broken | Tests that fail |
|---|---|
| Ask after clearing old pictures | Keeps what was waiting |
| Keep the gap when the clock moved | The three "on" cases |
| No 5 second limit | Waits five seconds |
| Only notice a clock put on | 3 hours back |
| Use only the time saved on disk | "Nothing can be saved" (`undo.test.ts`): it asked every minute |

The patch applies to a fresh clone and matches. PROVEN with the fake Chrome only. Not run in a real browser or on a Chromebook.

## Not mended

- **Offline**, nobody can be asked. Those minutes keep the wrong time, and so does the first one after reconnecting. Accepted as G20. `redteam/19.md` J1 to J3 reduce it and are separate.
- **Clock put on by 90 seconds or less:** one minute can be wrong by that much.
- **Home slower than 5 seconds:** that one picture can still be dated wrong.
- **Clock put on 8 days while offline:** waiting pictures are still deleted (`redteam/19.md` A4).

## Risks

- After sleep there is one extra heartbeat, and the first picture can be up to 5 seconds later if home is slow.
- A real sleep in which the clock is also corrected by over 30 seconds reads "no word" and not "not in use".

## May clash with

- **M1:** tried together, 85 of 85 tests pass. Two hunks need joining by hand: in `everyMinute` keep M1's `silent = 0` line, then `checkClock`; in `fake-chrome.ts` the line is the same in both.
- **E11, E12, J1, J3:** same functions. Keep E11's cap on a gap. J3 belongs inside `checkClock`, not beside it.
- **RT9** also edits `test/server.ts`. Not tried together.
