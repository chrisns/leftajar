# NF25: npm run check fails on a computer without tesseract

Patch: `two-NF25.patch`, against `factory/two/base`. PROVEN not already in the base.

## What was wrong
Two tests in `find/test/ocr.test.ts` run the real program, and the main README did not say it was needed.

## Change
- Those two tests are skipped when `openPictureReader()` throws (no program or no English data), and the reason is written to stderr. `console.warn` did not show in my first run (GUESS: the reporter Vitest picks for an agent hides it).
- The `prove` line in `package.json` now starts with a check for tesseract and its English data, so the skip cannot hide a gap there. It is inline, not a `preprove` script, because `two-RT12.patch` adds `ignore-scripts=true` to `.npmrc`, which would skip `preprove` (GUESS: from memory of https://docs.npmjs.com/cli/v11/using-npm/config#ignore-scripts , not fetched or tried).
- One paragraph under "Work on it" in `README.md`.

No product code changed.

## Proof (PROVEN on a desktop computer, 23 December)
tesseract was hidden with a PATH holding only node, /usr/bin and /bin.

Before:
```
Error: Cannot read pictures: the program "tesseract" is not installed or will not start
Tests  2 failed | 2 passed (4)
```
After, without it (`vitest run find`):
```
SKIPPED, two tests of reading words from pictures. Cannot read pictures: the program "tesseract" is not installed or will not start. See README.md, "Work on it".
Test Files  4 passed (4)
     Tests  46 passed | 2 skipped (48)
```
After, with it: `Tests  48 passed (48)`. (Only a comment in the test file changed after these runs.)

`npm run typecheck -- find`: `find/tsconfig.json: ok`, `find/tsconfig.tools.json: ok`.

`npm run prove` without it, with `npm_config_ignore_scripts=true`, exit 1 and nothing else ran:
```
sh: tesseract: command not found
prove needs tesseract and its English data: see README.md, Work on it
```
With it, the guard alone (cut from the `prove` line) passed on to the next command.

The patch applies to a fresh clone of the base, and on top of each of `two-RT9`, `two-RT12`, `two-RT16` and `two-RT21` (the other `two-` patches that touch the root README).

## Not proven, and risks
- The whole `npm run check` and `npm run prove` were not run. A search of the test files found no other test that opens the reader.
- Missing English data with the program present was not tried for the skip; it takes the same path.
- The guard needs a Unix shell. That is fine on macOS and Linux.

## May clash with
- `one-P14.patch` rewrites the same `prove` line (and expects a `browser` script this base lacks). When joining, keep the guard at the front of whatever `prove` becomes.
