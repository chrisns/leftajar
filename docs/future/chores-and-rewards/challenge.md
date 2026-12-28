# Challenge to "Earning time: evidence for and against rewards"

22 December 2026. Challenges `research.md` in this folder. Reading only: nothing was run, built or tried with a child. Code paths are under `leftajar-next/trial/`.

**PROVEN** = read in our code, or in the paper itself. **DOCUMENTED** = the publisher's page or abstract says so. **REPORTED** = a search summary or another writer's account, original not opened. **GUESS** = mine. All links opened 22 December 2026 unless marked REPORTED.

## 1. Verdict

**The main advice stands. Do not build earning. Homework never buys fun minutes.** I tried to break both and could not.

**The reasons need changing, and the one patch should be dropped.**

1. The patch does not help the case it was written for.
2. Its success test cannot be done as written: the notes are deleted after a week.
3. It says the reviews cannot speak about dull jobs. The review it read does, and found no clear harm.
4. It says nobody has tested whether making children earn screens makes them want screens more. Somebody has, in what looks like one of its own trials.
5. "Works now, with nothing built" is not true yet for a family still on Family Link.

## 2. What is wrong

### A. The patch misses its own use

The fair version is: a parent *sees* a job done, says thank you, and taps "Give 15".

- The new box is drawn only when `given.askId` is set, so only when the child has **asked** for time. PROVEN by reading the patch.
- The tap it recommends is the `give-15` button. That normally sends `{ kind: 'give', minutes: 15 }` at once and opens no sheet. The message has no room for words. PROVEN, `parent/src/control.ts`, `contract/src/routes.ts`.
- So the box serves only "I did a job, now can I have time?". That is close to the bargaining its own rule 6 warns against.
- An ordinary yes that fits before closing time skips the sheet too. A parent must choose **Other** to find the box. The research says so itself.

**Do instead: nothing.** The parent saw the job, so they are in the house. Say it aloud. Adding words to every gift would change the contract for no proven need. Strike choice 4 in its section 10.

If it is ever built, "merge `tune/15b.md` first" is out of date. `tune/15.md` judged that work and turned down 15b's changes 1 and 2. Follow `tune/15.md`.

### B. The patch's test cannot be done as written

"Count yeses with words over the first month."

- Answers are deleted after **7 days** (`answerDays` in `server/src/control/asks.ts`, used by `clean-up.ts`). PROVEN
- The lasting record says "yes" and what was given, never that there was a note. PROVEN, `asks.ts` line 44.

The research admits it did not check how long *gifts* are kept. It did not notice the same gap here.

### C. Dull jobs: the reviews do speak

The research says the 1999 and 2001 reviews "left out dull tasks on purpose" and "cannot tell us what paying for the bins does".

The main sums leave them out. But the 2001 paper [1] then runs a second set of sums on 13 studies that had both kinds of task:

| Task | Effect of an object or money on later free choice (11 studies) | Reading |
|---|---|---|
| Interesting | -0.68 (range -0.89 to -0.47) | Clear harm |
| Dull | +0.18 (range -0.03 to 0.39) | No clear effect either way |

PROVEN (read in the paper's text). Its authors say plainly that rewards do not undermine dull tasks, because there is little interest to undermine. The rival review says rewards *help* with dull tasks. **So they disagree about benefit, not harm.** "Treat it as unsettled" is too gloomy.

What follows:

- **The price worry is weak for dull chores.** It is strong for things a child already likes: reading, drawing, helping.
- **It is weak for dull homework too.** Section 5 calls the harm to interest "the best-supported finding" against paying for homework. That holds only for homework the child enjoys. The other four reasons carry the rule alone, and the best is mechanical: we can count minutes, not effort.
- These are experiments with children and students mixed. They do not show what weeks of paid jobs do to unpaid ones. That is still unknown.

### D. The closest experiment was missed

Section 9 lists as a dead end any trial of whether screens as a prize make children want them more. Section 2 says the television trials do not report whether children still liked being active.

**Goldfield, 2012 [2]** looked at both. It is a second look at a trial of 30 children aged 8 to 12, matching source 2 in the research:

- Earning television did **not** measurably raise liking for television, or how hard children would work for it.
- Enjoyment of activity leaned **up**, but not clearly enough to count.

DOCUMENTED (abstract). Those are real screens, real effort and nearly the right age. It is much closer than 4 year olds with two kinds of drawing, which the research calls "the closest experiment".

It weakens **both** arguments against earning: the prize *and* the price. But 30 children is too few to rule out a small harm, all were overweight, and all television was locked. It does not make earning worth building.

### E. The 1982 result does not "point the other way"

The research says so in section 9. In the paper [3], interest in the prize rose, but not by enough to count. The authors discuss why they failed to find a clear rise. Their footnote 5 says related food studies **did** find rewards liked more. PROVEN (read in the paper). "Did not show it" is right. "Points the other way" is wrong.

### F. "Order, not price" is only a clock

Setting fun to open later is offered as "jobs, then fun".

- `funOpens` is one fixed time for each kind of day. It knows nothing about jobs. PROVEN, `contract/src/rules.ts`.
- Jobs not done? Fun opens anyway. Jobs done early? The child still waits.
- If a parent fills the gap with "no fun until it is done", that **is** the "do A to win B" deal which did harm in 1982.
- With the made-up times in `time-policy.md`, school-day fun runs 15:30 to 19:00. A later start squeezes the same minutes nearer to tea and bedtime.

It is harmless as a routine. It is not an evidence-based version of anything. Do it only if a family already has a jobs time.

### G. "Works now" is not now

- 0.2 is not proven yet. Until it is, a family may still be on Family Link.
- **For such a family, today's version is Family Link's Bonus time** [4]. It is given by hand, for that day. The research mentions it only in a table of rivals.
- Leftajar does not time Android apps (`design-draft.md`), and the trial leaves them off (`INSTALL.md`). "Fun" minutes are Chrome minutes.

## 3. What it missed

| Finding | Why it matters | Mark |
|---|---|---|
| Lebanon, 2017: 4,770 parents, children aged **6 to 11**. Screens used to reward, punish or quieten went with more than two hours a day [5] | The research says "I found none for primary age". Still only a link, and still lumped together | REPORTED |
| The 1989 study it could not read (72 school children). Those promised a toy for helping later helped **less**, most of all where parents often used rewards at home [6] | The nearest match to its question, at the right age. Better support for "never pay for kindness" than toddlers | REPORTED |
| 86 children aged about 4 to 7. The snack eaten to earn another was liked less [7] | Repeats the 1982 result, with somewhat older children | REPORTED |
| Third graders given **tokens** for reading then read less willingly than those given a **book** or nothing [8] | Direct support for "never pay minutes for reading". A book as a thank-you looks safer | DOCUMENTED (summary of abstract) |
| Dallas paid pupils to read books. Those who spoke English gained. It was the only clear gain in Fryer's three-city study [9]. They were second graders, about 7 or 8, at $2 a book (REPORTED) | The best evidence **against** the reading rule. The research should show it | DOCUMENTED (abstract) |
| The same work found no evidence that pay reduced interest [9] | Same | REPORTED |
| US doctors' chores page, 9 February 2024: consider allowances or stickers tied to jobs. Screens are a privilege, and privileges may be withdrawn [10] | The research found no official US advice. This leans the **other way** on paying and on taking away | DOCUMENTED (summary) |
| Internet Matters says no to screens as a reward [11] | The research could not open it. Nor could I | REPORTED |

**Do the reading results change the rule? No.** Schools paid cash, with a quiz after each book. We cannot check that a book was read, and tokens did harm at nearly the same age. Say "mixed, so do not risk a child who likes reading", not "the evidence is against it".

## 4. What held up

- The sample sizes and main results for sources 2, 3, 5, 6, 9, 11, 13, 14, 16, 18 and 19 match their abstracts. For source 4, a summary agrees. For source 12, the 7 of 28 families is in the paper.
- "A surprise is better than a promise" is right. Unexpected rewards did no clear harm. [1]
- Taking away looks worse than offering, in the one abstract that splits them (source 18). Both effects are tiny: odds of 1.06 and 1.12 against 0.95, where 1 means no difference.
- "Give 15", its message to the child, the 240 minute limit on one gift, and no limit on the total. PROVEN by reading, not run. Two known faults make giving twice easier: `FIX-QUEUE.md` NP4 and NP12.
- UK guidance for ages 5 to 16: I could not find it published either.

**Not confirmed:** the "7th and 12th of 14" ranks in source 17. The summary I got does put reward below taking away. The "four-point scale" in source 15 was not checked.

## 5. The advice, rewritten

1. **Build nothing. Drop the patch.**
2. **Now:** if a job deserves it, say thank you and what for. On Family Link, add Bonus time if you wish. After 0.2, tap "Give 15".
3. **Never minutes for homework,** because we cannot count effort and it turns pictures into payslips.
4. **Never minutes for reading, kindness or owning up,** because rewards most often harm what a child already likes. A new book is a fine thank-you.
5. **A small deal for a dull extra job is a family choice, not a known danger.** The eight fridge rules are sensible. They are judgement, not findings.
6. **Shorten the trial.** Six weeks of five daily counts for each child is a chore in itself. Keep two: ordinary jobs done without a second reminder, and "what do I get?". Count for two weeks before, two with the card, two after. Then ask the children if it was fair.

**Reopen this only if** a parent asks twice, as the research says.

## 6. What I could not check

- I read parts of papers 1 and 3, and searched the research's source 12 for its pocket money passages. The rest are abstracts, summaries or other people's accounts, as marked.
- Goldfield 2012 is an abstract. Whether it could have found a small harm needs the full paper.
- The Lebanon, 1989 and snack studies sat behind blocked pages. Read them before quoting them to anybody.
- I found no trial of paying for *chores* in screen minutes. That dead end stands.

## Sources

1. Deci, Koestner and Ryan, 2001: https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf
2. Goldfield, 2012 (online 2011): https://doi.org/10.1007/s10865-011-9328-6
3. Lepper and others, 1982: https://bingschool.stanford.edu/sites/bingschool/files/1982_lepperetal.pdf
4. Google, Family Link time limits (summary; I saw no date): https://support.google.com/families/answer/7103340?hl=en
5. Samaha and Hawi, 2017 (search summary; page refused): https://doi.org/10.1016/j.tele.2016.06.002
6. Fabes and others, 1989: https://doi.org/10.1037/0012-1649.25.4.509 (results from another writer's account: https://parentingscience.com/helpful-kids-and-rewards/ )
7. Newman and Taylor, 1992 (search summary): https://doi.org/10.1016/0022-0965(92)90049-c
8. Marinak and Gambrell, 2008: https://eric.ed.gov/?id=EJ811774
9. Fryer, 2011: https://doi.org/10.1093/qje/qjr045 (age, price and interest from a search summary of the 2010 draft: https://www.nber.org/system/files/working_papers/w15898/w15898.pdf )
10. American Academy of Pediatrics, updated 9 February 2024: https://www.healthychildren.org/English/family-life/family-dynamics/communication-discipline/Pages/Chores-and-Responsibility.aspx
11. Internet Matters (search summary; page refused): https://www.internetmatters.org/hub/question/should-i-use-screen-time-as-a-reward/
