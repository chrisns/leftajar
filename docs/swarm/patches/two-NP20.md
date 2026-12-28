# two-NP20: every page test was in winter

**Status:** built. Tests only; the product code was right and is unchanged. The base did not already have it.

## What was wrong
The page tests and the pretend household sit on 22 December, when London is on UTC. Words that used UTC instead of the family's clock would have passed, and been an hour wrong all summer.

## What the patch adds
- `parent/test/summer.test.ts` (new): three tests on Thursday 1 July 2027 for `funWords`, `orderWords` and `claimLine`, including "the end of today" (04:00 at home is 03:00 UTC) and the day turning at 04:00 at home.
- `parent/test/control-browser.ts`: an optional `deviceZone` for a job, and one job with the browser in Pacific/Auckland. It checks that the zone took effect, then that the parent page still says "16:42".

A separate file, so that it does not clash with patches that add to `time.test.ts`.

## Proof
Words made to use UTC (`say.ts`, `told.ts`, `cards.ts`):

```
summer.test.ts (3 tests | 3 failed)      time.test.ts: all 13 still pass
  expected [ 'Fun opens at 14:30' ] to deeply equal [ 'Fun opens at 15:30' ]
  Expected: "Fun stopped until 17:00"   Received: "Fun stopped until 16:00"
  Received: "Juniper said: for school, “volcano poster”. 15:08 to 15:16."
```

Page made to use the device's zone (`zoneOf` in `parent-page.ts`):

```
FAIL  a device set to another zone still shows the clock at home
  waiting for locator('dialog.sheet').getByText('Alex gave 15 min at 16:42. This would be on top.')
1 failed.
```

A whole-suite run with that break (with an earlier wording of the new job) failed only the new job, so no older job saw it.

Source put back (`diff -r` against the base: nothing):

```
vitest parent/test        Test Files 5 passed, Tests 49 passed
control-browser.ts        another zone: ok
typecheck parent          tsconfig.json: ok, tsconfig.tools.json: ok
```

The whole of `control-browser.ts` passed ("Every job done.") before the last small change to the new job; only that job was run again after it.

## Risks and limits
- None to the product.
- The dates are fixed, so they do not age. The summer tests use `exampleRules.juniper`: changing its hours or 2027 terms means changing the expected times.
- The browser job catches a device zone leaking into the page. It cannot see an hour's error from using UTC, because its data is still in December; the unit tests cover that for the three functions only. Other clock words (`sayWhen`, the "Changed today" rows, the strips) still have no summer case.
- `parent-page.ts` falls back to the device's zone when no day has loaded. Not changed, not tested here.

## May clash with
Patches that also edit `control-browser.ts`. NP11, 16, 17, 18, 19, 21, 22, 23, 3, 4, 6, 9, RT10, 13, 24 and T16_1 were each applied to a fresh base and this one then still applied. NE5 and NP2 do not apply to the base alone, so they were not checked. Stacks of several together were not tried.
