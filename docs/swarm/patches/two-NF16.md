# NF16: the check that a help search is never picked at random was empty

Tests only. One file: `find/test/find.test.ts`. No product code changes. The base did not already have it.

## What was wrong

The old line asserted that `p0` was not among the "at random" rows. In that day the "nobody said what this was for" row already listed every picture, so nothing was ever picked at random. It passed with the guard deleted.

## The fix

The empty line is removed and one test added. The day has two help searches, one ordinary page whose title names a help service, and one ordinary page. A "just finding out" claim keeps the sitting from being listed before picking. The test expects exactly the ordinary page to be picked, so it also proves that picking happened.

The extra non-search page matters: NF1 takes help searches out before `look.ts` sees them, so a day of searches alone (as the queue suggested) would be empty again once NF1 is in.

## Proof (PROVEN, run on a desktop computer, 23 December 2026)

"Guard deleted" means `&& !namesHelp(s.page.title)` removed from `find/src/look.ts`, then put back.

```
== 1 guard in                      Tests  38 passed (38)
== 2 guard deleted                 Tests  1 failed | 37 passed (38)
   a page that names a help service is never picked at random
   AssertionError: expected [ 'p0', 'p2', 'p3' ] to deeply equal [ 'p3' ]
== 3 old test file, guard deleted  Tests  37 passed (37)    <- the fault
== 4 with NF1, guard in            Tests  41 passed (41)
== 5 with NF1, guard deleted       Tests  1 failed | 40 passed (41)
   AssertionError: expected [ 'p2', 'p3' ] to deeply equal [ 'p3' ]
== 6 vitest run find/              Test Files  4 passed (4), Tests  49 passed (49)
== 7 node scripts/typecheck.mjs    all 15 configs ok, exit 0
```

The patch applies to a fresh clone of the base. It also passes a dry run after each of NF1, NF2, NF6, NF7, NF8, NF9, NF12 and RT7, one at a time (not all stacked).

## Risks

None to the product. The test relies on a "just finding out" claim that cannot be judged being left out of the rows. If that rule changes, the test fails loudly rather than passing emptily.

## Possible clashes

Other patches editing `find/test/find.test.ts` (those listed above). Only NF1 was run together with this one.
