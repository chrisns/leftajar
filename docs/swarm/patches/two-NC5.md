# NC5. Old rules deleted while the past week still needs them

**Built.** Patch: `two-NC5.patch`. Apply with `patch -p1`. It changes `server/src/control/rules.ts` and adds one test to `server/test/control/rules.test.ts`. The base did not have it.

## What was wrong

The clean-up kept the last 90 days of rules, today's and the newest. Rules older than 90 days went as soon as a parent changed them, though the days before the change are still held for `keptDays`. Those days then had no rules, so the family's own school sites were not known when that day was looked at. PROVEN by the test.

**Half of the report is wrong.** It says a correction for yesterday is refused because of this. It is refused anyway: `whatIsWrongWithCorrection` says "That day is over" for any day before today, rules or not. PROVEN by reading `contract/src/claims.ts` 77. Only the refusal's wording differed.

## The change

Keep the version in force on the oldest day still held, and every later one. Today's and the newest are always among them, so one question replaces two. The oldest day is the day of play, which turns at 04:00.

## Proof

The test: rules saved on day 0, changed on day 100, clean-up run. Which rules does the day before the change get?

| | Before | After |
|---|---|---|
| Before the clean-up | version 1 | version 1 |
| Just after it | **none** | version 1 |
| 6 days later, the oldest day held | not reached | version 1 |
| 7 days later, no longer held | not reached | none, as it should be |

Before:

```
× changing rules over 90 days old keeps them for the days still held, and no longer
AssertionError: expected undefined to be 1
❯ server/test/control/rules.test.ts:110:36   (the line after family.cleanUp())
Tests  1 failed | 8 passed (9)
```

After:

```
npx vitest run server/test --maxWorkers=1
Test Files  13 passed (13)
     Tests  99 passed (99)
npm run typecheck -- server
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

- After the failing run, one check in the test was reworded: it used a sign-in that had run out by day 100. It now asks as the laptop. The line that failed was not touched.
- The older test, that old versions go after 90 days, passes unchanged.
- The patch applies to a fresh clone, and the result is identical to mine.

## Risks

- Replaced rules, sealed, can stay up to about `keptDays` longer than before. That is no longer than the pictures they explain.
- Rules already deleted do not come back. The gap closes by itself within `keptDays`.

## May clash with

- `two-NC1.patch` and `two-NC4.patch`: each one's hunks go on after this one (dry run). The joined result was not tested.
- NP6 (two sets of rules in one save) edits `saveRules` in the same file, not this function.
- `server/src/control/README.md` says "90 days, and those in force always". Still true, so left alone, as NC4 edits that table. Clearer when somebody is there: "and those in force on any day still held".
