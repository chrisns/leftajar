# Referee: contest 18, term time, weekends, holidays, bedtimes

23 December 2026. Every hit was checked by me on fresh clones of `leftajar-next/trial` with each entry's own patch (C after `two-NP1`). Real server on a real port, a paired laptop, and the real sheets and buttons driven without a browser. PROVEN unless a line says otherwise. Nobody ran a Chromebook.

**Serious** = saved choices lost, or a long wrong stretch, with no message, or a safety claim that is untrue. **Small** = true, but short, visible, admitted, or easily mended.

| # | By | On | Fault | Ruling | Why |
|---|---|---|---|---|---|
| 1 | A | B | Saved-for-tomorrow changes lost after pressing 'No school tomorrow' | **serious** | Reproduced: setDay for the 9th left only v4; the March break and new minutes were gone. One slip: the saver's page then reads 'Make tomorrow a school day', so this exact order needs another parent's or a stale page. Hits 10 and 16 reach the same bug from the buttons shown. |
| 2 | A | C | Year slip accepted for every child; missing-holiday line goes quiet | **small** | Reproduced: a year of holiday for every child, warning silent until 19 Feb 2028. But the sheet says '265 weekdays off' before Add, and C admits only that count guards it. That line was never meant to catch extra days. D's own date sheet does not refuse it either. |
| 3 | A | C | Printed patches do not apply as printed | **small** | Reproduced with git apply: both errors as quoted. Plain patch -p1 takes the source, but leaves a stray fence in a test file, which then makes patch B's last hunk fail. Removing three fences and splitting one line mends it. The design is untouched. |
| 4 | A | D | noSchool wipes breaks still to come | **serious** | Reproduced: entering summer in January leaves only May and summer; February and Easter become school days with no message. D calls this call built and tested, and its next step puts it on the card. No screen reaches it today, and the child's button is safe. |
| 5 | A | D | Unanswered question stays after its day and then lands on today | **small** | Reproduced: still listed on Monday, 'Friday 22' refused, 'Tuesday 26' made Monday a holiday. D lists hiding old questions as not built, but not that the server accepts them. Harm needs a parent to tap a return day that is not true; 'No' is there. |
| 6 | B | D | Later break deletes holidays still to come | **serious** | Same fault as hit 4, reproduced. days-off.ts:33 compares with the new break's first day, not today. B rightly says no built page calls it and the child's button is unaffected. |
| 7 | B | C | Same-day undo through the limits sheet is a dead button | **small** | Reproduced: 'Nothing changed yet', disabled, and the sheet names no day off. C's stated way back fails as written. Nudging any limit up and back enables it, and it then works. The cost is one day, and 'Stop fun' works. |
| 8 | B | C | 'Both' is preselected while both lists are empty | **small** | Reproduced: Both is on, one Add gave the day to every child, and Both stayed on next time. C states the rule but not this gap. Both is shown pressed, and the sheet then lists the day under each name, so it can be seen and removed. |
| 9 | B | D | Old question answered later makes a break from today | **small** | Reproduced: 26 to 31 January became a break. But the answer tapped was 'back at school 1 February', so those days off are what it says. The untidy part is an old question still live; D lists the hiding as unbuilt. |
| 10 | C | B | 'No school today' throws away the save waiting for tomorrow | **serious** | Reproduced using only what the page shows: break saved from tomorrow, button pressed as the hint says. Wednesday to Friday went back to school and the other change was lost, with no message. B marks this case PROVEN safe; its test covers only the case that works. |
| 11 | C | B | After saving a break from tomorrow the promised button is missing | **small** | Reproduced: buttons read 'No school today' and 'Make tomorrow a school day'; tonight still shuts at 19:00. The hint is wrong after a save. Cost is one hour that evening; two taps (school, then no school) mend it and lose nothing. |
| 12 | C | B | A tapped 'school' beats a holiday typed later for that date | **small** | Reproduced: the snow day is in the list, yet the day stays school. Needs tap, undo, then typing the same date. The page does say 'Tomorrow is a school day', and 'No school tomorrow' is there to mend it. |
| 13 | C | D | 75-day refusal is not on the only screen that types dates | **serious** | Reproduced: 15 Feb 2027 to 19 Feb 2028 saved with no message; 1 Nov 2027 is a holiday, and the list shows no year. D states the refusal flatly, but its date box is unbuilt, so this sheet is the only place to type a date. Nobody reports extra fun. |
| 14 | C | D | Wrong year in the last date saves one day | **small** | Reproduced: saved as 15 February only, no message. An old fault in today's sheet that D leaves and does not mention. It errs to too little fun, the list shows one day, and D's child button would catch it. |
| 15 | C | A | Wrong year in the last date gets past the 100-day check | **small** | Reproduced: Save enabled, one day stored. A only says a wrong date inside 100 days is not caught, and never names this. Safe direction, and the list and A's 'Next days off' line show a single day. |
| 16 | D | B | 'No school today' erases everything waiting for tomorrow | **serious** | Same fault as hit 10, reproduced: only the new row from today is left, the break and the other change are gone. B's hint leads straight to it and B calls waiting limits safe. |
| 17 | D | B | 'Make today a school day' brings removed days off back | **serious** | Reproduced: 9 and 10 December are holidays again and trust is 30, not 5. Same cause as hit 10, other direction: extra fun that nobody reports, plus lost limits. The button is on the page in that state. |
| 18 | D | B | Save first, and 'No school tomorrow' is not there | **small** | Same as hit 11, reproduced. Tonight shuts at 19:00 and the hint names a button that has gone. One hour, one evening, two taps to mend. |
| 19 | D | A | Last day typed in the old year is cut to one day | **small** | Same as hit 15, reproduced: 21 December only. A leaves the line unchanged and does not name the slip. Too little fun, never too much, and the list shows one day. |
| 20 | D | C | Same-day undo does not work as written | **small** | Same as hit 7, reproduced, wording of the hit exact. An unrelated change, even one changed back, is needed before it will save. |

## Same fault, more than once

- Hits 1, 10, 16 and 17 are one bug in B: `setDay` writes today's row with a higher version, then skips the waiting row because it already agrees. The lower waiting row can never win again. Cure: once one row is written, write the other too. C and D both do that.
- Hits 4 and 6 are one line in D.
- Hits 7 and 20; 11 and 18; 15 and 19 (and 14, the same line in D) are pairs.
- Hits 5 and 9 are the same live old question in D.

## What I ran

- **B:** save from tomorrow, then each button. Before: version 2 today and version 3 waiting. After: one row, version 4, from today, without the waiting break or the lower minutes and trust. The buttons after the save were "No school today" and "Make tomorrow a school day".
- **B, way out of hits 11 and 18:** "Make tomorrow a school day", then "No school tomorrow". Tonight became 20:00 and the waiting change was kept.
- **C:** the days-off sheet for two pretend children; year slip; add, remove, then the limits sheet from today; empty lists.
- **C's patches:** as printed, and with the fences mended, by `git apply` and by `patch -p1`.
- **D:** `noSchool` for February, Easter, May and summer from 11 January; an old question on the Monday and on the Tuesday; both year slips in the limits sheet.
- **A:** both year slips and the 100-day refusal, which works when the end is late.

## Where a hit overreached

- **1:** the button it names is not there straight after that save. The loss is real; the usual way in is hit 10.
- **2:** "B and D refuse such a date" is only half right. D refuses it in answers, not in the sheet where dates are typed (hit 13). B refuses it in its sheet (read in `slipIn`, not run by me).
- **9:** the break it makes is the one the parent's answer describes.

None of these is false.
