# late-R10: already done in the base

R10 asked for Chrome's answer to be stored after the call, and for the proof to expect it. The joined base already does both, so there is no change and no late-R10.patch.

## Proof by reading

- `extension/src/update.ts`: `updateAsked` is stored before `requestUpdateCheck()` and stored again, with `answer`, after it.
- `proof/scripts/prove.ts`, step "a new release needs no restart": waits until `answer` is present, then needs it to be `no_update`, `throttled` or `update_available`. A missing or null answer fails the step.
- `extension/test/update.test.ts`: expects `answer: 'no_update'` and counts the calls made to the fake Chrome.

## Proof by breaking the code (unit tests, in this clone)

| Change to update.ts | update.test.ts |
| --- | --- |
| none | 15 passed |
| the call replaced by the text 'no_update' | 3 failed, 12 passed (`updateChecks` stays empty) |
| the second store removed | 1 failed, 14 passed (`answer` missing) |

The code was then put back and `diff -r` of extension/src against the base showed no difference.

## Limits

- The browser proof (prove.ts) was not run here. What it does is read from the source only.
- A fake answer written into the code would still pass the browser proof, since it can only see the stored answer. The unit tests catch that.

## May clash with

Nothing. No file is changed.
