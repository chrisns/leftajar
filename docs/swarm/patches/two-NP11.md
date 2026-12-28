# NP11: a save that lands late wipes newer edits

## What was wrong
The item has two halves. Only one was still true in the base.

- **Closing the wrong sheet: already cured.** `sheet.ts` only closes when `open === sheet`, and every opening makes a new sheet. No change. The new test covers it. (`isOpen` is still unused; left alone.)
- **Wiping newer edits: real, in the limits sheet only.** Unsaved changes are held per child and shared by each opening of the sheet. When a save came back, `kept.clear()` threw away all of them, including ones made in a sheet opened after it was sent.

Give, stop, open-site, session, sites and words keep their choices inside the one sheet, so a late reply cannot reach a newer one (read, not run).

## The cure
`parent/src/sheets/limits.ts`: the step that saves notes what it takes. Once home has it, only those entries go, and only if they are still the same change. The same setting changed again in the meantime is kept. "Try again" runs the same step, so it does the same.

The check on this patch made it smaller: the note was a variable shared by the whole sheet and is now local to the press, and `after` is the plain refresh most of the other sheets use. The test now waits for the page's own second look at home, not only for a fixed time.

## Proof (PROVEN, on a fresh clone with this patch)
The new check in `parent/test/control-browser.ts` holds the save, closes, reopens, changes fun again and the opening time, then releases.

- With the fix: ok, three times out of three.
- Each of these, put in and taken out again, makes it FAIL:
  - no fix: "1 h 30 min" (the newer change) never shows, it was wiped
  - clearing by name only, without asking if it is the same change: the same failure
  - never clearing: "Nothing changed yet" never shows after the second save
  - no `open === sheet` guard: "the sheet opened since is still open"
- Type check: ok for every package. `vitest run parent`: 4 files, 46 tests passed. All of `control-browser.ts`: "Every job done."

## Risks (both there before, not changed)
- Pressing Save in the new sheet before the old reply lands is refused as "The other parent has just changed these limits", which is the wrong name for it. Nothing is lost.
- Between the save landing and the page hearing the new limits, the sheet shows the old numbers for a moment.

## May clash with
Any patch touching `press` or `after` in `limits.ts`, or adding a check just before "a snow day" in `control-browser.ts`. NR1, RT13, T14_2, T19_1 and TU6 also change `limits.ts`, but other lines (read, not joined).
