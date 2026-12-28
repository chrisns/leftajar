# Homework, research or own interest: may software suggest which?

Everything here was read on 22 December 2026 unless a date is given.

**PROVEN**: seen in our own code or test notes. **DOCUMENTED**: a vendor page, official page or published paper says so. **GUESS**: my reading. **(abstract)**: I read only the abstract, not the paper. **(search)**: I read only a search summary, so check before relying on it.

Read first and not repeated here: `docs/topics/homework-model.md`, `screens-homework.md`, `screens-triage.md`, `ai-triage.md`.

## 1. The answer

1. **Do not build a cleverer guesser.** The picture shows what is on the screen. It does not show why. I found no published test, with children or with adults, of telling schoolwork from own interest on the same page.
2. **Drop the "own interest" and "changed part way" guesses from 0.3.** In our own invented tests, about 1 in 4 of the guesses made was wrong. With taking minutes away switched off, as the example rules have it, those two guesses cannot help anybody. They can only cast doubt on a child. Keep "may be school", because it can give minutes back. A patch is in section 5.
3. **Ask the child, and make every honest answer cost the same.** Today it does not: once the free half hour is gone, "For school" stays free and "Just finding out" uses fun time. That teaches a child to call curiosity homework. Section 4.
4. **The best new thing to build is not a guess at all.** It is a button for the child: "Show this to a grown-up". Section 6.
5. **The best source on what was set is the school.** One question to the school may beat any software. Section 7.

Cost of all of this: £0 a month. No new service.

## 2. What is known about software doing this

### The nearest real test

A 2026 paper built a computer helper that asks adults what they mean to do, then checks each screen against it. It used the screenshot, the window title and the address, with a hosted Google model. [1] DOCUMENTED

| Version | Right | Of its "off task" calls, right | Of real off-task moments, caught |
|---|---|---|---|
| Given the person's first words only | 80.5% | 89.7% | 62.9% |
| After also asking a question or two | 87.1% | 94.9% | 74.8% |
| After also being corrected | 87.8% | 95.9% | 75.5% |

What matters for us:

- **Asking the person helped more than correcting the model.** So the child's own few words are worth more than better software.
- **The table flatters it.** The authors acted out the sessions themselves, then spliced them together. The corrections were simulated and perfect.
- **With real people it annoyed.** 22 adults used it for a week. They rated it worse for interruption than the two plain versions. Of 161 pieces of feedback, 31.1% said it was wrong. About half of its users raised privacy worries. (People choose when to give feedback, so 31.1% is not an error rate.)
- It judged "does this fit what you said?", for adults who wanted help and had no reason to fib. It did not judge "is this school?".

### Why the same tool is weaker at home

Off-task moments were about 44% of that test. I worked that out from the table; the paper does not state it. If a child drifts less often, more of the warnings are false. My arithmetic, for single moments, not whole sessions:

| Share of moments really off task | Warnings that are right, first words only | Warnings that are right, best version |
|---|---|---|
| 44%, as in the test | 90% | 96% |
| 20% | 73% | 88% |
| 10% | 55% | 77% |
| 5% | 37% | 61% |

GUESS, resting on the paper's own figures carrying over to a child, which is generous. **The better behaved the child, the more often the software is wrong about them.**

### Even "what is on the screen" has a ceiling

In a study of 34,000 phone screenshots, a hosted model agreed with people 78% of the time on what the person was *doing*. Two people agreed with each other 86% of the time. [2] DOCUMENTED. Those were adults on social media. *Why* they were doing it is harder than that. GUESS

### Our own guesser, on our own invented tests

From `find/README.md` in the 0.2 trial copy, adding its two sets together. PROVEN, on made-up sessions only.

| 44 sessions | |
|---|---|
| Said nothing, or "can't tell" | 29 |
| Right | 11 |
| Wrong | 4 |

- It spoke in 15 of 44, and 4 of those 15 were wrong. With so few, the true share right could be anywhere from about 48% to 89% (95% range, my arithmetic).
- **At least two of the four mistakes went against an honest child:** fractions games that never say "fractions", and a Pompeii page for a volcano poster.
- That is the pattern to fear. Good research wanders. A page that does not repeat the child's words is often the *better* page.

## 3. What is known about curiosity and being watched

### Evidence that it can harm

| Finding | Who | Read as |
|---|---|---|
| Children told a camera would watch them do an activity chose it less, on their own, two weeks later. Children promised a reward for it did too | Pre-school children, 1975 [3] | DOCUMENTED (abstract) |
| Watching lowered interest when it felt controlling, not when it did not. **Interest was lowest when the watcher gave no reason** | Adults, 1993 [4] | DOCUMENTED (abstract) |
| Limits given in a bossy way lowered enjoyment and creativity. The same limits, explained, did not | 44 children in the first two years of US primary school, 1984 [5] | DOCUMENTED (abstract) |
| Rewards tied to doing a task lowered later free choice of it, more so for children than students | 128 studies, 1999 [6] | DOCUMENTED (abstract) |
| Visits to Wikipedia pages on terror topics fell by about 30% after the 2013 surveillance news | Adults, one event [7] | DOCUMENTED (author's summary) |
| Teenagers who felt their privacy was invaded had parents who knew *less* a year later | 497 Dutch families, age 13 at the start [8] | DOCUMENTED (abstract) |
| What parents knew came mostly from the child telling them, not from checking | 703 Swedish 14 year olds [9] | DOCUMENTED (abstract) |

### Evidence against that worry

- 525 Dutch families in 2024: how often parents tracked school, money and place was not firmly linked to low mood or to feeling controlled. Most teenagers accepted school tracking. [10] DOCUMENTED
- 142 US families over 28 days: on days parents used a watching app, teenagers felt no less free. They did feel slightly more intruded on the next day. [11] DOCUMENTED
- In 6,400 European families with children of 6 to 14, parents who mostly restrict saw fewer risks **and** fewer good uses. Parents who mostly support saw more of both. There is no free option. [12] DOCUMENTED (abstract)

### What to take from it

- Nobody has tested a picture a minute with children of this age. Do not claim it is harmless, or harmful.
- The old experiments were short, in a room, about one activity. The recent family studies are teenagers, and cannot show cause.
- They still agree on something we can use: **say why, explain the limit, and do not hand out prizes for the right label.** GUESS that it carries over.

### "School or interest" is partly a false choice

- In three US primary school libraries, only 32% to 43% of borrowing was for a set task. Among the youngest it was nearly all self-chosen: 92% to 100%. [13] DOCUMENTED, 2001. So for a younger child, **own interest should be the starting assumption**, and it is not a fault.
- A well-known model of interest says it starts from a passing trigger and can grow. [14] DOCUMENTED (abstract). A school topic can be that trigger. So "Vikings, because of school, for fun" is a normal answer, and neither button fits it.
- England's current curriculum framework does not mention homework. [15] DOCUMENTED. It will not settle what counts.

## 4. A fault in the present rules: honesty costs more

Read in the 0.2 code (`rules/src/case.ts`, `contract/src/rules.ts`, `contract/src/example.ts`). PROVEN by reading. I did not run it.

| | "For school" | "Just finding out" |
|---|---|---|
| First 30 minutes | Free | Free |
| After that, with the example setting `stays-free` | **Still free** | **Uses fun time** |
| After fun time closes for the night | Still works | Shut |
| Parent agrees | Free time topped up | Nothing |

`screens-homework.md` promised that honest "finding out" never costs more than a false "for school". It noted two exceptions, YouTube and late evening. The later choice to keep homework free past the half hour added a third, on every ordinary site.

**These three wishes cannot all be true:**
1. Homework never uses fun time.
2. Curiosity never costs more than homework.
3. Free time on unlisted sites has a limit.

Wish 1 is fixed. My advice is to loosen 3, not 2.

**Smallest fix, no code:** set `trustMinutes` to 60 for the first two weeks (the contract allows up to 1,440). Count the days it runs out. If it never does, stop there.

**If it does run out, a small change:** add an optional `findingOutPastTrust: 'uses-fun' | 'stays-free'` beside `schoolPastTrust`, defaulting to `uses-fun` so older laptops behave as now. The limit then comes from the lists: a parent moves a game site to Just play, and both buttons vanish there. Keep YouTube as it is.

## 5. Patch: only guess when it can help the child

For whoever owns `find/src/suggest.ts` in the 0.2 trial copy, in `suggestDay`, line 171 of the frozen copy. **Not run.**

Replace

```ts
const told = judge(mine, session.slice(0, from), claim, input.words.topics, input);
```

with

```ts
const guess = judge(mine, session.slice(0, from), claim, input.words.topics, input);
// Doubt helps nobody: an answer can only give minutes back. The facts are still shown.
const told = guess.says === 'own-interest' || guess.says === 'changed-part-way'
  ? { ...guess, says: 'cannot-tell' as const, changedAt: null, because: 'The page names do not settle it. Ask them.' }
  : guess;
```

- The contract already allows "cannot tell" with any reasons, so no shape changes and an older page can still read it.
- Two tests in `find/test/find.test.ts` expect the old words (near lines 144 and 165) and must change. Others may, including the list of unfair answers near line 259.
- **Also change the wording of one reason.** "No mention of 'volcano' was found" reads like an accusation. Show it only when a parent opens the session, not in the "What to look at" list. In `find/src/look.ts`, build `facts` from reasons where `pointsTo(r.kind) === 'school'`.
- New test to add: for every made-up session, no row and no suggestion says "own interest" or "change part way".

**When to undo it:** only if a parent turns on taking minutes away. My advice is not to.

## 6. What to build instead, in order

### A. "Show this to a grown-up" (small)

A button under any picture on the child's own page. It puts that picture at the top of the parent's page with the child's words: "Look what I found", "I made this", "Can you help me with this?".

- Today a child can send a picture only when something is wrong (`screens-child.md`, section 6). There is no happy version. PROVEN by reading.
- It uses the strongest finding above: parents learn most from what children choose to tell. [9]
- It never moves minutes. If it did, it would become a prize.
- Pass mark: used at least three times in a fortnight without being asked. If not, remove it.

### B. "New this week" (small)

One short list, once a week, for looking at together: sites and topics not seen before, by name, with one picture each. No label, no minutes, no totals. The child can take a line off before the parent sees it, with no question asked. Pictures of that time stay where they were, and the page must say so.

Leave out help sites as always, and searches about feelings or bodies as far as the page name shows. That filter will miss some. GUESS

### C. A third answer: "A bit of both"

For the parent's answer sheet, not the child's buttons. It counts as school for the minutes. Two buttons are already enough for a young child. Build only if a parent says "neither fits" more than twice.

### D. "Opened from Classroom" (small, helps the child)

Two of the current reasons need page names. This one does not.

- Chrome's `webNavigation.onCreatedNavigationTarget` gives the tab that a new tab was opened from. [16] DOCUMENTED. 0.1 already has the `webNavigation` permission. PROVEN by reading.
- `openerTabId` disappears when the first tab closes [17] DOCUMENTED, and our own notes say it is often missing. So record it at the moment of opening.
- The contract already has the reason `opened-from-school-page`. Nothing sends it yet. PROVEN by reading.
- Must be one step only: the page opened, not where the child goes next.
- Test in the Chromebook VM: link from Classroom, link from a Doc, "open in new window", and right-click then open.

## 7. Finding out what was really set

| Route | What it gives | Cost | Verdict |
|---|---|---|---|
| **Ask the school for the termly topic note** | The words to type in the topics list | £0 | **Do this first** |
| **Google Classroom emails to parents** | Missing work, work due soon, recent class posts. No marks. Daily or weekly, to any email address | £0 | **Ask once.** Off by default; a teacher or the school must invite you. Only for school Workspace accounts, not personal ones. [18][19] DOCUMENTED |
| **Reading Classroom through Google's API** | The full list of set work a pupil can see [20] | £0, but school must agree | **No.** Schools' under-18 accounts are blocked from unreviewed apps until the school's administrator allows them. [21] DOCUMENTED |
| **Seesaw family app** | Approved work only, not everything set | £0 | Little help. DOCUMENTED (search); the help page refused to open |
| **Oak National Academy curriculum data** | Topics and key words by subject and age, free to reuse with credit [22][23] | £0, needs a key | **Not yet.** See below |

**Why not match pages to the curriculum?** It is tempting: free, official, thousands of words. But it answers "is this a subject schools teach?", not "was this set?". Vikings, volcanoes and space are exactly what children also read for fun. It would call nearly everything school. The most it should ever do is offer words while a parent types topics.

It would also go out of date. The draft new curriculum for England is out for comment until 7 February 2027. The final version is due in summer 2027, with teaching from September 2028. [24] DOCUMENTED. (The government's November 2025 notice said spring 2027 [25]; the newer date wins.)

## 8. Could a hosted or built-in model be added later?

- **Money is not the obstacle.** One 2026 tab-sorting tool sent only titles and addresses to a small hosted model, at about $0.00023 a time. [26] DOCUMENTED. At 200 page changes a day that is about $1.40 a month. GUESS on the 200.
- **Chrome's built-in model** still needs a Chromebook Plus, 22 GB free, and either a graphics chip with over 4 GB or 16 GB of memory. Page updated 21 October 2026. [27] DOCUMENTED. No change from `ai-triage.md`.
- **The obstacle is that the answer is not in the data.** A better model would guess more often and sound more certain.

**Look again only if** the blind check below shows parents want help with sessions the child has not already explained. Then try titles only, on a saved copy, never live.

## 9. What to measure later

**Blind check, from the first week of 0.3.** For each session on unlisted pages:
1. The child says what it was, that evening, before anyone else does.
2. A parent looks at the strip and says what they think, **with our guess hidden**.
3. Then show the guess. Store all three.

Count only:

| Question | Stop or go |
|---|---|
| How often do parent and child already agree? | If 9 in 10 or more, remove the guesser. It has no job |
| How often is "may be school" right, by the child's word? | Keep it only with at least 29 right out of 29. One wrong needs a longer run. That is the least that supports "over 90%" (my arithmetic) |
| How many days did free time run out? | More than one in ten: use the change in section 4 |
| How many cards were never opened? | More than half for a fortnight: show fewer |

At five such sessions a week, 29 takes about six weeks. One home cannot prove more than this. The child's word is not perfect truth either, but it is the best there is.

**Ask the child once a month, away from the laptop:** "Was there anything you did not look up because of the pictures?" One yes counts for more than any number above. Do not try to find it in the logs.

## 10. Dead ends

- Published tests of schoolwork against own interest on children's screens. None found in six different searches.
- School filter firms' "education" labels. I found no accuracy figures. One campaign group's review of a school monitoring product found many flags on ordinary educational pages. [28] DOCUMENTED, by a critic, with no error rate.
- A score, percentage or weekly "homework share". It would be a mark for a child, built on guesses.
- Prizes for the "right" label, or extra minutes for "good" curiosity. See [6].
- Guessing from typing speed, scrolling or time on page. Not researched. It would measure how a child reads, not why.

## 11. Choices for a parent

1. May we stop showing "own interest" and "changed part way"? *Suggested: yes.*
2. Is an hour of free looking-up a day acceptable for a two week trial? *Suggested: yes.*
3. May the child remove a line from "New this week" before you see it? *Suggested: yes. The pictures remain.*
4. Will a parent ask the school about topic notes and Classroom emails?

## 12. What I could not check

- Eight of the papers were read as abstracts only (marked). I give no effect sizes from them beyond what is shown.
- The Education Endowment Foundation homework page refused to open. Search summaries say about three months' extra progress at primary on weak evidence. Not relied on.
- The UN guidance on children's rights online reportedly says parents' monitoring should be proportionate and suit the child's age. (search) The document would not open as text.
- Nothing here was run, built or tried with a child.

## Sources

Opened 22 December 2026.

1. Choi and others, CHI 2026, revised 2 March 2026: https://arxiv.org/html/2510.14513v3
2. Study of 34,000 screenshots, October 2024: https://arxiv.org/html/2410.11354
3. Lepper and Greene, 1975 (abstract by way of OpenAlex): https://doi.org/10.1037/h0076484
4. Enzle and Anderson, 1993 (abstract): https://doi.org/10.1037/0022-3514.64.2.257
5. Koestner and others, 1984 (abstract): https://doi.org/10.1111/j.1467-6494.1984.tb00879.x
6. Deci, Koestner and Ryan, 1999 (abstract): https://doi.org/10.1037/0033-2909.125.6.627
7. Penney, 2016, summary: https://citizenlab.ca/research/jon-penney-publishes-paper-chilling-effects-online-surveillance/
8. Hawk and others, 2013 (abstract): https://doi.org/10.1037/a0029484
9. Stattin and Kerr, 2000 (abstract): https://doi.org/10.1111/1467-8624.00210
10. Boele and others, 2026: https://pmc.ncbi.nlm.nih.gov/articles/PMC13643634
11. Brinberg and others, October 2026: https://pmc.ncbi.nlm.nih.gov/articles/PMC13726872
12. Livingstone and others, 2017 (abstract): https://doi.org/10.1111/jcom.12277
13. Gross, 2001: https://informationr.net/ir/6-2/paper100.html
14. Hidi and Renninger, 2006 (abstract): https://doi.org/10.1207/s15326985ep4102_4
15. National curriculum framework: https://www.gov.uk/government/publications/national-curriculum-in-england-framework-for-key-stages-1-to-4/the-national-curriculum-in-england-framework-for-key-stages-1-to-4
16. Chrome webNavigation: https://developer.chrome.com/docs/extensions/reference/api/webNavigation
17. Chrome tabs: https://developer.chrome.com/docs/extensions/reference/api/tabs
18. Classroom emails for guardians: https://support.google.com/edu/classroom/answer/6388136?hl=en
19. The same, questions and answers: https://support.google.com/edu/classroom/answer/7126518?hl=en
20. Classroom API, list course work: https://developers.google.com/workspace/classroom/reference/rest/v1/courses.courseWork/list
21. Google, unreviewed apps and under-18s: https://knowledge.workspace.google.com/admin/getting-started/editions/manage-access-to-unconfigured-third-party-apps-for-users-designated-as-under-18
22. Oak data downloads: https://open-api.thenational.academy/bulk-download
23. Oak terms, updated 8 September 2026: https://www.thenational.academy/legal/terms-and-conditions-api-version
24. Curriculum consultation, opened 30 November 2026, updated 17 December 2026: https://www.gov.uk/government/consultations/education-for-all-a-national-curriculum-with-ambition-for-every-child
25. Earlier notice, 4 November 2025: https://www.gov.uk/government/news/new-curriculum-to-give-young-people-the-skills-for-life-and-work
26. Tab-sorting tool, 2026: https://arxiv.org/html/2608.09107
27. Chrome Prompt API, updated 21 October 2026: https://developer.chrome.com/docs/ai/prompt-api
28. Electronic Frontier Foundation, October 2023: https://www.eff.org/deeplinks/2023/10/how-goguardian-invades-student-privacy
