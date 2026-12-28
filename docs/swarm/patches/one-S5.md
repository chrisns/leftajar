# S5. A failed picture write left its part file

22 December 2026. **Built.** Patch: `one-S5.patch` (`patch -p1` from the root of the base). Closes S5, and is T4.2 in the tuning queue, as judged in `tune/4.md`, change B. Do not build T4.2 again.

## What was wrong

- `writePicture` wrote `<name>.part`. If the write failed, its name was never handed back, so nothing removed it. It stayed until the hourly clean-up found it over an hour old. The laptop tries again every minute, so on a full disk these piled up. PROVEN by the test below.
- Found with it (T4.2): the file was synced, but the folder holding its name was not. After a power cut a saved minute could point at a file that is not there. DOCUMENTED: https://man7.org/linux/man-pages/man2/fsync.2.html (8 February 2026, as read in `tune/4.md`; not fetched again).

## The change

- `server/src/picture-files.ts`: write under the file's own random name, with no rename. If the write or sync fails, remove it and pass on the first error. New `syncNames` syncs the folder.
- `server/src/minutes.ts`: one line, `await syncNames(core)`, before the row is saved.
- `server/test/pictures.test.ts`: two tests.

**No free-space floor.** The fix queue thought one might be worth adding. `redteam/20.md`, which is later, judged it not worth doing: some other program is filling the disk and would take that room too. Its answer is a warning at 10% free (its patch 3, not built here). A failed save already answers `internal`, which the laptop keeps and sends again (`extension/src/send.ts`), so no picture is lost.

## Proof

Before, new tests on the old code:

```
× a disk that fills part way through a picture leaves no part of it, and the minute is taken when there is room
  - []
  + [ "5067bc2e-1ae0-4021-8885-bee359a33867.part" ]
× the names of the files are safely on the disk before the minute is noted down
  -   { "files": 2, "folder": true, "noted": 0 }     (never happened)
Tests  2 failed | 11 passed (13)
```

After, every server test, then the type check:

```
Test Files  5 passed (5)
     Tests  42 passed (42)
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

Taking only the `rm` line out of the new code fails the first test again, with a leftover file named `395d4355-e942-43c1-a34c-7037ec6bdd1f`. The line was put back.

The first test lets the full picture fit and stops half way through the small one. It checks that both files go, that the log still gets `ENOSPC`, and that the same minute is taken once there is room.

The patch applies to a fresh clone of the base with `git apply --check` and `patch`, and gives the same files as the working clone.

## Risks and what is not proven

- The full disk is pretended: 40 bytes are really written, then the test throws `ENOSPC`. No real disk was filled.
- Run on a desktop computer only. Syncing a folder is ordinary on Linux, but these tests have not been run there. If it ever failed, every minute would be refused and sent again: check one picture arrives after the first deploy.
- The power cut needs the VM test in `tune/4.md` (hard reset on the reply, 20 times). The test here proves only the order: files, folder, then row.
- One more wait for the disk for each minute.
- If the server dies in the middle of a write, the half file is still a stray, as before, and goes in the clean-up at the next start.
- If the removal itself fails, that second error is the one logged, and the file waits for the hourly clean-up.

## May clash with

- **T7.2** (spare young unknown files at start): same file, different function. T4.1 is in `clean-up.ts`. No clash seen with either.
- Anything else that adds tests near "sending again, even twice at once" in `pictures.test.ts`, or changes its imports. Keep both sides.
- `leftajar-next/trial` needs the same patch. A dry run there applies cleanly, though its `minutes.ts` is no longer the same as the base. Not applied, and its tests not run.
