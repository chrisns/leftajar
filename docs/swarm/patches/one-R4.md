# R4. A promote made while a release is testing was lost

22 December 2026. **Built.** Two lines in `release/src/release.ts` and one test with two cases. The base did not have it, and no row in the tuning queue closes it.

## What was wrong
A release reads `history.json` first, runs all the tests and the build, then saves what it read. Anything another command wrote meanwhile was overwritten.

- **Promote during the tests:** the child was put back to the old version, in the history and in `staged/`, and the release reported success.
- **Undo during the build of a release with its own number (0.2.0):** lost too. The version it made vanished from the history. The bad code itself was replaced on the trial by the new release.
- **Undo during a `patch` release:** already refused, but only as `EEXIST: file already exists`.

## The change
Just before anything is written, the history is read again. If it differs from the one read at the start, the release is refused and the other command stands. The same check covers an undo. No lock file.

> history.json changed while 0.1.2 was being made, by another command such as a promote or an undo. That one stands, and 0.1.2 was not released. Look at npm run status, then ask again.

Refused, not merged, as the queue asked. The price is running the release again. Merging would save that wait, but would have to decide what a release means after an undo.

## Proof
PROVEN with a throwaway key and a stand-in workspace.

A small script, on the base:
```
promote during release patch
  start        {"channels":{"trial":"0.1.1","child-1":"0.1.0"},"releases":["0.1.0","0.1.1"],"staged":["0.1.1","0.1.0"]}
  after promote{"channels":{"trial":"0.1.1","child-1":"0.1.1"},"releases":["0.1.0","0.1.1"],"staged":["0.1.1","0.1.1"]}
  release WENT {"channels":{"trial":"0.1.2","child-1":"0.1.0"},"releases":["0.1.0","0.1.1","0.1.2"],"staged":["0.1.2","0.1.0"]}

undo during release 0.2.0
  start        {"channels":{"trial":"0.1.1","child-1":"0.1.0"},"releases":["0.1.0","0.1.1"],"staged":["0.1.1","0.1.0"]}
  after undo   {"channels":{"trial":"0.1.2","child-1":"0.1.0"},"releases":["0.1.0","0.1.1","0.1.2"],"staged":["0.1.2","0.1.0"]}
  release WENT {"channels":{"trial":"0.2.0","child-1":"0.1.0"},"releases":["0.1.0","0.1.1","0.2.0"],"staged":["0.2.0","0.1.0"]}
```
In the first, child-1 is put back to 0.1.0. In the second, 0.1.2 is gone. With the change:
```
promote during release patch
  start        {"channels":{"trial":"0.1.1","child-1":"0.1.0"},"releases":["0.1.0","0.1.1"],"staged":["0.1.1","0.1.0"]}
  after promote{"channels":{"trial":"0.1.1","child-1":"0.1.1"},"releases":["0.1.0","0.1.1"],"staged":["0.1.1","0.1.1"]}
  REFUSED      {"channels":{"trial":"0.1.1","child-1":"0.1.1"},"releases":["0.1.0","0.1.1"],"staged":["0.1.1","0.1.1"]}

undo during release 0.2.0
  start        {"channels":{"trial":"0.1.1","child-1":"0.1.0"},"releases":["0.1.0","0.1.1"],"staged":["0.1.1","0.1.0"]}
  after undo   {"channels":{"trial":"0.1.2","child-1":"0.1.0"},"releases":["0.1.0","0.1.1","0.1.2"],"staged":["0.1.2","0.1.0"]}
  REFUSED      {"channels":{"trial":"0.1.2","child-1":"0.1.0"},"releases":["0.1.0","0.1.1","0.1.2"],"staged":["0.1.2","0.1.0"]}
```

The new test, without the change:
```
 ❯ release/test/release.test.ts (46 tests | 2 failed) 4794ms
     × a promote made while the tests ran stands, and the release is refused 89ms
     × an undo made while it was built stands, and the release is refused 104ms
AssertionError: expected [Function] to throw an error
```
With it:
```
 Test Files  1 passed (1)
      Tests  46 passed (46)
release/tsconfig.json: ok
release/tsconfig.tools.json: ok
proof/tsconfig.tools.json: ok
```
The patch applies to a fresh clone with `patch -p1` and gives the same tree.

Not run: the real `npm run release` (it needs the real key and the whole suite), or other packages' tests.

## Risks
- **A gap of a moment remains** between the check and the save, instead of the whole test run. Closing it needs a lock file, not worth it for one person.
- **After an undo during a release, `extension/package.json` holds the number from before the undo**, because the refused release puts back what it found. That was so before. It does no harm by itself: the next number comes from the history. With R1 in, the next plain release is refused once, and says which number to put in the file (GUESS: read in its patch, not run).
- An undo during the *tests* of a release with its own number is refused by an older check, whose words are less clear ("The build made version 0.1.2, not 0.2.0"). Nothing is lost. Seen in an earlier run of the script, not in the log.

## Clashes
Tried on top of each saved patch that touches `release/` (C12, P14, R1, R2, R3, RT1, RT12, RT13, RT15, RT21, RT22, T18_2, T23_3, T6_3, TU7). It goes on after all of them but one. Only the fit was tried, not the tests of each pair.
- **one-RT12.patch** makes `release` and `undo` async. The change goes in; the test does not. By hand (GUESS, not tried): make the test and its stand-in steps fit the async calls, with `await expect(...).rejects.toThrow('changed while')`. An undo cannot be awaited inside a step that is not async, so for that case write a changed `history.json` from inside the step instead. RT12 also waits for a passphrase before this check, so that wait is covered too.
