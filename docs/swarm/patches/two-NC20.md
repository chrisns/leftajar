# NC20. control/ is a second copy of the server code

**Already done in the base. No patch: nothing in the merged tree needed changing.** What is left is deleting the old folder, which is outside the base and is a merge step (below).

## What was wrong
`leftajar-next/control/` was the server side of 0.2 while it was built beside 0.1. The merge moved it to `server/src/control/`. The old folder stayed, and has fallen behind: it has no `search.ts`, `reading.ts` or `tables.ts`.

## What the base has (PROVEN, by reading and searching)
- No `control/` folder and no workspace for it. No `contract/src/v01.ts` or `bridge.ts`. No file names `leftajar-next`, `control/src`, `v01` or `bridge`.
- The two users the queue warned of have replacements that do not need it. `extension/test/enforce/home.ts` uses `@leftajar/server`. `extension/scripts/enforce-browser.ts` replaces `enforce/scripts/browser.ts`.

## The queue's test: has every old case a twin?
The old folder has 52 test titles. 50 are in `server/test/control` under the same name. In asks, minutes, notes, orders and rules, only the import lines differ. The two with no twin are about there being two copies, so they have nothing left to test:

| Old case | Why it is not needed |
|---|---|
| `copies.test.ts`: our copy of 0.1's file is not out of date | There is no copy |
| `migration.test.ts`: as the second step in 0.1's list it makes the same database | There were two ways to run the step. `server/src/db.ts` now has one list |

One check was dropped inside a kept case: that 0.1's `admin.ts` also refuses a changed database. The base still checks that 0.1's `openDatabase` refuses it (from the stored 0.1 server). Not worth adding back.

## Proof
In the clone: `npx vitest run server/test/control --maxWorkers=1`

```
Test Files  8 passed (8)
     Tests  63 passed (63)
  Duration  87.08s
```

`diff -rq` (without node_modules) finds no difference between the clone and the base. There was no failing test to write, as the fault is not in the base. The type check was not run, as no code changed.

## Left for whoever does the merge
Do not delete `leftajar-next/control/` by itself. In the old tree `enforce/test/home.ts` and `enforce/scripts/browser.ts` import it, and the old `contract/src` files import `v01.ts`. All of it goes together: follow `tune/22b.md` section 6 (move the merged tree to `leftajar/`, then delete `leftajar-next/` the same day, after a commit). That also covers the other five old packages, so it is the better cure. The `.tgz` files in `leftajar-next/merge/` are ignored by git, so deleting them is final.

## Risks and clashes
None from this item. Until the old tree goes, the risk is that somebody mends the wrong copy: patches belong in `server/src/control/`.
