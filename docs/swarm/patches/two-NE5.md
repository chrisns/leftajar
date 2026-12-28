# NE5. An ask nobody answers blocks that ask for good

22 December 2026. Patch: `two-NE5.patch`, on `factory/two/base`. Apply with `patch -p1`. 0.2 only.

## What was wrong

**Half was already mended in the base.** `isWaiting` in `my-time.ts` lets a time ask lapse at 04:00 and a site ask after 7 days, and `mended.test.ts` has a test for the time ask. So the test in the queue passes there without any change. Still wrong:

1. **A lapsed ask vanished without a word.** Both of the child's pages left it out. NE5 asks for "Nobody answered".
2. **Five site asks still blocked "more time".** The limit of five counted both kinds, so a child could be stuck for up to a week.
3. **Nothing tested** the 04:00 turn, day 6 and day 8 for a site, or a late yes.

## What changed

| File | Change |
|---|---|
| `extension/src/enforce/my-time.ts` | One rule, `asksToShow`, for both pages: all that wait, today's answers, and what lapsed lately. Five is now a limit on sites only |
| `extension/src/enforce/view.ts`, `words.ts` | "nobody answered, and nobody said no. You can ask again, or go and find them." |
| `extension/src/enforce/messages.ts`, `parent/src/child-now.ts` | The same on the child's own page, with its day ("Yesterday at 17:01"). `lapsed` comes from the laptop, so the page has no second copy of the rule |

This is `redteam/14.md` patch A with three differences:

- **A site ask is told too.** Patch A let it vanish.
- **An ask that never left the laptop** says "It did not reach your grown-ups in time". Nobody ignored it.
- **"Nobody answered" goes away again:** 3 days after asking for time, so Friday's is still there on Monday until the hour it was asked. 9 days for a site. My choice of numbers.

**Not taken:** patch A's line for `worker.ts`. `tune/15.md` change 8 (T15.1) has the agreed words.

## Proof (all PROVEN)

**Before,** new tests on the base code, `npx vitest run extension/test/enforce/home.test.ts --maxWorkers=1`:

```
× nobody answers: the next day the child may ask again, and reads that nobody answered
× an ask that never left the laptop does not say that nobody answered it
× sites wait a week, five at a time, and never stop the child asking for more time
× a yes that comes after the ask has lapsed is still said, and shown
Tests  4 failed | 9 passed (13)
```

The first fails because Monday's ask is missing, the third because "more time" is refused after five sites. The fifth new test (04:00) passes on the base, as it should.
The browser check failed on the child's page with "Your grown-ups have it. No answer yet? Go and ask them." for yesterday's ask.

**After:**

```
npx vitest run extension/test/enforce extension/test/words.test.ts parent/test --maxWorkers=1
Test Files  11 passed (11)      Tests  137 passed (137)

npm run typecheck -- extension parent proof        all five: ok

node parent/test/control-browser.ts "nobody answered"
ok    an ask nobody answered says so, with its day, and never says no
node parent/test/control-browser.ts child          11 checks, all ok
```

**Each part broken on purpose, then put back** (`home.test.ts`, 13 tests):

| Break | Tests that fail |
|---|---|
| A time ask waits for ever (the fault as first reported) | 5 |
| It lapses at midnight, not 04:00 | 1, the 04:00 test |
| A site ask waits for ever | 1, the sites test |
| A site ask lapses after five days | 1, the sites test |
| Sites hold up "more time" | 1, the sites test |
| A late yes is dropped | 1, the late yes test |

The patch applies to a fresh clone and gives exactly this code.
**Not run:** `extension/scripts/enforce-browser.ts`, a Chromebook, the ChromeOS machine, the whole suite. `TEST-PLAN.md` U47 is still to do by hand.

## Risks

- **The week is a fixed 7 days, not `keptDays`.** They match while the household keeps 7. With fewer, a site ask blocks itself for the days between. With more, the child reads "nobody answered" while a parent still could. The jam always ends. `enforce/` does not hold `keptDays`; if the number ever changes, change this one too.
- An old time ask still sits on the parent's page for the kept days, so a week of silence can leave seven cards. T15.1 mends that on the server.
- A child who asks daily and is never answered sees two or three "Nobody answered" lines. True, and it says what to do.

## May clash with

- **T15.1** (`tune/15.md`): it stops a yes about time from popping up on a later day. My last test gives a yes the **next** day and expects it to be said. The minutes are given on the day of the answer, so that yes is real and must still show. T15.1 compares the day of the answer with today, so by reading both hold. Run `home.test.ts` after joining them.
- Anything that edits `asks:` in `view.ts` or `myTime`, `told()` in `child-now.ts`, or the end of `home.test.ts` (NE1, NE3 and NC items may add tests there: keep both).
