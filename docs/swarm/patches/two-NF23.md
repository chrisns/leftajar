# NF23: "It can say nothing about minutes" ran with no pictures read

**Built.** Tests only: `find/test/find.test.ts`. Patch: `two-NF23.patch` (`patch -p1`). The base did not have it.

## What was wrong
The test ran `find` on the sessions with an empty map of picture words and never ran the evenings. Measured on the base: 13 suggestions, only "school" and "cannot-tell". "changed-part-way", "own-interest" and "No mention of ..." were never produced, so their wording was never checked. With the saved words and the evenings there are 37 suggestions, all four verdicts and all four reason kinds, and today's wording passes.

## The change
The test now uses the saved words and the evenings, and asserts that all four verdicts and reason kinds are reached, so it cannot go hollow again. It moved into the "measured on the invented pages" block, where the saved words are already loaded.

## Proof (PROVEN, 23 December 2026)
Code broken on purpose in `find/src/suggest.ts`: "the last N pictures" made "the last N minutes". Old test and new test run together:

```
FAIL  find/test/find.test.ts > measured on the invented pages, misses included > it can say nothing about minutes
AssertionError: expected '[{"deviceId":"laptop-1",...' not to match /minute|time left|%|score/i
 Test Files  1 failed | 1 passed (2)
      Tests  1 failed | 1 passed | 36 skipped (38)
```
The one that passed is a copy of the old test: it did not see the fault.

Code put back:
```
npx vitest run find/test:  Test Files 4 passed (4), Tests 48 passed (48)
tsc -p find/tsconfig.json: 0
tsc -p find/tsconfig.tools.json: 0
```
The patch applies to a fresh clone of the base and gives the same file.

## Risks and limits
- None to the product.
- Two "because" sentences are still not produced by the fixtures: "What was in use is not in these pictures." and "Every page is on your homework list, so there was nothing to compare." Neither has a number in it.
- The test reads only `suggestions`, as before, not the rows in "what to look at".

## May clash with
Other patches that edit `find/test/find.test.ts` (NF1 to NF16, RT7, T14_2): the hunks may need placing by hand. A patch that changes which verdicts the fixtures reach (for example NF8, or a change to the unlisted-site rule) could trip the two list assertions; check that by hand when joining.
