# NP17: "never past the kinder answer" now tested

Tests only: `parent/test/control-browser.ts`. No product code changed.

## What was wrong
The old test took all 6 minutes before the other parent answered "school". Nothing was left to take, so no button could show whatever the code did. It passed with both guards in `parent/src/sheets/session.ts` deleted (PROVEN, first builder's run).

## What is there now
Two checks, one for each guard.

1. The other parent said "school" first: no "Take minutes off tomorrow?", and no `correct` call.
2. The other parent says "school" while the sheet is open, after 6 minutes were chosen: pressing sends the answer but no `correct` call. Its "6 min" button also shows that minutes could be taken in this household, so check 1 is not passing on an empty case.

The old test is left as it was. It still proves the ordinary take, and leaving it alone lets two-NP9.patch apply in either order.

## Changed by the second look
The checks compared home's stored corrections. They now look at what the page sent (`said(home, 'correct')` is empty), as the queue item asks. A take that was sent but refused would have slipped past the old form, and would do so for certain once the server has its own check.

## Proof (PROVEN, fresh clone of base, 23 December)
"Guard A" hides the take buttons. "Guard B" drops the chosen minutes on press.

| Code | Check 1 | Check 2 |
|---|---|---|
| As it is | ok | ok |
| Guard A deleted | FAIL, no button to take, 1 !== 0 | ok |
| Guard B deleted | ok | FAIL, a take of 6 was sent |
| Both deleted | FAIL | FAIL |
| Button label mended (below) | ok | ok |

The whole of `control-browser.ts` passed ("Every job done", exit 0). `npm run typecheck` passed.

Joined with NP9, RT10, RT6, NR8 and T14_2 (the patches that change `session.ts`, and the nearest test patch), both checks passed, and both failed again with the guards deleted. RT6 did not go on cleanly there: one hunk in `control-household.ts` was refused. This patch does not touch that file, so that is between RT6 and the others.

This patch also applied after each other patch that touches `control-browser.ts`, `control-household.ts`, `judge.ts` or `session.ts` (29, one at a time, applied only, not run).

## Seen, not changed
- PROVEN by reading: in case 2 the button still says "Own interest, and take 6 min" though nothing will be taken. The text above it is right. One line in `main()` mends it: `take > 0 && !kinder(notes)` in place of `take > 0`. Check 2 passes with or without it.
- PROVEN by reading `contract/src/claims.ts`: the server would accept a "take" against the other parent's "school". This matters if their answer reaches home before the open sheet has refreshed, which the page cannot guard. A separate change.
