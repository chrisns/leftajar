# P20. Exports nobody uses

**Status:** built. The base did not have it. No row in TUNE-QUEUE.md mentions P20 or this fault. It is tidying: nothing a parent or child sees changes.

## What was wrong

The way in to `parent/` offered seven names and three paths. The rest of the code takes two names and two paths. The remainder looked like promises that had to be kept.

## The change

Three files, one line fewer in each list.

- `parent/src/index.ts` now offers `startChildPage` and `notice` only. Gone: `startParentPage`, `gapWords`, and the types `ChildPage`, `ParentPage` and `Words`. All still exist in their own files.
- `parent/package.json` no longer offers `./build`. Everybody runs `parent/scripts/build.ts` by its path.
- `parent/test/practice-parent.ts` takes its page from `../src/parent-page.ts`, as the real `entry-parent.ts` does.

**No permanent test was added.** One would only repeat the two-line list and fail on every honest addition. The proof is a throwaway script that lists each export with its users, plus the type check.

## Proof (all run)

Before, on the base. The script exits 1:

    ok     startChildPage  <- extension/src/day.ts, parent/test/practice-child.ts
    UNUSED ChildPage
    ok     startParentPage  <- parent/test/practice-parent.ts
    UNUSED ParentPage
    UNUSED gapWords
    ok     notice  <- extension/src/dom.ts
    UNUSED Words
    ok     @leftajar/parent  <- extension/src/day.ts, extension/src/dom.ts
    UNUSED @leftajar/parent/build
    ok     @leftajar/parent/style.css  <- extension/scripts/build.ts

With the exports gone but `practice-parent.ts` not yet changed, the type check fails for the right reason, so it does guard this:

    parent/test/practice-parent.ts(2,10): error TS2305: Module '"../src/index.ts"' has no exported member 'startParentPage'.
    parent/tsconfig.tools.json: FAILED

After:

    ok     startChildPage  <- extension/src/day.ts, parent/test/practice-child.ts
    ok     notice  <- extension/src/dom.ts
    ok     @leftajar/parent  <- extension/src/day.ts, extension/src/dom.ts
    ok     @leftajar/parent/style.css  <- extension/scripts/build.ts

| Check | Result |
| --- | --- |
| Type check, all six packages | every line ok |
| `parent/test/pages.test.ts` | 19 passed (19) |
| `parent/test/browser.ts`, all 30 jobs in a real browser | All passed |
| Built extension, before and after | every file identical |
| Built `parent.html`, before and after | same hash, 3879aeda8e0a06e1 |
| The two practice pages, before and after | same code. Only the shortened names inside differ |
| Merged tree (copy of `leftajar-next/trial`), its own version below | type check: every line ok. Its tests were not run |

Not run: `parent/test/with-server.ts` and the extension's tests. What they load is byte for byte the same.

## The merged tree needs its own version

**Do not put this patch on `leftajar-next/trial` with `patch`.** Tried on a copy: macOS `patch` reports success, but leaves `startChildPage` exported twice and drops `ChildNow` and `MyControls`. `git apply` refuses it, which is right.

There, `parent/src/index.ts` should be:

    export { startChildPage } from './child-page.ts';
    export type { ChildNow, MyControls } from './child-now.ts';
    export { notice } from './words.ts';

`MyControls` is used by `extension/src/my-controls.ts`. `ChildNow` is used by two test files in `parent/test`. FIX-QUEUE.md names only the first. The other two files change exactly as here.

## Risks

Very low. A later piece that wants `gapWords` or the parent's page from outside must add it back, and the type check says so at once.

## May clash with

- No other saved patch touched these three files when checked, and none added an import of a name removed here. Later patches were not checked.
- The 0.2 and 0.3 merge, as above.

The patch applies to a fresh clone of the base with `git apply` and with `patch -p1`, and gives the tested copy.
