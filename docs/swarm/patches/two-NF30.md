# NF30. find/ is a second copy

## What was wrong
Two copies of the message search code: `leftajar-next/find/` (old) and `leftajar-next/trial/find/` (the one used). The base is a clone of `trial`, so it already holds one copy only. The queued cure, deleting `leftajar-next/find/`, is outside the base and builders may not edit `leftajar-next/`, so **this patch deletes nothing**.

What deleting it would have lost: `scripts/bring-fixtures.ts`, which makes the test pictures. `trial` did not have it. This patch carries it over, with one change (one more `../` to reach `prototypes/screens`), and adds `npm run fixtures`.

## Checked before anyone deletes the old folder
- Every test name in `find/test/*.test.ts` is in `trial/find/test` (copy 5, find 43, ocr 4; none missing). `trial` also has `kept-rows.test.ts`. PROVEN by comparing names, not every assertion line.
- `test/fixtures` is identical in both (`diff -r`). PROVEN.
- Source files differ. I did not audit them line by line: `trial` is the copy that counts (docs/INDEX.md).

## Proof
Before (base):

    npm error Missing script: "fixtures"
    exit 1

After, run in a throwaway tree laid out as `leftajar-next/trial/find` with a link to the real `prototypes` (read only):

    85 scenes, 18 sessions, 41 documents
    exit 0
    diff -r (made) (committed test/fixtures)  -> exit 0, 286 files

Type check: `find/tsconfig.json: ok`, `find/tsconfig.tools.json: ok`. Tests: `Test Files 4 passed (4), Tests 48 passed (48)`.

No new test: it would need `prototypes/` outside the package, and the run above is the check.

## What is left, for whoever merges
Delete `leftajar-next/find/` once this is in and the merge is accepted.

## Risks
- The path counts folders. If `trial/` moves up or is renamed to a different depth, change the `../` count. It fails at once on import, before it removes anything.
- Running it replaces `test/fixtures/pictures` and the JSON files with whatever `prototypes/screens` holds then.

## May clash with
Anything else that edits the `scripts` block of `find/package.json`.
