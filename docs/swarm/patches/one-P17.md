# P17. "Join by address, not by title" was half proven

**Status:** built, tests only. The base did not have it. The product code is unchanged.

**The one choice to know about.** No row in TUNE-QUEUE.md lists P17 under "Closes", but T10.1 (queued for 0.1) changes the very rule P17 is about. It makes groups join by address **and** title, because every YouTube video has the same address once the "?" part is left off. Two unrelated titles at one address, as FIX-QUEUE.md could be read, would then have to be two groups, and a test saying "one" would fail the day T10.1 went in. So this test uses a pair that must be one group under both rules: "Volcanoes", then "(2) Volcanoes". It does not claim that any change of title joins.

## What was wrong

In "pictures join by address, not by title or likeness" the first and third minutes share an address, but the second, at another address, sits between them. They could never join, so the test gave 3 groups whether or not titles were compared.

## The change

One new test in `parent/test/pages.test.ts`: "one page whose title gains a count of notices is still one group". Two neighbouring minutes, one address, two titles. It expects one group, holding two stops, under the first title.

## Proof

`pages.test.ts` run three ways. `strips.ts` was put back each time and is identical to the base.

| The join line in `parent/src/strips.ts` | Result |
| --- | --- |
| Unchanged | 20 passed (20) |
| Broken: also needs `last.page.title === page.title` | 1 failed, 19 passed |
| T10.1's own line and its `named()` helper, tried only | 20 passed (20) |

In the broken run the old test still passed. That is the gap, now PROVEN by running. Real output:

    x one page whose title gains a count of notices is still one group
    AssertionError: expected [ [ 'Volcanoes', 1 ], ...(1) ] to deeply equal [ [ 'Volcanoes', 2 ] ]
    Tests  1 failed | 19 passed (20)

With the code put back (`pages.test.ts` is the only vitest file in `parent/`):

    Test Files  1 passed (1)   Tests  20 passed (20)
    parent/tsconfig.json: ok
    parent/tsconfig.tools.json: ok

The parent's browser scripts were not run: nothing they load has changed. The patch applies to a fresh clone of the base with `git apply --check` and `patch -p1`, and the result is the same as the tested copy.

## Risks

None to the running system. The YouTube fault itself is **not** mended here: today two neighbouring videos still show under the first one's title. That is T10.1's job.

## May clash with

- **T10.1:** no conflict in meaning. It should still rename the old test and add its own ("two videos at one address are two groups"), which also covers a count of notices. This test may then be dropped as a duplicate, or kept. If a T10.1 patch has the lines just above the old test as context, fit that piece by hand.
- One at a time, on a fresh clone, this patch went on cleanly after each of the saved patches that touch the same file: M2, P2, RT2, RT5, RT16, RT20 and S2. All together was not tried. RT21 and RT23 also edit this file in their working copies, elsewhere in it, but had no saved patch when checked.
