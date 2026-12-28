# two-NC18: keeping a correction for a day to come was not tested

**Status:** built, then corrected by the breaker on 23 December. Tests only; the product code was right and is unchanged.

## What was wrong
A parent may take at most half of a day's fun time, and may take it from a day still to come. The clean-up in `server/src/control/clean-up.ts` line 20 therefore keeps such a correction until that day is over, even when the time it was taken for is past its seven days. No test covered this. With the rule removed, all eight tests in `minutes.test.ts` still passed.

## The change
One new test in `server/test/control/minutes.test.ts`. The day is Saturday 19 December, with 120 minutes of fun, so 60 is the most.
1. 40 minutes are taken on 8 December for that Saturday.
2. The clock goes to 03:59 on Sunday, the last minute of Saturday (a day turns at 04:00). The clean-up runs.
3. Taking 21 more is refused ("half"). Taking 20 more is allowed, so the refusal comes from the 40 and not from another rule.

## What the breaker changed
- The first version checked at 10:00 on the Saturday, so its clock could not tell a day that ends at 04:00 from one that ends at midnight. This one can.
- One clean-up and one check do the work of two, and the test is three lines shorter.

## Proof (PROVEN, all run here, `minutes.test.ts` unless said)
| Test | Code | Result |
|---|---|---|
| Old | `AND day < ?` removed | 8 passed: the fault was missed |
| New | `AND day < ?` removed | 1 failed, 8 passed (the 21 was allowed) |
| New | `day < ?` made `day <= ?` | 1 failed, 8 passed (the 21 was allowed) |
| New | calendar date (UTC) in place of `dayNow` | 1 failed, 8 passed (the 21 was allowed) |
| New | put back (`cmp` equal to base) | 9 passed |
| New | fresh clone of the base, patch applied | 9 passed |

The other half of the rule, that a correction does go once its day is over, was already tested: with corrections never erased, `notes.test.ts` fails.

Type check: `server/tsconfig.json: ok`, `server/tsconfig.tools.json: ok`. The whole server suite was not run again after the breaker's change, which is to this one test only. It passed (99 of 99) with the first version.

## Risks
None to the product. The test relies on the example rules giving 120 minutes on a Saturday, so changing those means changing the numbers here.

## Clashes
- NC2, NC4, NC7 and NC8 each apply after this one (tried one at a time).
- NC2 changes `clean-up.ts`. With it joined, this test file passes 9 of 9. With NC4, NC7 or NC8 joined it was not run: run it after joining them.
- NC4 does not apply on top of NC2 (`clean-up.ts` and `asks.test.ts`). That is not caused by this patch.
