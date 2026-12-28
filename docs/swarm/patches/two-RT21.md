# RT21. A new Chrome changes behaviour: five changes and one fault found

23 December 2026. From `redteam/21.md`, the judged version only. Patch: `two-RT21.patch`, apply to the "two" base with `patch -p1`. It applies to a fresh clone and gives files identical to the tested clone. **Checked the same day by a second agent, who changed one test and these notes, not the code.** No row in FIX-QUEUE.md or the patch queue is the same item.
PROVEN: run here, against stand-ins. READ: follows from the code. Nothing was tried on a Chromebook, or in the VM.

## Show a parent this first

Change 1 slightly alters a promise. After 30 minutes, in all, in which Chrome refused us an ordinary page and nothing was pictured, the parent sees "pictures are not working". So they learn that some ordinary page would not open to us, never which. A help site, bank, sign-in, password box or new tab neither adds to the count nor clears it. If they say no, take `|| data.blindMinutes >= blindAfter` out of `send.ts` and the tests that expect the alarm. The rest stands.

## Joining it: most of this is already in the joined 0.1

READ in `leftajar/`, 23 December. `one-RT21.patch` carries changes 1, 2, 3, 7 and 9 with the same names, and they are in. So when 0.2 goes on top:

- **New here is only change 4:** `enforce/` (`worker.ts`, `link.ts`, `state.ts`, README), `limitsFailing` in `contract/src/routes.ts` and `control-views.ts`, `server/src/control/check-in.ts`, the line in `parent/src/cards.ts`, the last paragraph of the INSTALL.md page, and their tests. For the rest keep the joined 0.1's version. It is newer (`failing` also knows `stuck`, `page.ts` also knows our own pages).
- **The database will clash.** There, step 2 already adds `chrome` and `chrome_since`. In `fourthStep` keep only the `limits_failing` line, or the server stops with "duplicate column name". 0.2's own steps then move up by one.

## What was wrong, and what changed

| `21.md` | Before | Now |
|---|---|---|
| 1 | Chrome stops our look inside pages: "Not pictured" for ever, nobody told | After 30 such minutes, the `!` and the parent's red line that already exist |
| 2 | No laptop says which Chrome it runs | Heartbeat carries the main number. Parent page shows it and when first seen |
| 3 | INSTALL.md silent about Chrome updates | "After Chrome updates" |
| 4 (0.2) | A refused look goes on charging fun. Only the child's page knows limits fail | Charging stops. Home is told after ten minutes, and the parent page says so |
| 7 | A release needing a newer Chrome silently never reaches an older laptop | `release` and `promote` print "CHECK BEFORE YOU COPY IT" |
| 9 | Chrome refuses to draw the sign: no pictures, heartbeats or updates | Everything else goes on |

**Fault found while testing change 4, and mended.** If Chrome refused the look at windows from the start, the limits' half-minute alarm was never made (it is set at the end of a look), so home was never told. The new test showed it (`lastCheckIn` null after eight minutes). A failed look now makes the alarm if it is missing.

**Not built**
- New words for "Try restarting the laptop": RT20 is doing that line.
- Change 8, a line in the weekly source check: there is no such check yet. Add `script_executor.cc` when there is.
- Changes 5 and 6: struck out by the judge.

## Proof (PROVEN)

**Before**, the new and changed tests on the base code: `Test Files 10 failed (10)`, `Tests 19 failed | 162 passed (181)`. For example:
```
tells somebody when Chrome has let it look inside no ordinary page...  expected [ '', ... ] to deeply equal [ '!', ... ]
goes on with pictures ... refuses to draw the sign...                  Error: Not allowed
when Chrome will not say what is open, the last game stops being charged...  expected 2400 to be less than or equal to 660
a database from before that is brought up to date...                   Error: no such column: "chrome"
```
One parent test failed only because `laptopLine` was not exported, so it is weaker proof.

**After**: contract, extension, server, parent and release unit tests: first run 389 passed, 2 failed (the alarm fault above, and a test row that expected a help search by title to be left out). Both mended, then extension plus `parent/test/time.test.ts`: `12 files, 168 passed`. All type checks ok (two type errors in the new tests were mended, parent's re-run alone: ok, 14 passed).

**Second check, on fresh clones:** `34 files, 392 passed` (contract, extension, server, parent, release). All 15 type checks ok on the patch as it came, and the extension's again after the added test.

Each part taken out in turn, then put back. Every one makes a test fail: help and bank pages left out of the count; the password box; a help frame found only by the look inside; a page about to turn into a help site; one picture clearing the count; the sign's two seconds; `inUse = null`; making the alarm; the 25 second spacing; a refused list of sites; the count going back to nothing; "first seen"; the `catch` on `chrome`; the oldest Chrome of the channels. Two gaps:

- The count starting afresh for a new child had no test. **One is added**, and it fails without the line.
- Nothing tests that `cli.ts` prints the Chrome warning, only that `release` and `promote` hand it over. One line, left alone.

**Not run**: any browser test, the extension browser run, `npm run prove`. Run them after merging.

## Risks

- **Database gains a step (the fourth).** An older server image then refuses to start on it. Update the server before the laptops.
- **This base still pictures a search whose title names a help service** (C1 in FIX-QUEUE, not this job). I dropped that row from the new test. When C1 is built, put it back and check `blind` follows: it uses `describePage`.
- **One existing test is loosened by one number**: "cannot be told apart" ignores `blindMinutes`, which never leaves the laptop.
- False alarms: half an hour only on pages Chrome will not open to us, such as its web store or an error page. The next picture clears it.
- It cannot see black pictures, "not in use" said wrongly, or a loss of only some pages (G13).
- "Restart that laptop once" in INSTALL.md for failing limits is unproven.

## Clashes

Each other `two-*.patch` there on 23 December was applied to the base, then this one tried on top. Not listed: applies. The join was not type checked or tested. NF10, NF25, RT12, RT18 and TU7 did not go on to the base by themselves then, so they were not tried.

| Patch | Where | Do |
|---|---|---|
| **RT3** | `db.ts`, `tables.ts`, migration test, `laptops.ts`, enforce README | **Both add a `fourthStep` and database version 4.** Rename one to `fifthStep` and make its test expect 5 |
| **TU11** | `db.ts`, migration test | **It takes database version 4 as well.** Number the three in order |
| T17_3 | `enforce/worker.ts`, one place | Keep its `nobody` line, and `const taken = ` before `apply` |
| RT16 | `cards.ts`, `parent-page.ts`, INSTALL.md, time test | Keep both |
| RT20, RT5, RT8, T14_2 | `parent-page.ts` laptop lines, `cards.ts` (T14_2) and tests | Keep both, keep `laptopLine` exported once |
| RT4, RT6, RT9, RT13, RT14, RT15, RT18, RT19, RT24 | INSTALL.md, some tests and READMEs | Keep both |
| RT17 | `sign.ts` | Keep its title line inside this patch's `try` |
| NE8, NE10 | `enforce/worker.ts`, `link.ts` | Join by hand. Keep the alarm in `review`'s `finally` |
| NE2, NE5, NE12, NE15, NP8, T13_2, T15_1, TU2 | tests only | Keep both |

Both clones are deleted.
