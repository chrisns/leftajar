# NP7: Remove or Change on one child's line. Already done in the base

No change and no patch. The base (factory/two/base) already has the FIX-QUEUE.md cure and its tests, and the clone has no source difference from it.

## What was wrong
A site that was homework for one child and fun for another has two lines on the list. Remove or Change on one line acted on every child with the site.

## How the base cures it
- parent/src/sheets/sites.ts: each line carries its kind and site, and lineOf() acts only on the children whose kind matches that line.
- parent/test/mended-browser.ts: checks L1 (Remove) and L2 (Change). FIX-QUEUE.md suggested control-browser.ts; they are here instead.

## Proof (PROVEN, run 23 December)
Base as it is:

    Juniper: school | Rowan: not on the list
    ok    L1 remove one child's line
    Juniper: school | Rowan: ask
    ok    L2 change one child's line

With the kind filter removed from lineOf(), verbatim from the log:

    == BROKEN: the tap forgets the kind, so acts on every child with the site
    43c43
    <     return row && { key, one, site: row.site, whose: new Set([...row.kinds].filter(([, k]) => k === one).map(([childId]) => childId)) };
    ---
    >     return row && { key, one, site: row.site, whose: new Set([...row.kinds].map(([childId]) => childId)) };
           the line in Fun: scratch.example | Rowan | Change | Remove
           Juniper: not on the list | Rowan: not on the list
    FAIL  L1 remove one child's line
           Juniper's homework site went too
           + actual - expected
           
           + 'not on the list'
           - 'school'
           
           pressed after Change on Rowan Fun: [ 'Fun', 'Juniper', 'Rowan', 'Today' ]
           Juniper: ask | Rowan: ask
    FAIL  L2 change one child's line
           Expected values to be strictly equal:
           
           'ask' !== 'school'
           
    2 FAILED

Put back (same file as base): L1 and L2 pass again.

Also: control-browser.ts 'put a site' check ok, typecheck of parent ok, vitest parent/test 4 files and 46 tests passed. The rest of the browser checks were not run.

## Risks and clashes
Nothing changes, so nothing clashes. One test gap: L1 and L2 assert only that Juniper is untouched. Rowan's result is printed but not asserted, so a Remove that did nothing would still pass.
