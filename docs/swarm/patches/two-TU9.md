# TU9: TEST-PLAN rows U64, U65, U66 as permanent tests

Patch: two-TU9.patch, against factory/two/base. Checked and corrected by a second agent on 23 December. Both clones deleted.

## What was wrong
- **U64 (real fault, mended).** A parent's card for a new ask did not show that the other parent had said no to the same thing earlier that day (redteam/6.md hole 9). parent/src/cards.ts now adds "Sam said no at 17:10." It is the judge's own patch from redteam/6.md, fix 7. Same thing means: time and time, or the same page address. Only today (the day turns at 04:00). The child can still ask.
- **U65 (test only).** The real server behaves, in all 720 orders. New: server/test/control/every-order.test.ts.
- **U66 (not written here).** It needs two sets of rules saved in one call, which the base lacks. two-NP6.patch builds that, and I read its tests in rules.test.ts: "if either of the two cannot be saved, neither is" and "a site from today ... is one call that saves both" (tried twice, same version). They cover the row. **U66 is only covered once NP6 is joined.**

## What the second agent changed (U65's test only)
- The minutes were only compared between the parent's view and the laptop's, by the same sum over the same orders, so both could be wrong together. Each is now also held to 15 minutes a gift.
- Every refusal is now checked (which answers were refused), not only the take back.
- The second test replayed 360 orders the first had already done. It now runs only those with the ask before the gift.
- A check that could never fail (more than two gifts wanted) is gone.
- cards.ts and its test are unchanged.

## One wording change to U65
The plan says "exactly one gift when the page sends it as the answer". If the other parent's no reaches the ask first there are none, which is right: the first answer wins. The test asks for exactly that.

**Not mended here:** the base page does not yet send a gift as the answer (redteam/24.md fix 2). "Give 15 min" with an ask on screen, then the other parent's yes, can still give 30. That is T15.1 in the patch queue. U65 is proved for the server only.

## Proof (23 December)
Each break was made on purpose, then put back. The test failed every time:

| Break | Fails |
|---|---|
| cards.ts without the new line | "a no at 17:10, then the same ask" |
| cards.ts without the today check | "a no from yesterday, or for something else" |
| orders.ts ignores a take back | U65 ("stopped": true, wanted false) |
| asks.ts lets a later answer replace the first | U65 ("gifts": 2, wanted 1) |
| asks.ts gives a minute less on a yes | U65 ("extra": 840, wanted 900) |

On a fresh clone with the patch:
- server/test and parent/test: 19 files, 148 tests passed.
- control-browser.ts: every job done. mended-browser.ts: job D only (yes after the other parent's no), passed.
- Then two-NP6.patch on top, no rejects: rules.test.ts and asks-card.test.ts, 13 tests passed.
- After that run I shortened the failure list to five and renamed one argument in every-order.test.ts. On another fresh clone: same tree, server and parent type checks ok, both new test files passed (4 tests).

## Risks
- "The same address" is exact. An ask for a slightly different address on the same site shows no earlier no.
- If a no was followed by a yes, a third ask that day still shows the no. True, but not the whole story. Left as the judge wrote it.
- every-order.test.ts empties three tables between orders. A new table for asks or orders must be added there. It takes 10 to 40 s, by how busy the computer is.

## May clash with
- two-T15_1.patch adds the same two lines to `drawAsks()` in cards.ts, without the today check, so whichever goes second will be refused there. Keep one of the two: this one, which is safer for a page left open past 04:00.
