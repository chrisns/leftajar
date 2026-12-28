# R1. `npm run release` ignored and lowered a version the owner set

22 December 2026. **Built.** `release/src/release.ts` and its test. No row in TUNE-QUEUE.md closes this, and the base did not have it.

## What was wrong
- With 0.1.0 released and 0.2.0 written in `extension/package.json`, a plain `npm run release` made 0.1.1 from the history, overwrote the 0.2.0, and signed and staged the 0.2 code as 0.1.1.
- `npm run undo` did the same to the file: it wrote 0.1.2 over the 0.2.0. That would also have got past the new check, so it is mended here too. This part was not in the queue item.

## The change
- After a first release, `patch`, `minor` or `major` (and no word at all) is refused when the file does not hold the last released number. It is refused before any test or build, and changes nothing. The last number comes from the history or from the note beside the key, whichever is higher.
- An exact number still goes through: `npm run release -- 0.2.0`.
- An undo raises the number in the file, and never lowers it. It is never refused because of the file, since an undo must not wait.

What it says when the file is ahead:

> extension/package.json says 0.2.0, but the last release was 0.1.0. To release 0.2.0: npm run release -- 0.2.0. If you did not mean that number, put 0.1.0 back in the file, then ask again.

When the file is behind, it says this may be an old copy of the code, and does not offer the lower number.

## Proof (PROVEN by running, with a throwaway key and a stand-in workspace)
Two new tests in `release/test/release.test.ts`. Before the change:
```
 ❯ release/test/release.test.ts (46 tests | 2 failed) 2624ms
     × the source has a version of the owner's own, or an old one, and no number was given 84ms
     × does not lower a version the owner set, so the next release still asks 45ms
AssertionError: expected [Function] to throw an error
AssertionError: expected '0.1.2' to be '0.2.0' // Object.is equality
```
The first is the release going ahead when it should refuse. The second is the undo lowering the file. After:
```
 Test Files  1 passed (1)
      Tests  46 passed (46)
release/tsconfig.json: ok
release/tsconfig.tools.json: ok
proof/tsconfig.tools.json: ok
```
The patch applies to a fresh clone with `patch -p1` and gives the same tree.

Not run: the real `npm run release` (it needs the real key and the whole suite), and the other packages' tests. `proof/` always gives an exact number (seen by reading), so the check does not touch it.

## Risks
- **Ctrl-C or a crash during the quarter of an hour of tests** can leave the raised number in the file, because the put-back never runs. Before, the next release went ahead. Now it is refused, and the message gives both ways on. GUESS: by reading, not tried.
- A failed release still puts the old number back, so trying again works. The existing tests cover that.
- An older copy of the project now has to be brought up to date before a release. That is meant.

## Clashes
- **one-RT12.patch** makes `release` and `undo` async and changes the same lines. Tried: with RT12 on first, the check in `release()` goes in, but the change in `undo()` and both tests are rejected. By hand: add the `raise` line in `undo()` and use it in the two places that call `setVersion(version)`, then add `await` to the tests (`await refused(...)`, `await expect(...).rejects.toThrow(...)`).
- R2, R3 and R4 will touch `release()` or `publish()` nearby. This check belongs before `setVersion`.
