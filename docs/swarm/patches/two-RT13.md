# RT13: a parent who is too controlling (0.2 and 0.3)

23 December 2026. Base: `factory/two/base`. Patch: `two-RT13.patch`, applied inside the copy with `patch -p1`. Source: `redteam/13.md`, the judge's version of each fix.
PROVEN: run here. READ: follows from the code.

The base had none of these. No queue holds them as items. T19.2 only leans on the 19:00 floor.

## What was wrong, and what it does now

| `13.md` | Now |
|---|---|
| Fix 1a. The child was not told that limits changed | "Alex changed your limits, from Tuesday 8 December." Adding a site or a day off says nothing. Nor do the first limits. If the laptop missed a save it says "A grown-up", because the last to save may not be the one who changed them |
| Fix 1b. Neither page named who saved | "Last changed by Alex, ... That may have been a site." |
| Fix 1c. The other parent saw nothing on the front page | "Sam changed limits or sites at 15:10. They start tomorrow." |
| Fix 1d. The cover blamed the child | "No fun time left today", not "Today's fun time is used up" |
| Fix 2. Homework could shut at 16:00 | Page, server and laptop refuse a closing time before 19:00. The parent reads why before saving |
| Fix 3. "Take minutes" | The choice is gone from the limits sheet. The code under it stays, and its tests still pass |
| Fix 4. Nobody was told that a parent looked | "Alex looked at this day.", or "No grown-up has looked at this day yet." The same words on both pages. No time and no count |
| Missed 1. "The children can see this list" was untrue (0.3) | My pictures has the family's words, both lists, behind a "See the words" button. The sheet now says to put no names of people in it |
| Fix 6, steps 12 and 13. INSTALL.md | Open Childline after every policy change. Two administrators, each tried alone. Turning the server off does not stop pictures. The limits go too. Read new kinds of watching aloud before updating the server |

**Three small departures from `13.md`.**
- With a site added today on top of limits that wait, the front page says "Some of it starts tomorrow". "They start tomorrow" would be false of the site. The two saves must be within ten seconds. If Alex changed today's limits this morning and Sam then changes tomorrow's, it says "They start tomorrow".
- The unused tap behind "take minutes" went with the choice.
- The word lists are shut at first. They are insults, and a child should not meet them by accident.

## Second reader, 23 December

Every row of the table was tried again. Two faults, both mended here:

- **The front page was wrong when both parents saved on one day.** Sam's change for tomorrow read "Some of it starts tomorrow", because of what Alex had saved that morning. PROVEN by a new test.
- **One test broke once NR1 was in.** At 16:00, NR1's own message comes first. The test now shuts fun at 18:00 too, which is the case NR1 lets through and this floor stops.

Added: `enforce-browser.ts` now checks that the child sees the change on a page.

**Would the tests pass without the fix?** No. Nine breaks, one at a time, each failed its test: the floor, the child's note, its name rule, its "sites say nothing" rule, both front page rules, and three parts of who looked.

## Proof

**Before,** the new and changed tests on the base code:

```
× a change of limits is told with a name and a day, and a change of sites is not
× homework hours are for sleep: they cannot shut an afternoon
× the front page says who changed limits today, and when they start
× the limits say who saved last, and do not say it was a limit
× taking minutes is not on offer
× homework shut in the afternoon is refused before it is sent, and says why
× which grown-ups looked at a day is told by name, once each, and never how often
AssertionError: 04:00: expected null to be 'Homework cannot shut before 19:00'
AssertionError: nobody yet: expected undefined to deeply equal []
AssertionError: expected 'Today's fun time is used up' to be 'No fun time left today'
TypeError: drawLooked is not a function
     Tests  15 failed | 43 passed (58)
```

The other eight: three that hold the cover's words, three for INSTALL.md, and two that failed only because the new drawing functions did not exist yet.

**After,** every test in the tree:

```
Test Files  43 passed (43)
     Tests  586 passed (586)
```

- Type check: every package `ok`.
- `control-browser.ts`: `Every job done.` `parent/test/mended-browser.ts` and `extension/scripts/mended-browser.ts`: `All passed`.
- `enforce-browser.ts`, with the new check: `PASS  and so does a change of limits, with who made it: Alex changed your limits, from Wednesday 23 December. You can see them on your Leftajar page.`
- **That script wobbles when the computer is busy.** Four runs: one passed whole. The others failed one, three and one checks, mostly different ones each time, all of them waits or counts in seconds. The new check passed all three times it ran. There is no comparison with the base: its first run printed nothing useful and the second was cleared away unread. So "busy" is a GUESS.
- With NR1 and NP6 in first: types `ok`, 587 of 588 passed. The one that failed is the test mended above, and its file then passed there, 6 of 6. The whole joined suite was not run again.
- The patch goes on to a fresh clone and gives the same files. There, types `ok` and 192 tests of the parts it touches passed.

After the full run, only one test and the new browser check changed. The fresh clone ran the first and tried the second.

**Not run:** `browser.ts`, `npm run evening`, the VM, a Chromebook. Nobody has followed the INSTALL.md steps: its test proves only that the words are there.

## For the parents

- **19:00 is the reviewer's suggestion.** It is one line, `earliestHomeworkCloses` in `contract/src/rules.ts`.
- Two super administrators means either can change anything in the Google organisation, the other's account included.

## Risks

- **Put the floor in before anyone saves limits.** Limits already saved with an earlier time would be refused by the laptop and by the next save. READ.
- **NP6 should go in before or with this.** Until then a site added for today, while limits wait for tomorrow, is two saves. A laptop that asks between them could tell the child of a change twice, once wrongly. READ.
- **A changed holiday says nothing to the child.** `13.md` accepts that.
- **The front page names only the last to save.** If Alex tightens limits and Sam then adds a site, it says Sam. Home keeps no more than that in what it sends.
- **Opening the parent page at all counts as looking,** even to press "Give 15 min", because it fetches every child's day.
- **"Looked" is honest, not proof.** Whoever runs the server can go round it.
- **A search is not a look (0.3).** It can show a parent lines from a day that still says "No grown-up has looked". The child is told of the search itself, on the day it was made. READ.

## Left out, on purpose

- `keptDays` at most 14: optional in `13.md`, and the project's rule is "enough".
- Homework that shuts before fun does, and deleting `laptopOpens`: that is NR1.
- One parent taking back the other's gift: `redteam/24.md` fix 7.
- Fix 7, the page both parents agree: for them to say to each other, not code.
- New lines in the child's notice: `tune/12a.md` and T13.1.
- The "reach back" test: `13.md` wants it only if taking minutes ever comes back.

## May clash with

Tried again after each saved `two-*.patch`, one at a time, on 23 December. Fit only, except NR1 and NP6 above. NF10 and TU7 do not go on to the base alone, nor do most `late-*` patches, so nothing is known about those.

| Patch | Refused | By hand |
|---|---|---|
| NE10 | One piece of `link.ts` | Keep its `refusedBy` line, then this patch's lines in place of `s.believe` |
| NR12 | The import line of `link.ts` | Import both `Counted` and `Rules` |
| NR2 | One piece of `rules.ts` | Keep both |
| NP8 | One piece of `cards.ts` | Take NP8's lines, then add "Last changed by" after them |
| NE5, NP2, TU3 | One piece of `child-now.ts` | Keep both |
| RT10 | `parent-page.ts` | Put `${control?.looked(childId)}` straight after the day's strips |
| T14_2 | One piece of `limits.ts` | It rewords the "take minutes" choice. Delete that line |
| TU6 | `limits.ts` | Nothing to do: it took the same two lines from here |
| T21_1 | `cover-words.ts` | Take its bodies, keep this title |
| RT4, 5, 6, 8, 9, 14, 15, 16, 18, 19, 21, 24 | One piece of INSTALL.md | Keep both |
| **one-RT13** | INSTALL.md | **Use this one instead.** It holds the same words, fitted to 0.2 |

- **NE2, NE3, RT15, RT17, RT23, RT6, T21_1** add lines with the old cover words. They go on cleanly and then a test fails. Search for "Today's fun time is used up" and change it to "No fun time left today". T13.2 rewrites covers too: keep this title.
- **T4.3** writes fewer "opened a day" lines. It keeps the first, so "looked" still works.
- What counts as school work was not touched.

Clones deleted.
