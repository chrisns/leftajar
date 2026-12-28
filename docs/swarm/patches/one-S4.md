# S4. The oldest day gives an error after midnight

**Status:** built. The base did not have it. No row in the tuning queue closes the same item, so the cure is the one in FIX-QUEUE.md. `tune/11.md` line 335 says a day no longer kept comes back empty: that was untrue in this one case, and is true now.

## What was wrong

`dayView` in `server/src/day-view.ts` starts a day at the later of midnight and the seven-day cut-off. Once the cut-off has passed the end of the day, the start is after the end. An overnight gap that crosses both still matched, and was cut to run from 08:00 back to 00:00. The contract refuses a gap that ends before it starts, so the whole reply failed.

## The change

One condition: if the day has nothing left inside the kept time, no laptops are looked at and the reply is an empty day. This covers minutes, gaps and silences together. Today can never be caught by it, because at least one day is always kept.

## Proof

New test in `server/test/days.test.ts`: 7 days kept, a gap from 7 December 22:00 to 8 December 09:00, the clock at 15 December 08:00. It asks for 7 December as the parent and as the child, and expects an empty day. It also checks that 8 December, now the oldest day, still shows the rest of the gap (08:00 to 09:00).

Before (test written, code unchanged):

    x a page left open on the oldest day gets an empty day once it has gone, even when a gap runs past the cut-off
    ApiError: Something went wrong
    ZodError ... "path": ["laptops", 0, "gaps", 0], "message": "A gap must end after it starts"
    Tests  1 failed | 8 passed (9)

After:

    server/test/days.test.ts    Tests  9 passed (9)
    all server tests            Test Files  5 passed (5)   Tests  41 passed (41)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

The patch applies to a fresh clone of the base with `patch -p1`, and the result is the same as the tested copy.

Not tested: the parent page in a browser. The page is only expected to stop saying "Cannot reach home" because the reply is now a good one.

## Risks

Very low. Nothing stored changes, and no day still being kept is affected.

## May clash with

- Any patch that edits the `const laptops =` lines of `dayView`, or the `silences` and `gapsIn` calls there. `tune/23a.md` line 202 suggests a change in `gapsIn`: a different place in the same file.
- Any patch that adds a test to `days.test.ts` just before "after seven days it is gone". Keep both.
