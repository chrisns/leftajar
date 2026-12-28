# TU6: tests U16, U17 and U18

22 December 2026. Patch: `one-TU6.patch`, for 0.1 (`patch -p1`). Goes on a fresh clone and gives the same files. **PROVEN** means run here, on stand-ins for Chrome. Nothing was tried on ChromeOS.

## Read this first: how to put it in

U16 and U17 showed real faults. **RT22, RT5 and RT23 already mend them**, so I took their lines unchanged and wrote no second cure.

- **If those three go in (best):** take only the three new test files from here. `patch -p1 -N` skips the rest as already there: delete the `.rej` files it leaves.
- **If not:** this patch stands alone. It has their code for these faults only, not their guides, words or other tests.

| New file in `extension/test/` | Row | Result on the base |
|---|---|---|
| `managed-address.test.ts` | U16 | **Failed.** Mended with RT22's line in `address.ts` |
| `split-window.test.ts` | U17 | **4 of 5 failed.** Mended with RT5's page changes, and RT23's patches B and C |
| `two-months.test.ts` | U18 | **Passes.** No server or laptop fault, so no code changed |

## What was wrong

1. **U16.** With our address missing from Google's settings, or empty, the laptop stopped sending: 2 pictures arrived where 5 should have.
2. **U17.** A split window alone said "1 other window: not pictured". Two refused halves said "2 other windows". Both halves were given the whole window's place. A small window on top was drawn underneath.
3. **U17, help site against game:** already the same, word for word, in what is sent and what is drawn. The test now holds it.

These tests run the real worker's result through to the words and boxes on the page. RT5's and RT23's own tests check each end alone.

## U18, written down

The real worker and the real server together, in one process. Pictures are a few bytes, so nothing here measures disk space or a real network.

| | 1 hour a day (the usual run) | 5 hours a day (run once) |
|---|---|---|
| Held after 60 days, nobody looking | 420 pictures, 7 full days | 2,100 |
| Files on the disk | 840 every evening from day 12 | 4,200 |
| Database | level at 0.6 MB | level at 2.4 MB, 1% growth from day 12 |
| Home off, day 5 to 60: waiting | 420, all 7 days | 2,100, all 7 days |
| Time to arrive, **if each takes half a second** | 5 minutes | 22 minutes |
| Until the nights stop saying "No word" | 6 minutes | 30 minutes |

Joined once, in every case. Half a second is my GUESS: at one second, allow about double.

**A picture every minute, day and night,** was run with home off for two and a half days, not for 60. The laptop holds 3,000 pictures, so about **two days, not seven**. Home takes 2,880 a day, so the last arrived 24 hours after home came back. None of the 3,000 was refused or lost, though one was pushed out by the first new picture. Seven days are held only up to about 7 hours of use a day.

**One small thing found, not mended.** Each picture lost while home is off leaves a note of a gap. The notes have no age limit on the laptop, and go 500 a minute, oldest first. So a few nights read "No word" for up to half an hour. It clears itself.

## Proof

Before (new tests, old code, `minuteView` exported only so it can be tested):

~~~
x goes on sending when the managed address goes missing, ...     expected length 5 but got 2
x says half of a split window was not seen, ...                  Received: "1 other window: not pictured."
x counts a split window once when both halves are left out, ...  Received: "2 other windows: not pictured."
x puts each half in its own place, ...                           wanted 600 and 766 wide, got 1366 and 1366
x draws a small window that floats over a split one ...          small one drawn under the big one
Tests  5 failed | 1 passed (6)
~~~

After:

~~~
vitest run extension parent contract server    Test Files 16 passed    Tests 161 passed
typecheck extension parent server              all six ok
parent/test/browser.ts                         All passed (30)
parent/test/with-server.ts                     All passed
On top of RT22 + RT5 + RT23 together           managed-address, split-window, worker, pages: 64 passed, types ok
~~~

Tests that passed at once were checked by breaking the code in a copy:

| Broken on purpose | Test that failed |
|---|---|
| A blank address is believed | U16 |
| A help site in the unused half handled differently | "the same page word for word" |
| Pictures kept 8 days | Both 60 day tests |
| Picture files not deleted | 60 days: 7,200 files, not 840 |
| A laptop's token ends after 30 days | Both 60 day tests |
| The laptop keeps 5 days, not 7 | Home off: 300, not 420 |

The day and night test passed under all four breaks made in its file. It holds the 3,000 and the 24 hours, which I did not break.

**Not run:** the release tests, `prove` and the extension's browser tests.

## Risks

- **U18 adds about 35 seconds to `npm test`**, more on a busy computer. That is why it uses one hour a day. `LEFTAJAR_HOURS=5` gives the longer run, and `LEFTAJAR_NOTES=file` writes the numbers down.
- It skips the wait for the disk to confirm each picture. A power cut is not tested here.
- Split sizes are made up. Whether Chrome gives them for the unused half is a GUESS: `redteam/23.md` test 4, on ChromeOS.
- "Floats on top" is tested with a window Chrome says is always on top. ChromeOS's own Float says it is not (`redteam/23.md` A2), and that fault is **still there**.

## May clash with

| Patch | Result, tried on top of this one |
|---|---|
| RT2 | `day.ts` and `viewer.ts` refused, as with RT5. Its own note says to take RT5's page. With RT2's words instead, change "2 windows, half seen" in `split-window.test.ts` |
| P2 | `day.ts` and `style.css` refused: join by hand |
| E2, E6, P4, P6, P11, RT11, RT21, TU1 | Go on cleanly, one at a time |

**For `TEST-PLAN.md`** (not mine to edit): U17 should expect "A window was split in two. Only the half last clicked was pictured", because it may be half of a small window. U18 should say 7 days, or 3,000 pictures if that is sooner.

**`leftajar-next/trial`** was not touched and needs the same.
