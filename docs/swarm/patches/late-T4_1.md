# T4.1. One picture that will not delete no longer stops the rest

**Status:** built, then attacked by a second agent. The code held up and is unchanged; the test was too weak and is mended.
**Files:** `server/src/clean-up.ts`, `server/test/days.test.ts`. Patch: `late-T4_1.patch`. Cure: change A in `tune/4.md`.
The row closes no other item.

## What was wrong

The clean-up (at start and hourly) removed one picture's files, then its row, in a loop. The first file that refused to go
threw out of the loop, so every later old picture stayed, with old gaps, sessions and record lines, every hour. That breaks
"gone after 7 days". Each row also waited for the disk by itself.

Now every picture is tried. The rows of those that went are deleted in one commit. A stuck one keeps its row and minute, so
it is tried again, and the clean-up still fails at the end, so the log still says "NOT all deleted".

## Proof

Three old minutes; the first picture's full file is swapped for a folder of the same name, which `rm` refuses.
`server/test/days.test.ts`, 12 tests, with the code broken on purpose each way:

| Code | New test |
|---|---|
| Unchanged base | Fails: the other two pictures' four files are still there |
| Never throws at the end | Fails: "resolved instead of rejecting" |
| Deletes the stuck picture's row too | Fails: the row is gone |
| Throws before strays and the log are cleaned | Fails. **The first version of this test passed here** |
| Throws just before the log is emptied | Fails |
| The patch | 12 of 12 pass |

The mended test also checks that another old minute's sealed bytes are gone from the database and its log.

Saved patch on a fresh clone: `days`, `stop` and `process` tests, 20 of 20. `npm run typecheck`: ok for every package.
The first builder reported all 88 server tests passing; that was not run again, as `clean-up.ts` has not changed since.

## Risks

- **A start still refuses to open** while a file is stuck, as before (`family.ts`, `cleanUp(core, 0)`). The rest is now
  deleted first. Kept on purpose, as `tune/4.md` says.
- A stuck file stays on the disk past 7 days until someone removes what blocks it. If the full picture is the stuck one, its
  small copy is not tried and stays too, as do that minute's sealed titles. All are hidden from the pages. Only the log says so.
  Very rare (disk damage, or a file marked unchangeable).
- Only the first error is logged, not every stuck file.
- A stray file (no row) that will not go still stops `removeStrays` there, and hides the first error. Not this item.

## Joining

Checked by dry run against the base with this patch on, for these two files:

- **`late-KEEP` clashes in `clean-up.ts`.** Join by hand: keep this patch's loop, but give `old` KEEP's query, and keep both
  new lines in the transaction. Done in a throwaway clone: `days`, `keep` and `process` tests, 34 of 34. The line:

```ts
const old = all<{ id: string; full_file: string; small_file: string | null }>(db, `SELECT id, full_file, small_file FROM pictures WHERE NOT ${isHeld('pictures')}`, ...heldNow(core));
```

- `two-RT3` (not in the base): its `clean-up.ts` hunk applies on top.
- `late-T7_2`: applied on top when checked on 23 December. It was being edited at the time, so check it again.
- `one-S4`, `one-S16`, `one-S17`: already in the base.
- `leftajar-next/trial/server/src/clean-up.ts` was not edited. It is identical to the base's, so the same hunk applies there.
