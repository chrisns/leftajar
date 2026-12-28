# S12. Nothing proved the hourly deletion runs

22 December 2026. **Built.** Base: the frozen 0.1 tree, which did not have it. Patch: `one-S12.patch`, applied inside `leftajar/` with `patch -p1`. Tests only: the program is not changed. No row in the tuning queue covers it.

## What was wrong

`server/src/family-main.ts` deletes old pictures from a timer. PROVEN: with the timer taken out, all 40 existing server tests still pass. Old pictures would have stayed on the disk until the next restart. Nobody could have opened them, because every read checks the age too.

## What was added

- **One test in `server/test/process.test.ts`.** It puts two old minutes in a data folder, one past its days in half an hour and one in an hour and a half, then starts the real program. All 4 files are there after the start. An hour passes: 2 files. Another hour: none. Then it stops cleanly.
- **`server/test/an-hour-on.ts`.** Loaded before the program, it makes an hour pass on a signal. No waiting, and no test setting in the program.

**This differs from the queue.** The queue said to move the timer into a function that takes its period, and test that. That test would still pass if `family-main.ts` stopped calling the function, or passed the wrong period. This one runs the real program with its real hour. It also leaves alone a line that two other patches change.

## Proof (real output, shortened)

Timer taken out, all server tests:

```
x the family program deletes old pictures every hour by itself, with nobody asking and no restart
AssertionError: expected 4 to be 2
  Test Files  1 failed | 4 passed (5)
       Tests  1 failed | 40 passed (41)
```

Period changed to a day, `process.test.ts`: the same failure, 1 failed and 4 passed. `setInterval` changed to `setTimeout`: the same failure. That one fails at the first hour, because the helper moves only repeating timers.

Program put back, all server tests, then the types:

```
  Test Files  5 passed (5)
       Tests  41 passed (41)
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

The patch goes on to a fresh clone and gives the same files as the working copy.

## Risks

- **If the timer is ever built another way** (a chain of `setTimeout`, or a cron job), the test fails although deletion may work. `an-hour-on.ts` then needs the same change.
- **A period shorter than an hour passes.** That does no harm.
- **Not covered:** what happens when a deletion fails (the log line, and trying again). T4.1 tests a file that will not go, but not through this timer.
- Run on Node 26 only. The project allows 22.18 and later. From 22.18 Node runs TypeScript files without a flag: DOCUMENTED, https://nodejs.org/docs/latest-v22.x/api/typescript.html (opened 22 December 2026, no date shown). Not run here.
- It does not prove that any one server is deleting. Only a look at its disk can.

## What it may clash with

- `tune/23b.md` and `tune/15a.md` change `family-main.ts`. This patch does not touch it. If either goes in, run this test again: it should still pass (GUESS, not run).
- Any other patch that changes the helper import line or `run()` in `process.test.ts`. Keep both sets of names.
- `one-S7.patch` changes the same file. Tried: this one goes on after it, and that file's 6 tests pass. Use `patch`, not `git apply`, which may refuse a changed neighbour line. RT9's clone also adds two lines there, elsewhere in the file.
- Move the timer into a function if you like. This test does not mind.
- `leftajar-next/trial` has its own copy of the server and needs the same test.
