# NF8: short plurals gave a false "own interest"

Built. Base did not have it. Patch: `two-NF8.patch` (`patch -p1`), files `find/src/suggest.ts` and `find/test/find.test.ts`.

## What was wrong
`stem` cut each word to one form and only cut a final "s" from words of five letters or more. So "bees" never matched "Bee facts", nor wars, cats or shoes; "viruses" never matched "virus". The parent was told "No mention of bees was found".

## What changed
Each word now keeps itself plus every likely singular (ies to y, es after o, sh, ch, x, ss or us, final s unless ss). Nothing shorter than three letters. Two words match if any form is shared. Each topic is still listed once, as typed.

## Proof
Before (new test, old code):

    AssertionError: bees against bee: expected [ 'no-school-page', …(1) ] to not include 'no-page-matches-topic'
    Tests  1 failed | 37 passed (38)

After, all find tests and the package type check:

    Test Files  4 passed (4)
    Tests  49 passed (49)
    find/tsconfig.json: ok
    find/tsconfig.tools.json: ok

Base before any edit: 48 passed. No pinned count moved, including the 18 sessions and 26 evenings. Server and parent tests were not run.

## Still worth having after "drop own interest"
The base still returns "own interest" (that removal is NF26, not done here). The same matching also finds the school-side fact "N pages have X in their name", so this stays useful after NF26. The new test only asserts the absence of the doubting reason and the presence of the school one, so NF26 should not break it.

## Risks
- More matches mean more "school", the kinder mistake. Some false ones: "news" now matches "new", "mars" matches "mar".
- A topic whose singular is a filler word is now dropped too ("tops", "cans").
- "gases" still does not match "gas".

## Clashes
`find.test.ts` is also changed by NF3, NF4, NF6 and RT7. All four patches dry-run clean on top of this one (not run together). No other of those changes `suggest.ts`. NF26, when built, will edit `suggest.ts` near these lines.
