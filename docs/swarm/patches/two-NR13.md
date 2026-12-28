# NR13: no test asked for a deadline on a page using button time

Tests only: rules/test/properties.test.ts and rules/test/worked.test.ts. Base did not have it.

## What was wrong
The "always has a deadline" property stopped unless `uses` was "fun", and the worked rows compared only `stopsAt()`.
A `decide()` that gave no deadline on button (trust) time passed everything, so a page could go unstopped with the worker dead.

## Change
- Property: "trust" pages now need a deadline, later than now, within the day and within funLeft + trustLeft. The one exception is "For school" where it stays free, which must have none.
- Worked rows with `stops`: `decide().deadline` must equal it, or be null when the page uses "school".

## Checked by a second agent
The fix was right but longer than needed. The worked rows carried a second copy of the "stays free" rule: no row needs it, since those rows already say `stops: null`. It is gone, and the property's exception is two lines.

## Proof
Each break was made in rules/src/decide.ts on a fresh clone and put back. Tests are rules/test, 152 in all.

| Break | Old tests | New tests |
|---|---|---|
| No deadline on any button time | 152 pass | 3 fail |
| None on Just finding out only | 152 pass | 2 fail |
| None on For school (stricter choice) only | 152 pass | 2 fail |
| A deadline on For school that stays free | 1 fails | 2 fail |
| Deadline when trust time ends, not when the page shuts | 2 fail | 4 fail |
| None (product as it is) | not run again | 152 pass |

The patch applies to a fresh clone and gives the same tree as the work copy. `npm run typecheck -- rules`: ok.

## Risks and clashes
None to the product. NR1, NR4, NR6, NR16 and TU2 touch the same test files.
All five were put on top of this one together: every test hunk applied, and no NR13 check failed.
NR1 and NR6 clash with each other in rules/src/case.ts, not with this. NR6's product change was refused there, so two of NR6's own rows failed. Whoever joins them must merge that by hand.
A later row for "For school, stays free" on a laptop with a closing time would fail the worked check, and would need its exception widened.
