# NP23: a name filter that matches nothing printed "Every job done."

## What was wrong
`node parent/test/control-browser.ts <part of a name>` skips every job whose name lacks the text. A mistyped filter ran nothing, then printed "Every job done." and exited 0. The base did not have a cure.

## Change
One file, `parent/test/control-browser.ts`: count the jobs run, print the number, and fail with exit 1 when it is 0. Product code is untouched. Nothing else in the base reads the old line.

## Proof
Before:

    $ node parent/test/control-browser.ts zzz-no-such-job
    Every job done.
    exit=0

After:

    $ node parent/test/control-browser.ts zzz-no-such-job
    No job is named like "zzz-no-such-job": nothing ran.
    exit=1

    $ node parent/test/control-browser.ts words
    ok    the child asks, half typed words are kept, and the answer is by name
    ok    the family's words: start from the list, add one, take one off
    2 run. Every job done.
    exit=0

`node scripts/typecheck.mjs parent`: both configs ok. `vitest run parent`: 4 files, 46 tests passed. The patch applies to a fresh clone of the base.

The full control-browser run (no filter) was not made. No new test file: the harness is itself the test, and a unit test that starts it would put a browser into the unit suite.

## Risks
Tests only. A script that relied on exit 0 for an unmatched filter would now fail, which is intended.

## Clashes
Several saved patches add jobs to the same file. None touches the three changed places, apart from two-RT13 carrying the old last line as context. A dry run of two-RT13 on top of this one applies cleanly.

## Not done, worth knowing
`parent/test/mended-browser.ts` has the same fault (its `startsWith(only)` filter, then "All passed"). It is not part of NP23 and FIX-QUEUE.md has no item for it, so it is left alone.
