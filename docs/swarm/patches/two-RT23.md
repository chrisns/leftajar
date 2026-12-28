# two-RT23: a paused little box no longer uses fun time with nobody there

23 December 2026. Patch: `two-RT23.patch`, for the 0.2 base (`patch -p1`). Source: `redteam/23.md`, the judge's patch D, its 0.2 half. PROVEN means run here.

## What was wrong

`lookInside()` called any floating video "floating", paused or not. That made the page "busy", and a busy page is counted even when Chrome says nobody is there. A video paused in its little box used up fun time until the laptop locked or slept.

## The change

The chosen rule stays: a paused box can be seen, so it counts like a still page, while somebody is there. No parent decision is taken for them.

| File | Change |
|---|---|
| `look.ts` | `floating` is a video that is moving, also one inside a part of the page with its own root (many players do this). New `boxed`: something is in a little box, moving or not. `isUsed` counts a boxed page only with somebody there |
| `worker.ts` | A boxed page is warned, and gets the two minutes to finish, as before |
| `deliver.ts` | A paused box is still put away when its page is covered |

## Proof

Checked again by a second agent, 23 December. They found that the first version still charged for a paused box when the video sat in a part of the page with its own root (open or closed): the page then names the part, which has no "paused". `look.ts` now goes in after it, and the browser check has two new lines. 
**Before**, new tests on the old code:

~~~
× a paused video in its little box costs like a still page: only while somebody is there
× a paused little box behind homework is warned, shut and put away as fun ends
× a paused little box whose fun is ended from afar gets the same two minutes as a page on show
Tests  3 failed | 28 passed (31)

PASS  the same paused, with somebody there: counted, as a still page on show is: 9 s
FAIL  paused in its little box with nobody there: not counted: Error: 10 s, wanted about 0
~~~

The first version, with the new browser check:

~~~
PASS  floating from inside a closed part of a page, with nobody there: counted: 12 s
FAIL  the same paused: not counted: Error: 10 s, wanted about 0
~~~

The browser lines are the real fault. (The first "Before" block is the first agent's run, read in their log and not run again.) The three unit tests are red on old code because the stand-in Chrome's new `boxed` means nothing to it, so each changed line was also broken by itself (done twice, by both agents, same result):

| Broken | Tests that then fail |
|---|---|
| `isUsed` | counting "paused video", shutting "warned, shut and put away" |
| warnings | shutting "warned, shut and put away" |
| the two minutes | shutting "ended from afar" |
| `silence` | shutting "warned, shut and put away" |

**After:**

~~~
vitest run extension parent contract rules    Tests  403 passed (403)
npm run typecheck                             all ok
extension/scripts/enforce-browser.ts          All passed (Chromium 151)
  floating above homework: counted 10 s; paused, somebody there: 9 s; paused, nobody there: 0 s
  the same from inside a closed part of a page, nobody there: moving 12 s; paused 0 s
~~~

The patch goes on a fresh clone and gives the same files, and all 403 tests pass there. The type check and browser run were in the working copy, whose files are the same. Server and release tests were not run: neither is touched.

## Joining

Tried after each other `two-*.patch` that touches these files, one at a time, 23 December. The first notes said none clashed. **Seven now do.** Each needs one or two pieces put in by hand. Not tested together, except `TU8`: its `paused-box.test.ts` runs the real `lookInside` and passes on top of this patch (11 tests with its other file).

| Patch | Where | Keep |
|---|---|---|
| `NE12` | `deliver.ts`, last line of `silence`; a line in `fake-chrome.ts` | Their `inFrames(...)` call, with our `tab.busy \|\| tab.boxed` |
| `T16_2` | `deliver.ts`, the line above that one; a line in `fake-chrome.ts` | Both lines |
| `T2_1` | `look.ts`, `lookInside` | Both: `deep` goes in, `boxed` comes out. Ours does not need the deep search |
| `NE27` | `look.ts`, the `OpenTab` type | Both |
| `NE7` | `fake-chrome.ts`, the made-up page | Both sets of fields |
| `RT6` | `worker.ts`, the condition in `noticeFor` | Both: their check of the address, and our `tab.boxed` |
| `T13_2` | `shutting.test.ts`, the lines at the top | Both imports |

## Not in this patch

- **B, C, E and patch D's line in `page.ts`** (split view, small windows drawn on top, the words about what pictures miss, pictures of a laptop left alone). They are 0.1 items, built in `one-RT23.patch`, and **the 0.2 base does not have them**. The join must bring them across.
- **A1 and A2** (the vanishing floated window, a window on another desk hiding a page). `23.md` says ship neither until VM test 1 passes. Both faults remain in 0.2.
- "Even if our sign is hidden" belongs to T13.1. `23.md` asks for no INSTALL.md change.

## Risks

- A silent video in a page's own floating window (document picture in picture) is not looked into. It now stops counting after two minutes with no touch. The judge accepts this.
- If the video in a box could not be found at all, the box is taken to be still. No real page is known to do this.
- `one-RT23.patch` has the same small gap in 0.1's `page.ts`: a paused box from a part with its own root still counts as playing, so a laptop left alone goes on being pictured. It costs no time. The same two lines would mend it.
- Nothing was tried on a real Chromebook. The browser check uses Chromium on a desktop computer and a made-up "nobody there".
- A parent may yet decide a paused box should be free (`ACCEPTED-GAPS.md` D7). Then take `|| tab.boxed` out of `isUsed` and the two lines in `worker.ts`.
