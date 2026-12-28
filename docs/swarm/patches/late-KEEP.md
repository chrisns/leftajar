# KEEP: "Keep this" and "Lock this away"

23 December 2026. Patch: `late-KEEP.patch`, for `factory/late/base`. Use `patch -p1` or `git apply`: both were tried on fresh clones and gave the same files. The clones are deleted.

**Checked and corrected by a second agent, 23 December.** Three faults found in the first version, each shown by a failing test, then mended:

1. **"Kept" could be false with two laptops.** The page went by time alone, so a picture from the child's other laptop said "Alex has kept this" and lost its Keep button, then went at 7 days. `Kept` now carries `deviceId`.
2. **A locked picture could come back after the police had it deleted.** The page says to switch the laptop off. Copies waiting on it arrived later as ordinary pictures, for parent and child to open. `delete-locked` now leaves the lock, with its sealed address and no pictures, until nothing that old can arrive (7 days and 10 minutes after the page was last seen). Clean-up then removes it.
3. **Locking a whole screen with two windows gave the parent two lines for one press.** Now one line.

Also: a note of only spaces was answered "We could not tell whether that worked". The form now refuses it.

**The base had neither.** No route, button, table or command: a search for the words found only the 7 day line. `spec/5.md` question 5 ("keep wins") was used.

## What it does

| | Keep this | Lock this away |
|---|---|---|
| Where | On an open picture, parent's page | The same |
| Takes | One laptop, 10 minutes before to 5 after. A picture that arrives late into that stretch is held too | Every picture of that page, on that laptop, from that sitting (not left for ten minutes). From "Whole screen", each window's page |
| Needs | A note, and a date to look again: 14 days, 90 at most each time | One yes. The picture is off the screen before it asks |
| Ends | 7 days after that date if nobody acts, or let go | Never by itself. `admin.mjs delete-locked <id>`, once the police say so |
| Child sees | Who, when, why, until when, and the pictures | "Some pictures have been put away, and nobody can open them now. You have not done anything wrong. You can ask a grown-up about it." |
| Everybody else | Both parents see the same | No call gives the picture, small copy, page or title. The time shows as "Not pictured" |

- A picture past its days is refused: "already been deleted, so nothing was kept". So is one whose file is missing. Neighbours past their days do not come back.
- More copies from a locked sitting, still waiting or still open, are not kept.
- "There is no second copy" is on the form, in the kept list and in the footer.
- One rule, `isHeld` in `server/src/keeps.ts`, decides both what is shown and what is cleaned up.

## Proof

**Before:** the first 15 new server tests, 15 failed, because the calls did not exist: `TypeError: Cannot read properties of undefined (reading 'input')` at `routes[name]`.

**After, on a fresh clone with the corrected patch:** whole suite `Test Files 34 passed (34), Tests 419 passed (419)`. Type check `ok` for all six packages. `parent/test/browser.ts` and `with-server.ts` (real server, real browser): `All passed`. The existing 7 day tests were not changed. One old test in `access.test.ts` was: it makes an old database by taking things out, so it now takes out the three new tables too.

**The code broken on purpose, one at a time. Each was caught, then put back:**

| Broken | Tests that failed |
|---|---|
| Clean-up forgets keeps | 5 |
| Stray files forget locked ones | 2 |
| Neighbours past their days come back | 1 |
| No second look after reading a file | 1 |
| No second look before saving a minute | 1 |
| More copies kept | 2 |
| The sitting does not go on | 1 |
| Lock takes only one picture | 1 |
| No check that the file is there | 1 |
| Either parent may let go | 1 |
| Keeping again after the days are up (second agent) | 1 |
| Asking for longer yourself counts as the other parent (second agent) | 2 |
| Clean-up never forgets a deleted lock (second agent) | 1 |
| Clean-up forgets locks that still hold pictures (second agent) | 2 |

A new test also makes the database one step newer than the server, and expects it to refuse and delete nothing.

**Undo, run with the real older servers** (the base, and `leftajar/` 0.1.0, which has database step 1). The script for this takes an older folder and a new folder. Run again on the corrected patch, same answer:

```
older server left 8 files, database step 1
new server: kept 3 locked 1 , database step 3
undone server says: The database is version 3; this server only knows 1
files after the undo: 8
new server again, eight days on: 6 files (2 kept and 1 locked, two each); kept [ 2 ] locked [ 1 ]
```

Kept falls from 3 to 2 because the locked page was inside the kept stretch.

## Risks

1. **There is no server undo after this.** An older server refuses to start, even if nothing was ever kept. That protects the pictures, but a bad server must be mended forwards within the week laptops can wait. Said in both READMEs.
2. **The child is told only once their laptop has this version.** An older one ignores the new fields. Release the extension before anybody uses Keep.
3. **Lock is a promise by the program.** The key is on the same computer. The page tells the parent to say so to the police.
4. A page already open elsewhere goes on showing a locked picture until it next hears from home. That is a minute if it is in front and can reach home, and longer if not.
5. The same picture under another address is not found. The parent is told not to look for more.
6. The address leaves out what follows "?", so a run of videos on one site counts as one page. Lock may take more than it should, and goes on leaving out that address until it has been away for ten minutes.
7. Reminders are only on the page, from three days before.
8. If somebody presses Keep on a picture and then Lock, the note stays, and the child can read it. The form says not to use Keep for such a picture. Whoever kept it can press "Let go".
9. After `delete-locked`, the laptop still holds its own copies until it is on and sends them, or 7 days pass. Tell the police if they ask.
10. Gaps inside a kept stretch still go at 7 days.

**Not proved:** a real phone, a Chromebook, a real power cut. "Stopped half way" was made by removing a file and leaving its row. A second test kills the real program with SIGKILL after a keep and a lock.

## A parent should confirm

1. Ten minutes before, five after, that laptop only.
2. 14 days, 90 at most each time, as often as wanted.
3. Seven more days after the date, then deleted if nobody looked.
4. A note is required, and the child reads it.
5. Keep wins: only the one who kept them can let go, and not once the other has asked for longer. Then nobody can before its date.
6. No second copy of kept pictures.
7. Lock takes the whole sitting, and more copies are not kept, though the police might have wanted them. The same page opened later is pictured again.
8. Lock cannot be undone. Only whoever runs the server can delete, by command, with no form for who advised it. The page's address stays, sealed, for about a week after that, to refuse late copies.
9. The child's line about pictures put away. Would you rather they saw nothing until you have talked?
10. The page tells the parent to switch the laptop off and not to send the picture to the other parent.
11. The other parent sees that something was locked, by whom and when.
12. The form says not to press Keep if the worry is about somebody at home, and gives the NSPCC number. Lock has no such line.
13. The new line in the list read to the child: "A grown-up can keep some for longer, if something needs sorting out."

**Before a real child:** ring 101 and ask what they want done (`knowledge/19.md`, question 2).

## Left out on purpose

Export for a school, a fingerprint of each file (the seal already refuses a changed one), emails, showing the locked address again, and a child's "keep this" button.

## May clash with

- **T4_1:** the same loop in `clean-up.ts`. Take its loop, with this patch's `WHERE NOT isHeld` and the `DELETE FROM keeps` line.
- **T10_1, T12_2, T14_1, T13_1, ZOOM:** `child-page.ts`, `parent-page.ts`, `viewer.ts`, `words.ts`, `style.css` and their tests.
- **T7_2:** `server/README.md`.
- **Any patch that adds a database step:** this is step 3. Renumber by order, never merge two into one.
- **Any patch that changes `DayView`:** set "shape" in `wire/0.1.0.json` again, as the test says. 0.1.0 has no release history, so its files were changed, not copied.
- **INSTALL.md is not touched**, as it is being joined. It needs the printed steps from `topics/screens-custody.md` 6C, and "a server cannot be undone past Keep".
