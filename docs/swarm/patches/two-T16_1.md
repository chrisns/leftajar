# T16.1: the strip counts to what really ends first

## What was wrong (the base did not have it)
- The strip read only `funLeft`. At 18:55, with fun closing at 19:00, it said "1 hr of fun left". The same for a parent's stop in 5 minutes and for a site opened for a while. "My time" said the same wrong figure.
- Warnings did not say what to do. Parents were not told that a game can lose unsaved work.

## The change (`tune/16.md` section 4, patch 1, joined by hand where the base had moved)
- Strip: "5 min until fun closes" (or "until this site closes", "until the laptop closes") when that comes before the minutes run out.
- "My time": fun, and free time for finding out, are each the smaller of the minutes left and the fun hours left (`roomForFun`). The second was added at the check: at 18:55 the page still said "Free time for finding out: 30 min", and finding out stops with fun.
- Warnings: "Find a place to stop." above 6 minutes, "Save now." at 6 or less. Base's wording for homework a parent opened is unchanged.
- Parents: one line on the "Fun" kind, one warning on the stop sheet when "Now" is chosen. A code comment in `contract/src/orders.ts` that said no page is closed with work in it is corrected.
- Covered page: "Your words are safe while this page stays open. To keep them, copy them into a document:".

Patch 2 of `16.md` (T16.2) is not in this.

## Proof (made again by a second agent, on fresh clones of the base)
Before (tests in, source untouched), `extension/test/enforce/shutting.test.ts`:
```
AssertionError: expected '1 hr of fun left' to be '5 min until fun closes'
AssertionError: expected '1 hr of fun left' to be '8 min until this site closes'
AssertionError: expected '30 min free left' to be '5 min until fun closes'
AssertionError: expected '1 hr of fun left' to be '5 min until the laptop closes'
Tests  8 failed | 11 passed (19)
```
After:
- `npm run typecheck`: every project ok.
- `vitest run extension parent contract rules`: 24 files, 405 tests passed (server, find, release and proof tests not run).
- `extension/scripts/enforce-browser.ts`: All passed, including "a warning: About 5 min until fun closes. Save now."
- `parent/test/control-browser.ts stop` (the stop jobs only): Every job done.
- `proof/scripts/evening.ts`: the whole evening passed, 12 minutes.
- Broken on purpose, one line at a time: the cap on fun, the cap on finding out, and the strip's count of free time each fail a test. The one second of slack in `strip()` (for rounding) is not held by any test.
- `two-T16_2.patch` still applies on top (dry run).

## Risks
- Nothing has been seen on a Chromebook or by a child (`16.md` section 7, tests 4 and 7).
- "My time" shows 0 min of fun, and of free time for finding out, during a stop that lasts the rest of the day. The parent card still says the minutes are kept, and they are lost at 04:00 anyway. The "For school" button spends the same free time and still works after fun closes; the line speaks only of finding out.
- A page that is free because "For school" stays free still says "Free", even if the laptop is about to close. The warnings cover that.
- "Save now" also shows on a film. Harmless.

## May clash with
- Patches that touch `deliver.ts`, `words.ts`, `view.ts`, `stop.ts` or `shutting.test.ts`: two-NE3, NE5, NE7, NE11, NE12, NE14, NE16, NE25, NE26, NE27, NR4, NR10, RT2, RT3, RT6, RT11, RT13, RT23, RT24, TU3. None was tried together with this one.
- T16.2 goes on top of this.
- `FIX-QUEUE.md` NR17 would remove `roomForFun` as unused. Keep it: `view.ts` now uses it.
