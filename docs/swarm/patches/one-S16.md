# S16. The 90 days of the who-looked record are untested

**Status:** built, tests only. The base did not have it. No row in the tuning queue closes the same item, so the cure is the one in FIX-QUEUE.md. The product code was right and is unchanged.

## What was wrong

`server/src/clean-up.ts` line 24 deletes rows in the record of who looked once they are 90 days old. No test covered it, so the line could be lost or the number changed without anyone noticing.

## The change

One new test in `server/test/days.test.ts`: "the record of who looked outlives the picture, and goes at ninety days". A parent opens a real picture, which writes the row. Then the clock is moved:

- One millisecond before 90 days, after a clean-up: the picture file is gone, the row is still there.
- At exactly 90 days, after a clean-up: the row is gone.

FIX-QUEUE.md says "one after". The code deletes at or before the limit, the same rule as for pictures, so the test pins the exact moment, which is stricter.

## Proof

The code is already right, so the test passes as the code stands. The code was then broken four ways, one at a time, and put back each time (`clean-up.ts` is identical to the base). `days.test.ts` was run each time:

| `clean-up.ts` | Result | What failed |
| --- | --- | --- |
| Unchanged | 9 passed (9) | |
| Delete line removed | 1 failed, 8 passed | Row still there at 90 days (line 129) |
| `recordDays = 7` | 1 failed, 8 passed | Row gone too early (line 126) |
| `recordDays = 91` | 1 failed, 8 passed | Row still there at 90 days (line 129) |
| `<=` changed to `<` | 1 failed, 8 passed | Row still there at 90 days (line 129) |

Real output with 7 days:

    x the record of who looked outlives the picture, and goes at ninety days
    AssertionError: expected [] to deeply equal [ Array(1) ]
    server/test/days.test.ts:126:20   expect(looked()).toEqual([old.picture.id]);
    Tests  1 failed | 8 passed (9)

In every broken run the other eight tests in that file still passed. The rest of the server tests were not run against the broken code.

With the code put back:

    all server tests            Test Files  5 passed (5)   Tests  41 passed (41)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

The patch applies to a fresh clone of the base with `patch -p1`, and the result is the same as the tested copy.

## Risks

None to the running system: tests only. The test adds about half a second. If the parent decides on another number of days, the test must change with it, on purpose.

Clean-up runs hourly, so a row can outlive 90 days by up to an hour. The test calls clean-up itself and does not cover the timer.

## May clash with

- Any patch that adds a test to `days.test.ts` just before "a restored backup is cleaned" (S17 may). Keep both.
- `one-S4.patch` touches the same file in another place. A dry run of it on top of this patch applies cleanly. It was the only other saved patch touching this file when checked.
- Any patch that renames the "opened-full" word in the record.
