# two-RT24: two parents acting at the same moment (the parts no queue had)

23 December 2026, checked and cut down by a second agent the same day. From `redteam/24.md`, judged version. Patch: `two-RT24.patch`, against `factory/two/base`, apply with `patch -p1`. Made-up family only. **Nothing was tried on a real laptop, in the ChromeOS VM or on two real phones.**

## What was wrong, and what changed

| From 24.md | Was | Now |
|---|---|---|
| Fix 7 | One parent takes back the other's gift: the line "Alex gave you 15 more minutes" just vanishes | The laptop says once: "15 minutes of fun you were given have been taken back. Go and ask why." It goes when the day turns. Nothing for a stop taken back or a gift whose day is over |
| Missed, 1 | The stop sheet and the card said minutes were "kept" when there was no fun time left after the stop | The sheet leaves the sentence out. The card (parent's and child's) says "of fun not used" |
| Step 5, cover words | "If you are not sure why, go and ask." | "The Leftajar sign shows who did it, and until when. Not sure why? Go and ask." |
| Missed, 5 | Nothing said time given in Family Link does not add up | One sentence in INSTALL.md, "For a real child" |

## What the second look changed

- **A fault in the first version, mended (PROVEN).** The card compared the end of the running stop with closing time. If one parent stops fun until 17:00 and the other stops it from 16:40 for the rest of today, it still said "kept". It now asks `fun.room` (fun hours still to come, all stops taken off), which the page already had. New test line.
- **Fix 6 (join codes) taken out.** It is a 0.1 item, and `leftajar/` already has all of it, tests too (READ). It reaches 0.2 when the two are joined. That also ends the clashes with RT4 and RT8.

## Already covered, not built

| Item | Where |
|---|---|
| Fixes 1 to 3 | T15.1 in the patch queue. `two-T15_1.md` says they are covered there. Not tested here |
| Fix 4 | FIX-QUEUE NP6 |
| Fix 5 | T9.3 in the patch queue |
| Fix 6 | `one-RT24.patch`, in `leftajar/` |
| Fix 9, first half | Already in the base: `sheets/words.ts` shows no list and no button when it could not be read |
| "Own name and passphrase" in INSTALL.md | `two-RT8.patch`. If RT8 is dropped, this line needs a home |
| Fix 8 | Dropped by 24.md |

## Proof (on a fresh clone with only this patch)

~~~
vitest run extension/test/enforce parent/test   10 files, 126 tests passed
npm run typecheck                               all 15 configs ok
node parent/test/control-browser.ts             Every job done
node extension/scripts/enforce-browser.ts       All passed (Chromium 151)
~~~

Not run: the rest of `extension/test`, and the `server`, `rules`, `find`, `contract`, `release` and `proof` tests. None of their source changed.

Each change broken on purpose, one at a time:

~~~
old link.ts                                     home.test.ts  fails: expected [] to equal [ the line ]
no "same day" check                             home.test.ts  fails: a gift whose day ended is called taken back
line never cleared                              home.test.ts  fails: it is still there next day
card: always "kept"                             time.test.ts  fails
card: the first version's rule                  time.test.ts  fails on the two-parent case only it missed
old stop.ts                                     control-browser.ts  fails: 1 !== 0, still "keeps the"
~~~

- Taking out `kind === 'give'` breaks no test. It is needed for the types, and a stop has no `day`, so it could not match anyway.
- The new check in `enforce-browser.ts` passes without the change too. It proves the cover's new words are true.

## Risks

- **The child's own page still says "Alex said yes"** to an ask whose minutes were taken back. The new line is in the pop-up note and under "What has changed", not beside that answer. 24.md accepted this.
- If the server is restored from an older backup and loses a gift made today, the child is told it was taken back.
- "1 minutes" for a gift of one minute, as the old "1 more minutes" line does.
- The parent who gave gets no line. 24.md chose that.
- 24.md asked for a VM check that the sign's page says who stopped fun. Seen in Chromium by opening that page directly, not by pressing the sign.

## Clashes

Tried one at a time: the other patch first, then this one. Neighbouring or same lines; keep both.

| With | Where | Do |
|---|---|---|
| `two-RT6`, `two-T16_1`, `two-T21_1` | `parent/src/sheets/stop.ts` | Take my condition on the "keeps" line, and their paragraph under it |
| `two-T16_1` | `parent/test/control-browser.ts`, stop fun | Keep both sets of lines |
| `two-T21_1` | `cover-words.ts`, `stopped` | "Homework sites still work. The Leftajar sign shows who did it, and until when. Not sure why? Go and ask." |
| `two-RT13` | `INSTALL.md`, "For a real child" | Add the "Leftajar only" sentence to RT13's text |

`two-NR1` did not go on to the base by itself, so it was not checked. T17.2, TU6 and NR12 also edit `link.ts` and fit. With T17.2 the new line waits until the child leaves homework (READ). Combined copies were not tested.
