# P18. "Every minute and gap can be stepped to" never checked a gap

**Status:** built, tests only. The base did not have it, and no row in TUNE-QUEUE.md closes P18. The product code is right and unchanged.

## What was wrong

The check pressed "Later" through a whole day but only counted pictures. A gap has no picture, so losing one changed nothing the check looked at.

## The change

One check in `parent/test/browser.ts`. At each step it now also notes the time and the heading. It then compares the list, in order, with the pretend day itself: every minute and all six gaps, one of each reason. If a stop is missing, the failure names it. The old picture count stays.

## Proof (PROVEN, by running)

I broke the code three ways and put it back each time. Afterwards `parent/src` was identical to the base.

| Code | Old check | New check | `pages.test.ts` |
| --- | --- | --- | --- |
| Unchanged | passes | passes | 19 passed |
| A. `stopsOf` loses "other app" gaps | **passes** | fails | 19 passed |
| B. `stopsOf` joins touching gaps with different reasons | **passes** | fails | 1 failed, 18 passed |
| C. "Later" jumps over a gap | **passes** | fails | 19 passed |

In A and C the rest of `browser.ts` passed too, so neither of the parent page's two main test files would have noticed. Real output from the new check:

    A  FAIL  every minute and gap can be stepped to      + '16:19 Outside Chrome'
    B  FAIL  every minute and gap can be stepped to      + '08:40 No word, 16:19 Outside Chrome'
    C  FAIL  every minute and gap can be stepped to      + '08:19 Not in use, 16:07 Not pictured, 16:18 Did not work'

With the code put back:

    node parent/test/browser.ts: All passed (30 checks)
    parent/test/pages.test.ts: 19 passed (19)
    parent/tsconfig.json: ok
    parent/tsconfig.tools.json: ok

`parent/test/with-server.ts` was not run: it does not load the changed file. The patch applies to a fresh clone with `git apply --check` and `patch -p1`, and the result matches the tested copy.

## Risks

None to the running system.

- The gap wording comes from `gapWords`, so this check does not notice if the words themselves are wrong.
- It compares when a gap starts, not when it ends.
- Times are read as UTC, which is right for the pretend day (22 December). Moving that day into summer time would need a small change here.

## May clash with

This patch still went on cleanly after each saved patch, one at a time, that touches `browser.ts`, `household.ts`, `serve.ts`, `strips.ts`, `viewer.ts`, `words.ts` or `times.ts`: M2, P1 to P13, P15, RT2, RT4, RT5, RT9, RT17, RT18, RT20, RT21, RT23 and RT24. That shows the text fits. The combined copies were not run, and all of them together was not tried.

A later change that adds a second heading to the viewer, or a gap to the pretend day that touches another with the same reason, will need this check adjusted.
