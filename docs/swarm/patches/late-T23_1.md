# T23.1: a red line when pictures are lost, or stuck

Built on the late/base copy, then attacked by a second reader on 23 December 2026, who changed it. Patch: `late-T23_1.patch` (`patch -p1` or `git apply`). Source: `tune/23.md` section 3. PROVEN means run here, in memory, with made-up data. READ means followed in our code by eye.

## What was wrong

The red line depended on the laptop knowing. A laptop counts a picture as good when it is taken, so one that was then lost, refused or never got through left the card healthy. The base already keeps refused minutes (`redteam/16.md` change 2), so a refusing server showed only "Still to arrive" growing.

## What it does

All in `server/src/laptops.ts`. No contract, laptop or database change.

- **Lost:** ten minutes of "failed" or "no-room" since the last good picture, with fewer than ten waiting. "not-pictured" and "not-in-use" never count.
- **Stuck:** ten or more waiting, more than at the last call, and nothing received for ten minutes. Once red it stays red until one gets in, or fewer than ten wait.

## Faults found and mended

| Fault | Found by | Cure |
|---|---|---|
| Red on an ordinary wake with many waiting. After a break `worker.ts` calls, takes a picture and calls again before it sends (`tune/23.md` says once a minute) | First builder | A call within 45 seconds of the last cannot raise it |
| **Red after ten minutes on a help page, or away from the laptop,** if ten old minutes sat refused while new ones got in. In ordinary use it was not red, so the red itself marked the visit. The page's own rule is never to remark on that | Second reader | It is raised only when more are waiting than at the last call. On a page left out, nothing is added |
| Red stayed for one more call after pictures moved again, if the lid was shut or the laptop called twice. `tune/23.md` had accepted this | Second reader | "Has one got in lately?" is asked first |

## Proof

New file `server/test/lost-or-stuck.test.ts`, five tests.

- Base code: 3 fail, 2 pass. The two that pass say "raises nothing", and the base never raises anything.
- The first builder's code: 2 fail, the last two faults above.
- This patch, on a fresh clone: typecheck ok (all 11), 14 server test files, 94 tests, all pass.
- Each condition in the two rules was removed by itself. At least one test failed every time.

## Risks and limits

- **Not run in a browser or on ChromeOS.** `tune/23.md` section 6, rows 1 to 3 (stuck, failing, help page) are still to do before a real child.
- If ten old minutes are refused for good, coming back to an ordinary page after ten minutes away can show red for about one minute, until that picture gets in and the laptop calls again. READ.
- After a wake, if nothing has got in by the next minute's call, red shows until one does.
- With fewer than ten waiting, a parent refreshing in the seconds between the gaps arriving and the pictures arriving may see red once.
- Stuck pictures with nobody using an ordinary page do not raise it. It comes with the next ordinary picture.
- Every other picture lost, but never ten minutes between good ones, shows only in the strip.
- More than 2,880 minutes sent in a day meets the server's limit and could show red.
- The child's sign still says "Pictures are on": the new red is on the parent page only.
- Speed not measured here.

## May clash with

- Anything else editing `heardFrom` or `laptopViews` in `laptops.ts` (`redteam/8.md` "First joined", `redteam/17.md` fix 1).
- A laptop change that alters how often it calls home, or what "waiting" counts.
- T23.2 (one more sentence on the red line, in `parent-page.ts`) is not included.
