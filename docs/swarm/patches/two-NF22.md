# NF22: the test that searches are not asked about had no search in it

23 December 2026. **Built.** Test only. The base did not have it. The product code is unchanged.

## What was wrong
`find/test/find.test.ts` "games, homework pages and searches are not asked about" used a homework page and a game, and no search.
So the code could start asking about searches and no test there would say so.

## The change
Two lines in that test: six minutes of Google search results added to the same day.

## Proof (PROVEN, run here)
The code was broken by hand: in `find/src/suggest.ts`, `hasButton` given `'neutral'` (the kind search results are).

Old test, broken code (the gap):
```
Tests  37 passed (37)
```
New test, broken code:
```
× games, homework pages and searches are not asked about. A game under "for school" is
AssertionError: expected [ { deviceId: 'laptop-1', …(7) } ] to deeply equal []
    "because": "Some pictures have not been read, and the page names say nothing either way.",
    "pictures": 32,
    "says": "cannot-tell",
Tests  1 failed | 36 passed (37)
```
Code put back:
```
find/test/find.test.ts:  Tests 37 passed (37)
find/test:               Test Files 4 passed (4), Tests 48 passed (48)
npm run typecheck:       ok for every settings file
```
The patch applies to a fresh clone of the base with `patch -p1` and gives the same tree. The clone's only difference from the base is that test file.

## Risks
None to the product. It tests one kind of search page (google.com/search), not every search engine.

## May clash with
Other patches that edit `find/test/find.test.ts` (NF2, NF23 and more). Tried against each two-*.patch that touches the file, applied to the base first: this patch still applied over all of them.
