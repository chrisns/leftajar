# NE1. A clock put forward erases the fun played

**Already mended in the base. The patch adds only the missing test.** No shipped code changes.

## What was wrong, and what mends it

Minutes went home before the laptop had learnt the time. The server leaves out minutes over 10 minutes ahead, and the laptop then drops them.

The base has the cure `TEST-PLAN.md` chose: `redteam/19.md` fix 2, in `extension/src/enforce/link.ts`, `talk()`. When the time is in doubt (a new worker, a failed call, a clock jump), it checks in first. That mends the clock and moves the unsent minutes back with `notAfter()`. Only then are they sent. The contract did not change, so the queue's own cure (`serverTime` in the `sendCounted` reply) is not needed. Do not add both.

NE2's cure is in the base too (`take()` drops days still to come), with a test: "four clock jumps away from home". I did not test NE2 by breaking it.

## What was missing

The base tested one hour only, on the server only, with the worker still running. The queue asked for 24 hours as well, and for the laptop's own figure.

The new test in `extension/test/enforce/mended.test.ts` uses the real server code. Offline, the worker is killed, the clock goes on by an hour or a day, the worker starts again, and an hour of fun is played. Back online, it expects:
- 59 to 62 minutes on today at home. An hour and a minute are played, and one minute is charged for the jump
- the same figure on the laptop, no other day with fun, and nothing left unsent.

## Proof

PROVEN by running, with a pretend Chrome. Not run on a real Chromebook.

With the check-in-first line taken out, in a throwaway copy:

```
× minutes played with the clock an hour fast, away from home, count today
    expected 240 to be greater than 1800
× started away from home with the clock put on by an hour ...
    expected 720 to be greater than or equal to 3540
× started away from home with the clock put on by a day ...
    expected 90 to be greater than or equal to 3540
Tests  3 failed | 5 passed | 27 skipped (35)
```

So an hour of fun reached home as 90 seconds. With the line in place, all of `extension/test/enforce` and the types:

```
Test Files  6 passed (6)
Tests  80 passed (80)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
```

The extension's other tests were not run, as no shipped code changed. The patch applies to a fresh copy of the base.

## Risks left

- If the laptop first reaches home after the false time has really passed, the minutes stay on the false day. Accepted in `redteam/19.md`.
- By reading only: a jump in the instant between the time check and the send would still slip through. It needs the clock changed in that moment while online. Not worth code.
- The test adds about 3 seconds.

## May clash with

Any patch that adds a test at the same place in `mended.test.ts`: keep both. A patch that reorders `talk()` in `link.ts` should run this test.
