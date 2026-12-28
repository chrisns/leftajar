# NR8: the same minutes on two laptops could be given back twice

## What was wrong
A minute used on two laptops at once is charged once (at most 60 seconds). `whatIsWrongWithCorrection` looked only at one laptop's use and gifts, so a parent could give that minute back once per laptop.

## Change
- `contract/src/claims.ts`: a give-back now works out which minutes each earlier gift was for. Every real minute starts with what it cost over all laptops (60 seconds at most). Each earlier gift, in the order made, takes its minutes out of its own laptop's use. This gift may have what is left. It replaces the one-laptop sum. Taking is unchanged.
- `server/src/control/answers.ts`: the server now hands over all kept minutes of that child (seven days), not only those inside the stretch, and earlier gifts in order. Read only when a parent gives or takes minutes.
- `parent/src/sheets/session.ts`, one line: with nothing to give, the page says "given back already" if the stretch used fun time here, and "It cost no fun time" if it did not.

## The first version was wrong
It took the cost of the stretch over all laptops, less every gift that overlapped in time. Checking found:
- **It still gave minutes twice.** Laptop 1 plays 16:10 to 16:30, laptop 2 plays 16:10 to 16:20. Give back 16:10 to 16:20 on laptop 1, then 16:10 to 16:40 on laptop 2: ten minutes were allowed again, out of laptop 1's own later play that nobody called school.
- **It refused fair gifts.** A gift counted against any stretch it touched, even with no minute of use in both.
- **Its page line could be untrue:** "What it cost has been given back already" for a laptop that had used no fun time.

## Proof
Three new tests: `contract/test/rules.test.ts`, `server/test/control/minutes.test.ts` (real server, two laptops), `parent/test/judge.test.ts` (the words on the sheet).

| Tried on these three files | Result |
|---|---|
| This patch | 36 passed |
| Old `claims.ts` | 3 failed |
| Old `answers.ts` | 1 failed |
| Old `session.ts` | 1 failed |
| The first version's rule | 2 failed |
| No 60 second limit | 3 failed |
| Homework counted as fun | 2 failed |

Fresh copy of the base with the patch applied: `contract/test rules/test server/test/control parent/test` gave 313 passed in 20 files, and the type check passed. `parent/test/control-browser.ts`: every check ok. Nothing was tried on a real Chromebook.

## Limits
- If only part of a stretch was given, that part is taken to be its earliest minutes. The page always gives all of it, so this needs a call by hand, or minutes that reached home late.
- The page knows one day at a time. A gift across midnight can make it offer a different number from the server's. The server has the last word.

## May clash with
Dry runs of every two- patch that shares a file, each alone on top of this one:
- two-RT6 and two-T19_1: one hunk each, the imports of `parent/test/judge.test.ts`. Keep both sides, with one import of `Host` and one of `sessionSheet`.
- No failure: NC7, NC8, NC18, NF7, NP1, NP6, NP15, NP25, NR1, NR2, NR10, NR11, NR15, NR18, RT10, RT13, T14_2, TU6, TU8. Not tested together.
