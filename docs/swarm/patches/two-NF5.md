# NF5: the same insult ten times in a minute was reported once

## What was wrong
`readDocs` (`find/src/in-docs.ts`) keyed each copied message on name, time shown and words, so that a thread drawn both in
the margin and in the side panel was not listed twice. Real repeats at the same minute collapsed into one too.
The base did not have a fix, and no earlier patch touched this file.

## The fix
Copies are kept per place (margin, side panel). For each message the place showing more copies gives them all. They are never
added together. The function still stands alone inside the page.

## Proof (`node find/scripts/browser.ts`, Chromium 151, invented pages)
Before, with the new checks:

    FAIL  the same words ten times at one time are ten: "[[\"you are rubbish\",1]]"
    FAIL  a thread in the margin and the side panel is counted once: "[[\"you are rubbish\",1],[\"that is not kind\",1]]"
    FAIL  the place that shows more gives the number: "[[\"you are rubbish\",1]]"
    Chromium 151.0.7922.34, 3 failed

After:

    PASS  the same words ten times at one time are ten
    PASS  a thread in the margin and the side panel is counted once
    PASS  the place that shows more gives the number
    Chromium 151.0.7922.34, 0 failed

Type check: `find/tsconfig.json: ok`, `find/tsconfig.tools.json: ok`. `vitest run find/test`: 4 files, 48 tests passed.
The "Wrong" and "Not" lines about the drawn documents in the browser script are the same before and after.

## Risks and limits
- NOT TRIED on a real signed-in document. Class names, and the panel markup in the test pages, are from reading only.
- If the panel showed a different time for the same post than the margin, it would be listed twice (as before this change).
- Repeats now count towards the 300 message limit. Past it the result says it was cut short.
- Repeats now sit together, at the place the first one was seen.
- Not changed: `find/src/messages.ts` keys on kind too. Ten equal posts in one thread show as one comment (1 copy) and one
  reply (9 copies). Nothing is lost, but it is two rows, not one row of ten.

## May clash with
NF18 (side panel tests) and NF19: both add to `find/test/docs-pages.ts` or `find/scripts/browser.ts`. The `panelled` helper
here may serve NF18. NF17 or anything else editing `comments()` in `in-docs.ts`.
