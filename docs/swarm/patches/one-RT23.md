# RT23: split screens, floated windows, a paused floating video, and honest words

22 December 2026. Patch: `one-RT23.patch`, for 0.1 (`patch -p1`). Source: `redteam/23.md`, with its judge's version of each patch. The base had none of it. **PROVEN** means run here. **READ** means followed in our code by eye. **GUESS** means nobody has checked.

## What was wrong, and what is in the patch

| `23.md` | Fault | Cure |
|---|---|---|
| **C** | Both halves of a split window were given the whole window's place. The picture was drawn across the full window and hid the grey "Not pictured" box | `minute.ts`: each half goes in its own place, worked out from the tab sizes Chrome gives. If the sizes are missing or cannot be right, it works as before |
| **B** | A small window that stays on top was drawn *under* the big one in use, so it could not be seen | `viewer.ts`: a listed window wholly inside the one in use is drawn above it. This also holds across the middle of a split window |
| **D, 0.1 part** | A paused floating video counted as "playing", so a laptop left alone went on being pictured | `page.ts`: only a moving one counts |
| **E** | Neither parent nor child was told what pictures miss. "Outside Chrome" named the wrong causes | `day.ts`: "Pictures do not show everything", at the foot of "What the gaps mean", on both pages. `words.ts`: new "Outside Chrome" words. Two comments in the contract corrected, with no change to the contract itself |

The wording in E says that a small floated window can be missed, as `23.md` asks until patch A2 is in.

**One change from `23.md`.** The base's "Outside Chrome" words are newer than the ones it judged. They named the view of all open windows, which I kept. They also named Files and Settings, which I took out: `docs/desktop-shots/run-a-ordinary/minutes.txt` shows both reach us as Chrome windows, so a parent reads "Not pictured". That they also count as the window in use is READ. The base test that asked for "Files" now asks for its absence.

## Left out, on purpose

- **A1 and A2** (a window that cannot answer hiding a real page, and the floated window that vanishes). `23.md` says ship neither until VM test 1 passes. If ChromeOS does not say a covered page is hidden, they would picture pages nobody can see. **Both faults are still there.**
- **"Even if our sign is hidden".** T13.1 has it, and says not to add it twice. Until T13.1 goes in, the child is not told.
- **"Half seen" and "A window was split in two".** RT2 and RT5 have those.
- **0.2 parts of D.** They wait for a parent's answer about a paused video.
- INSTALL.md: `23.md` asks for no change there.

## Proof

**Before**, new tests on old code:

~~~
× puts each half of a split window in its own place      wanted 600 and 766 wide, got 1366 and 1366
× a small window listed inside the one in use            wanted ['0 100','60 30'], got ['60 30','0 100']
× what pictures never show is said to parent and child
× the words are true of what a Chromebook really does
Tests  4 failed | 47 passed (51)

FAIL  with nobody there, a floating video is pictured while it plays and not once it is paused:
      found ["a picture",[true,true],"idle"], wanted ["not-in-use",[true,true],"idle"]
~~~

My first try at the video test failed even with the cure in, because that page had a second moving video in a hidden frame. I moved it to a page with no frames, put the old code back, saw the failure above, then put the cure back.

**After:**

~~~
vitest run extension parent contract    Tests  115 passed (115)
typecheck contract extension parent     all six ok
extension/scripts/browser.ts            All passed (22, Chromium 151)
parent/test/browser.ts                  All passed (30)
parent/test/with-server.ts              All passed
~~~

- The video test uses a real floating video in a real browser. Only "nobody is there" is made up.
- I looked at the new words on a phone-sized page. They fit.
- The patch goes on a fresh clone and gives the same files.
- Not run: the server and release tests, and `prove`. Only comments changed in what they share.

## Not proven

- **A real split window.** The test uses made-up sizes. `chrome.tabs.createSplit` needs Chrome 155 (DOCUMENTED, Chrome's own types in `node_modules/@types/chrome`, version 0.3.10) and the browser here is 151. That Chrome gives a true size for the half not in use, and lists left before right and top before bottom, is a GUESS. Test 4 in `23.md` settles it.
- **A real window that stays on top.** Tests 2 and 9.

## Risks

- A side panel, or tabs down the side, pushes the line between halves off. `23.md` accepts this.
- In a closed part of a page (a closed shadow root) we cannot tell paused from playing, so it still counts as playing.
- Whatever the other half holds, only its size and place are used. A test with a help page there checks that nothing sent names it.
- Older laptops send both halves with one place. Those are drawn as before.

## May clash with

Tried with each saved patch that touches the same files, that one first and this one second.

| Patch | Result |
|---|---|
| `one-E3` | One piece, `page.ts`: neighbouring lines at the top of `lookInside`. Keep both |
| `one-E17` | One piece, `extension/scripts/browser.ts`: both add a check before "a help site alone". Keep both |
| `one-RT2`, `one-RT5`, `one-E2`, `one-E6`, `one-P4`, `one-RT11` and the others | Go on cleanly. Not tested together |
| T14.1 (`tune/14.md`), not tried | Its `words.ts` piece has the old "Outside Chrome" line beside it, so expect a join by hand. Take this patch's line |
| `5.md` step 8 and `tune/14a.md` | Their floating video lines are replaced by this one |

**0.2 needs the same.** `leftajar-next/trial` was not touched.
