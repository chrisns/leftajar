# NF29: the permission to search is checked twice (Low)

## Was it already done?
No. The base still had the parameter, the second check and the three exports.

## What was wrong
`searchWords` took `parentsAllowIt` and threw when it was false. Its only caller, `server/src/control/search.ts`, already refuses at the top and then passed the same switch down. The second check could not fire. `find/src/index.ts` also exported `mostFound`, `FoundLine` and `SearchDay`, which nothing outside `find/src` uses.

The three were removed from `index.ts` only. The `export` keywords in `search.ts` stay on purpose: those lines are context in `two-NF13.patch`.

## Change
- `find/src/search.ts`: parameter and check removed, comment reworded to say the caller must check.
- `server/src/control/search.ts`: third argument removed. The server's own check is unchanged.
- `find/src/index.ts`: now exports only `searchWords` from that file.
- `find/test/find.test.ts`: the "refused" line removed, third argument dropped, test renamed.

## Proof
Before (new tests, old code):
```
FAIL find/test/find.test.ts > help stays private > a pictured search for a help service ...
Error: Searching the words is turned off
FAIL find/test/find.test.ts > search says where, once, and how much nobody has read
AssertionError: expected [Function] to throw error including 'Nothing to search for' but got 'Searching the words is turned off'
      Tests  2 failed | 35 passed (37)
```
After:
```
npx vitest run find/ server/ --maxWorkers=1
 Test Files  17 passed (17)
      Tests  146 passed (146)
node scripts/typecheck.mjs find server parent
find/tsconfig.json: ok
find/tsconfig.tools.json: ok
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
parent/tsconfig.json: ok
parent/tsconfig.tools.json: ok
```
The test that stays: with the server's switch check removed, `reading.test.ts` fails, then put back:
```
   × searching is off until the household turns it on, and then the child sees each search 1198ms
AssertionError: expected ApiError: Juniper's laptop cannot show th… { code: '…' } to deeply equal ObjectContaining {"code": "not-found"}
- ObjectContaining {
-   "code": "not-found",
+ ApiError {
+   "message": "Juniper's laptop cannot show them your searches until it takes its next update, so there is no searching yet",
+   "code": "conflict",
      Tests  1 failed | 3 skipped (4)
```
It fails because that household's laptop has not reported a new enough version, so the next guard answers instead. The test still notices the removal.

The patch applies with `patch -p1` to a fresh clone of the base and gives the same tree as my copy.

## Risks
- The server's check is now the only guard. A future caller of `searchWords` is no longer made to think about the switch; only the comment says so.
- Value is small. FIX-QUEUE calls it harmless if left, so drop this patch if it gets in the way.

## Clashes
Watch this one first, because nothing fails loudly (GUESS: read from patch text, not run): two-NF1, two-NF2 and two-NF13 add tests that call `searchWords` with a third `true`. Vitest should stay green, but the type check should fail. Delete `, true`.

PROVEN by `patch --dry-run` on top of this one:
- two-NF16: one hunk in `find/test/find.test.ts` fails, because it sits beside a changed line. Keep NF16's change and write the `searchWords('number', ...)` line without `true`.
- two-NF10: its `find/src/index.ts` hunk fails, and it fails on the plain base too. Keep the short export line when joining it.
- Applied cleanly: NF1, NF2, NF3, NF4, NF6, NF7, NF8, NF9, NF11, NF12, NF13, NF14, NF17, NF20, NF21, NF23, RT7, T14_2, TU11.

By reading only: `tune/11.md` (near line 157) and `tune/11b.md` (near line 181) show a `find/src/index.ts` hunk with the old export line as context, so it will need redoing by hand.
