# S6. The record of who looked counts refreshes and pictures nobody saw

**Status: built, with the tuning queue's cures (T4.3 and T8.4) in place of the fix queue's own. One part is described, not cured: see "Not done".** The base did not have it.

## What was wrong

- `day` and `myDay` in `server/src/handlers.ts` wrote an "opened-day" line on every call. The page asks again each minute, so an hour left open wrote about 60 lines for each child. The real looks were buried. PROVEN.
- Opening a full picture also fetches the ones each side (`parent/src/viewer.ts` 28), and each is written as "opened-full". The README did not say so. PROVEN by reading.

## What changed

- `server/src/core.ts`: `recordLook`. The same person, child and day is one line an hour. The hour runs from the line written, not from the last look, so a page left open all evening still shows as a line an hour.
- `server/src/family.ts`: the server remembers these looks in memory only. No database change.
- `server/src/handlers.ts`: `day` and `myDay` use it. **Pictures are unchanged:** every one sent is still written each time.
- `server/README.md`: says both things in plain words.
- `server/test/access.test.ts`: two new tests.

## Proof

Run on 22 December 2026.

**Before** (new tests, old code), `npx vitest run server/test/access.test.ts --maxWorkers=1`:

```
× a page left open writes one line an hour, for each person and each day
AssertionError: expected [ …(60) ] to deeply equal [ [ 'Sam', 'juniper', '2026-12-08' ] ]
Tests  1 failed | 12 passed (13)
```

**After**, `npx vitest run server/test --maxWorkers=1` and `node scripts/typecheck.mjs server`:

```
Test Files  5 passed (5)
     Tests  42 passed (42)
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

The second test, "a day that cannot be written down is not shown, and the next try is still written", passed on the old code too: it guards the new code. To prove it bites, I made `recordLook` remember the look before writing it:

```
× a day that cannot be written down is not shown, and the next try is still written
AssertionError: expected [] to have a length of 1 but got +0
```

Then I put the code back. The patch was checked against a fresh clone of the base: it applies, and gives the same five files.

Not run: browser tests, `npm run prove`, or a rebuild of `server/dist`. No page code changed.

## Not done, and why

- **Pictures fetched ahead still get an "opened-full" line.** `tune/8.md` says correct the words, not the code, because only whoever runs the server can print the record. **If the record is ever shown to the family, do this properly first**, or it will say a parent opened pictures they never saw. So the fix queue's second test ("no opened-full line until it is shown") is not written.
- **Repeated picture lines are not joined.** `tune/4.md` C would join them too, but row T4.3 of the tuning queue, the later ruling, says day lines only until a parent answers B4. To join them later, change `record(` to `recordLook(` in `openPicture`.

## Risks

- A second look within the hour leaves no line of its own. The record says "looked in this hour", not how often.
- A restart forgets the hour, so there may be one line too many. Never one too few.
- A clock put back writes a new line. That is tested.

## May clash with

- S5, S7, T4.1, T4.2 or anything else that edits `core.ts`, the `core` line in `family.ts`, or the imports in `handlers.ts`. Easy to join by hand.
- S15 and S16 add tests to `access.test.ts` or `days.test.ts`. The second test here covers S15's "cannot be written, so not shown" for days, not for pictures.
- Anything that builds a `Core` by hand now needs `looks: new Map()`. In this base only `family.ts` does. `tune/4.md` says `trial/server/src/family.ts` in `leftajar-next` needs the same line.
