# NR17: a give-back could land on a day with no play

Kept and mended, **not deleted**. Base: `factory/two/base`. Patch: `two-NR17.patch` (one condition, its comment, and four lines in an existing test).

## What was wrong

`whereItLands()` (`rules/src/correct.ts`) skips later days with no play, but never asked that of today. At 17:40 on a day with 0 minutes it put the given-back minutes on today. It now asks that today has some play, usual or given by hand: `funSeconds > 0`, from `pot()`, which was already worked out there.

## What the check changed

The first version asked `usual(today) > 0`. That was wrong on a 0-minute day when a parent had given 30 minutes by hand: the child spends them, a parent says it was school, and the refund went to Saturday though it could be played tonight. That is also the likeliest way to have used fun time on such a day. The test now covers it, and fails on the first version.

## Why not delete, as FIX-QUEUE says

- NR17's fix also deletes `roomForFun()`. That is wrong: `parent/src/fun.ts` 5 and 59 use it, and `tune/16.md` and `16b.md` say keep it.
- `docs/knowledge/13.md` (point 6) and `docs/knowledge/CHECK-AGAIN.md`, both later than the queue, say keep `correct.ts`, mend this slip and call it. That is agents' advice. Nothing has been decided.
- This is the queue's own "If kept" path, and it closes neither choice.

## Proof (PROVEN, 23 December, on a fresh clone with the patch applied)

`rules/test/evening.test.ts`, "never on a day with no play":

| `correct.ts` | Result |
|---|---|
| Base | 1 failed, 38 passed: expected 2026-12-08 to be 2026-12-12 |
| First version, `usual(today) > 0` | 1 failed, 38 passed: expected 2026-12-12 to be 2026-12-08 |
| This patch | passes |

All of `rules`: 5 files, 173 tests passed. `node scripts/typecheck.mjs rules`: ok. No export changed, so other packages were not run.

## Risk

**Nothing shipped calls this function, so no parent or child sees any difference today.** The sheet still gives back for today (`parent/src/sheets/session.ts` 133) and warns if fun has shut.

## Clashes

`two-NR5`, `two-NR9` and `two-NR18` also edit `evening.test.ts`. Their parts for that file apply with this one: NR5 and NR9 before or after it, NR18 before it. Applied only, not run together.

## Still open

Either the give-back sheet calls `whereItLands()` and says the day before the press, or the function goes (keeping `roomForFun()`). Not done here: it changes what a parent sees.
