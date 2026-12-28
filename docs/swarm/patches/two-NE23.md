# NE23: "the game keeps its own deadline" had no lower limit

Tests only: extension/scripts/enforce-browser.ts. No product code changed. Built against factory/two/base.

## What was wrong

- The check failed only if the game shut more than 45 s late. Shutting early passed, unless it had already gone before the check began.
- The figure it printed was about 5.5 s too high. It was taken after the "not open" page had been drawn (4.5 s with our worker dead, measured) and a further 1 s pause. So a lower limit on that figure would have let a game shut about 8 s early.

## Change

- The moment the page leaves is recorded by a `framenavigated` listener.
- The check fails below -3 s or above +15 s, and waits no longer than 15 s past the deadline.
- `counted()` reads the saved count and its clock time in one call, and `stops` is worked out from that time. `fun()` is now built on it. This is a precaution: the count can be up to about 20 s old when it is read, but was only 0.2 s old in the one run measured.

## Proof (second agent, 23 December)

Real code broken in scratch copies (extension/src/enforce/page/main.ts, `if (timeLeft() > 0) return;`), with a cut-down script holding the old or the new check.

Shuts 10 s early (`> 10_000`):

    old: PASS  the game keeps its own deadline: -0 s from the moment worked out here
    new: FAIL  the game keeps its own deadline: Error: -5.4 s from its time

Shuts 12 s late (`> -12_000`):

    old: PASS  the game keeps its own deadline: 26 s from the moment worked out here
    new: FAIL  the game keeps its own deadline: Error: Never happened: it goes

(The first agent showed the same with 20 s early and 15 s late.)

Code as in the base, whole new script on a fresh clone:

    PASS  the game keeps its own deadline: 4.6 s from the moment worked out here
    All passed
    extension/tsconfig.json: ok
    extension/tsconfig.tools.json: ok

The cut-down script on unbroken code gave 4.8 s. The extension's vitest files do not use this script, so they were not run again (145 passed for the first agent).

## Limits and risks

- Right code leaves about 4.5 s after the deadline, because the page first gives the dead worker 4 s to answer. So the check catches a deadline that is about 7.5 s or more early, or about 10.5 s or more late. A page that begins to ask 5 s early still leaves on time or later, and passes.
- A swamped computer can fail it falsely. At a load of about 300 the whole script failed in many places, most of them before this check.

## Clashes

15 other patches edit enforce-browser.ts: NE19, NE20, NE24, NR1, RT7, RT11, RT13, RT23, RT24, T2_1, T13_2, T16_1, T17_2, T20_2, TS3. This patch applied cleanly after each, one at a time. Not tried with all together, and no combined script was run.
