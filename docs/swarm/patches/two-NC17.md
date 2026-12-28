# two-NC17: a child's flag on a stored picture was never tested

**Status:** built, then checked by a second agent, who made the test shorter. Tests only; the product code was right and is unchanged.

## What was wrong
A child's flag belongs on the day of the picture it is about (`raiseFlag`, `server/src/control/flags.ts` line 41). The only test of a child's flag used a picture the server did not hold, so the line could be broken unnoticed. A parent would then find yesterday's trouble under today.

## The change
One new test in `server/test/control/notes.test.ts`: a picture on the 8th, a child's flag about it on the 9th. The flag must be in the notes of the 8th, with the time it was raised, and not in those of the 9th.

The check removed two things from the first version: the unseen list, which the test above it already covers, and an exact match of the whole flag, which would have broken for unrelated changes.

## Proof (PROVEN, all run here, 23 December)

| Tests | Code | Result |
|---|---|---|
| Old | broken: filed by when it was raised (`aboutAt: moment`) | 7 passed: the fault was missed (first agent's run) |
| New | unchanged, patch on a fresh clone | 8 passed |
| New | same break | 1 failed (the new test), 7 passed |
| New | broken: the time shown is the picture's, not the flag's | 1 failed (the new test), 7 passed |
| New | broken: shown on every later day too | 2 failed (the new test and the parent's flag test), 6 passed |
| New, with two-NC14 | unchanged | 10 passed |

The first break, shortened:

```
× a child's flag about yesterday's picture stands on the day of the picture only
AssertionError: expected [] to match object [ { id: 'flag-1', …(3) } ]
```

Type check: `server/tsconfig.json: ok`, `server/tsconfig.tools.json: ok`. The full server suite was not run on this shorter version. It passed (99) with the first version on 22 December.

## Risks
None to the product.

Not covered, by reading only: if the flag arrives before its picture, it is filed by when it was raised and is not moved later. That differs only when the two fall on different days. It still waits in the unseen list, so it is not lost.

## Clashes
- two-NC14: same test file, further down. Run together: 10 passed.
- two-RT13 and two-NF27 add tests to other parts of the same file, and two-TU11 changes other lines of `flags.ts`. By reading only, none should clash with this one.
