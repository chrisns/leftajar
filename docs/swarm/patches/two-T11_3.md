# two-T11_3: "See it" on a search result

Base: `factory/two/base`. Apply with `patch -p1 < two-T11_3.patch`. Applies to a fresh copy of the base and gives files identical to the tested ones.

## What was wrong
A search result showed a line and a date, and there was no way to open the picture it came from. The base did not have the cure (`sheets/search.ts` had no button).

## The change
- `parent/src/sheets/search.ts`: each result has "See it". It asks for that day, finds the picture with the existing `stopOf`, and opens the existing viewer over the sheet. Closing the picture returns to the results.
- A deleted picture puts "That picture is no longer kept." under that result.
- If the sheet is closed while the day is on its way, nothing opens later.
- `parent/src/control.ts`: one line, passing `options.look` to the sheet.
- Tests: three new checks in `control-browser.ts`. The pretend search now names a picture the household really holds (it named `p1`, which never exists), with a `findGone` switch.

This is `tune/11.md` patch 2, joined by hand (its old `press()` no longer matches), with the message moved under its own row and the closed-sheet guard added.

No server, contract or find change. Nothing new shows unless the household has turned searching on.

## Proof
Before (tests in, code not):
```
ok    search is not offered until it is turned on
ok    a parent searches, is told the child will see it, and it is there
FAIL  a search result has See it, which opens that picture and comes back to the search
      locator.click: Timeout 6000ms exceeded.
      - waiting for locator('dialog.sheet').getByRole('button', { name: 'See the picture: Linden Example: moat' })
FAIL  a search result whose picture has been deleted says so
2 failed.
```
With the button but without the closed-sheet guard:
```
FAIL  a search closed before the picture arrives does not open it later
      1 !== 0
```
After (real output; the whole `control-browser.ts` ran, with 0 lines saying FAIL):
```
ok    search is not offered until it is turned on
ok    a parent searches, is told the child will see it, and it is there
ok    a search result has See it, which opens that picture and comes back to the search
ok    a search result whose picture has been deleted says so
ok    a search closed before the picture arrives does not open it later
Every job done.

 Test Files  8 passed (8)          (npx vitest run parent find)
      Tests  94 passed (94)

parent/tsconfig.json: ok           (node scripts/typecheck.mjs, every package ok)
parent/tsconfig.tools.json: ok
```
Not run: `parent/test/browser.ts` (the 0.1 page has no search) and `proof/scripts/evening.ts`, which searches against a real server, not the pretend household I changed. By reading, the new button does not upset its checks.

## Risks
- Tried only against the pretend household, not a real server or phone.
- A minute with several windows opens on the whole screen, not on the window that matched. The parent taps it.
- The sheet words any `not-found` as "Searching is not turned on at home". That would now also cover the `day` call, which (by reading) says `not-found` for a child the server does not know. A `bad-request` from it would likewise read "Type a word to look for."
- From reading, not run: after closing the picture, keyboard focus probably does not return to the "See it" button, because the sheet is disabled while loading.

## Clashes
- The patch dry-runs cleanly on top of T13_2 and T14_2 (their saved patches), and on the T11_2 working copy (no saved T11_2 patch yet). Only dry runs: the joined code was not tested.
- The patch queue puts T11.3 after T11.2. This does not need it.
