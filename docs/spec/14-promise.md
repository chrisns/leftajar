# Day types, terms and holidays. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened. Nothing was run on a laptop or server.** Some reviews quote code. Where one says only "this is what the code does", it was not taken as a promise.

**All of this is 0.2.** Version 0.1 has no limits, so it has no kinds of day. In a family on Family Link, it would hold the limits until 0.2 takes over. The calendar plan says a parent would have to change those by hand each holiday.

**Almost nothing here has been decided.** design-v3 has one line (section 8: hours "can differ on school nights") and leaves the numbers open (question 11). The rest comes from a study, `topics/time-policy.md`, and from reviews. Read "WRITTEN" with that in mind.

**How complete it is:** 239 combinations in 13 tables, folded into 65 rows. A script checked that each combination fits exactly one row. Table 14 is a list. The dates and worked sums came from a small script too. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** what school days and school nights do to each other, 04:00, time zones and summer time (`13-promise.md` 2 to 5). How orders reach a laptop (`4-promise.md` 11). The time line on the parent screen (`12-promise.md` 10 to 14).

## The promise in twelve lines

1. Each child has their own list of days off. **A person types it. Nothing is fetched or guessed.**
2. Saturday and Sunday are weekends. A listed weekday is a day off. **Every other weekday is a school day.**
3. Minutes and opening time look at today. Closing time looks at tomorrow.
4. A forgotten holiday gives school-day limits: less fun, with numbers like those below. It never touches help. It touches homework only if a parent chooses a time for homework to shut (table 13).
5. **Adding a day off, by itself and with no other limits waiting, works at once,** tonight included. *(Not agreed: finding 2.)*
6. Taking one away waits until tomorrow, unless a parent picks today. *(Not agreed: finding 2.)*
7. Before Save, the page says what today, tonight and the changed day become.
8. If fun shuts because of a change, the child gets two minutes, uncharged, and is told why.
9. Minutes already played always count. Nothing is owed the next day.
10. "Stop fun" beats a day off.
11. With no word from home, the saved list goes on working for as long as it has dates.
12. **The kind of day never says whether something was school work,** and never changes what is pictured.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. It has not been agreed separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

"To accept" means reviewers suggest living with it, and no parent has agreed yet.

*policy* = `topics/time-policy.md` ("policy E42" is a case in it). *Calendar plan* = `future/calendar-and-routines/PLAN.md`. *Roadmap* = `future/ROADMAP.md`. *House rule* = `future/co-parent-workflow/PLAN.md`. U = `TEST-PLAN.md`. G = `ACCEPTED-GAPS.md`. NP, NR = `FIX-QUEUE.md`. Names like clock.noplay are in `topics/child-ux-copy.json`.

**Names and numbers are examples.** Children: Juniper and Rowan. Parents: Alex and Sam. School day: 60 minutes from 15:30. Weekend and day off: 120 from 08:00. Fun shuts at 19:00 before school, 20:00 on other nights.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **Two different calendars are written down.** The study has term dates, built-in bank holidays, and an end date with a warning (policy D3, D6). The gaps list and the later reviews have only a list of days off (G43, `tune/19.md`) | **The list only.** It cannot run out, and it needs no source to trust. The price: a holiday nobody typed counts as school days. Settle before the first real save, because it fixes the shape of what is stored (NP1) | A parent accepts the price. Builder drops the rest |
| **2** | **Four papers disagree on when taking a day off away begins.** At once (policy D5, calendar plan). Tomorrow unless today is picked (policy C1, roadmap question 6). Tighter always starts tomorrow, and the child is told first (house rule 4) | **Tomorrow, unless a parent picks today.** Tonight stays as the child was told. Adding starts at once, because it is kinder and usually urgent | A parent |
| **3** | **Fun can open or shut on the spot with no word about why.** `9-promise.md` 15 and `redteam/13.md` say a changed day off tells the child nothing. That was fair when it began tomorrow. It is not when it shuts a game tonight | One line, only when **today** changes (table 8) | A parent agrees. Builder adds it to `9-promise.md` |
| **4** | **Is a day off the same as a weekend?** The study asks. Nobody has answered. If they differ, Saturday in a holiday week still uses weekend numbers, which will look odd | Keep both, start both at the same numbers. Joining them saves one button and changes what is stored. If a parent is sure they never differ, join them **before** the first real save | A parent |
| **5** | **"Fun until 19:30 tonight" against a later change to the list.** Policy G7 says the newest decision on closing wins. Read strictly, adding tomorrow as a day off would undo what a parent chose for tonight | The time chosen for tonight stands. The list only moves the ordinary time beneath it | Builder |
| **6** | **"Fun until" cannot rescue a forgotten holiday in the morning.** It moves only the end: DECIDED. "Give" adds minutes but leaves fun shut until 15:30 | The one cure is to add today to the list, starting today. The page and the guide must say so. The calendar plan's fifth question is now closed | Settled |
| **7** | **The word "holiday" is in use for two jobs.** For limits, an unlisted weekday *is* a school day. For judging homework, the evidence note says it is "not told", and is not a clue either way | Keep them apart. The part that shows a parent what a session was may say "on the days-off list" or "not on the list". It must never say "school day" as a fact | Whoever writes `context/DESIGN.md` |
| **8** | **A snow day needs a parent at home.** The page answers only there. A parent already at work cannot add it | Accept it, with G40. A parent who is at home adds it, or fun waits | A parent accepts |

## Already in the queue

Known, so not counted as findings: **NP1** (first limits started "today" take a school day for a holiday), **NP5** (a day off listed twice after a lost reply), **NP6** (limits waiting for tomorrow are lost), **NP8** (tomorrow's numbers shown as today's), **NR1** (homework shut all day by a mistyped time), **NR6** ("Fun until" opens fun early), **NR16** (looking ahead for the next day with fun is hardly tested). NP1 and NP6 come first: table 3 depends on both.

## 1. What kind of day is it?

Asked for each child and each date. The first line that fits is the answer. The date is the household's, and the day turns at 04:00.

20 combinations, 7 rows.

| | The date is | On the child's list | In truth | What must happen | Status and source |
|---|---|---|---|---|---|
| **1.1** | Monday to Friday | yes | any | **A day off,** whatever the reason | WRITTEN: policy D3 |
| **1.2** | Monday to Friday | no | school is open | **A school day** | WRITTEN: policy D3 |
| **1.3** | Monday to Friday | no | holiday or training day | **A school day. Wrong, and accepted:** it errs towards less fun, and table 9 has a line for long holidays | To accept: G43. Policy D3 differs: finding 1 |
| **1.4** | Monday to Friday | no | bank holiday | The same. It must be typed like any other | PROPOSED: `tune/19.md`. Policy D3 differs: finding 1 |
| **1.5** | Monday to Friday | no | school shut suddenly | A school day until a parent adds it. Then table 3 | WRITTEN: policy E42 |
| **1.6** | Monday to Friday | no | child is ill | A school day until a parent says otherwise. Nobody guesses at illness | WRITTEN: policy E43 |
| **1.7** | Saturday or Sunday | any | any | **A weekend.** Listing one changes nothing | A holiday Saturday WRITTEN: policy E40. That a parent cannot choose otherwise: finding 1, because policy D3 lets them |

- The reason for a day off is never asked, stored or shown. It could say something about health.
- **There is no way to turn a Saturday into a school day.** None is needed: a school event is a day out.
- When a list has no more dates, nothing breaks and nothing locks. Weekdays are school days again.
- **An ordinary weekday in the holidays, with an empty list, is wrong from the first evening.** Limits first set today, 23 December, would call today a school day. Type the holiday before saving them.

**Worked nights, with an example list:** 21 December to 4 January (with one training day), 15 to 19 February, 26 March to 9 April, 3 May, 31 May to 4 June.

| Date | Today is | Tomorrow is | Fun | Why look at it |
|---|---|---|---|---|
| Fri 18 Dec 2026 | School day | Weekend | 60, 15:30 to 20:00 | An ordinary Friday |
| Fri 25 Dec 2026 | Day off | Weekend | 120, 08:00 to 20:00 | With no list: 60, from 15:30 |
| Sat 26 Dec 2026 | Weekend | Weekend | 120, 08:00 to 20:00 | Inside a holiday, still a weekend |
| Sun 3 Jan 2027 | Weekend | Day off | 120, 08:00 to **20:00** | A Sunday before a training day |
| Mon 4 Jan 2027 | Day off | School day | 120, 08:00 to **19:00** | The last night of the holiday |
| Tue 5 Jan 2027 | School day | School day | 60, 15:30 to 19:00 | Back to normal by itself |
| Fri 12 Feb 2027 | School day | Weekend | 60, 15:30 to 20:00 | Half term begins on the Saturday, not before |
| Sun 21 Feb 2027 | Weekend | School day | 120, 08:00 to 19:00 | Half term ends tonight |
| Sun 2 May 2027 | Weekend | Day off | 120, 08:00 to 20:00 | A bank holiday tomorrow, **typed** |
| Mon 3 May 2027 | Day off | School day | 120, 08:00 to 19:00 | The bank holiday usually forgotten |

Bank holiday dates: [GOV.UK](https://www.gov.uk/bank-holidays.json), opened 23 December 2026, DOCUMENTED. Of those falling on a weekday from now to next August, only 3 May usually needs an entry of its own (GUESS: check a school's own dates).

## 2. What does that kind of day allow?

Each kind of day holds minutes and an opening time. The closing time comes from the night (`13-promise.md` 4).

9 combinations, 5 rows.

| | Fun minutes that day | The time | What must happen | Status and source |
|---|---|---|---|---|
| **2.1** | none | any | Fun shut all day. "You can play again on Saturday" | WRITTEN: policy L2, clock.noplay |
| **2.2** | some / no limit | before fun opens | Fun shut. The page gives the time it opens | WRITTEN: policy P8. The time: PROPOSED, `tune/13.md` |
| **2.3** | some | while fun may be open | Open until the minutes are used or the time comes | WRITTEN: policy P8, P9 |
| **2.4** | no limit | while fun may be open | Open until the time comes. "No limit" never removes the closing time | WRITTEN: policy L2, E94 |
| **2.5** | some / no limit | after fun shuts | Fun shut. Minutes left are lost, not saved for tomorrow | WRITTEN: policy E3, R |

- A day with no fun is not a blocked site. The game opens again on the next day that has minutes.
- If a day has no fun, the child sees that at first use, so it is no surprise. WRITTEN: clock.noplay.
- Leave out: a number for each weekday, a club night, two fun windows a day, minutes carried over. PROPOSED: `tune/19.md`, calendar plan.

## 3. A parent changes the list. When does it start?

"Today" is the day a parent is looking at. **From midnight to 03:59 that is still the day before,** so every button and sentence carries the date. "Left alone" means the parent did not touch Start.

108 combinations, 7 rows.

| | The parent | Nearest day touched | Saved with it | "Start" | What must happen | Status and source |
|---|---|---|---|---|---|---|
| **3.1** | any | any | any | Today picked | **At once.** If limits wait for tomorrow, they still start tomorrow, and the list change is in them too. First limits: today is judged like any other day | WRITTEN: policy C1, D5. Waiting limits: DERIVED from U66. First limits: DERIVED, NP1 |
| **3.2** | any | today | any | Tomorrow picked | **It would do nothing: today will be over.** The page says so before Save: "Thursday 21 January stays a school day" | DERIVED: policy C1. The words: MINE |
| **3.3** | any | tomorrow / later | any | Tomorrow picked | From the next 04:00. The day itself is right. Tonight does not move | WRITTEN: policy C1, D4 |
| **3.4** | adds days off | any | nothing else | left alone | **At once** | Effect WRITTEN: policy D5, E44. As the sheet's own first choice: PROPOSED, calendar plan step 2 |
| **3.5** | takes days off away / does both in one save | today | nothing else | left alone | **Tomorrow, so it does nothing for today.** The page says so, as in 3.2, and points at Today | OPEN: finding 2. This is the roadmap's answer. Both in one save: MINE |
| **3.6** | takes days off away / does both in one save | tomorrow / later | nothing else | left alone | **From the next 04:00.** Tonight stays as the child was told it would be | OPEN: finding 2. The same |
| **3.7** | any | any | other changes / nothing else, but limits already wait for tomorrow / the very first limits | left alone | From the next 04:00, all together. If the change is about today or tonight, the page says that **tonight stays as it is** | PROPOSED: calendar plan step 2. Saying so: MINE |

- "Later" needs no thought: every answer in the table is in force well before the day comes.
- A mistyped day put right in one save (Thursday off the list, Friday on) follows the stricter half. The page shows both days, and the parent can pick Today.
- **The parent's own choice of start always wins.** Changing the list afterwards does not flip it back. PROPOSED: calendar plan.
- Added at 00:30 on Friday, "Friday" is tomorrow. Either start is in time.

**What the page says before Save** (MINE, from the rule in `parent-ux.md` 2 that a parent reads what it means before leaving):

> Friday 22 January becomes a day off for Juniper: 120 min of fun from 08:00. Tonight fun shuts at 20:00, not 19:00.

If homework shuts at night too, that time is in the sentence as well. PROPOSED: `future/calendar-and-routines/challenge.md` 2.

## 4. The change lands while the day is under way

It takes effect on the laptop when the laptop hears of it. "Now open" is by the hour, before minutes are looked at.

16 combinations, 10 rows.

| | Fun's hours, now | Minutes left by the new number | A fun page is in front | What must happen | Status and source |
|---|---|---|---|---|---|
| **4.1** | were shut, now open | some | yes | The closed page offers the way back. **The child taps. Nothing jumps** | WRITTEN: policy E42, E44, end.back |
| **4.2** | were shut, now open | some | no | Fun opens when they next go to it. Told as in table 8 | WRITTEN: policy E42, E44 |
| **4.3** | were shut, now open | none | any | Still shut, now for the true reason: "Play time is done" | DERIVED: policy P9 |
| **4.4** | were open, now shut | any | yes | **Two minutes' notice, not charged,** then it shuts. The two minutes are never offered if fun was already spent | WRITTEN: policy F2, E86 |
| **4.5** | were open, now shut | any | no | Shut at once. No notice minutes to collect by opening a game | WRITTEN: policy F2, E86 |
| **4.6** | open before and after | some | yes | Goes on. The number is the new day's minutes less those already used. If it went up, the 10 and 3 minute warnings come again | WRITTEN: policy D5, W3 |
| **4.7** | open before and after | some | no | The same number, waiting | WRITTEN: policy D5 |
| **4.8** | open before and after | none | yes | Two minutes' notice, not charged, then shut. If it was already shut, it stays shut with no notice | WRITTEN: policy F2, E86 |
| **4.9** | open before and after | none | no | Shut. Shows 0, never less than 0 | DERIVED: policy G6 |
| **4.10** | shut before and after | any | any | Nothing opens and nothing is said. A later change of hour is for later | DERIVED: policy P8 |

**Worked sums, Thursday 21 January 2027:**

| When | The change | Before | After |
|---|---|---|---|
| 08:05 | Snow: Thursday added | Shut until 15:30 | Open, 120 left. Still shuts at 19:00: Friday is school |
| 16:30, 20 played | Thursday added | 40 left | 100 left |
| 19:10, 20 played | Friday added | Shut at 19:00 | Open until 20:00, 40 left |
| 21:00 | Friday added | Shut | Shut. Friday opens at 08:00 |
| 19:10, 20 played | Friday taken away, Today picked | Open until 20:00 | Two minutes, then shut |
| Friday 10:00, 90 played | Friday taken away, Today picked | 30 left | Two minutes, then shut. 0 left, not 30 below |

## 5. Something was already pressed for today

6 combinations, 4 rows.

| | Already pressed for today | The list change makes tonight | What must happen | Status and source |
|---|---|---|---|---|
| **5.1** | "Stop fun" | any | **Fun stays stopped** until the stop ends. A day off never undoes a stop | WRITTEN: policy P4 |
| **5.2** | a gift of minutes | later or longer | The gift sits on top of the new number, and dies at 04:00 | DERIVED: policy G1, D5 |
| **5.3** | a gift of minutes | earlier or shorter | The same. It does not hold fun open past the new closing time | WRITTEN: policy G2 |
| **5.4** | "Fun until" a time | any | **The time chosen for tonight stands.** The list moves only the ordinary time beneath it | MINE. Policy G7 can be read the other way: finding 5 |

- If the buttons on unlisted sites carry free minutes, a changed kind of day does not refill them. MINE.
- Making today a day off, then a school day, then a day off again gives nothing extra. The number is always worked out afresh from what was played. DERIVED: policy, short version 5.

## 6. Does the change get there?

8 combinations, 5 rows.

| | The parent is | The laptop hears | What must happen | Status and source |
|---|---|---|---|---|
| **6.1** | away | any | **The change cannot be made.** The page answers only at home. What was saved holds | DECIDED: home only. To accept: G40 |
| **6.2** | at home | at once | In force. A trial should show two minutes or less from Save | Two minutes PROPOSED: calendar plan (a guess) |
| **6.3** | at home | later, before that day | Right from the start of the day. The night before may have shut at the old time | DERIVED: `4-promise.md` 11.4 |
| **6.4** | at home | during that day | From that moment, as table 4. What was already played counts | DERIVED: policy D5 |
| **6.5** | at home | after that day | **Too late, and nothing is owed.** The day was lived by the old list, and is not judged again by the new one | DERIVED: policy C1, O4 |

- **The laptop needs no word from home for a day it already knows.** Three days away, each day is still the right kind. WRITTEN: policy E63.
- Until it has heard, the parent sees "Has not had the newest limits yet". WRITTEN: U51.
- Before a trip: type the dates, then leave the laptop open at home until that line goes. PROPOSED: `redteam/18.md`.
- One child on two laptops, one of which has not heard: each goes by the list it has. Play on both still adds up. DERIVED: policy O1, O3.

## 7. Whose list?

The list follows the child who is signed in, not the laptop, and not another child.

16 combinations, 2 rows.

| | Signed in | On whose laptop | The date is listed for | What must happen | Status and source |
|---|---|---|---|---|---|
| **7.1** | any | any | this child and another / only the one signed in | A day off for this child | WRITTEN: policy E41, E61 |
| **7.2** | any | any | only another child / no child | Not a day off for this child | WRITTEN: policy E41, E61 |

- Each child needs a list of their own, even at one school. Training days and years can differ.
- **If one screen ever adds a day for more than one child, no child is ticked unless their coming lists already match.** A wrong tick quietly gives a holiday on a school day. PROPOSED: `future/calendar-and-routines/challenge.md` 2.
- If it saves for one child and fails for the other, it names the one that failed. MINE.
- **A child never sees another's list,** or hears that another has a day off. DERIVED: child-ux 4, "Each child sees only their own". They will know anyway. We do not announce it.

## 8. What is the child told?

"Longer" and "shorter" are about **today**, tonight included.

6 combinations, 4 rows.

| | For the child, today becomes | The child is | What must happen | Status and source |
|---|---|---|---|---|
| **8.1** | longer | signed in | **One line, once,** with the parent's name, the day and the time: "Alex says there is no school on Friday. You can play until 8 o'clock tonight." | MINE: finding 3 |
| **8.2** | shorter | signed in | **A person first.** Then the two minutes' notice says why: "Alex changed Friday to a school day. Play time ends in 2 minutes." | Told first PROPOSED: house rule 4. The words: MINE |
| **8.3** | longer / shorter | not signed in | No pop-up later. Their page is right when they come. If fun is shut, it says when it opens | MINE |
| **8.4** | no different | any | Nothing pops up. Their own page says what kind of day it is, and tomorrow | PROPOSED: `redteam/13.md`, `9-promise.md` 15 |

- When only a later day gets shorter, a parent tells the child. The page does not pop up. PROPOSED: house rule 4.
- Never: "because you", a sad face, or a count of days until school. DERIVED: child-ux 5.
- The line gives no reason for the day off. It says "you can play" only if there are minutes left. If not: "Alex says there is no school on Friday." MINE.

## 9. "A holiday may be missing"

"Holiday" here means three or more weekdays off in a row. "Within 60 days" counts from today, or from the end of the last one if that was less than 90 days ago.

12 combinations, 4 rows.

| | Who is looking | The child has limits | On the list there is | What must happen | Status and source |
|---|---|---|---|---|---|
| **9.1** | the child | any | any | **Never shown** | PROPOSED: calendar plan step 3 |
| **9.2** | a parent | no | any | Nothing: there are no limits to be wrong | PROPOSED: the same |
| **9.3** | a parent | yes | a holiday now / one starting within 60 days | Nothing. Never "all holidays are in" | PROPOSED: the same. "Never": MINE |
| **9.4** | a parent | yes | no such holiday | One quiet line: "A holiday may be missing from Juniper's list. Look at the school's dates." No badge, message or button | PROPOSED: the same. It replaces the warning in policy D6, which was for a calendar running out |

- It cannot see a missing training day, a missing 3 May, or a wrong date. **The check for those is a child saying "but there is no school today".**
- Without this line, a forgotten half term is silent. If it is not built, put a reminder in the family's own calendar instead.

## 10. "When can I play again?"

The answer must come from the list, not from the day of the week. It is also said on the day a list changes, if the answer moves.

12 combinations, 6 rows.

| | It is now | Today's fun | Next day with any fun | What must happen | Status and source |
|---|---|---|---|---|---|
| **10.1** | 04:00 to 23:59 | has not opened yet | any | "You can play at half past 3." | PROPOSED: `tune/13.md`. The study says no words exist for this yet. These are MINE |
| **10.2** | 04:00 to 23:59 | is over, or none was given | tomorrow | "You can play again tomorrow." The hour as well if there is room | WRITTEN: end.time. The hour PROPOSED: `tune/13.md` |
| **10.3** | any | is over, or none was given | later, within two weeks | "You can play again on Saturday." From five days away, the date too | WRITTEN: child-ux 5. The date: MINE |
| **10.4** | any | is over, or none was given | none within two weeks | No day is promised: "Ask your grown-ups when you can play again." | Two weeks PROPOSED: NR16. The words: MINE |
| **10.5** | 00:00 to 03:59 | has not opened yet | any | Can only happen if fun were set to open after midnight, which the sheet should refuse | MINE |
| **10.6** | 00:00 to 03:59 | is over, or none was given | tomorrow | **Name the day, never "tomorrow":** "You can play again on Friday." | DERIVED: `13-promise.md` finding 1 |

- School days set to 0 minutes: on Monday 11 January the answer is Saturday 16 January. If Wednesday is then added as a day off, the answer becomes Wednesday.
- Never "in 5 days", and no countdown. WRITTEN: end.time.

## 11. Typing the dates

10 combinations, 6 rows.

| | What is typed | The dates | What must happen | Status and source |
|---|---|---|---|---|
| **11.1** | any | are to come, or include today | Taken. **The page says it back in words and counts:** "Monday 15 to Friday 19 February. 5 school days off." | Saying it back WRITTEN: parent-ux 2. The count: MINE |
| **11.2** | first and last day | end before they start, or are not dates | Refused, in words, with what was typed still there | MINE |
| **11.3** | one day | end before they start, or are not dates | Refused, in words. Only "not a date" can happen here | MINE |
| **11.4** | any | are all in the past | Refused: "That day has gone." Old days keep the rules they had | Old days WRITTEN: policy C1. Refusing: MINE |
| **11.5** | any | are already on the list, in part or whole | Taken as one longer entry. **Never two entries for one day,** or taking one away leaves the other working unseen | DERIVED: NP5 |
| **11.6** | any | are only a Saturday or Sunday | "That is a weekend already. Nothing changes." | MINE |

- Taking one day out of the middle of a holiday must leave the days on both sides. MINE.
- The count is what catches a wrong year: "265 school days off" is plainly a slip. It is taken, not refused, and the parent sees the number before Save. MINE.
- About 7 to 9 entries a year for each child. PROPOSED: calendar plan, from real school calendars.

## 12. Numbers that contradict each other

Three kinds of day and two kinds of night make six pairs. **All six really happen,** so all six are checked, not only the one on screen.

12 combinations, 2 rows.

| | The kind of day | The kind of night | Fun would open | What must happen | Status and source |
|---|---|---|---|---|---|
| **12.1** | any | any | before it shuts | Saved | DERIVED |
| **12.2** | any | any | at or after it shuts | **Refused,** naming the pair: "On school days fun opens at 20:00, but before a school day it shuts at 19:00" | PROPOSED: `tune/14.md` |

A day with 0 minutes is checked the same way. One rule is easier to explain than an exception. MINE.

## 13. Does homework shut at night?

Only if a parent chooses it. Then it follows the kind of night, like fun.

4 combinations, 3 rows.

| | A parent chose | Tomorrow is | What must happen | Status and source |
|---|---|---|---|---|
| **13.1** | homework never shuts | any | Homework open all night, on every kind of day | OPEN: design question 11 |
| **13.2** | homework shuts at a time | a school day | Shuts at the school-night time, never before fun does. Suggested 20:00 | Never before fun WRITTEN: U52. The time PROPOSED: `tune/19.md` |
| **13.3** | homework shuts at a time | any other day | Shuts at the later time. Suggested 20:30 | The same |

Help sites stay open in every row. DECIDED. Adding tomorrow as a day off moves this time too.

## 14. What the kind of day never changes

Same on a school day, a weekend and a day off:

| | What must happen | Status and source |
|---|---|---|
| Pictures | One a minute while in use | DECIDED |
| What is never pictured | The same pages | WRITTEN: design 3 |
| Help sites | Open, untimed, unrecorded | DECIDED |
| Listed homework | Free. Holiday homework too | DECIDED: listed homework never uses fun time |
| **Is it school work?** | **The day is no evidence.** Set work is done in holidays, and play happens on school days. A "For school" press on Christmas Day is treated like any other | DECIDED: context decides. The day as a false clue: `context/EVIDENCE.md` |
| The rule for sites on no list, and any free minutes that go with its buttons | Whatever that rule turns out to be, the kind of day does not change it | MINE. The rule itself waits for `context/DESIGN.md` |
| Warnings | At 10 and 3 minutes | WRITTEN: design 8 |
| Days pictures are kept | The same number | WRITTEN: design 7 |
| The names of gaps | No "holiday" or "school hours" in them | DERIVED: `3-promise.md` |
| A laptop not heard from | The same words. A parent knows whether it was a holiday | DERIVED: `redteam/5.md` |
| "More time?" and "Stop fun" | Work as on any day | DERIVED: policy P, G |
| Old days | Keep the kind they had when they were lived | WRITTEN: policy C1, E92 |

**Laptop use in school hours is not a fault to report.** The child may be ill, or it may be a training day nobody typed. No line, no colour, no message. MINE.

## Tests

I found no row in `TEST-PLAN.md` for days off, holidays or training days. The calendar plan lists some, and NR16 and U52 touch the edges. **Do the calendar plan's tests for tables 3 and 9 first.** Then these, all 0.2, all with a made-up child:

| | Do | Pass |
|---|---|---|
| **DT1** | The ten worked nights in table 1, asked of the laptop's rules and home's | The same answer from both, equal to the table |
| **DT2** | The six worked sums in table 4 | As the table. Never below 0. Two minutes, uncharged, where it says so |
| **DT3** | Every row of table 3 that starts at once or tomorrow, with limits of 90 minutes waiting for tomorrow. Then lose one reply | Tomorrow has 90 minutes **and** the new list, or nothing was saved and the page says so |
| **DT4** | At 00:30 on Friday 22 January, add "today" to the list, then "tomorrow" | The page names Thursday 21, then Friday 22 |
| **DT5** | Stop fun, then add today. "Fun until 19:30", then add tomorrow | Still stopped. Still 19:30 |
| **DT6** | Friday off for Juniper only. Each signs in on the other's laptop | Juniper has the day off on both. Rowan on neither |
| **DT7** | Offline from Thursday to Tuesday, with Monday listed | Friday, weekend, Monday off, Tuesday school, with no word from home |
| **DT8** | School days at 0 minutes, Monday. Read "again". Add Wednesday. Read it again. Then at 00:30 | "On Saturday". "On Wednesday". A day's name, never "tomorrow" |
| **DT9** | The same Classroom session and "For school" press on a school day, a Saturday and a listed day | The same clock, the same strip, not one word different about school |
| **DT10** | Type a range backwards, a past day, a lone Saturday, one that overlaps, and one with next year's date by mistake. Take one day from the middle of a range | As table 11, and the wrong year shows its count. The days on both sides stay |
| **DT11** | Real Chromebook, pretend child. A game open at 18:55 on a school night. A parent adds tomorrow | Still open at 19:01, shut at 20:00, and the child's line names the parent and the day |
| **DT12** | Childline stand-in on each kind of day, before opening, after closing, with everything stopped | Opens every time, unrecorded |

## Not worth building

- **Fetching dates** from a school, a council or a letter. The studies opened real files, and each had silent gaps. PROPOSED: calendar plan.
- **Built-in bank holidays.** Once the holidays are typed, they mend about one day a year.
- **A "sick day" or "snow day" kind.** It is a day off or a school day. Decide each time.
- **A holiday switch.** One forgotten "on" is worse than a missing date.
- **Term dates as well as days off.** Two ways to say one thing.
- **Half days.** Add the day, or give minutes. Neither is perfect, and both are honest.
- **"We are away".** `13-promise.md` finding 6.
- **Looking for a holiday in how the laptop is used.** That is a profile of the child.

## Questions for a parent

1. **Is it acceptable that a holiday nobody typed counts as school days?** (Finding 1)
2. **Taking a day off away: does it start tomorrow, unless a parent picks today?** Suggested: yes. (Finding 2)
3. **May the laptop tell the child, in one line, when a change opens or shuts fun today?** Suggested: yes. (Finding 3)
4. Will days off ever have different numbers from weekends? If never, that should be said before the first save. (Finding 4)
5. A child ill at home: a school day, or decide each time? Suggested: a school day until a parent changes it.
6. Do children in one home have the same dates? They get a list each either way.
7. The real numbers, and whether homework shuts at night: design question 11.

## How far to trust this

- **Strong:** today for minutes, tomorrow for closing, and a list for each child. The study tried its cases in a small model, and design-v3 agrees on school nights.
- **Fair:** tables 4 and 6. They join rules that were each written down, but nobody had joined them.
- **Weak:** tables 5, 8 and 11, and the page's sentences. Much of that is MINE.
- **Unproven on a real Chromebook:** all of it, above all how soon a change reaches a laptop with a game open.
- No child has read any of these words.
- `context/DESIGN.md` did not exist when I wrote this. It must keep finding 7. The rest should stand.
