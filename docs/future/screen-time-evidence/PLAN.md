# Plan: screen time, sleep and limits

Written 22 December 2026.

**PROVEN** = read in our own code or files, not run. **DOCUMENTED** = the source says so. Earlier readers opened the links on 22 December 2026, mostly through a tool that summarises. I did not open them again, so read a source before quoting it. **GUESS** = judgement. Any step from the children studied to a particular child is a GUESS.

## Verdict: try first, at home, with no new feature

The evidence supports habits, not software. Protect bedtime, charge laptops outside bedrooms, choose closing times as a family, go outside. The limits that 0.2 already has are enough. The only code here is **one sentence of help** on the limits sheet, and it is optional.

**Never build:**
- A blue-light or warm-screen setting. An expert panel could not agree that screen light harms sleep [1].
- An automatic "hour before bed" rule, or a bedtime worked out from a child's age. One birthday moves that sum by an hour.
- A sleep score, a sleep tracker or a progress chart.
- Limits that suggest or change themselves.
- Games shutting before videos. Untested in children. A trial is due in 2028 (see Dates).

## Background

- Leftajar is a Chrome extension, a home server and a parent page. 0.1 takes one picture a minute and limits nothing. 0.2 adds fun minutes and closing times. A child stays on Google Family Link until 0.2 is proven.
- The limits sheet has one closing time before a school day and one for other nights, for each child. PROVEN: `parent/src/sheets/limits.ts` in the 0.2 trial copy.
- First values offered: fun 60 minutes on a school day and 120 on other days, shut at 19:00 and 20:00. Homework never shuts. Nothing is saved without a parent. PROVEN: `firstRules` in `parent/src/saving.ts`, same copy.

## What we may say, and what we may not

| Say | Do not say |
|---|---|
| "We chose these numbers." Official figures, for various ages of child, run from 30 minutes on some days (Germany [2]) to 2 hours a day (Canada [3]) | "60 minutes is the safe amount." Nobody has shown that |
| Those figures cover **every** screen. Ours covers Chrome on the laptop only, and "For school" allows more | "They had 60 minutes of screens today" |
| Bedtime matters. In a trial at ages 8 to 12, a week of later bedtimes cost about 39 minutes of sleep a night, and the children felt worse [4] | "Shutting the laptop earlier will make them sleep better." No study found tested that in children |
| At ages 7 to 9, a night with a screen before bed meant bedtime about 5 minutes later, and no clear change in sleep [5]. One late night is no disaster | "18:00 and 19:00 are what the evidence says." They were guesses. Dropped |
| Outdoor time may protect eyes. In a school trial 30.4% became short-sighted, against 39.5% [6]. It was in China, where short sight is far more common | "Screens ruin your eyes" |

## Ask a parent first

1. **What time is each child really in bed with the light off, on a good school night?** On paper. Never in this repository.
2. **How long do they need before that?** Half an hour and an hour are both reasonable. GUESS.
3. **Can every laptop charge outside bedrooms, from tonight?** Recommended: yes. It costs nothing and no software can do it.
4. **Should homework shut at night too?** This is the question task T19.2 asks. **Ask it once, not twice.** Recommended: yes, at 20:00 before school and 20:30 on other nights, as a backstop and not as the child's bedtime. The price: no button says "homework later tonight".
5. **Weekend fun for a young child: 120 or 90?** The evidence cannot choose, so neither should be pressed.

## Smallest useful version

A parent does these. An agent only prepares the words.

1. **Tonight:** laptops charge outside bedrooms. If a parent's phone does too, it is easier to defend.
2. **Agree a bedtime** for each child, about the same each night, with exceptions allowed.
3. **Add a house rule:** "Outside first, then the laptop."
4. **When 0.2 is ready,** type each child's closing time into the limits sheet: real lights-out, less the gap from question 2. Set minutes last. If fun now runs well above the target, step down over a few weeks.
5. **Tell the children first,** and start tomorrow: "Fun stops so you have time to get ready for bed. We chose the times. We can talk about them." Never call screens bad.
6. **Talk once a month.** Ask "what did you watch?" before "how long?"

## What must be proven first, and how

| # | Question | How | Pass, and what to do |
|---|---|---|---|
| A | **Is a laptop used after lights-out?** Starts in the 0.2 trial, not with 0.1 (project decision, 22 December 2026: 0.1 is for a pretend child, and Leftajar cannot see the old account). Until then, look at where the laptop sleeps | For 14 school nights, look at the end of each child's day page. **Look at least once a week:** pictures and counts are deleted after `keptDays`, 7 in the example file. PROVEN: `server/src/control/clean-up.ts`. Keep only a tally on paper | 0 or 1 nights: habits are enough. 3 or more: move the charger first, talk, then ask question 4 again. 2: carry on for another week |
| B | **Does fun end well?** Needs 0.2 | Ten school nights on paper: did fun end calmly, and was the light off on time? | Late on 3 or more: shut fun 15 minutes earlier and repeat **once**. Still late: the laptop is not the cause |
| C | **Is the number one we can keep?** Needs 0.2 | Tally extra minutes given, each week, for six weeks | Extra on most school days: raise the limit. Do not keep a rule nobody follows |
| D | **What is the real total?** | One ordinary week, minutes on every other screen written beside Leftajar's | Only this total may be compared with official advice |

- **During A, Family Link is still on.** An empty night may be its doing, so A must be run again for two weeks after it goes. If homework shuts at night by then, A only checks that it works.
- **Never ask a child about a late "Not pictured" gap.** It may be Childline. Help sites, banks and passwords all look the same on purpose. If a late *picture* is worrying, talk about the worry and not the hour.
- **Do not try to measure sleep.** With sleep times that vary by 30 minutes, 14 nights each side can show a change of about 32 minutes, no less. Seeing 10 needs about 140 nights each side. GUESS, by a small sum.

## Steps for an agent, in order

Do nothing here until the 0.2 merge is finished. Then confirm which copy ships. The fix belongs in the 0.2 trial copy only, and that `merge/pack.ts` must run after each package or the change is lost. One writer for each package. Line numbers will move, so search for the text.

**1. Check that the floor has landed. Do not write it here.** Fix NR1 refuses homework that shuts before fun does. Another planned fix refuses anything before 19:00, as `earliestHomeworkCloses` in `contract/src/rules.ts`. Neither was in the code on 22 December. PROVEN. Both must be in before a real parent saves limits.

**2. One sentence, optional.** In `parent/src/sheets/limits.ts` in the 0.2 trial copy:

```diff
-        <div class="ask-row"><h3>Fun shuts at</h3>
+        <div class="ask-row"><h3>Fun shuts at</h3><p class="soft">Leave enough time to get ready for bed. It can be different for each child.</p>
```

Add it by hand after T19.1 and T19.2, which change lines close by. No interface, stored data, server or laptop code changes.

**3. Leave `shutsAtFirst` at 20:00 and 20:30.** An earlier proposal was 19:30. Do not. Its earlier 18:30 would also be refused by the floor. If homework must stop sooner, close the lid.

**4. If question 4 is a yes,** do T19.2 as written there, not from this file. If it is a no, change nothing, and take its second question back to a parent.

**5. Hand over two lines** for the page a parent agrees. Suggest: "Laptops charge outside bedrooms" and "Outside first, then the laptop".

**What this depends on.** With the first settings, "For school" opens any unlisted site after fun shuts (accepted gap D3). Until T19.1 lists the known games, and homework shuts at night, "Fun shuts at" is easy to walk past. Tell a parent so.

## Tests that would fail today

Run one at a time, at most 2 workers.

| Test | Where | Today | After |
|---|---|---|---|
| The sentence is on the sheet | `parent/test/control-browser.ts`, in "change limits, keep them through a closed sheet...". After "School days" is pressed: `await sheet(page).getByText('Leave enough time to get ready for bed. It can be different for each child.').waitFor();` | Times out: no such words | Passes. Look at `limits-changed.png` at phone width: both time boxes still sit side by side |
| Homework at 04:00, 08:00, 16:00 and 18:59 is refused; 19:00 and never are allowed | Test U52. The unit test goes in `contract/test/rules.test.ts`. Use a night when fun shuts at 19:00, or NR1 refuses 19:00 as well | 18:59 is accepted | Refused by the server and by the laptop, which keeps its old limits |
| Each child keeps their own times | By hand, pretend children: 18:45 for one, 19:30 for the other, saved for tomorrow. Look at both the next day | **Expected to pass today.** It guards the claim that no new setting is needed | Each laptop shuts at its own time. Help sites open on both |
| Laptops sleep elsewhere | At home, at lights-out, five nights running | Unknown: ask | 5 of 5 outside bedrooms |

## Running cost
£0. No service, storage or AI. An agent needs under an hour for the sentence, its test and a look. GUESS. A parent needs one conversation, a minute a night while tallying, and one look a week. At most the price of a longer lead.

## Privacy effect
- Leftajar collects nothing new and keeps nothing longer. **Do not raise `keptDays` to make a tally easier.**
- Test A is a new use of pictures the children already know about. Tell them: "For three weeks we are checking whether laptops are used after bedtime." Never do it quietly.
- Tallies are on paper, with no names, and are binned once read. No bedtimes, ages or tallies in this repository.

## How to undo it
- Times and minutes: change them back in the limits sheet. "Homework at night: Never shuts" is one tap, then Save.
- The sentence: take out the line and its test. Nothing stored depends on it.
- House rules: stop, and say so.

## Dates

| When | Do |
|---|---|
| **1 February 2027** | Look on GOV.UK for advice to parents of children aged 5 to 18. It slipped from autumn 2026 to the new year [7]. Missing? Look once more on 1 April |
| When it appears | Give a parent half a page: what it says, whether it covers every screen, how it differs from their choice. **They** change the numbers. Never change `firstRules` or a saved limit because of it |
| Each September, and each birthday | Look at bedtimes and closing times again. Something should get looser |
| December 2027 | A trial at ages 6 to 12 of swapping screen time for sleep is due to end [8] |
| Early 2029 | A trial at ages 8 to 11 of bright, dim, exciting and calm screens is due to end in August 2028 [9]. Only this could reopen "games before videos" |

## When to stop
- **Stop after tests A and B** if laptops are out of bedrooms and lights-out is on time on 8 of 10 nights. Close this topic until a date above. This is the likely end, and a good one.
- **Stop tallying** if it lapses in its first week. It was not worth a parent's time.
- **Stop shutting fun earlier** after one move that did not help.
- **Stop and see the GP or school nurse** if a child sleeps badly for weeks with laptops out of the way. That is not a job for software.
- **Stop and go back to a parent** if this starts to need a new setting, table, chart or sensor. It has become something on the "never" list.

## Sources

1. US sleep panel, August 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC13181348/
2. German guideline, described October 2025. A newer file, dated September 2026, could not be read: https://pmc.ncbi.nlm.nih.gov/articles/PMC12529271/
3. Canada, ages 5 to 17, undated: https://csepguidelines.ca/guidelines/children-youth/
4. Taylor, March 2023: https://pmc.ncbi.nlm.nih.gov/articles/PMC10018327/
5. Clifford, 2020. A link, not proof of cause: https://pmc.ncbi.nlm.nih.gov/articles/PMC7492726/
6. He, 2015, abstract only: https://doi.org/10.1001/jama.2015.10803
7. GOV.UK, 17 December 2026: https://www.gov.uk/government/news/reclaiming-childhood-young-people-at-heart-of-governments-plan-for-britain
8. Trial register, checked April 2026: https://clinicaltrials.gov/study/NCT05956392
9. Trial register, updated June 2026: https://clinicaltrials.gov/study/NCT06192745
