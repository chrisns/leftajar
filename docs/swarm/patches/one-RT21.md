# RT21. A new Chrome changes behaviour: five changes built

22 December 2026. From `redteam/21.md`, the judged version only. Patch: `one-RT21.patch`, applied inside `leftajar/` with `patch -p1`. No row in FIX-QUEUE.md or the tuning queue closes any of these.
PROVEN: run here. READ: follows from the code. GUESS: neither. Nothing was tried on a Chromebook, in the VM or on a server in use.

## A parent should read this first

Change 1 slightly alters a promise. After 30 minutes, in all, in which Chrome refused us an ordinary page and nothing was pictured, the parent sees "pictures are not working". So they learn that some ordinary page would not open to us. They never learn which. A help site, bank, sign-in, password box, new tab or our own page neither adds to the count nor clears it. The judge asked for parents to be shown this before it is used.

If they say no, take out `|| data.blindMinutes >= blindAfter` in `send.ts` and the tests that expect the alarm. The other four changes stand.

## What was wrong, and what changed

| `21.md` | Before | Now |
|---|---|---|
| **1** | If Chrome stops our look inside pages, everything is "Not pictured" for ever and nobody is told | After 30 such minutes, the `!`, the child's words and the parent's red line that already exist. One picture clears it |
| **2** | No laptop says which Chrome it runs | The heartbeat carries the main number. The parent page shows "Chrome: 160, first seen Yesterday at 07:41" |
| **3** | INSTALL.md says nothing about Chrome updates | "After Chrome updates": one laptop first, a Google document, then the rest. Do not run undo |
| **7** | A release that needs a newer Chrome never reaches an older laptop, silently | `release` and `promote` print "CHECK BEFORE YOU COPY IT" |
| **9** | If Chrome refuses to draw the sign, no pictures, heartbeats or updates | Everything else goes on. The same if Chrome never answers |

**Where I left the judge's patch**

- **1:** the draft forgot three pages we leave out: our own server's, one about to turn into a help site, and a help search known only by its title. All now count for nothing. It also uses the addresses that the look inside brings back, in case Chrome refuses only the list of frames.
- **2:** one optional `chrome` with `version` and `firstSeen`, not two fields that can be null. "First seen", because on the first day we do not know how long it has been there.
- **7:** it compares with what each channel had. The draft compared with the last release, so a child two releases behind would have had no warning at `promote`.
- **9:** a two second limit was added.

**Not built**

- **The line in the child's list, "which version of Chrome it has".** T13.1 cuts that list to 160 words and already uses 158, and it is the better cure. The number is about the laptop, not the child, and our own version is not in the list either. If parents want it said, say it aloud.
- **The new words for the red line:** `one-RT20.patch` has them.
- **Change 8**, a line in the weekly check: that check does not exist yet. Add `script_executor.cc` when it does.
- **Change 4 and every `trial/` copy:** 0.2. Changes 1, 2 and 9 must be carried there. Changes 5 and 6 were struck out.

## Proof (PROVEN)

**Before,** new tests on the old code: 13 failed, 121 passed. One of the 13, the contract test, first failed only for a missing import. It was shown properly by taking out the `catch`, below.

```
FAIL tells somebody when Chrome has let it look inside no ordinary page for half an hour...
-   "!", "Pictures are not working. It is not your fault.", true
+   "", "Pictures are on. Click to see them.", false
FAIL goes on with pictures, heartbeats and updates when Chrome refuses to draw the sign...
Error: Not allowed   showState extension/src/sign.ts:19   start extension/src/worker.ts:63
FAIL says which Chrome it runs...   expected undefined to be '158'
```

**After:** `14 files, 209 tests passed`: every unit test of contract, extension, server, parent and release. All 11 type checks ok. `parent/test/browser.ts` in real Chromium: "All passed", with the new row at every size.

**The tests can fail.** Each fault put in, then taken out:

| Fault | Result |
|---|---|
| Any page not looked at counts | 3 fail. A new tab raises the alarm |
| Addresses from the look inside ignored | 1 fails: a help frame counts |
| Password box counts | 1 fails |
| No time limit on the sign | 1 fails |
| No `catch` on `chrome` | 1 fails: an odd value refuses the heartbeat |

**By hand, with a throwaway key:** a real `promote` printed "CHECK BEFORE YOU COPY IT: this needs Chrome 162. What these channels had needed 140." In real Chromium the worker's own number was read as 151.

The patch goes on to a fresh clone of the base and gives identical files. The nine-minute extension browser run and `npm run prove` were **not** run. Run them after merging.

## Risks

- **The server's database goes to version 2.** An older server image then refuses to start on it (READ, `db.ts`). Copy the database before that image is used. Two columns are added and nothing is changed. A test upgrades an old one.
- **Update the server before the laptops**, as always. Today's server ignores the new field (READ).
- **False alarms:** half an hour on the Chrome Web Store, on "No internet" pages, or in one game too busy to answer, with nothing else pictured. The next picture clears it.
- **It cannot see** black pictures, "not in use" said wrongly, or a loss of only some pages (G13). That is what the INSTALL.md page is for.
- **When the alarm is on, the tab's own words still say "No pictures of this page"** beside the `!`. True, but a child must open another tab to read "It is not your fault". Left alone: other words there would mark ordinary pages out from help pages.
- **The release warning is printed once.** If staging fails and you ask again, it is not repeated.

## Clashes

Tried on top of each of the other patches there at the time. All others fit.

| Patch | Where | Do |
|---|---|---|
| **TU1** | `page.ts`, `minute.ts`, `worker.ts`, `state.ts`, `send.ts`, tests | It carries the same cure for change 1, with the same names. **Put it in once:** this patch first, then only what TU1 adds |
| **TU2** | `sign.ts` and its test | The same cure for change 9. Once |
| TU3, TU4 (TU4 came too late to try) | `send.ts`, `state.ts`, `worker.ts` | Join by hand |
| **E6** | `page.ts`, `judge` | Both are wanted. `if (password \|\| !page) return no`, then `if (!looked \|\| !main) return late ? cannot-tell : no`. Keep the `blind` line |
| E2 | `page.ts` | Join by hand |
| RT17 | `sign.ts` | Join by hand. Keep the `try` |
| M2, RT16, RT20, S2 | `parent-page.ts`, the laptop's lines | Keep both. If RT20 exports `home`, my one test can use that |
| RT12 | `release.ts` and its test | Keep `raisedChrome`. Add `await` in my test |
| E10, M1 | `extension/README.md`, one line | Keep both |
| RT2 | INSTALL.md | Keep both |

T22.2 (Playwright 1.66) is worth having soon: every browser test here ran on Chrome 151, not 160.
