# NP5. "Try again" skips the last steps: already done in the base

**No patch.** The base already has the cure the queue asks for, and a test for it.

## What was wrong, and where it is mended
"Try again" used to only close the sheet. In the base, `parent/src/sheet.ts` has one `send(sheet, job)`, used by the first try and by "Try again". It runs the sheet's own `after(done)` and then closes. In `limits.ts`, `after` clears the kept edits once the save is through. Every sheet with a sender has an `after` (read in all of `parent/src/sheets/` and `child-now.ts`).

## Proof (PROVEN, built page, real server, real browser)
The standing test is `parent/test/mended-browser.ts` J. I also ran a throwaway probe of the queue's other case: add a day off, lose the reply, Try again, reopen. The probe is not kept.

| Code | J: Sam's 60 after Alex's next save | Probe |
|---|---|---|
| Base | 60, ok | edits waiting 0, Snow day listed once, ok |
| Broken so that Try again only closes | 105, FAIL "Sam's 60 was undone" | edits waiting 1, Snow day listed twice, FAIL |
| Put back | 60, ok | edits waiting 0, listed once, ok |

Also passed on the base: mended-browser R and T, control-browser "a lost reply in a sheet", the parent type check, and 46 of 46 in `vitest run parent/test`. My first try at the break had a syntax error and proved nothing; the table is from the second. The whole browser suites were not run.

## Not covered
If the reply is lost and the parent closes the sheet instead of pressing Try again, the edits are still kept, because `after` only clears them when the save is known to be through. READ, not run. That is a different path from NP5; the queue points to a separate late-save item.

## Clashes
None, as nothing changes. Any patch that edits `send` or the submit handler in `sheet.ts`, or `after` in `limits.ts`, should run J again.
