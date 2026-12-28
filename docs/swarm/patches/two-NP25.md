# NP25: dead code in the parent page

## What was wrong
- `chips` in parent/src/sheet.ts took `quietLabel`, which no caller passes.
- `problemWith` in parent/src/judge.ts checked for a help site, then called `whatIsWrongWith`, which checks the same thing first. The two used different words ("never noted" against the server's "never recorded").

## Change
Both removed. The page now shows the server's wording ("never recorded") when it refuses a help-site rule. A test pins that.

## Left alone, against the queue item
- `isConflict` does have a user: parent/src/sheets/words.ts retries a save on it. Deleting it would break the build.
- `sitesSheet`'s `start.childId` has no caller in the base, but two-RT6.patch passes it. Deleting it would break RT6.
- `isOpen` kept, as the item says.

## Proof
Before (new test, old code), parent/test/judge.test.ts:

    Tests  1 failed | 12 passed (13)
    Expected: "A help site can have no rule. It is always open and never recorded."
    Received: "A help site can have no rule. It is always open and never noted."

After, `vitest run parent/test --maxWorkers=1`:

    Test Files  4 passed (4)
          Tests  47 passed (47)

Type check after the change, both parent projects:

    tsc -p parent/tsconfig.json        src=0
    tsc -p parent/tsconfig.tools.json  tools=0

The patch applies with `patch -p1` to a fresh clone of the base, and the three files then match the working copy.

## Risks
The one visible change is the wording above. Other pages still say "never noted" (typed-site.ts, sheets/sites.ts); not part of this item.

## May clash with
two-RT6 (sitesSheet; not touched here), and any patch editing judge.ts imports, `chips`, or the end of judge.test.ts. two-NR2 changes `whatIsWrongWith` but keeps the help check first.
