# Challenge: two parents, hand-offs and the weekly ten minutes

Challenges [research.md](research.md). Written 22 December 2026. Nothing was built or run. The invented parents are Alex and Sam, the invented child Juniper.

**PROVEN** = read in our frozen code or our own notes, not run. **DOCUMENTED** = an official page or a study says so. **GUESS** = my reasoning. Code paths are under `leftajar-next/trial/`. Letters like [A] are links at the end, and mean DOCUMENTED.

## 1. Verdict

**"Build no co-parent feature" stands.** So do "either may answer today", "never both must approve", no scores, no rota and no weekly notice. I tried to break those and could not.

**But the plan leans on work that nobody has been told to do, on a "starts tomorrow" rule that does not cover sites, and on a list of house rules that clashes with one already written.** All three are mended on paper.

| | Research says | After checking | Mark |
|---|---|---|---|
| 1 | "The queued fixes" make Today the hand-off sheet | **They are not queued.** `FIX-QUEUE.md` does not contain them. `redteam/13.md` and `24.md` were finished after it | PROVEN |
| 2 | Limits start tomorrow, so the other parent can object first | True of numbers and times. **Sites start today by default, and "Remove" always starts today.** Even for numbers, the warning is short or missing | PROVEN |
| 3 | Five house rules for the fridge | `redteam/13.md`, Fix 7, already has eight for the same two people. **They disagree on tightening limits.** The research never mentions them | PROVEN |
| 4 | If the ten minutes hardly helps, "go monthly" | Pictures last 7 days, and "For school" needs somebody to look **weekly**. Monthly quietly drops that. The ten minutes never looks at it anyway | PROVEN |
| 5 | If either parent wants pictures off, stop them | There is no off switch. It needs an administrator account **each**. The research does not say so | PROVEN |
| 6 | The one gap left: no page says what a limit was before. Wait and see | Our own design already asked for "who, when, before and after, with Undo". And the sketch in section 7, read the obvious way, would **put one parent's change under the other's name** | PROVEN for the first, by reading for the second |
| 7 | No outside date presses | On 17 December the government said screen advice for parents of 5 to 18s comes "in the New Year" [A] | DOCUMENTED |
| 8 | The best overview of parents working together is from 2010 | A 2022 one has 93 studies [B]. Same answer: the effect is small | DOCUMENTED |

**What to do**

1. Add the missing fixes to the gate for 0.2 (section 2). This matters most.
2. Use **one** list of house rules (section 4).
3. Give the second parent their own administrator account **before** the first real picture, and try it once.
4. Keep the weekly look weekly, or stop the pictures. Do not make it monthly.
5. Drop the "ring whoever is home" idea.

## 2. The fixes are not queued

I searched `FIX-QUEUE.md`. It names `redteam/7.md` and no other red-team file. "Before 0.2 ships" stops at item 10. `STATE.md` asks for one other red-team fix to be added, not these. `TEST-PLAN.md` does have tests for them (B10, U67), so somebody would test work that nobody was given.

The research also tells a family to get "`redteam/24.md` Fixes 1 to 4". **The judge struck that list out.** The judged list is 1, 2, 3 and 7, with NP5 and NP6. Fix 7 tells a child that a gift was taken back.

**For the owner of `FIX-QUEUE.md`,** under "Before 0.2 ships":

```diff
 10. NP1, NF1 and NR1: a school day taken for a holiday, a help search put at the top of the list, homework shut all day.
+11. NP5 and NP6: one parent's save can undo or lose the other's. NP6 comes before item 13.
+12. `redteam/24.md`, judged Fixes 1, 2, 3 and 7: a "no" shows on both parents' pages, a gift answers the ask, two blind gifts, a gift taken back.
+13. `redteam/13.md`, judged Fix 1: who changed the limits, for both parents and the child.
+14. `redteam/6.md`, Hole 9: "Alex said no at 17:10" on the next ask.
```

Item 14 is not in the research either. It is the line that makes house rule 2 ("if one of us said no") possible when Juniper asks a second time. `redteam/24.md` says to build both.

**Until 11 to 14 are in, Today is not a hand-off sheet.** It shows what was given and not what was refused.

## 3. "From tomorrow" is narrower than it sounds

| Change | Starts | Where |
|---|---|---|
| Minutes, opening and closing times | Tomorrow, unless today is picked | `sheets/limits.ts`, `from = 'tomorrow'` |
| Add or change a site | **Today**, unless tomorrow is picked | `sheets/sites.ts`, `from = 'today'` |
| Remove a site | **Today. No choice** | `sheets/sites.ts`, `case 'remove'` |
| "Always", when a child asks | **Today** | `server/src/control/rules.ts`, `addSite` |

The research caught only the last. The server has no default at all: the page must say which.

**Is there really time to object?** Hardly.

- As the code stands, the first page shows what tomorrow's limits will be, but not that they changed or that Sam did it. Only if Alex opens the limits sheet does it say "Sam has changed these, starting tomorrow". PROVEN, `cards.ts` and `sheets/limits.ts`.
- With `redteam/13.md` Fix 1 there is a line, but only **until 04:00**. Saved at 21:00, it is there for seven hours, mostly of sleep. Then a quieter "Last changed by" stays beside the limits.
- A parent who is out cannot open the page at all.
- The same fix tells **the child**. So Juniper may know before Alex does. GUESS, but it is just the moment for "but Sam said".

**No code.** A chance to object that nobody hears about is not a safeguard. **Say it to the other parent before you press Save.** Do not make sites start tomorrow by default: a homework site is usually wanted tonight, and "Open a site" for today covers that.

## 4. One list of house rules, not two

| Subject | `redteam/13.md`, Fix 7 | Research |
|---|---|---|
| Making limits tighter | "We **both agree**, we tell them first, and it starts tomorrow" | Either may, from tomorrow. Never require both |
| Pictures off | Either, alone, at any time. Back on only when both say yes | The same idea, without how |
| Taking back what the other gave | Not without saying so | Not on the list |
| A "no" from the other | Not on the list | Do not turn it into a yes |

**My suggestion, to replace both.** Each household chooses.

> 1. Whoever is asked answers, and says so out loud. That stands for today.
> 2. If one of us said no, the other does not say yes without a word first.
> 3. Before we change limits, or say "Always" to a site, we tell each other. "Today" needs no word first.
> 4. If it gets tighter, we tell the child too, before it starts, and it starts tomorrow.
> 5. Neither of us takes back what the other gave without saying so.
> 6. Either of us can switch the pictures off, alone. They come back when we both say yes.
> 7. We never use the pictures to see what the other parent is doing.
> 8. We do not argue about this through the children.

Rule 4 is "tell", not "both agree", for the research's own reason: needing both gives a silent veto. **If a parent would rather agree first, and the other does too, write that instead.** It is their choice and no code depends on it. Fix 7's points on Google accounts, extra sign-ins and birthdays are not about two parents disagreeing. Keep them in the notes for setting up.

**Rule 6 is empty without this step.** `redteam/13.md`: "Rule 8 works only if each has their own administrator account and has once taken Leftajar off the pretend child." The research's list of things to do now gives each parent a name and passphrase, which cannot do it. So add to "Now": **a second administrator account, tried once** (`TEST-PLAN.md`, RE5, 15 minutes). In 0.2, taking Leftajar off removes the limits too, so agree beforehand what the child uses meanwhile.

## 5. The weekly ten minutes

Worth trying, as the research says. The plan for it has four faults.

1. **"Go monthly" does not work.** With 7 days kept, a monthly look can see one week in four. `ACCEPTED-GAPS.md` tells a parent that "For school" works only if somebody looks once a week with the child. `redteam/14.md` says that if the look does not happen, the pictures are not worth having.
2. **The agenda leaves out "For school".** It asks "anything to show us?" and "anything unfair?", and never opens what the child marked. That is the job the weekly look exists for.
3. **Question A marks its own homework.** The agenda tells parents to pick a change, then counts "did we change one thing?" as success. That rewards fiddling with a child's limits every week. A quiet week is a good week.
4. **Question C tests the wrong thing.** "Did a parent learn of a change?" at the table shows that the table works. The research uses it as the reason to build a list on the page.

**Changes to section 6 of the research**

```diff
-| 2 to 5 | With one child, on **their** page | "Anything here you want to show us?" "Anything unfair this week?" |
+| 2 to 5 | With one child, on **their** page | "Anything here you want to show us?" Then look at one or two "For school" times together. "Anything unfair this week?" |

-> A. Did we change one thing? Y/N
+> A. Did we put right something that was wrong or unfair? Y/N
-> C. Did a parent learn of a change the other had made? Y/N
+> C. Did a change by one of us catch the other out before today? Y/N

-| Happened, but hardly a "yes" | Go monthly |
+| Happened, but hardly a "yes" | Halve it to five minutes, still weekly. If that is too much, ask whether the pictures should go on |
```

- "At most **one** change" should read "at most one, and none is fine".
- **Keep pictures 8 days, not 7,** if a family looks weekly. `tune/11b.md` and `redteam/14.md` already offer it: one number, and the look can then slip a day. The research says slipping loses a day and stops there. It is a promise to the children, so tell them first. Do `FIX-QUEUE.md` NC4 before it reaches 0.2: `redteam/13.md` says that above 7 days an answered ask can come back.
- In 0.1, hold the child's half only. "For school" and the parents' half have little to do until 0.2.

## 6. The small list to build later

**It was already designed.** `topics/parent-ux.md`, section 6, rule 7: "Each change shows who, when, before and after, with Undo." The frozen code does not have it, and the research, which points to that very section, does not say so. Leaving it until it is needed is still right. A parent should know it was dropped.

**The sketch goes wrong if read the obvious way.** It says to compare each version with the one in force "for its own day". Take the research's own test:

| Version | By | Starts | What it is |
|---|---|---|---|
| 1 | Alex | Today | Limits |
| 2 | Sam | Tomorrow | New minutes |
| 3 | Alex | Today | Version 1 plus a site ("Always") |
| 4 | Alex | Tomorrow | Version 2 plus the same site |

`addSite` writes 3 and 4 in one step. The server picks the highest version that has started by a given day (`rowOn`). So the one before version 4 is **version 3**, and the difference is Sam's new minutes **under Alex's name**. That is the very fault the note warns of. It would also show four lines, not the three expected.

**The right way, with no new table.** Each row already stores `based_on`, and 3 and 4 both hold "2".

1. Do NP6 first. The sites sheet still makes two separate saves, and the first is based on the wrong version.
2. Group rows with the same child, `based_on` and `saved_by`. Take the highest version in each group.
3. Compare it with the version numbered `based_on`. 0 means "the first". If that row has been cleaned away, say "changed" and no more.
4. Show the **earliest** start day in the group. The highest version starts tomorrow, but the site opened today.

This gives three lines with the right names and days. By reading, not run.

**Build it if** a change catches a parent out **between** weekly looks twice in eight weeks of 0.2, after section 2 is in. Otherwise never.

## 7. The evidence

I opened most of its sources: open papers in full or in part, others by abstract. Section 10 lists what I did not see.

| Claim | Checked |
|---|---|
| Disagreement harms, difference does not | The abstract says so. **Two warnings.** It asked about general parenting, not screens. And it studied parents who *act* differently, while a child here has **one** set of limits. Here difference shows only in gifts, answers and tone, so the finding carries less than it seems. GUESS |
| **Missed: a study of agreement on screen rules itself** | 688 replies about pre-school children in Finland. Where parents agreed on screen rules, children had less screen time, depending on the parents' schooling [C]. One survey, so it cannot show cause. Less screen time is not our aim. It asked parents whether they agree, so it fits [1] in the research. Neither shows that matching rules help |
| 59 studies, small effects | Replace with 93 studies, 41,207 people: links of about 0.16 to 0.17 [B] |
| **Missed: the child in the middle** | 49 studies, 23,336 people: rows between parents go with children feeling caught, 0.40 [D]. Mixed ages, and some families divorced. It backs "do not argue through the children" better than anything in the research |
| A yearly check-up had "no clear effect on satisfaction by two years" | True, but one-sided. In the same table **closeness was still better at two years** (0.36) [E]. Trained staff did it, so it is not our kitchen table |
| 37% of families still met weekly after five years | On the page. But these were high-risk families on a taught course, with no random groups, only 203 of 421 parents in the main results, and 87 families interviewed at five years [F]. Do not use it to guess what any one family will do |
| A media plan did not change how rules were kept | Confirmed in the abstract. The "90% finished" figure is not there, and the full page refused me |
| The Children Act line, the Wales trial, tracking alone (11 minutes), alarms, notices, mental load, Nintendo, Bark, Google | Each page says what the research says |

**So the research's aim stands:** no surprises, and no arguing through the child. The evidence for it is thin but points one way.

## 8. Smaller points

- **Ring whoever is home: drop it.** The rule is probably sound. The case for it is weak. A parent at work who knows Juniper is waiting can phone home, which is useful. And a parent who walks in ten minutes later is never rung, because the number has not moved. It saves one buzz and adds a way for nobody to hear.
- **The New Year advice:** put it on the agenda of the first weekly look after it appears. It is advice, not law. It may settle a disagreement, or start one. Nothing to build.
- **The hand-off test** (the research's test 2) needs the fixes in section 2. Do not run it before.

## 9. Measure later

| # | What | How | Good |
|---|---|---|---|
| 1 | Can Sam switch the pictures off alone? | `TEST-PLAN.md` RE5, pretend child, Alex silent | Off within 15 minutes, no help |
| 2 | Does the second parent hear in time? | 0.2 with made-up names, after section 2. Alex saves a limit at 21:00 and adds a site. Sam opens the page at 07:30 and is asked what changed, and who did it | Who and when: right. **Expect "what" to fail.** That is the accepted gap |
| 3 | If section 6 is ever built | Server test with the four versions in the table | Three lines: Alex from today, Sam from tomorrow, Alex from today. Sam's minutes never under Alex's name |
| 4 | Is the week worth it? | The corrected card, four weeks | A or B "yes" twice. If a child dreads it, stop |

## 10. Not checked

- Full text of [C], [D] and most of the older studies. Nothing at all of the 2018 "A house divided" study (no abstract to be had), the 2005 email study, or the OurPact page.
- The press reports about "Ask Family Link".
- What a second parent sees in Family Link after the first has answered. The research's two-minute try with two phones is still the way.
- `FIX-QUEUE.md` was read as it stood on 22 December. If its owner has added these since, section 2 is done.

## Links

All opened 22 December 2026.

- [A] GOV.UK, 17 December 2026: https://www.gov.uk/government/news/reclaiming-childhood-young-people-at-heart-of-governments-plan-for-britain and the Education Hub, 18 December 2026: https://educationhub.blog.gov.uk/2026/12/what-education-measures-are-included-in-the-governments-10-year-plan-hope-for-britain/
- [B] Parents working together and children's problems, 93 studies, August 2022: https://pmc.ncbi.nlm.nih.gov/articles/PMC9407961/
- [C] Parents' agreement on screen rules, Finland, 10 April 2023 (abstract, through OpenAlex): https://doi.org/10.1111/apa.16782
- [D] Children feeling caught between parents, 49 studies, 6 August 2025 (abstract, through OpenAlex): https://doi.org/10.1093/hcr/hqaf018
- [E] Marriage Checkup trial, 2014: https://pmc.ncbi.nlm.nih.gov/articles/PMC4115001/
- [F] Strengthening Families Program, its own page, undated: https://strengtheningfamiliesprogram.org/research/study-design-and-outcomes/
