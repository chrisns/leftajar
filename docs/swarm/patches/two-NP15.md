# NP15: the child is told fun is counted when no limits exist

**Built, then checked and mended by a second agent.** In a clone of `factory/two/base`: `patch -p1 < two-NP15.patch`.

## What was wrong
The list under "What this laptop does" (`notice()` in `parent/src/words.ts`) said flatly that fun minutes are counted and fun pages shut. With no limits saved, `extension/src/enforce/judge.ts` counts and shuts nothing.

## Cure
Both lines now begin "If there are limits,". This is the cure in `tune/13.md`, not the one in FIX-QUEUE (hide the lines when no rules are held).

Why: the setup page reads the same list aloud before the laptop joins, when nothing can know about limits. Hiding would mean a child is never told then. No plumbing is needed. So FIX-QUEUE's suggested test ("no rules, neither line") is deliberately not used.

## What the second agent changed
- **Test moved** from `pages.test.ts` to `judge.test.ts`, which already imports `notice`. The refused hunks after two-RT3, RT5 and RT20 came only from where the test sat.
- **Test cut down:** the loop over the number of days is gone. It could not change these lines.
- **Second line:** "gone or it is late", so "If there are limits" plainly covers both.
- **Notes put right:** they missed two patches that change the same lines, below.

## Proof
Test in `parent/test/judge.test.ts`. Before (new test, old words):

    × the child is told that fun is counted and shut only if there are limits
    Received: "It counts the minutes you spend on fun. Homework does not use them up. It does not count or note help pages."
    Tests  1 failed | 12 passed (13)

After, on a fresh clone with the patch put on (`vitest run parent/test`, then `npm run typecheck`):

    Test Files  4 passed (4)
    Tests  47 passed (47)
    every tsconfig: ok

No browser or laptop run. No child has read it.

## Joining
Dry run of this patch after each other `two-*.patch` that touches `words.ts` or `judge.test.ts` (NP1, NP6, NP25, NR1, NR8, RT6, RT20, T13_2, T19_1, T21_1), applying only. Two refuse the `words.ts` part. The test always goes in.

- **two-T13_2** rewrites the whole list and already cures this fault. Keep its words and drop this patch's. Its second line begins "Then fun pages shut", so let the test's pattern be `/^(If there are limits, |Then fun pages shut )/`.
- **two-T21_1** changes "Homework" to "Homework sites" in the first line. Keep both changes: "If there are limits, it counts the minutes you spend on fun. Homework sites do not use them up. It does not count or note help pages."

## Left alone
"You are told before" is not true every time (T13_2 says "usually"). That is not this item.
