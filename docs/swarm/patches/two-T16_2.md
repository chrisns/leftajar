# T16.2: two rare losses of warnings and work

## What was wrong (the base did not have either)
1. **A warning no page could show was used up.** `worker.ts` wrote down "told" before sending. If the only page was still loading, or could not hold our script, that warning was never said again (`data.told` had it).
2. **A covered tab the child had already muted could be thrown away by Chrome.** `silence()` in `deliver.ts` set `autoDiscardable: false` only when it did the muting itself.

## The change (`tune/16.md` section 5, patch 2, as written)
- `worker.ts`: if no page that was to show a `warn-` note heard, put `told` back. The next look says it, with the time then left.
- `deliver.ts`: a tab the child muted is marked "do not discard" too. It stays muted when the cover lifts.
- Stand-in Chrome: it now keeps `autoDiscardable`. Two new tests in `shutting.test.ts`.

No FIX-QUEUE item is closed by this row. It does not need T16.1: it applies on the base and on top of `two-T16_1.patch`.

## Proof (stand-in Chrome)
Before (tests in, source untouched):
```
x a warning that no page could show is said at the next look, and once
    expected [] to deeply equal [ 'About 8 min until the laptop closes. Finish what you are writing.' ]
x a covered tab the child had muted is still not thrown away, and stays muted
    expected [ true, true ] to deeply equal [ false, true ]
Tests  2 failed | 14 passed (16)
```
After:
```
shutting.test.ts: Tests 16 passed (16)
npm run typecheck: every project ok
vitest run extension: 11 files, 147 tests passed
```
The patch applies to a fresh clone of the base and gives the same files.

## Risks
- **Not run in a real Chrome or on a Chromebook.** That `autoDiscardable: false` saves a drawing is a GUESS until test 6 in `16.md` section 7.
- A warning due while the only page showing can never hear (a help site, a Chrome page) is now tried at each look and said on the next ordinary page. Late, but with the right minutes. It adds no extra looks.
- If one page heard and another did not, it counts as told (as before).
- A tab the child muted stays protected until it is closed. A little memory.

## May clash with
- `two-NE12.patch`, `two-RT23.patch`: tried. One hunk each fails in `deliver.ts` and in `fake-chrome.ts`, because they change the next line. Join by hand: keep their `if (...)` line and add our `else` to the closing brace above it; keep both new fields in the stand-in.
- `two-T17_2.patch`: tried, ours applies after it (not run together). `16.md` says to ignore 17's note about moving `toldBefore`.
- `two-T16_1.patch`: applies after it (not run together).
