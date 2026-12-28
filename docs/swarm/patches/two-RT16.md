# RT16: a bad release on a school night

23 December 2026. Base: `factory/two/base`. Patch: `two-RT16.patch`, applied with `patch -p1` inside a copy of the base. Checked and corrected by a second agent the same day.
PROVEN: run here. READ: follows from the code, not run. GUESS: neither. Links and dates for platform claims are in `redteam/16.md`.

## What was wrong, and what changed

| `16.md` | Wrong | Now | In the joined 0.1 already? |
|---|---|---|---|
| Change 2 | One `bad-request` deleted the picture for good, so a bad server could empty a queue | The minute goes behind the others and is tried until 7 days old. A note is kept once, not every minute | Yes |
| Change 3 | A dead version's sign said "Pictures are on", and the red line gave no way out | True words on the sign. The line points to "A bad version" in INSTALL.md | Yes |
| **Change 4** | An undo could wait 24 hours behind typing or a game | One hour at most | **No** |
| Change 5, card, B, D, E | No guidance | "A bad version" in INSTALL.md | Yes, but without the words about limits, half-typed work and early deletion |
| Change 7 | No picture could be deleted early | `node admin.mjs forget <childId> <from> <to>`: pictures, their titles and addresses, and their words go. "Not pictured" and one record line stay. A late resend cannot bring a minute back. One day at most at a time | Yes. **The 0.2 test, that copied and read words go too, is new** |
| **Change 8** (and missed A) | After an undo the parent page still showed limits as working | If home hears a laptop but it has said nothing about limits for 10 minutes, the page says so | **No** |

**When 0.2 is joined onto 0.1** (`leftajar/`): keep 0.1's copy of everything marked "Yes". `forget.ts` and `days.ts` are the same, letter for letter. Take from here changes 4 and 8, `server/test/control/forget.test.ts`, the sentence in `server/README.md` about what stays, and these words in INSTALL.md: "unless the bad version shuts it by mistake", "unless a page holds half-typed work", step 7, "Going back from 0.2 or later", and "If your phone says a laptop is in touch". Do not end up with the section twice. `server/test/forget.test.ts` is in 0.1 as `keeping.test.ts`, so leave it out.

## What the second agent changed

- INSTALL.md sent a parent to `server/README.md` for the delete command, which did not say how to run it on a running server. The whole command is now in `deploy/README.md`, as in 0.1.
- INSTALL.md now says the new alarm can also show for a minute after a laptop **joins**.
- The test of the new alarm passed with any limit from 1 to 19 minutes. It now holds it between 9 and 11.
- `server/README.md` said a forgotten page's address goes. It can stay in what the child said or asked. Now said.
- These notes did not say that most of this is in the joined 0.1 already, or which patches clash.

Looked for and not found: a false alarm on an idle laptop (it still speaks of limits at each half-minute tick, READ), when the parent page cannot read the limits (both times are taken together, READ), or with no limits set.

## Not in this patch

- **Change 1 (old code opens a newer queue) is E4.** It is not in this base. It is in the joined 0.1. Keep it in the join: without it an undo from 0.2 stops every picture.
- The version-line words (M2, after S2), `npm run prove` in INSTALL.md (T22.1), the red line for refused or stuck pictures (T23.1). Change 6, the urgent flag, the 24-hour lock and the database copy are "do not build".
- `NOT FINISHED` in INSTALL.md is a message of the joined 0.1. This base only says `REFUSED`.

## Proof

All PROVEN, on a fresh clone with the corrected patch. One sentence of `server/README.md` was changed after the run. The final patch applies to another fresh clone and gives the same files.

**Before: base code with the new tests.** 9 failed, 79 passed, and `control/forget.test.ts` could not start (no `forget.ts`).

**After.**

```
Test Files  43 passed (43)
     Tests  581 passed (581)
all 15 type checks: ok
forget tests against the built dist/admin.mjs: 3 passed
parent/test/control-browser.ts, real browser: Every job done
```

**Broken on purpose, one at a time. Each made a test fail:**

| Broken | Tests that fail |
|---|---|
| Update does not ask about half-typed work | 2 |
| Update waits a day | 3 |
| Alarm after 8 minutes, or after 12 | 1 each |
| No alarm when no limits are set | 1 |
| Forgotten picture files left on the disk | 1 |
| Forgotten titles left in the database's log | 1 |
| A forgotten minute may come back | 2 |
| A note every minute (old `worker.ts`; run by the first agent, same lines) | 1 |

**Not run:** the extension's browser tests, the ChromeOS VM, an undo on a real laptop, `kubectl exec` on a running server. No browser test draws the new alarm: only its words are tested.

## Risks

- **Change 4:** a restart may lose our note that a page holds typed words. The words stay (we do not reload the page), but a game page could later be shut over them. GUESS until T6 in `16.md`, which should pass before 0.2 reaches a child.
- A minute the server can never take is retried for up to 7 days, then shown as lost. Two of them also hold up the words of pages. Without **T23.1** a refusing server only shows "Still to arrive" growing.
- `forget` cannot be undone, and cannot reach pictures still on the laptop. **What the child said or asked at the time stays, and "For school" on a game page or "Ask for this site" holds that page's own address and title.** They are not deleted because minutes are counted from them. `server/README.md` now says so.
- The new alarm can show for a minute after a laptop joins, wakes or updates.
- "Signing out and in cures a dead version" and "locking the screen is quicker" are GUESS. INSTALL.md lists both as unproven.

## Clashes

Each `two-*.patch` was tried alone (dry run) on top of this one. These had a piece refused that the bare base takes. By line only: keep both.

| Patch | Where |
|---|---|
| RT4, RT21, T14_2 | `parent/src/cards.ts`, beside `tooOld`. RT21's "limits are not working properly" is for a laptop that says so. Change 8 is for one that says nothing |
| RT4, RT21, NP8 | `parent/test/time.test.ts`, the import and the end. RT21's test must also give its laptop a `lastHeardAt`, or the type check fails |
| RT5, RT8, RT12, RT20, RT21 | `parent/src/parent-page.ts`, the red line and what is beside it. Keep the "A bad version" sentence |
| RT4, RT12, RT13, RT15 | `INSTALL.md` |
| RT9 | `server/src/admin.ts`, `server/src/core.ts` |
| RT3 | `server/README.md` |

By meaning (READ): **T23.1, T23.2** also touch the red line. **T9.2**'s "Its limits may not be working" is for a laptop not heard at all, change 8 for one that is: keep both. **T5.2** has the same one-line note change in `worker.ts`: take it once.

NE4's notes say an update "stops waiting after a day". With this it is an hour.
