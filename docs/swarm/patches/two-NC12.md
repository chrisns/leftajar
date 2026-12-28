# NC12. The 04:00 cap on a timed stop is never tested

**Status:** built. Tests only: one new test in `server/test/control/orders.test.ts`. No product code is changed. The base did not have the test.

## What was wrong

`asOrder` in `server/src/control/orders.ts` (lines 40 to 45) ends a timed stop at the time asked for or at 04:00, whichever is first, using the day of play in which the stop starts. The only timed stop tested was 30 minutes at 17:05, so both halves of that could be broken with every test still passing.

## The new test

"a timed stop never runs past 04:00, by the day that it starts in", through the real server and a laptop's check-in:

| Pressed | Starts in | For | Must run |
|---|---|---|---|
| 17:00 | now | 1440 min | 17:00 to 04:00 |
| 03:30 | now | 60 min | 03:30 to 04:00 |
| 03:30 | 60 min | 60 min | 04:30 to 05:30, not cut at the old day's 04:00 |
| 03:30 | 60 min | 1440 min | 04:30 to 04:00 the next morning |

The queue's "start one at 03:30 for 60 minutes later" can be read two ways, so both are here.

## Proof (PROVEN, run 22 December 2026)

The code is right today, so the test passes at once: `Tests 17 passed (17)`.

Break A, the cap taken out (`Math.min(turn, ...)` removed):

    × a timed stop never runs past 04:00, by the day that it starts in
    -     "to": "2026-12-09T04:00:00.000Z",
    +     "to": "2026-12-09T17:00:00.000Z",
    Tests  1 failed | 16 passed (17)

Break B, the cap taken from the day it was pressed (`endOfDay(day, timeZone)`):

    × a timed stop never runs past 04:00, by the day that it starts in
    AssertionError: expected [] to deeply equal [ { kind: 'stop-fun', …(2) } ]
    Tests  1 failed | 16 passed (17)

In break B the stop would end before it began, and it never reaches the laptop. In both breaks the 16 older tests in this file still pass, which shows the gap was real there. The other server test files were not run against the breaks.

Code put back (compared byte for byte with the base), then:

    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok
    Test Files  13 passed (13)
         Tests  99 passed (99)          (all of server/test)

The patch applies to a fresh clone of the base's `server/` folder with `patch -p1` and gives the same file.

## Risks

None to the product. The test starts four small servers; it took 0.7 to 2 seconds in the broken runs.

## May clash with

two-NC9.patch adds a test elsewhere in the same file. Both were applied in turn to a fresh full clone of the base (NC9, then NC12) with no conflict; the two together were not test-run. Any later item that changes how `stop-fun` is timed should expect this test to speak up.
