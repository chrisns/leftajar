# The clock: household time, summer time and wrong clocks. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened. Nothing was run on a laptop or server.** Some reviews quote code. Where one says only "this is what the code does", it was not taken as a promise.

**How complete it is:** 138 combinations in 11 tables (2 to 12), folded into 75 rows. A script checked that each combination fits exactly one row, and worked out the summer time and holiday sums. Table 1 is a list. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** what becomes of a waiting picture with a false time (`4-promise.md` 7), deletion when home's clock is wrong (`5-promise.md` 11), the names of gaps (`3-promise.md`), ages on the parent screen (`12-promise.md` 3).

## The promise in twelve lines

1. **Every time anybody reads is UK time,** whatever zone the laptop or phone is set to.
2. The time comes from home. Away from home, it is the last time home gave, carried on by a steady counter.
3. The laptop's own clock is believed only when there is nothing better.
4. **After a clock change, pictures start again by themselves, and the gap shows.**
5. **A jump in the clock is never called "Not in use"** unless home answered just before it.
6. No waiting picture is deleted for looking old while its laptop is out of touch.
7. Changing the time zone changes nothing.
8. The two nights the clocks change give no more and no less fun, and draw no false gap.
9. Putting the clock back buys no fun while Leftajar can see it. Putting it forward can, away from home, until the laptop is back. Then the total is true, with the exception under table 9.
10. A shut lid or a jump costs a child one minute at most.
11. Help opens at any time, on any clock.
12. **A wrong clock is never called cheating.** A holiday or a flat battery may do it too.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. It has not been agreed separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

"Accepted" means the reviewers suggest living with it. **Those are not agreed yet.** For what ChromeOS does: **PROVEN**, **DOCUMENTED**, **GUESS**.

*design n* = `design-v3.md` section n. *policy* = `topics/time-policy.md`. U, V, RD = `TEST-PLAN.md`. G, D9 = `ACCEPTED-GAPS.md`. M, E, S, NR, NE = `FIX-QUEUE.md`. J = `redteam/19.md`. One clash of letters: "policy E48" and the like are cases in `time-policy.md`, not faults in the queue. **0.2** marks what starts with limits.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **Between midnight and 04:00 there are two "todays".** Pictures have turned over, fun has not. "Start tomorrow", pressed at 00:30 on Tuesday, starts at 04:00 on Tuesday | Keep both. Never print "tomorrow" on its own for limits: "from Tuesday 8 December, in the morning" | Builder |
| **2** | **I found nothing that says what a wrong clock at home does to new pictures and to limits.** Home is believed by everybody, so fun would shut early or late in the whole house, and pictures would carry false times (table 12) | Check that the server's computer sets its clock from the internet, before a real child. Add one line on the parent page when home's time is more than ten minutes behind something it saved itself. **A line only.** It must not stop anything: after a fast clock is put right, it would be wrong for days. A fast clock cannot be noticed this way | Builder |
| **3** | **A game's own deadline needs two ends.** A steady counter stops while the lid is shut. A clock can be put back. A deadline built on one of them fails in the other case. I found no source that says which to use | Both, and the first one wins (table 11) | Builder |
| **4** | **The child's words include "The laptop has the wrong time. Go and get {grown} to fix it."** `redteam/19.md` struck out a like message for parents, because ChromeOS has usually put the clock right first. If *home* is wrong, the message is untrue. It may also feel like blame | Do not build it. Our times do not need the laptop's clock once home has answered. If the time left cannot be worked out, there is already "We can not see your time. This is not your fault." | A parent |
| **5** | **A fast clock could shut homework early,** if a parent ever chooses a time for homework to shut. design 8 says that with home or the internet away, homework is "Open" | Away from home, do not shut homework by the clock. The cost: turning off Wi-Fi keeps homework open late. Pictures still show it | A parent, with design question 11 |
| **6** | **Two papers disagree about trips.** policy E52 has a parent set "we are away". The travel plan and `redteam/19.md` say do not build it | Do not build it. Tell a parent what the hours become (table 2) | A parent may object. Otherwise settled |
| **7** | **Pictures and limits have separate mends for a moved clock** (J3 for one, NR5 for the other). They could disagree, so a picture marked 18:50 could show fun already shut at 19:00 | One answer to "what time is it?" for both, before 0.2 reaches a child. J1 to J3 can stand in 0.1 | Builder |
| **8** | **How long may one "Not in use" be?** E11 says 6 hours. `platform/15.md` prefers 24, and says the patch's author does too. With 6, an ordinary night reads "Not in use" and then "No word", which looks like a fault | 24 hours. J1 already removes the worst case | Builder. It vanishes if a parent chooses one name for gaps |

## Already in the queue

Known faults that break these tables. Not new, and not counted as findings: **M1** (a clock put back stops pictures), **S1** with **J2** (a slow home makes laptops delete good pictures), **E10**, **E11**, **NE1**, **NE2** (fun wiped after a clock put forward), **NR5** (home time left ahead), **P5** (last night called "Today"), **P16** and **NP20** (tests that cannot see a wrong zone). M1 comes first.

## 1. Which clock decides?

| What | Goes by | Status and source |
|---|---|---|
| The time on a picture | Home's time. Away: the last time home gave, carried on | WRITTEN: design 8 |
| Which day, "Today" and "Yesterday" | The same, on the UK's wall clock | WRITTEN: U20, policy T2 |
| When fun opens and shuts (0.2) | The same | WRITTEN: policy T2 |
| How long a child played (0.2) | The steady counter | WRITTEN: design 8 |
| When an open game shuts (0.2) | Both, whichever ends first | DERIVED: finding 3 |
| When a stop, gift or question ends (0.2) | A fixed moment given by home | DERIVED: policy T1, G1, P4 |
| When home deletes a picture | Home's clock | `5-promise.md` 2 |
| When a laptop deletes a waiting one for age | Only once home has answered. Until then, never | WRITTEN: U11, V33 |
| "Last heard from" | Home's clock | DERIVED: design 8 |
| **The laptop's clock alone** | Only for a start away from home, and only if it is later than the last time Leftajar saw | Not earlier WRITTEN: policy E55. The rest DERIVED |
| **The laptop's time zone, or the phone's** | **Nothing, ever** | WRITTEN: policy T2. The phone: DERIVED |

A laptop must reach home to be joined, so a joined one has always been given a time. If the clock then says 1970, it carries on from the last time it knew. WRITTEN: policy E55.

## 2. The laptop is in another time zone

A child can choose the zone at any time, with no code. A trip changes it too. "Home" here means: can the laptop reach it?

16 combinations, 6 rows.

| | Laptop set to | Home | Looking at | What must happen | Status and source |
|---|---|---|---|---|---|
| **2.1** | any | any | parent page | UK time. The zone of the phone makes no difference either | WRITTEN: V34. The phone: DERIVED |
| **2.2** | any | answers | My pictures | UK time, the same as a parent sees | WRITTEN: design 6, "the same day you see" |
| **2.3** | UK time | away | My pictures | UK time | WRITTEN: design 6 |
| **2.4** | another zone | away | My pictures | **UK time still,** from the zone saved the last time home answered. V34 would accept a wrong time here. The saved zone is better, and is one line | PROPOSED: `platform/14.md` |
| **2.5** | any | any | a closed page or a warning (0.2) | UK time. Where either will do, say "35 minutes left", which is true in any zone | UK time WRITTEN: policy T2. The rest PROPOSED: `future/travel-and-offline` |
| **2.6** | any | any | the limits themselves (0.2) | **Nothing moves.** Fun opens, shuts and starts again exactly when it would have | WRITTEN: policy E51 |

- **Nobody is told that the zone changed.** It gains nothing, and a holiday does it by itself.
- **Abroad, Leftajar keeps UK time.** Sums for a July day with fun from 08:00 to 20:00 at home:

| Where | Fun opens | Fun shuts | The new day's fun arrives |
|---|---|---|---|
| Athens | 10:00 | 22:00 | 06:00 |
| New York | 03:00 | 15:00 | 23:00 |
| Los Angeles | 00:00 | 12:00 | 20:00 |

A parent must be told before a trip west. The limits must be widened at home, before leaving (finding 6).

## 3. Which day does it belong to?

Pictures turn over at midnight. Fun turns over at 04:00, so that staying up on New Year's Eve does not hand over a new day's fun.

8 combinations, 7 rows.

| | What | UK time when it happens | What must happen | Status and source |
|---|---|---|---|---|
| **3.1** | a picture or a gap | any | The date on the wall. A gap that crosses midnight is split | WRITTEN: U20. Split: `3-promise.md` 7 |
| **3.2** | a minute of fun | 04:00 to 23:59 | The date on the wall | WRITTEN: policy D1 |
| **3.3** | a minute of fun | 00:00 to 03:59 | **The day before** | WRITTEN: policy D1, E47 |
| **3.4** | a gift, a stop, or a question about time | 04:00 to 23:59 | Ends at its own time, or at the next 04:00 if that comes first | WRITTEN: policy P4, G1, U47 |
| **3.5** | a gift, a stop, or a question about time | 00:00 to 03:59 | The same. That 04:00 is only hours away, so a gift at 00:10 is gone by breakfast | WRITTEN: U47 (asking at 23:50 and again at 00:10 is one day) |
| **3.6** | limits saved to "start tomorrow" | 04:00 to 23:59 | They start at the next 04:00 | WRITTEN: policy C1, D1 |
| **3.7** | limits saved to "start tomorrow" | 00:00 to 03:59 | They start at 04:00 **this same morning** | DERIVED from policy D1. See finding 1 |

- **Exactly on the line counts as after it.** 04:00:00 is the new day. A closing time of 19:00 means shut at 19:00:00. WRITTEN: policy T2, E5.
- At 00:30 a parent sees "No pictures yet today" beside yesterday's fun. Both are right. `12-promise.md` finding 8.
- 04:00 should read "in the morning" or "the end of today", not as a time a child might wait up for. PROPOSED: `tune/13.md`.

## 4. What kind of day, and what kind of night? (0.2)

**Minutes and opening look at today. Closing looks at tomorrow.** From midnight to 04:00, "today" is still the day before.

9 combinations, 4 rows.

| | Today is | Tomorrow is | What must happen | Status and source |
|---|---|---|---|---|
| **4.1** | a school day | a school day | School-day minutes and opening. School-night closing | WRITTEN: design 8, policy D4 |
| **4.2** | a school day | a weekend / a listed day off | School-day minutes and opening. **Later** closing. An ordinary Friday | WRITTEN: policy E36, E37 |
| **4.3** | a weekend / a listed day off | a school day | Free-day minutes and opening. **School-night** closing. An ordinary Sunday, or the last night of a holiday | WRITTEN: policy E35, E38 |
| **4.4** | a weekend / a listed day off | a weekend / a listed day off | Free-day minutes and opening. Later closing | WRITTEN: policy D3, D4 |

- A weekday nobody has listed is a school day, in the holidays too. Accepted: G43. **Type the year's holidays in once.**
- Listing tomorrow as a day off makes *tonight* a late night at once. WRITTEN: policy E44.
- Each child has their own days off. WRITTEN: policy E41.
- The day comes from the household's date, never the laptop's.

## 5. The two nights the clocks change

UK clocks go forward at 01:00 on Sunday 28 March 2027 and back at 02:00 on Sunday 31 October 2027 ([GOV.UK](https://www.gov.uk/when-do-the-clocks-change), opened 23 December 2026, DOCUMENTED). **The odd hour falls in Sunday's pictures but in Saturday's fun,** because fun turns over at 04:00.

21 combinations, 11 rows.

| | Night | What | What must happen | Status and source |
|---|---|---|---|---|
| **5.1** | ordinary | any | As always. Both days have 24 hours | DERIVED |
| **5.2** | forward (March) | the day of pictures | Sunday has 23 hours. 00:59 is followed by 02:00, **with no gap drawn between** | DERIVED: the mirror of U20 |
| **5.3** | back (October) | the day of pictures | Sunday has 25 hours. 01:00 to 01:59 shows twice, in the order it happened, with no gap and nothing overwritten | WRITTEN: U20, policy E49. Two labels alike: accepted, `redteam/19.md` |
| **5.4** | forward (March) | the day of fun | Saturday has 23 hours. Sunday opens at its usual time on the wall | WRITTEN: policy E48 |
| **5.5** | back (October) | the day of fun | Saturday has 25 hours. The same | WRITTEN: policy E49 |
| **5.6** | forward (March) / back (October) | how much fun | **The usual minutes.** Not an hour more or less. A minute played in either 01:30 costs one minute | WRITTEN: policy E48, E49 |
| **5.7** | forward (March) / back (October) | "until morning" | Ends when the wall says 04:00 | DERIVED from policy P4, D1 |
| **5.8** | forward (March) / back (October) | "for 60 minutes" | Sixty real minutes. Pressed at 00:30 in March, it ends at 02:30. Pressed at the first 01:30 in October, it ends at the second | DERIVED from policy T1 |
| **5.9** | forward (March) | a time set inside the odd hour | 01:30 does not exist, so it means 02:30 | WRITTEN: policy T3, E50 |
| **5.10** | back (October) | a time set inside the odd hour | 01:30 comes twice, so it means the first | WRITTEN: policy T3, E50 |
| **5.11** | forward (March) / back (October) | days kept | 7 x 24 hours, so the time on the wall shifts by an hour for that week | `5-promise.md` 2 |

- **This is not a wrong clock.** The laptop's real time does not move, only how it is written. So: no restart, no gap, no message, nothing sent twice. DERIVED. Untried on a Chromebook.
- An adult should never change the clock by hand for this. ChromeOS does it. Doing it by hand, offline, is table 7.

## 6. Can somebody change the laptop's clock?

What ChromeOS does, not what we do. It decides how often tables 7 to 9 matter. From `platform/14.md`.

9 combinations, 5 rows.

| | Signed in as | The laptop | What must happen | Status and source |
|---|---|---|---|---|
| **6.1** | any | has the time from Google | No. The change is ignored without a word | PROVEN in the test machine for a managed account. Others DOCUMENTED |
| **6.2** | a managed child account | one offline state | **It can be possible** | PROVEN with a stand-in |
| **6.3** | a managed child account | another offline state | **It can be possible** | DOCUMENTED, never tried: RD2 |
| **6.4** | another kind of account | the same states | It can be possible | DOCUMENTED, in part a GUESS: V30 |
| **6.5** | a Family Link child | the same states | Only with a parent's code | DOCUMENTED |

- **Nothing below may rest on this table.** Every promise must hold when the clock is wrong for a dull reason, such as a flat battery (RD3: GUESS).
- Moving a child off Family Link loses the parent's code. Tell a parent.
- Back on the internet, ChromeOS puts the clock right by itself, often before Leftajar speaks to home.

## 7. The laptop's clock moves: what happens to pictures

"Seen" means Leftajar had already met a later time than the clock now shows. "Started again" covers a restart, or signing out and in.

16 combinations, 11 rows.

| | Clock | Leftajar | Home | What must happen | Status and source |
|---|---|---|---|---|---|
| **7.1** | right | any | any | A picture a minute, at its true time | DECIDED |
| **7.2** | put back, seen | running throughout | answers | **Pictures start again by themselves, within 5 minutes.** The gap shows. Times come from home | The return: DECIDED. 5 minutes PROPOSED: `1-promise.md` question 7 |
| **7.3** | put back, seen | running throughout | away | The same, but time carries on from the last picture, never from before it | WRITTEN: U10, policy T4 |
| **7.4** | put back, seen | started again since | answers | As after any start. Home's time is asked for before the first picture | WRITTEN: V31. Asking first PROPOSED: E10 |
| **7.5** | put back, seen | started again since | away | Carries on from the last picture. Late only by the time it was off | WRITTEN: U10, V31 |
| **7.6** | put back, not seen | running throughout | any | Cannot happen: it saw the last minute |  |
| **7.7** | put back, not seen | started again since | answers | Right from the first picture: home is asked first | PROPOSED: E10 |
| **7.8** | put back, not seen | started again since | away | **Pictures look too early.** A late night can look like an afternoon. Nothing on the laptop can tell | Accepted: G20 |
| **7.9** | put forward | running throughout | answers | Rare: table 6. Right again at the next word from home, within about a minute | DERIVED: design 8 |
| **7.10** | put forward | started again since | answers | Right from the first picture | PROPOSED: E10 |
| **7.11** | put forward | any | away | Pictures go on, with times that are too late. **Nothing waiting is deleted for looking old,** and room is still the limit | WRITTEN: U8, U11, V33 |

- What becomes of a picture with a false time once home answers is `4-promise.md` table 7. In short: never filed ahead of home's time, sometimes dropped, sometimes filed late.
- **A picture never replaces another because their times agree.** Both stay, in the order taken. DERIVED from policy E49 and `3-promise.md` I9.
- At most one restart of Leftajar in ten minutes, however often the clock moves. Five quick ones would switch it off. PROPOSED: M1.
- The child's sign may say "on" while pictures are stalled. Untrue, but it errs towards telling them they are watched. `8-promise.md` 4.

## 8. A hole in the times: what is it called?

Between one picture and the next, the time has jumped. Offline, sleep and a changed clock look exactly alike: the steady counter stands still in sleep (DOCUMENTED, `platform/15.md` [2]). "The cap" is finding 8.

8 combinations, 4 rows.

| | The jump is | Home answered just before it | Length | What must happen | Status and source |
|---|---|---|---|---|---|
| **8.1** | forwards | yes | up to the cap | "Not in use". Nearly always a shut lid | WRITTEN: U8, D9 |
| **8.2** | forwards | yes | longer | "Not in use" up to the cap, then "No word" | PROPOSED: E11 |
| **8.3** | forwards | no | any | **"No word". Never "Not in use".** It may be the clock, and then the child was there | WRITTEN: U8, V32 |
| **8.4** | backwards | any | any | Only the real pause is a gap, as "No word". Never a gap that ends before it starts | DERIVED: U10, S4 |

- If a parent chooses one name for every gap (`3-promise.md` 1), all four rows read "No picture this minute", and the cap no longer matters to anybody.
- **No row may say or hint that the clock was changed.** `3-promise.md` I3.

## 9. The laptop's clock moves: what happens to limits (0.2)

"First word" is the moment home answers after being away. "Never lost" below means the child's total for today is never wiped.

21 combinations, 11 rows.

| | Clock | Home | What must happen | Status and source |
|---|---|---|---|---|
| **9.1** | right | any | The saved limits, which never run out | WRITTEN: design 8, policy O3 |
| **9.2** | put back, seen / put back, not seen / put forward, same day / put forward past 04:00 / put back, then right again / put forward, then right again | answers | **Home's time. Nothing is gained and nothing is lost** | WRITTEN: design 8 |
| **9.3** | put back, seen | away | **Time never runs back.** Fun shuts when it would have | WRITTEN: policy E53, V85 |
| **9.4** | put back, not seen | away | Fun left over can be played after bedtime. If the day is false too, that is an earlier day's left-over fun. Never more than was left | Accepted: G31. Earlier day: DERIVED |
| **9.5** | put forward, same day | away | No extra minutes. Fun may open early, or **shut early, which is unfair to an honest child.** A stop or a gift may end early | Opening early accepted: `redteam/19.md`. The rest DERIVED. Homework: finding 5 |
| **9.6** | put forward past 04:00 | away | A new day's fun, until home answers. A real trip looks the same, so do not lock and do not accuse | Accepted: policy E54, E63 |
| **9.7** | put back, then right again | away | The true time again, not an hour ahead. It may run a little slow, which favours the child | PROPOSED: NR5 |
| **9.8** | put forward, then right again | away | Stays ahead until home answers. Fun may shut early | DERIVED: policy T4. Cost noted in `redteam/19.md` J3 |
| **9.9** | put back, seen / put back, then right again | first word | Home's time. The total stays the same | WRITTEN: policy T5 |
| **9.10** | put back, not seen | first word | Home's time. Minutes stay where they were filed: we cannot tell which were false | DERIVED: `redteam/19.md` B4 |
| **9.11** | put forward, same day / put forward past 04:00 / put forward, then right again | first word | **Minutes dated later than home's time move to the real day, before anything is counted or dropped.** 60, then 60 more "tomorrow", is 120 today and 0 tomorrow. Fun that shut too early opens again | WRITTEN: U46, V85, policy T5 |

- **Never lost:** false days in the future never push today's total out. WRITTEN: U46 ("four jumps in a row").
- If being put right means fun should already be shut, the child gets two minutes' notice, uncharged. DERIVED: policy F2, E62.
- If the false day has really arrived before the laptop is home, its minutes stay there. Accepted: `redteam/19.md`.
- Nothing is owed the next day. WRITTEN: policy O4.
- **Help opens in every row.** So does listed homework, unless a parent sets a time for it to shut.

## 10. How long was it? (0.2)

Play is measured by the steady counter, never by taking one clock time from another.

10 combinations, 5 rows.

| | Meanwhile | A fun page is in use | What must happen | Status and source |
|---|---|---|---|---|
| **10.1** | any | no | Costs nothing | WRITTEN: policy M1 |
| **10.2** | nothing odd | yes | One real minute costs one minute, however many pages or laptops | WRITTEN: policy M2, E57 |
| **10.3** | the clock went back | yes | The real minutes, no more and no fewer | WRITTEN: V85 |
| **10.4** | the clock went forward / the laptop slept | yes | **The hole costs one minute at most.** It belongs to the time before the hole, so a lid shut on Tuesday never costs Wednesday | WRITTEN: policy M5, E23, E27 |
| **10.5** | our program stopped for a moment | yes | Goes on from what was saved. Never counted twice. One minute at most is in doubt | WRITTEN: policy E25, M5 |

The same counter should time everything that is a *length*: two minutes without a touch, waits before trying again, and home's wait after wrong passwords. DERIVED from design 8. Passwords: `11-promise.md`.

## 11. When does an open game shut? (0.2)

Each fun page carries its own deadline, so it shuts even if our program dies (design 8). **Two things end it, and the first one wins.**

8 combinations, 4 rows.

| | Fun left, by the steady counter | Closing time | Our program | What must happen | Status and source |
|---|---|---|---|---|---|
| **11.1** | some | not yet | working | Open. Warnings at 10 and 3 minutes | WRITTEN: design 8 |
| **11.2** | some | not yet | stopped | Open, but only to the deadline it already had. No new time can be added | WRITTEN: design 8 |
| **11.3** | some | passed | any | Shut | WRITTEN: design 8. With our program stopped: DERIVED, finding 3 |
| **11.4** | none | any | any | Shut | WRITTEN: design 8 |

- **Why both.** Lid shut at 18:50 on a game, opened at 19:30: the counter stood still and says 10 minutes are left. Only the clock knows. Clock put back at 18:50: only the counter knows.
- Check the clock at once on waking, before the game is playable. DERIVED. How fast that can be is unmeasured.
- Homework and help pages carry no deadline from fun. DECIDED: listed homework never uses fun time.

## 12. Home's own clock is wrong

Everything believes home, so its mistakes reach everybody. Pictures already waiting are in `4-promise.md` 7, deletion in `5-promise.md` 11. **No source covers the rest.**

12 combinations, 7 rows.

| | Home's clock | What | What must happen | Status and source |
|---|---|---|---|---|
| **12.1** | right | any | As it should be | DECIDED |
| **12.2** | slow | a picture taken now | Kept, but it looks too early. Never refused, never lost | MINE. Never lost follows U9 |
| **12.3** | fast | a picture taken now | Kept, but it looks too late | MINE |
| **12.4** | slow | fun hours and the day (0.2) | Fun shuts late by that much. If the date is wrong, so is the kind of day | DERIVED: design 8. To accept: MINE |
| **12.5** | fast | fun hours and the day (0.2) | Fun shuts early, and a new day may start early | The same |
| **12.6** | slow / fast | deleting old pictures | Slow: too long. Fast: too soon, for good | `5-promise.md` 11, G47 |
| **12.7** | slow / fast | a laptop that then leaves home | Stays wrong by as much until home, put right, answers again | MINE |

- When home is put right, every laptop follows at its next word, **even backwards**. "Time never runs back" is a rule for a laptop on its own.
- Times already on pictures stay as they are. Nothing is rewritten.
- The cure is outside our program: the server's computer keeps its time from the internet, and somebody checks (finding 2).

## What anybody is told

| | Child | Parent | Status and source |
|---|---|---|---|
| Zone changed | Nothing | Nothing | DERIVED: table 2 |
| Clock moved, or may have | Nothing: finding 4 | Nothing on the page | Child OPEN. Parent PROPOSED: `redteam/19.md` |
| Clocks changed in March or October | Nothing | Nothing | DERIVED |
| Being put right shuts a game | Two minutes' notice, then the ordinary closed page | The true total | DERIVED: policy F2 |
| Fun time cannot be worked out | "We can not see your time. This is not your fault." Never a made-up number | "Limits could not be read" | Child WRITTEN: clock.unsure. Parent MINE: `12-promise.md` 10.1 |

**Once, in the guide** (PROPOSED, reworded from `redteam/19.md`):

> Leftajar goes by UK time and by the clock at home. Away from home, the times on pictures come from the laptop, and those can be wrong. A flat battery may do it. **Do not judge a late night by those times alone. Ask.** If a laptop's clock is wrong, join it to the home Wi-Fi. Do not set it by hand.

**Never used:** tampering, cheating, "changed the clock", or any count of how often. DERIVED from `child-ux.md`: "Do not hint that the child changed it".

## Tests

**Already planned:** U8 to U11, U20, U46, V30 to V34, V61, V85, RD2, RD3. **Change RD2** as `platform/14.md` says, or it can pass for the wrong reason. I did not find these in `TEST-PLAN.md`:

| | When | Do | Pass |
|---|---|---|---|
| **CK1** | child | Made-up clock. Pictures at 00:59 and 01:00 UTC on 28 March 2027 | 00:59 and 02:00, both Sunday, no gap |
| **CK2** | child | Every row of tables 2 and 3 that the version has, with the test machine itself set to Tokyo, then Los Angeles, on a date in July | Not one letter differs from the same run on a UK machine |
| **CK3** | child | Home 30 minutes fast and answering. Five pictures. Home put right. Then 40 minutes of pictures | All kept. None replaced, though times overlap. Repeat with home slow |
| **CK4** | 0.2 | Ask the laptop's rules and home's for the day, opening and closing, every 30 minutes from 2026 to 2030 | The same answer every time |
| **CK5** | 0.2 | "Stop for 60 minutes" at 00:30 on 28 March and at the first 01:30 on 31 October. "Until morning" on both nights | Ends as table 5 says |
| **CK6** | 0.2 | Fun shuts at 19:00. A game open at 18:50, lid shut, opened at 19:30, with our program stopped. Then, on another day, the clock put back at 18:50 instead | Shut on waking, before it can be played. Then shut at 19:00 by the real time. Lid part on a real Chromebook |
| **CK7** | 0.2 | Each of the six clock moves in table 9. At every step compare the time put on a picture with the time limits use | Within a second of each other |
| **CK8** | 0.2 | U46 with one hour forward, the same day. Then again, but home answers only after the false time has passed | Total true. Then: total true, times late (accepted) |
| **CK9** | 0.2 | At 00:30, save limits to "start tomorrow", give 15, and ask for time | The page names the day. The gift and the question end at 04:00 that morning |
| **CK10** | 0.2 | Away, homework set to shut at 20:00, clock put forward from 17:00 to 21:00, a document open | As a parent chooses in finding 5 |
| **CK11** | child | A Childline stand-in opened after every clock move and in every zone | Opens each time, uncounted, unnamed |

## Not worth building

- **A trip mode, or following the laptop's zone.** Finding 6.
- **Rewriting times on pictures afterwards.** `redteam/19.md` shows it fails in the usual cases.
- **An alert or a record of clock changes.** Many are innocent.
- **A second source of time for use away from home.** The reviewers knew of no simple free one.
- **Allowing only one new day while away.** It would punish every real trip.
- **Telling the two 01:30s apart in October.** Nobody should be up.
- **Locking the zone.** It needs enrolment and gains nothing.

## Questions for a parent

1. Is it right that the laptop never tells a child "the time is wrong"? (Finding 4)
2. If homework ever shuts at night, should that still hold away from home, where the clock may be wrong? (Finding 5)
3. **Is it acceptable** that a clock trick away from home can win an evening of fun now and then, and that some pictures may carry the wrong time? (G20, G31)
4. What should happen on a trip west? With the hours in table 2, fun shuts by mid-afternoon in New York.

## How far to trust this

- **Strong:** UK time everywhere, never "Not in use" for a clock, no deletion while away, the real total afterwards. design-v3, the test plan or the time study says each.
- **Fair:** summer time. A script checked the sums against standard zone data. No Chromebook has been watched through one of those nights.
- **Weak:** table 12, and the lines marked MINE or DERIVED in tables 9 and 11. I found nobody who had written them down before.
- **Unproven on a real Chromebook:** all of it, above all that pictures come back after the clock is put back.
- Only the GOV.UK dates were opened afresh. What ChromeOS does comes from `platform/14.md` and `platform/15.md`, 22 December 2026, which hold the links.
- `context/DESIGN.md` did not exist when I wrote this. It should change nothing here.
