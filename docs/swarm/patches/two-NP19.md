# NP19: a lost reply to an answer or a limits save is tried again

Low. Tests only. Patch: `two-NP19.patch`, one new job (Q) in `parent/test/mended-browser.ts`. Product code is unchanged, and was right already. This replaces an earlier, bigger patch.

## What was missing
- **Limits save:** not missing. `mended-browser.ts` J already loses the reply to `saveRules` and tries again, against the real server. The queue item had not seen it.
- **Answer to an ask:** missing in the browser. The server's own tests send the same answer twice (`server/test/control/asks.test.ts`, `mended.test.ts`), but no test did it from the page.

## What changed
Job Q: built page, real server. Alex says yes with 30 minutes to one ask and no with "After tea" to another. Each reply is lost after it has reached home. A minute later they press "Try again". The second call must be the same as the first, the kept answer must not change, and there must be one gift.

## Why not the pretend server, as the queue says
The first patch taught `control-household.ts` to accept repeats. That copies the server's rule by hand, so it tests the copy and can drift. It also clashed with NP6, and its answer job used only a "no", which cannot show anything counted twice. The pretend server still refuses a repeated `answerAsk` or `saveRules`. Tests of those lost replies belong in `mended-browser.ts`.

## Proof (PROVEN, fresh clone of the base)
Nothing was broken, so there is no "fails before". Breaking the server on purpose shows the jobs can fail:

| Server | Job | Result |
|---|---|---|
| As it is | whole `mended-browser.ts` | 27 ok, "All passed" |
| Refuses a repeated answer | Q | FAIL, the sheet never closes |
| Gives the minutes again on a repeat | Q | FAIL, gifts 30 and 30 |
| Refuses a repeated save | J | FAIL, the sheet never closes |

`node scripts/typecheck.mjs`: every project ok.

## Not covered
A lost reply to a yes that opens a site, and "Try again" on the ask card itself (Q uses the sheets).

## Clashes
None found. It applies after each of the other patches here that edit this file (NP6, NP9, NR1, RT18, T14_2, T15_1), one at a time, and Q and J pass on each. All of them together was not run. `two-T14_2.md` lists a clash with NP19 in `control-household.ts`: that no longer applies.
