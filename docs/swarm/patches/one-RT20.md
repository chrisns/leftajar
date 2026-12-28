# one-RT20: a full disk, on the laptop or on the server

22 December 2026. From `redteam/20.md`, the judged version. PROVEN means run here with the stand-in for Chrome. **No real disk was filled, and nothing was tried on a laptop or in the VM.**

**The two worst faults in 20.md were already mended in the base,** in another way than its patches: a full laptop going silent, and lost hours filed as "Not in use". Its patches 1 and 2 were written for older code, so I did not put them in. What was left is built.

## What was wrong, and what changed

| Row in 20.md | Before | Now |
|---|---|---|
| 4 | The parent page said "Try restarting the laptop". A full Chromebook can delete a child's account when it starts | "Before you restart the laptop, open Settings, System preferences, Storage management on it. If it is nearly full, make room first... Then restart it." |
| 4 | The card said "Pictures are not working", which may be untrue | "Pictures are having trouble. See Laptops, below." |
| Patch 2, words | The child's sign said "Pictures are not working", though they may still be taken | "Leftajar has a problem. Pictures may still be taken. It is not your fault. You can tell a grown-up." |
| 7 | If the settings would not open at all, the sign had a "!" but its words were still "Pictures are on" | The same words as above |
| 13 | Joining a full laptop used the code up, then could not remember its place | It tries a small save first. If that fails it says to make room, then restart, and the code is untouched |
| 10, 12 | Nobody was told that home was nearly full. `ACCEPTED-GAPS.md` G47 already promises this line | A line on the parent page under 10% free |
| 3, patch 5 | INSTALL.md said 2 GB, once | 5 GB, a monthly look, make room before restarting, and what to do if a name has gone. Marked **Unproven** |

I left out "for at least ten minutes" from the parent's line. When nothing can be saved the warning comes at once, so it was not always true.

## Already in the base, or somebody else's

| Item | Where |
|---|---|
| Rows 1 and 2, and the count in row 6 (E5, E7, E8) | In the base, with tests. I added one for the whole of row 2: both stores full for 12 minutes, then room |
| Both causes in the "Picture lost" words | In the base |
| Row 14, the log | `one-S7.patch` |
| The `.part` file, row 11 | `one-S5.patch` |
| Row 5, pin the image | T7.3, a change to the server's set-up, not done here |
| Rows 8 and 9, patch 4 | 0.2, not touched |
| The "hello" of `redteam/3.md` | Before 0.2, by 20.md's own order |

**Left out on purpose**

- **`sendNow`,** straight home when the laptop cannot keep a picture. The judge calls it optional.
- **"No restart into an update while nothing can be saved."** The base has decided the other way, with a test: the update may be what mends it. I kept that. The risk 20.md saw is that a version which will not install is tried again, because the first try could not be written down. For the parent to weigh only if V51 shows it.

## Proof

**Before,** new tests on the old code (only `home` exported, so that it can be tested):

~~~
× can still be mended by an update when it cannot start
    expected '' to be 'Pictures are not working. It is not y…'
× finds out that a full laptop cannot remember its place before it uses up the code
    expected [ { code: 'ABCD2345', …(3) } ] to deeply equal []
× still reports in, shows trouble and takes a mended version when nothing can be saved
    Received: "Pictures are not working. It is not your fault."
× a full laptop: make room before a restart. A nearly full server says so, and only then
    <p class="alarm">Pictures have not worked for at least ten minutes. Try restarting the laptop.</p>
× a parent is told when the disk with the pictures has under a tenth free
    expected [ undefined, undefined, undefined ] to deeply equal [ false, false, true ]
Tests  5 failed | 36 passed (41)
~~~

**The row 2 test passed on the old code,** as it should. With the old fault put back by hand it fails, and then I took the fault out again:

~~~
× never calls time on a full laptop "not in use", during it or once there is room, and starts again by itself
    expected 'not-in-use 17:03:01-17:15:01' not to contain 'not-in-use'
~~~

**After:**

~~~
vitest run extension contract parent server    14 files, 156 tests passed
node parent/test/browser.ts                    All passed (30 jobs, contrast and cut-off words included)
npm run typecheck                              all 11 projects ok, exit 0
~~~

Tests and types were run on the final files. The browser jobs ran just before I reworded two comments and renamed an import in a test.

The patch goes on a fresh clone with `patch -p1` and gives the same files. `extension/scripts/browser.ts`, `release/` tests and `proof/` were not run.

## Risks

- **The account deletion is DOCUMENTED, not PROVEN.** 20.md's judge read it in ChromeOS source on 22 December 2026, and I did not open it again: [disk_cleanup.cc](https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/cryptohome/cleanup/disk_cleanup.cc), [low_disk_space_handler.cc](https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/cryptohome/cleanup/low_disk_space_handler.cc). V50 settles it. The advice does no harm if it is wrong.
- **The check before joining can pass and the real save still fail,** because it is smaller. The old message for that is still there. It leaves one number, `roomCheck`, in the laptop's settings.
- **The code runs out in minutes,** so after making room a parent will probably need a new one. The laptop then says so.
- **10% looks at the disk that holds the pictures.** If images are on another disk, that one is not watched. If that disk is already under 10% free, the line shows from the first day. It shows only to a parent who looks.
- **If the disk will not say how full it is,** the line stays away and the page still opens.
- Whether ChromeOS shows the longer sign whole is a GUESS. Look once in the VM.

## What it may clash with

Tried on throwaway copies, the other patch first and then this one.

| Patch | Clash | Do |
|---|---|---|
| `one-RT14` | The sign's words | Keep this one. It ends with RT14's sentence, so RT14's test should still pass |
| `one-S2`, `one-M2` | Both also export `home` | Keep one `export` |
| `one-S2` | The overview, in `views.ts`, `handlers.ts` and one line in `parent-page.ts` | Keep both. Add `homeNearlyFull` after S2's `children`. Take this patch's words in `laptopLine` or the card, and S2's arguments |
| `one-S6` | One piece of `handlers.ts` | Keep both |
| `one-RT1` | Step 5, item 1 in INSTALL.md | Take this sentence, and RT1's paragraph under it |
| C5, C6, E6, M1, RT2 to RT13 | None | |

Not tried, by reading:

- **T9.1** moves the card's line above the picture. Use these words there. Its test waits for "Pictures have not worked for at least ten minutes.": change it to "Before you restart the laptop".
- **T23.2** adds a sentence to the end of the laptop's line. It fits after "Then restart it."
- **`redteam/17.md` fix 4** gives a forgotten laptop its own sign. It fits.
- **`leftajar-next/trial`** needs all of this too, and patch 4 with it.
