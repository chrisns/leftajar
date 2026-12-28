# NC4. An answered ask came back and could be granted twice

22 December 2026. **Built.** Two lines in `server/src/control/clean-up.ts`, one row in its README, one test. The base did not have it.

## What was wrong
The clean-up deleted an answer 7 days after it was given, but kept the ask for `keptDays`. With `keptDays` over 7, the ask lost its answer, showed as waiting again, and a second yes gave minutes again. At 7 or less it cannot happen: an ask is never younger than its answer, so it goes first.

## The change
An answer is deleted only when it is over 7 days old **and** its ask is gone. Asks are deleted just before, in the same step, so both can go in one run. The laptop is still told of an answer for 7 days only: that read has its own limit and was not touched.

## Proof (PROVEN, run here)
`keptDays` 14, a yes for 10 minutes, then a clean-up on day 8. A throwaway probe on the base:
```
WAITING [{"ask":{"id":"ask-1",...,"minutes":20},...,"answer":null}]
SECOND {"askId":"ask-1","says":"yes",...,"at":"2026-12-16T17:00:00.000Z"}
ORDERS [{...,"what":{"kind":"give","day":"2026-12-16","minutes":20}}]
```
The new test in `asks.test.ts`, before:
```
× when asks are kept for longer than a week, an answered one does not come back to be given twice
AssertionError: expected [ Array(1) ] to deeply equal []      (the ask, with "answer": null)
Tests  1 failed | 7 passed (8)      (the 7 include the probe)
```
After, all of `server/test/control` with `days`, `pictures` and `access`:
```
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
Test Files  11 passed (11)
     Tests  89 passed (89)
```
The test also checks that the second yes is refused ("Alex has already said yes"), that no order is made, that the laptop is not told again after a week, and that ask and answer are both gone on day 14.

Not run: `process.test.ts` and `updates.test.ts` (they do not touch this), other packages, a browser. The patch applies to a fresh clone with `patch -p1` and gives the same tree.

## Risks
- With `keptDays` over 7, a parent's note on an answer now stays as long as the ask it answers, 30 days at most. It is sealed. At 7 or less nothing changes.
- An answer kept from before 0.3 may hold an address (see `asks.ts`). It too stays as long as its ask, which holds the same address anyway.
- It does not mend an answer already deleted. That matters only to a server that has already run for over a week with `keptDays` over 7.

## May clash with
- **NC2**, in progress: it replaces the line just above (`DELETE FROM asks`) with `cleanAsks(core, oldest)`, and changes the imports of `asks.test.ts`. Keep both. `cleanAsks` must stay **before** the answers line. NC2 also deletes an ask for a help site early. Its answer then still stays its 7 days, as NC2 wants.
- **NC5**: the next row of the README table.
- **NC3** and others that edit `asks.test.ts`: different lines.

Once this is in, the note in `redteam/13.md` to keep `keptDays` at 7 or 8 because of NC4 no longer applies.
