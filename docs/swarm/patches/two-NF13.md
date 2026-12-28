# NF13: a word found late in a long line was cut out of the line shown

Patch: two-NF13.patch (find/src/search.ts, find/test/find.test.ts). The base did not have it.

## What was wrong
searchWords returned short(line.trim()): the first 297 characters. A word further on was found but not shown.

## Cure
A line of 300 or fewer is unchanged. A longer one is cut from 100 characters before the first word found, with "..." before it.
For a message the author stays in front (capped at 60), because who wrote it matters. Still 300 at most.

## Proof (test: 'a word found late in a long line is in the part shown, with who wrote it')
Before (base search.ts, new test):

    AssertionError: expected 'Linden Example: go on and on go on an...' to match /\.\.\..*and on Zébra$/
    Tests  1 failed | 37 skipped (38)

After (find/test, server control reading and mended tests):

    Test Files  6 passed (6)
    Tests  61 passed (61)

npm run typecheck: every tsconfig ok. The whole suite was not run.

## Risks
- With several words far apart, only the first one's surroundings show.
- The cut can start or end mid-word, or split an emoji (short() could already split one at the end).
- A match inside an odd symbol run that the finder misses falls back to the start of the line, as before.
- Not checked in a browser; the parent page shows the string as it is.

## Clashes
No other patch in patches/ touches search.ts. Applies cleanly on top of two-NF2 then two-NF4 (checked with patch; tests not run on the combination).
