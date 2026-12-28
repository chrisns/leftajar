# TU10: TEST-PLAN.md U67, U68, U69 as permanent tests

23 December 2026. Against `factory/two/base`, apply with `patch -p1`. Checked and rewritten by a second agent the same day.

Two new test files, no code changed. **Apply it after `two-RT16.patch`**, or `update-wait.test.ts` fails: that failure is a real fault, and RT16 is its cure.

## Per row

| Row | State in base | Where the test is | Where the cure is |
|---|---|---|---|
| U67 take back a gift, one line to the child | Fault: no line at all | `two-RT24`, `extension/test/enforce/home.test.ts`, "a gift taken back is said once; ..." (all four cases) | `two-RT24`. Not repeated here |
| U68 two programs, one token, 20 stops | No fault. **The longest wait is 26 seconds, not 25** | **new** `server/test/control/shared-token.test.ts` | None needed |
| U69 update under half-typed work, then an alert box | Fault: waits 24 hours in both | **new** `extension/test/enforce/update-wait.test.ts` | `two-RT16`, change 4. Not repeated here |

If RT16 or RT24 is dropped, its row here is open again.

## What the second agent changed

- **U68 measured the wrong thing.** It timed from when the real laptop asked, so it left out the second the extension pauses between check-ins, and said "within 25 seconds". It now times from the parent's press. A press in that pause, with the other program answering "done" for the laptop, takes up to 26 seconds. Not worth a change: change the row to "within about 25 seconds".
- U68 is simpler. Two small programs ask in the extension's own rhythm (25 seconds, pause 1, again), in place of four hand-made orders of events with a different limit for each.
- It no longer fails for a stop that is merely slower than the best case but still in time. `orders.test.ts` already covers "at once" and the two-second wait.
- U69 uses the real saved state (`State.load()`), not a stand-in.

## Proof 

Fresh clone of base with only this patch: U68 passes, U69 fails both ways ("after an hour: expected to be called once, but got 0 times").

Fresh clone of base with RT16, RT24 and this patch: `update-wait`, `shared-token`, `home` and `update` tests, 4 files, 29 tests passed. All 15 type checks ok.

Broken on purpose, one at a time, on the joined copy:

| Broken | Result |
|---|---|
| Server sends orders only when they differ from the last reply to that token | U68 fails at the first stop |
| Server holds a check-in twice as long as asked | U68 fails at stop 11 |
| Update does not ask about half-typed work | U69 fails both ways, "not yet" |
| A page that never answers is taken to hold no words | U69 fails, alert box only |
| Old `link.ts` (RT24's cure out) | U67's test fails |

The rest of the suite was not run: nothing else changed.

## What they do not show

- U68 moves the server's timers by hand (3 seconds, not 9 minutes) and leaves out network delay. The laptop's rhythm is copied from `enforce/worker.ts`: if that changes, change the test.
- "Hears" means the check-in reply carries the stop. The laptop acting on it is tested in `home.test.ts`.
- It is for a laptop in use. One left alone for two minutes asks only at each half-minute tick (READ).
- A program with the token can say "done" for the laptop, so the parent page may say a stop arrived a little early. It already needs a stolen token (`redteam/10.md`).
- U69 uses a pretend Chrome. A real alert box, and typed words surviving the restart, are T6 in `redteam/16.md`.

No other patch has a file with either name.
