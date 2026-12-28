# R5. A first release cut off part way blocks every later command: already done

22 December 2026. **No patch.** The base has a better cure than the queue asked for: nothing is blocked, so no message about deleting `kept/` is needed. No row in the tuning queue closes this item.

## What the base does
- `history()` in `release/src/records.ts` no longer refuses when `kept/` has a package and there is no history.
- `add()` may write over a kept package that the history does not list, so the same number can be made again.
- "Restore it" now comes only when the note beside the signing key says there have been releases.
- There is already a test: "a first release cut off before it was recorded can be made again".

## Proof (PROVEN by running, with a throwaway key)
Half a package in `kept/`, no history, then each command in turn (a throwaway test, not kept):
```
restage: []
promote: ERR Nothing has been released to trial yet
undo: ERR There has been no version 0.1.0. There have been: none
release: "0.1.0"
promote after: "0.1.0"
```
With a refusal like the one in the queue put back in `history()`, the existing test fails for the right reason:
```
FAIL  a first release cut off before it was recorded can be made again
Error: history.json is missing, but kept/ has packages. Restore it.
FAIL  a number is never given twice, even with the history and every package lost
     Tests  2 failed | 42 passed (44)
```
Code put back: `Tests  44 passed (44)`. Type check of `release/tsconfig.json`: exit 0.

The process was not really killed. The half-written file, and the blocked history in the existing test, stand in for that.

## Found on the way, not built
**If `history.json` and the note beside the key are both lost while `kept/` survives, a number can be given twice.** PROVEN: after 0.1.0 and 0.1.1, with both files gone, `npm run release` made a different 0.1.1 and wrote over the kept one. A laptop with the first 0.1.1 would ignore the second, and an undo could no longer use the old code. Low: it needs two losses. The likely way is a key put back from a backup without its `.last-version` file.

In `history()` the `if (kept.length > 0 && ...)` line returns the same thing as the line after it, so it does nothing. A cure could go there: a first release that was cut off leaves one package at most, and no `staged/`. More than that, with no history and no note, means releases have happened, so refuse with "Restore it". Not tried. Until then, back up `.last-version` with the key, as INSTALL.md says.

## Clashes
- None, as there is no patch.
- **one-R2** also changes when the note is written. By reading, it still writes the history first and the note after, which this cure relies on. Any later change must keep that order: a note without a history would bring R5 back.
