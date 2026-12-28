# Plan: two parents, hand-offs and the weekly look

**Verdict: wait. Build no co-parent feature.** Do the paper parts now. Get two missing fixes onto the 0.2 list. One small list is held back, and may never be needed.

Written 22 December 2026. Nothing was run. Alex and Sam are invented parents, Juniper an invented child.

| Part | Verdict | When |
|---|---|---|
| A. An administrator account each, one page of house rules, a regular look | **Do it,** no code | Before a real child is pictured |
| B. Fixes already designed elsewhere, so each parent sees what the other did | **Build,** as part of 0.2 | Before 0.2 is used in place of Family Link |
| C. "Limits, last 7 days", a short list | **Wait** for the trigger in step 6 | Eight weeks into 0.2 at the earliest |
| Both must approve, on-duty switch, rota, notes between parents, scores, "who gave more", a detector for asking twice, a weekly notice, ringing whoever is home | **Never** | |
| A pictures-off switch for one child | **Wait**, for the second real pause in `../child-experience/PLAN.md` (project ruling, 22 December 2026) | |

**PROVEN**: read in our code or notes, not run. **DOCUMENTED**: a page says so, as reported by the research on 22 December, not reopened here. **GUESS**: judgement.
The 0.2 code is moving, so search for names, not line numbers.

## 1. Background

- Leftajar is a Chrome extension and a home server. 0.1 takes a picture a minute, kept 7 days. 0.2 adds limits, gifts of time and asks. Both parents have equal powers, and the first answer to an ask wins. PROVEN
- **The aim is no surprises and no arguing through the child.** It is not identical rules. No study found tests a tool like this.
- **"Starts tomorrow, so the other can object" is only half true.** Minutes and times start tomorrow unless a parent picks today. Adding a site starts today unless they pick tomorrow. "Remove", and "Always" to an ask, start today with no choice. PROVEN, `parent/src/sheets/limits.ts`, `sites.ts`, and `addSite` in `server/src/control/rules.ts`. So the safeguard is telling each other first.
- Today a "no" shows on no parent page, and the front page never says who changed limits already in force. PROVEN

## 2. Corrections

1. **Do not add all the co-parent fixes to the fix queue as one block. It would do four fixes twice.** Four of them are already inside queued item **T15.1**. NP5 and NP6 are queued, but not on the "Before 0.2 ships" list. Only two fixes (who changed the limits, and telling the child when a gift is taken back) are on neither list. Use the patch in step 4.
2. **Look twice a week and keep 7 days.** The other choice was one look and 8 days. Two looks needs no new promise to a child. The parents choose.
3. **The planned front page line can name the wrong parent.** Sam changes tomorrow's minutes, then Alex adds a site. Alex's save is now the newest, so the planned `changedToday` line names Alex only, and says "They start tomorrow" though the site opened today. By reading. Step 4 has kinder words.

## 3. Smallest useful version

**Part A alone:** about an hour, no code. If 0.2 is never used, stop there.

## 4. Prove first

| What | How | If not |
|---|---|---|
| Each parent signs in under their own name | No shared name (see [passkeys and access](../passkeys-and-access/PLAN.md)) | Fix first. With one name, "first answer wins" and "who changed it" mean nothing |
| **Sam can take the pictures off alone** | Test RE5: own administrator account, `leftajar/INSTALL.md` "Backing out" step 1, pretend child, Alex silent | House rule 6 is empty. **Do not picture a real child** |
| What has already landed | In the 0.2 code, search for `drawAnswered`, `lookFirst` (T15.1), `changedToday`, `'back-'`, and `tomorrow` in `saveRules` (NP6) | None was there on 22 December. Skip whatever you find |
| Do the parents already agree? | Each writes alone: fun minutes on a school day, closing time, three homework sites, who may say yes to a new site. Then compare | Good. Better found at the table than by a child |

## 5. Steps

### Part A. On paper (parents)

**1. A second administrator account, made by a parent.** Agents must not make accounts or sign in. Then do RE5. In 0.2, taking Leftajar off also removes the limits, so agree beforehand that the child goes back to a Family Link account, if they had one ("To go back tonight" in [the Family Link exit plan](../family-link-exit/PLAN.md)). Pictures already at home stay until their 7 days are up.

**2. One page of house rules.** Also worth agreeing: when to look in the evening, no telling-off over one picture, no opening the child's account in secret, and what to do about extra sign-ins. For birthdays see [growing up](../growing-up/PLAN.md). What parents promise the **child** is in [child experience](../child-experience/PLAN.md).

> 1. Whoever is asked answers, and says so out loud. That stands for today.
> 2. If one of us said no, the other does not say yes without a word first.
> 3. Before we change limits, or say "Always" to a site, we tell each other. A yes for today needs no word first.
> 4. If it gets tighter, we tell the child before it starts, and it starts tomorrow.
> 5. Neither of us takes back what the other gave without telling them and the child.
> 6. Either of us can take the pictures off, alone. They come back when we both say yes. If we stop living together, they go off that day.
> 7. We never use the pictures to see what the other parent is doing.
> 8. We do not argue about this through a child.

At hand-over, say it to the child as well: "Sam's in charge until bedtime. Ask Sam."

**3. Two looks a week, in both parents' own calendars, with a name on each.** Leftajar sends nothing. One is five minutes. The other is the ten below, at the child's laptop. If that is too much, make it five. **Never monthly:** pictures last 7 days, so three weeks in four would go unseen.

| Minutes | Who | What |
|---|---|---|
| 0 to 2 | Parents | "Did anything I did surprise you?" At most one change to limits. None is fine |
| 2 to 8 | The child, on their own (each in turn if more than one) | "Anything you want to show us?" From 0.2, open one or two times they marked "For school". "Anything unfair?" |
| 8 to 10 | Parents | Save any change from tomorrow, then tell the child what and why |

Never compare one child with another, hunt through the week, or say "we checked, all is well". Anything serious ends the look: follow published safeguarding advice. If the parents are cross, put it off a day.
Keep a card, one line a week, with no child's name and no site: A. Did we put right something wrong or unfair? B. Did a child tell us something new? C. Did a change by one of us catch the other out **before** today? D. Were we both asked for the same thing?

### Part B. For the 0.2 writer

Wait until the 0.2 merge is finished. One writer. Change the 0.2 code only, then pack it or the work is lost. Do not write these fixes again: use the ones already designed.

**4. For the owner of the fix queue,** under "Before 0.2 ships", if not there already:

```diff
 10. NP1, NF1 and NR1: a school day taken for a holiday, a help search put at the top of the list, homework shut all day.
+11. NP5, then NP6: one parent's save can undo or lose the other's.
+12. T15.1. It already holds four of the fixes. Do not add those again.
+13. Who changed the limits. After NP6 and T17.2.
+14. The child is told when a gift is taken back. After T17.2.
```

- T17.2 also changes `extension/src/enforce/link.ts`. New lines then wait for homework to end, so those tests must look on a fun page. Import `playDay` once.
- In the front page line, change the words only: `Limits or sites changed today, last by ${newest.savedBy} at ${clockAt(newest.savedAt, timeZone)}.` and, while others wait, `' See Limits for what starts tomorrow.'` This is true in both orders. It still does not name Sam. That is accepted, and rule 3 covers it.
- NP6 changes the contract. Ship server and page together. Never put back an older server under the newer page: it would ignore tomorrow's limits and lose them.

**5. Then try it with two phones and made-up names:** tests RG4 and RG5. RG4 matters most. Neither parent should need the other to say what Juniper has now and who decided.

### Part C. Only if the trigger fires

**6. Trigger:** C on the card is "yes" twice in eight weeks of 0.2, with Part B in. Otherwise never. If built, show who, when, before and after, and leave Undo out.

**7. "Limits, last 7 days", at the foot of the limits sheet.** For example: "Sam, Tuesday 16:10: fun on school days, 60 to 75 minutes. From Wednesday."

| File | Change |
|---|---|
| `contract/src/control-views.ts` | In `ChildControl`, beside `rules` and never inside it (it holds two at most): `recentChanges`, an **optional** list of `{ by, at, startsOn, changes: { what, was, is }[] }`. `was` may be null |
| `server/src/control/rules.ts` | `recentChanges(core, childId)`: reads the `rules` table only, never `record`. No new table: versions are kept 90 days |
| `parent/src/sheets/limits.ts`, `say.ts` | Plain words for each change. Sites as a count. Never print `whatChanged()`: it gives raw setting names |
| Child's page | The same list. It is about them. Find how `child-now.ts` gets its limits, and send it the same way |

**How to compare.** One tap can write two versions: today's and tomorrow's. Both carry the same `based_on`. PROVEN in `addSite`, and so in the NP6 design.
1. Group rows by child, `based_on` and `saved_by`. Take the highest version in each group, and compare it with the version numbered `based_on`.
2. Show the **earliest** start day in the group. `based_on` 0 is "the first limits". If that row is gone, say "changed" and no more.
3. If the highest shows no difference, compare the group's lower version with the one in force before it. Otherwise a site already in tomorrow's list, opened early today, reads as "nothing changed". (My addition, by reading.)

Do not compare each version with the one before it: that puts Sam's minutes under Alex's name.

## 6. Tests

Run the tests one at a time, at most 2 test workers.

| Test | Today | After |
|---|---|---|
| B10: ask on show, the other says no, tap "Give" | The gift is made, and nobody is told of the no | "Sam said no", no gift |
| U53: the other parent saves limits | No name for parent or child | Named for both. **Add a case:** Sam saves limits, Alex adds a site. The line must be true, using step 4's words |
| U66: today's and tomorrow's limits in one call | No such call | Both kept, or neither |
| NP5's queued test: lose a reply, try again, reopen | Old edits wait and can undo the other parent | None waiting |
| U67: give, then take back | The gift vanishes without a word | One line to the child, once |
| RG5: Sam reads only the front page | Cannot say who | Says who and when. **"What" will still fail:** accepted |
| Part C, `server/test/control/rules.test.ts`. v1 Alex, today. v2 Sam, minutes from tomorrow. v3 and v4 Alex, "Always" to one site | No list | Three lines: Alex today, Sam tomorrow, Alex today. Sam's minutes never under Alex's name |
| Part C, same file: that site was already in Sam's v2 | No list | Alex's line says one site opened from today |
| Part C: an older page is sent the new list | Nothing to send | It ignores it |

## 7. For the parents to decide

1. The house rules. Above all rule 4: is it "tell" (suggested), or "both agree"? "Both agree" lets one parent block by doing nothing. No code depends on it.
2. Two looks and 7 days (suggested), or one look and 8 days? For 8: finish queued item NC4 first, tell the child, then wait seven days.
3. Who will be the second administrator, and on which day will they try RE5?
4. When a gift is taken back, is telling the other parent aloud enough (suggested), or should the page say so too?

The government said on 17 December 2026 that screen advice for parents of 5 to 18s comes in the New Year ([GOV.UK](https://www.gov.uk/government/news/reclaiming-childhood-young-people-at-heart-of-governments-plan-for-britain)). DOCUMENTED. Read it together at the next look. It is not a reason to build.

## 8. Cost, privacy and undoing it

- **Money:** £0. A second administrator should need no paid licence (GUESS: check before pressing anything that shows a price). **Server:** nothing for A, next to nothing for B and C. **Work:** Part C is about 80 lines with tests (GUESS). **Time:** 15 minutes a week is about 13 hours a year, for each parent. That is the real cost.
- **Privacy:** no new watching of the child. B and C tell the child more about what parents do. Never show who opened which picture in C: it would turn a list of limits into a watch on each other. A second administrator can also reset passwords and open accounts, so it needs its own strong sign-in.
- **Undo A:** delete the calendar entries. Keep the second administrator. **Undo B:** go forward with a new release, not back. **Undo C:** remove the section and the optional field. No stored data changes.

## 9. When to stop

- After four weeks: fewer than three weekly looks happened. Move "anything you want to show us?" to a meal, and ask whether the pictures should go on.
- Nobody has looked for a month, or a child dreads the look. Stop, and ask them how they would like it.
- The same thing is argued about three weeks running. It is not about the laptop, so build nothing for it.
- One parent is afraid of the other. This is the wrong tool. Taking it off can raise the danger, so get advice first.
- Somebody asks for approvals, scores or a rota. Read the "Never" row, and stop.
