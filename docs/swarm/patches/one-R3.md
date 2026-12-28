# R3. A release copies other channels' packages without checking them

**Status: already done in the base.** The patch adds only the missing test. No product code changes.

## What was wrong

In an earlier version, `Records.package()` read `kept/<file>` and `stage()` copied it over every channel's staged file with no check. A damaged kept file could replace a child's good one and the release would report success. (PROVEN by reading that version. It was not run.)

## What the base does now

It was cured before this job:

- `records.ts` 90: `package()` compares the file's SHA-256 with `history.json` before anything is written. Every staging goes through it.
- `release.ts` `stage()`: each channel is staged by itself. One this release did not touch becomes a warning.
- `cli.ts` `say()`: prints "WARNING: these other channels could not be written again. They stay as they were".

## Why the queue's cure was not used

The queue says to refuse the whole release. The base chose otherwise, and an existing test holds it: "a lost package for the trial does not hold up an undo for a child". Refusing everywhere would let one bad file for one child block an urgent undo for another. The harm in R3 (the good staged file lost, and success reported) is gone either way. The tuning queue has no row for R3.

If a parent would rather have a release (not an undo) refuse here, that is a small separate choice. I do not think it is worth doing.

## The test added

`release/test/release.test.ts`: "a damaged package for a child never replaces the good one the server has, and a release to the trial says so". It changes one bit of the child's kept package, releases to the trial, and expects:

- the child's staged package is the same bytes, still offered as 0.1.0
- the trial gets 0.1.1
- the warning names the child's channel and the file
- copying the staged package back into `kept/` mends it, and `restage` is then clean

The older "a swapped package is never staged" test deletes `staged/` first, so it never showed that a good staged file survives.

## Proof

Check removed from `package()` (one line):

    x a damaged package for a child never replaces the good one the server has, and a release to the trial says so
    x a swapped package is never staged
    AssertionError: expected false to be true
      331|     expect(readFileSync(staged).equals(good)).toBe(true);
    Tests  2 failed | 43 passed (45)

Check put back (`records.ts` identical to the base):

    Test Files  1 passed (1)
         Tests  45 passed (45)

`npm run typecheck`: all 11 projects ok. The patch applies cleanly to a fresh clone. The whole suite and the browser tests were not run.

## Risks

None to the product: only a test file changes. The test matches the warning's exact words, so changing them means changing the test.

## Clashes

- Tried after `one-R1.patch` and `one-R2.patch` in one clone: this patch applies. The combined tests were not run.
- `one-R2.patch` does not apply cleanly on top of `one-R1.patch`: 1 of 3 hunks fails in `release/src/release.ts`. That is between those two and needs a hand join.
- R2's queue entry also asks to "check every package before saving (next item)", meaning this one. Whoever joins them should keep the warning, or the undo test above will fail.
- Other patches may touch the same test file. This one only adds a block before "a swapped package is never staged".
