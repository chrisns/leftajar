# The pot of fun minutes and its spending. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened. Nothing was run on a laptop or server.** Some reviews quote code, and I read those quotes. Where one says only "this is what the code does", it was not taken as a promise. I have not checked whether the product does any of this.

**All of this is 0.2.** Version 0.1 counts nothing. In a family on Family Link, it holds the limits until 0.2 is proven.

**How complete it is:** 196 combinations in 11 tables, folded into 71 rows. A script checked that each combination fits exactly one row, and worked out the sums under table 1. Tables 12 and 13 are lists. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** a wrong clock, sleep, and how an open game shuts (`13-promise.md` 9 to 11). Kinds of day, and limits changed in the middle of one (`14-promise.md` 2 to 5). How orders and minutes travel (`4-promise.md` 9 to 11). The parents' time line (`12-promise.md` 10 to 14). Private pages (`2-promise.md` 8).

**What is school work is not decided here.** `context/DESIGN.md` did not exist when I wrote this. The project has replaced both fixed defaults for unlisted sites with "context is king". So one small replaceable function answers for each such page, and this file only says what the pot does with its answer.

## The promise in twelve lines

1. One pot of fun minutes for each child each day, shared by every laptop they use. It is theirs alone.
2. **Listed homework never touches it.** Nor does help, which is not even noted.
3. One real minute costs one minute at most, however many games or laptops.
4. It goes down only while the laptop is in use and fun can be seen or heard.
5. The pot is worked out afresh from the minutes played. It is never a running total, so nothing counts twice.
6. **Nobody ever sees less than 0, and nothing is owed tomorrow.**
7. "Give 15" means the child gets 15 more to use, if there is time left today. *(Not agreed: finding 1.)*
8. The same press counts once.
9. Minutes never open fun early, keep it open late, or lift a stop.
10. **Only a parent moves minutes, by name, and only to give.** Taking a gift back is the one exception. Software never does.
11. If somebody else empties the pot in the middle of a game, the child gets two minutes, uncharged.
12. At 04:00 it starts again. Nothing is carried over.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. No parent has agreed it separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

"To accept" means the reviewers suggest living with it, and no parent has agreed yet.

*design n* = `design-v3.md` section n. *policy* = `topics/time-policy.md` ("policy E42" is a case in it). *parent-ux* = `topics/parent-ux.md`. U, V, RG = `TEST-PLAN.md`. G, D = `ACCEPTED-GAPS.md`. NE, NP, NR = `FIX-QUEUE.md`. Names like clock.unsure are in `topics/child-ux-copy.json`.

Alex and Sam are invented parents. Numbers are examples: 60 minutes, fun shuts at 19:00. **The buttons** are "For school" and "Just finding out".

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **"Give 15" can give less than 15, or nothing.** A child can have played more than the day allows: a limit cut in the middle of the day, a gift taken back, two laptops out of touch. Plain adding up then lets the overspend swallow the gift. After 120 minutes on a pot of 60, "Give 15" gives 0. Yet the child reads "You have 15 more minutes" | A gift counts up from what the child sees, which is 0. The overspend known at that moment is written off. Only a gift does this: raising the limit again does not (sums under table 1) | A parent agrees. Builder checks the sum |
| **2** | **"Give minutes back" is often worth nothing.** It is the only cure for homework charged by mistake. But a parent who looks in the evening does so when fun is over, and gifts die at 04:00. `topics/screens-homework.md` puts the minutes on tomorrow. The later review keeps them on today, with a warning (NR17) | Keep one simple rule: they land on the day the parent presses. If fun is over, say so before the tap: "Press this tomorrow, and they can use it." The button already works for earlier days. No minutes in waiting, and no carrying over | A parent |
| **3** | **Two minutes or three?** design 3 says a laptop is in use for two minutes after a touch, and that the fun clock uses the same answer. The study says three (policy M4) | **Two.** design-v3 is later, and one answer means pictures and minutes never disagree | Settled unless a parent objects |
| **4** | **"Give 15, tapped twice, gives 15" (design 11), but "one parent tapping twice means 30. That is deliberate" (parent-ux 6).** | Both, split by what the parent could see. Before the new number shows, two taps are one. After it shows, the page asks, then adds (table 6) | Builder |
| **5** | **If all gaps get one name, false minutes over silence lose their cure.** U62 lets minutes be given back over "No word" and "Not in use", never over "Not pictured". `3-promise.md` 10 rightly says that with one name no gap may have the button, because a button on some would tell them apart. Nobody has said what a parent does then | Plain "Give", in as many presses as it takes. It is rare. Add no other mark to a gap | Follows the choice made in design question 6 |
| **6** | **No limits yet: is that no counting, or 60 minutes?** The study has a built-in 60 (policy O6). The test plan says nothing is shut (U40) | No counting. It is later, and a made-up limit would be a rule no parent chose. A laptop that has not *joined* is another matter: D6 | Settled unless a parent objects |
| **7** | **The laptop cannot tell what was used, and home is away.** The words exist. No source says whether fun opens. A full pot rewards losing the record. An empty one punishes a fault | Use the last total it saved for today. If there is none, keep fun shut, say it is not their fault, and leave homework open. A fault that lasts an evening should be rare: count how often it happens | A parent |
| **8** | **"0 minutes left" while the game still runs.** Rounding down is right (child-ux 4), but the last minute then reads as nothing | "Less than a minute left" | Builder |
| **9** | **Limits for one site or group are in the study's first version** (policy L, G5) **and not in design-v3,** which has "one daily pot" | Leave them out. They bring a second answer to "how long have I got?". List a site as shut if it is trouble | Settled unless a parent objects |

**Still open from others:** a paused floating video (D7), and what happens when the buttons' own minutes run out (design question 14, D3). And whether those are 30 a day (design 5) or 20 (policy M7): 30 is later. The last two belong to the function, and do not change the pot's own rules.

## Already in the queue

Known faults that break these tables, not counted as findings: **NE1**, **NE2** (a clock put forward wipes fun used), **NE3** (a game in a blank tab is free at zero), **NP4**, **NP12** (one wish, two gifts), **NP15** (minutes shown when no limits exist), **NR3**, **NR4** (saved files and typed pages never counted), **NR6** ("fun until" opens fun early), **NR8** (given back twice for two laptops), **NR9** (warnings lost or repeated), **NR12** (a minute lost when the clock is mended), **NC3** (a yes accepted though the page stays shut), **NC10** (one child's minutes kept out of another's: not tested), **NR18** (three sums of time used), `tune/16.md` (the strip says 1 hour with 5 minutes to go), and "Just finding out" then "Finished" (`redteam/6.md`, fix 1).

NE1 to NE3 come first. **Do finding 1 with NR18:** one sum, in one place, used by laptop, server and parent page.

## 1. How much is left?

16 combinations, 7 rows.

| | Minutes set for today | Given today | Used, against set plus given | What is left | Status and source |
|---|---|---|---|---|---|
| **1.1** | no limits in force | any | any | **There is no pot.** Nothing is counted down or shut, and nobody reads a number | WRITTEN: U40. No number: PROPOSED, NP15 |
| **1.2** | 0 | nothing | any | 0. "No play time today", said at first use. Not a blocked site | WRITTEN: policy L2, clock.noplay |
| **1.3** | 0 | something | less | What was given, less what was used. A gift does open a no-fun day, inside fun's hours | DERIVED: policy P9, G1 |
| **1.4** | a number | any | less | Set, plus given, less used | WRITTEN: policy G1, P9 |
| **1.5** | "no limit" | any | any | No minutes run out. The closing time still ends fun. Minutes played are still noted. Giving more would add nothing, so the page says so | WRITTEN: policy L2, E94. The page: MINE |
| **1.6** | 0 | something | as much or more | 0 | DERIVED: policy G6 |
| **1.7** | a number | any | as much or more | **0. Never less on any page, and nothing is owed tomorrow** | WRITTEN: policy G6, O4 |

"Given" is every gift still standing, and minutes given back. Fun's hours are not looked at here: table 5.

**The table is the plain sum from the study.** If a parent agrees finding 1, one thing changes: a gift also carries the overspend known when it was made, so it counts up from 0. That is MINE.

**Sums.** Minutes left at the end.

| What happened, 60 set unless it says so | Plain adding up, as the table | If finding 1 is agreed |
|---|---|---|
| 20 of 60 played, 15 given | 55 | 55 |
| 60 played, 15 given | 15 | 15 |
| 50 played, limit cut to 45 from today, then 15 given | 10 | **15** |
| 60 played on each of two laptops out of touch, then 15 given | 0 | **15** |
| 60 played, 15 given, 5 played, the gift taken back | 0 | 0 |
| The same, then 15 given again | 10 | **15** |
| 50 played, cut to 45, then put back to 60 | 10 | 10 |
| A no-fun day, 15 given, 5 played | 10 | 10 |

- **Minutes given back for today get no write-off.** They undo a charge, so the plain sum is the true one: 65 used of 60, 20 of it homework, leaves 15. The page should show that 15 before the tap. Minutes given back for an earlier day are a gift like any other. MINE.
- The write-off belongs to the gift. If the gift is taken back, both go.
- It covers only the minutes home knows about when the gift is made. Minutes that arrive later still count, so a gift made while a laptop is out of touch may shrink. The parent's page already says a laptop is out of touch. To accept. MINE.

## 2. Does this page ask for a minute?

36 combinations, 11 rows.

| | The page | It is | Does it ask for a minute? | Status and source |
|---|---|---|---|---|
| **2.1** | help | any | **Never.** Not counted, not noted, in any state of the pot | DECIDED |
| **2.2** | bank, sign-in or password | any | No. A play page that merely has a password box on it is judged as the play page it is | PROPOSED: `2-promise.md` L22 to L25 |
| **2.3** | ours, or Chrome's own | any | No | WRITTEN: policy P1, M1. Settings: PROPOSED, `2-promise.md` L28 |
| **2.4** | search or new tab | any | No. So the small games inside Google Search are free | WRITTEN: policy M1. The games: accepted, G36 |
| **2.5** | listed homework | any | **Never,** however long, however late | DECIDED |
| **2.6** | listed fun | on show / hidden, but heard or playing | Yes. Muted or not makes no difference if it is on show or playing | WRITTEN: design 8 |
| **2.7** | listed fun | a paused floating video | **OPEN:** D7. Until a parent answers, yes, but only while somebody is there (table 3) | WRITTEN for the test only: U61 |
| **2.8** | listed fun / other: the function says fun / other: it says "cannot tell" | hidden and silent | No. A paused game behind homework is free | WRITTEN: policy M2, E18 |
| **2.9** | other: the function says fun | on show / hidden, but heard or playing / a paused floating video | Exactly as listed fun, line for line | DERIVED: design 5, 8 |
| **2.10** | other: it says not fun | any | No. If it used the buttons' own minutes, those go down and the pot does not | WRITTEN: design 5 |
| **2.11** | other: it says "cannot tell" | on show / hidden, but heard or playing / a paused floating video | **OPEN.** The function, not the counter, picks the side. The minute is kept as "could not tell", so a parent can find it | Saying "cannot tell": DECIDED. The rest: MINE |

- A blank tab, or a saved game file, is judged as fun, by who opened it or what it is. WRITTEN: U41, V73.
- A play page that has a help site in a frame is judged as itself, and the help part is never looked into. PROPOSED: `2-promise.md` L26.
- **A video playing inside Docs, Slides or Drive is free.** To accept: G37. The study and test A3.5 said it should count. The later review wins, because teachers put videos in Slides.
- A page a parent moves from fun to homework is free from then on. Minutes already used stay used until a parent gives them back. WRITTEN: policy C2.
- No background music rule. A music site is fun like any other until a parent asks. The study has one (policy M2). design-v3 does not. MINE.

## 3. Is the pot going down now?

32 combinations, 9 rows.

| | Laptop | Touched in the last two minutes | The page that asks | Homework is playing a sound or video | The pot | Status and source |
|---|---|---|---|---|---|---|
| **3.1** | locked or lid shut | any | any | any | Nothing. Music left on under a lock costs nothing | WRITTEN: policy M4, E24 |
| **3.2** | unlocked | any | none | any | Nothing | WRITTEN: policy M1 |
| **3.3** | unlocked | any | is heard or playing | any | **Goes down.** A film counts with nobody touching it, even if the child has left the room | WRITTEN: design 3, 8; policy E22 |
| **3.4** | unlocked | yes | is on show, still | any | **Goes down,** beside homework too | WRITTEN: policy M2, E16 |
| **3.5** | unlocked | yes | is a paused floating video | any | **OPEN:** D7. Down, until a parent says otherwise | WRITTEN for the test only: U61 |
| **3.6** | unlocked | no | is on show, still | no | Nothing, once two minutes have passed. Walking away from a still game costs two at most | WRITTEN: design 3. Policy says three: finding 3 |
| **3.7** | unlocked | no | is on show, still | yes | Goes down: the laptop is in use, and fun is on show. Shutting or hiding the fun page stops it | DERIVED: design 3, one answer for both clocks |
| **3.8** | unlocked | no | is a paused floating video | no | Nothing | WRITTEN: U61 |
| **3.9** | unlocked | no | is a paused floating video | yes | **OPEN,** with D7. I suggest nothing: a lesson video is running and the box is not | MINE |

- **The child must be able to see why.** When homework is in front and fun is counting behind it: "A play page is still on. So your play clock is on too. Shut it to stop the clock." WRITTEN: homework.mixed. A help page is never the one named. WRITTEN: V79.
- If Chrome will not say what is on show, fun loses one minute at most, and the parents' page says limits are in trouble. WRITTEN: U49, V80.
- A lid shut in the middle of a game costs one minute at most. WRITTEN: policy E23.

## 4. One minute, more than one page or laptop

9 combinations, 5 rows.

| | This laptop, this minute | Their other laptop, the same minute | The child's pot | Status and source |
|---|---|---|---|---|
| **4.1** | no page asks | nothing asks, or not in use | Nothing | WRITTEN: policy M1 |
| **4.2** | one page asks / several ask | nothing asks, or not in use | One minute. **Two games at once cost one minute,** not two | WRITTEN: policy M2, E17 |
| **4.3** | any | a page asks | One minute, not two. A document here does not make the game there free | WRITTEN: policy O1, E57. Last part: DERIVED |
| **4.4** | no page asks | a page asks, but it is out of touch | Nothing yet. One minute when the other laptop is back, on the day it was played | WRITTEN: policy O1, O4 |
| **4.5** | one page asks / several ask | a page asks, but it is out of touch | One minute here now. Once both are known, still one for that minute | WRITTEN: policy O1, E57 |

- Two children never share a pot. A child who signs in on another child's laptop spends their own. WRITTEN: policy E61.
- Two laptops out of touch can each spend the whole pot. The true total shows afterwards. To accept: G32.
- Parts of a minute on two laptops are added, up to 60 seconds (policy O1). So half a minute on both at once may cost a whole one. Too small to mend. MINE.

## 5. A gift of minutes: can it be used?

12 combinations, 7 rows.

| | Fun's hours now | Fun is stopped by a parent | What the gift does | Status and source |
|---|---|---|---|---|
| **5.1** | not open yet | no / yes, ending before fun shuts | Added, and waits. **It never opens fun early** | WRITTEN: policy G2. Never early: DERIVED, with NR6 decided the same way |
| **5.2** | open, and the gift fits | no | Can be played at once. A shut page offers the way back. The child taps, nothing jumps | WRITTEN: yes.time, end.back |
| **5.3** | open, and the gift fits / open, but it will not all fit | yes, ending before fun shuts | Kept until the stop ends. **Giving does not lift a stop** | WRITTEN: parent-ux 6, rule 6 |
| **5.4** | open, but it will not all fit | no | Before the tap: "10 of these can be used, fun shuts at 19:00", and a button to move the end | WRITTEN: policy G2, E6, E7 |
| **5.5** | shut for today | no | Nothing opens by minutes alone. Never one tap: the page adds "until 19:20" and asks | PROPOSED: `tune/15.md` |
| **5.6** | shut for today | yes, ending before fun shuts | Cannot happen: that stop is over | DERIVED |
| **5.7** | any | yes, until fun shuts or later | Cannot be used today unless the stop is lifted **and** time remains. The page says so before the tap. Never "saved for later" | PROPOSED: `redteam/24.md`, missed 1. Before the tap: MINE |

- "Fun until" is the other half: it moves the end and gives no minutes. DECIDED. If the pot is empty, the page says so and offers both.
- If the laptop is out of touch the page says "waiting". A gift that arrives after 04:00 does nothing, and the parent is told. WRITTEN: design 8, policy E64.
- The child is told who gave, and how many. WRITTEN: yes.time.

## 6. Two presses: one gift or two?

18 combinations, 7 rows.

| | First | Then | How many gifts | Status and source |
|---|---|---|---|---|
| **6.1** | any | the same press, sent again | **One** | WRITTEN: design 11, policy E66 |
| **6.2** | any | same parent, before the page shows the first | **One.** The button is dead until the new number shows | PROPOSED: NP4. Finding 4 |
| **6.3** | any | same parent, after it shows | Asks first: "You gave 15 at 16:42. This would be on top." Then two | Two: WRITTEN, parent-ux 6, rule 4. Asking: PROPOSED, NP4 |
| **6.4** | any | other parent, before their page shows it | One last look at home, then as the next row. In the very same second, two | PROPOSED: `tune/15.md`. Same second: to accept, G44 |
| **6.5** | any | other parent, after it shows | Asks first, naming the other parent. Then two, both names shown | WRITTEN: parent-ux 6, rule 3; policy E68 |
| **6.6** | a gift, no question on that screen | a yes to the child's question | The card says "Alex gave 15 at 16:42" and asks. Then two | DERIVED: parent-ux 6, rule 3 |
| **6.7** | a gift, with the question on that screen / a yes to the question | a yes to the child's question | **One.** The question is already answered. "Alex has already given 15. Nothing was added." | WRITTEN: policy E67, parent-ux 6, rules 1 and 5 |

A gift answers the question on *that* screen, because then the parent has seen it. It does not answer one they have not seen. PROPOSED: `tune/15.md`.

## 7. A gift is taken back

12 combinations, 5 rows.

| | The gift was for | Left in the pot, before | A fun page is on show or heard | Taking it back | Status and source |
|---|---|---|---|---|---|
| **7.1** | a day that has ended | any | any | Not offered. That gift is over | PROPOSED: NP10 |
| **7.2** | today | more than the gift | any | The number drops by the gift. Play goes on | WRITTEN: policy G6 |
| **7.3** | today | some, but no more than the gift | yes | 0, then two minutes, uncharged, then fun shuts | WRITTEN: policy G6, F2, E70 |
| **7.4** | today | some, but no more than the gift | no | 0 at once. No two minutes to collect later | WRITTEN: policy F2, E86 |
| **7.5** | today | none | any | Stays 0. **Minutes already played are never asked for,** today or tomorrow | DERIVED: policy G6, O4 |

- Either parent may take back either's gift. The child gets one line, once, saying so. WRITTEN: U67. The line should name who did it. MINE.
- parent-ux 6 has a three-minute warning here. The study and the later files say two minutes. I used two.
- Taking back the same gift twice counts once. PROPOSED: `redteam/24.md` 6.

## 8. "Give minutes back"

For real homework that used fun time. Pressing it *is* the parent's answer, so nobody need say "Yes, school" first.

36 combinations, 7 rows.

| | The stretch | Already given back | When | "Give minutes back" | Status and source |
|---|---|---|---|---|---|
| **8.1** | no picture and no reason | any | any | **No button, ever,** and no word that minutes were used there. It could point at a help visit | WRITTEN: U62. No word of minutes: `3-promise.md` 10 |
| **8.2** | used nothing | any | any | No button. There is nothing to give | DERIVED |
| **8.3** | used the buttons' own minutes | any | any | Those minutes go back to the buttons, not into the pot. Leave to the function | WRITTEN: `topics/screens-homework.md`. Not settled since |
| **8.4** | used fun minutes | all | any | Nothing more: "Already given back, by Sam" | PROPOSED: `redteam/24.md` 8 |
| **8.5** | used fun minutes | none / some | today, and fun can still be played | What the stretch really took from the pot, less any already given back. **Counted once, even if two laptops were in use.** Never more | WRITTEN: `topics/screens-homework.md`. Two laptops: PROPOSED, NR8 |
| **8.6** | used fun minutes | none / some | today, but fun is over | **OPEN: finding 2.** It would vanish at 04:00. The page must say so before the tap | PROPOSED: NR17 |
| **8.7** | used fun minutes | none / some | an earlier day | Added to **today's** pot, as table 5. That day's record stays, with "given back by Sam" beside it | PROPOSED: NR17. The record: MINE |

- **"No word" and "Not in use" are not the stretch in row 8.1,** while gaps have separate names. If minutes were counted over such a silence, they count as "used fun minutes" here. WRITTEN: U62. With one name for every gap, all gaps are row 8.1: finding 5.
- If the parents differ, the kinder answer stands, so one parent's "give back" is enough. WRITTEN: design 5.
- "Yes, school" alone moves nothing on listed or free pages. Where fun minutes were used, offer both in one tap, showing the number first. MINE.
- It is offered for as long as the pictures of that day are kept, so 7 days as suggested. WRITTEN: `topics/screens-homework.md`.

## 9. The pot is empty

What shuts, and how, is `13-promise.md` 11. This is only whether the child gets two more minutes.

8 combinations, 5 rows.

| | Why there is none left | A fun page is on show or heard | What must happen | Status and source |
|---|---|---|---|---|
| **9.1** | played down to it | yes | Shuts at zero. They were warned at 10 and 3, so there are no extra minutes | WRITTEN: design 8, policy W1 |
| **9.2** | changed from outside | yes | **Two minutes, uncharged, once.** Then it shuts. "Outside" is: limits cut from today, a gift taken back, or their other laptop's minutes arriving | WRITTEN: policy F2, E62, E70, E91 |
| **9.3** | the child pressed "Finished", or moved to a page that costs | yes | Covered at once. **A child's own tap never buys two minutes** | WRITTEN: U44, V75. Moving on: PROPOSED, `redteam/6.md` |
| **9.4** | a fun page opened with none left | any | Straight to the closed page. No notice to collect | WRITTEN: policy E86 |
| **9.5** | played down to it / changed from outside / the child pressed "Finished", or moved to a page that costs | no | Nothing is said now. The next fun page meets the closed page | DERIVED: policy F2, F3 |

- **Only fun shuts.** The half-typed sentence beside it survives. WRITTEN: design 11.
- "Stop now" is not an empty pot. It shuts at once, with no two minutes, and the minutes stay in the pot. "In 5 minutes" is the gentler button. WRITTEN: policy E85, E89.
- The two minutes are given once for each change from outside, never stacked. DERIVED: policy F2.
- The closed page never says "you used it all". Somebody may have cut it. PROPOSED: `redteam/13.md`.
- It offers homework and asking. Help is one press away. WRITTEN: end.time.

## 10. Warnings

"The nearest end" is the pot, the closing time or a stop, whichever is first.

9 combinations, 4 rows.

| | Time to the nearest end | What has just happened | The child is told | Status and source |
|---|---|---|---|---|
| **10.1** | over 10 | any | Nothing. If minutes were added, both warnings are ready again | WRITTEN: policy W1, W3 |
| **10.2** | over 3, up to 10 / 3 or less | time ran down to it | One message at 10 and one at 3 | WRITTEN: design 8, policy E78 |
| **10.3** | over 3, up to 10 / 3 or less | a fun page opened, or came back | One message with the true figure, if that warning has not been given. Leaving for homework and coming back repeats nothing | WRITTEN: policy W2, E79, E88 |
| **10.4** | over 3, up to 10 / 3 or less | minutes were added | Who gave them, how many, and the new true figure, in one message. Those still ahead come as usual | Resetting: WRITTEN, policy W3. One message: DERIVED, W2 |

- While the pot is not going down, nothing is said about it. WRITTEN: child-ux 4. If fun is heard behind homework the pot is going down, so the warning comes and names that tab. WRITTEN: U60, V79.
- The number on the strip is the nearest end too: at 18:55 it says 5, not 60. WRITTEN: policy E3. Being mended: `tune/16.md`.
- Whole minutes, rounded down, the same on the child's page and the parents'. WRITTEN: child-ux 4. The same on both: DERIVED, RG4.

## 11. What if the laptop does not know?

8 combinations, 4 rows.

| | The laptop has limits | It knows what was used today | Home | What must happen | Status and source |
|---|---|---|---|---|---|
| **11.1** | yes | yes | any | Goes on by itself. The saved limits never run out | WRITTEN: design 8, policy O3 |
| **11.2** | yes | no | answers | Home's total for the child is used before fun opens. **Losing the laptop's copy never refills the pot** | WRITTEN: V21, V86, policy O2 |
| **11.3** | yes | no | away | **OPEN: finding 7.** "We can not see your time. This is not your fault." No made-up number | The words WRITTEN: clock.unsure |
| **11.4** | no | any | any | No pot (row 1.1). If it **had** limits and lost them, see `7-promise.md` 12 | WRITTEN: U40. The study said 60 minutes: finding 6 |


## 12. What must never change the pot

| This | What must be true | Status and source |
|---|---|---|
| Our program stops for a moment, or the laptop restarts | Goes on from what was saved. Nothing doubled, one minute at most in doubt | WRITTEN: policy E25 |
| The same minutes arrive twice, late or out of order | The same total | WRITTEN: policy E59 |
| Saving fails on a full laptop | Time still counts, and is saved when it can be | WRITTEN: U48 |
| The child is removed and joined again | Used time is unchanged | WRITTEN: V21 |
| Home is rebuilt empty | The laptop's own total holds, and goes home again | WRITTEN: V86 |
| The clock or time zone is changed | `13-promise.md` 2 and 9 | |
| An update | The same total, the same limits | DERIVED: policy M6 |
| An undo to 0.1 | Nothing counts. The parents' page says so, and shows no "fun left" | WRITTEN: V91, G41 |
| Pictures turned off, failed or deleted | Nothing. The pot has its own record | PROPOSED: `4-promise.md` 9 |
| **A guess by the software about time already spent** | **It moves nothing, ever.** The replaceable function speaks before a minute is counted, not after | DECIDED. The second part: DERIVED |
| A child asking for help | Nothing. It costs nothing and is not in any total | DECIDED |
| "For school" pressed and later doubted | Nothing is taken. Talk instead | WRITTEN: design 5. No taking in the first version |
| A press of ours by the child, such as "Finish my go" | Not in the first version | PROPOSED: `TUNE-QUEUE.md` B7 |
| Homework done, chores, being good | Earns nothing. The pot is not a reward | PROPOSED: `chores-and-rewards/PLAN.md` |

## 13. At 04:00

| Left over | What becomes of it | Status and source |
|---|---|---|
| Minutes not used | Gone. No carrying over | WRITTEN: policy R, E3 |
| A gift, or minutes given back, not used | Gone | WRITTEN: policy G1, E69 |
| Too much used | Written on that day. **Nothing is taken from the new one** | WRITTEN: policy O4, E58 |
| The buttons' own minutes | Start again with the pot. They do not add to it | DERIVED: design 5, "a day" |
| "Stop fun" | Over, at the latest now | WRITTEN: policy P4, E11 |
| A question about time nobody answered | Over. "Nobody answered, and nobody said no" | WRITTEN: U47 |
| Minutes from yesterday that arrive today | Go to yesterday. Today's number does not move | WRITTEN: policy E27, O1 |

---

## Tests

Rows that already cover part of this: U40 to U49, U61, U62, U65, U67, V70, V73, V75, V78 to V80, V85 to V87, V91, B8, B10, RG1, RG2, RG7. **I found no row in `TEST-PLAN.md` for these.** All use a made-up child. PT1 to PT3 matter most.

| | Do | Pass |
|---|---|---|
| **PT1** | The 8 sums under table 1, asked of the laptop, the server and the parents' page | The same column from all three: the right-hand one if finding 1 is agreed, the plain one if not |
| **PT2** | Tables 2 and 3 in one loop: 68 cases, with the function replaced by a stand-in for each of its answers. Leave out the rows marked OPEN | Each fits its row. Swapping the stand-in changes only the last three kinds of page |
| **PT3** | A whole evening of listed homework, with the pot at 60, at 1 and at 0, a lesson video playing, on two laptops | The pot does not move. Nothing shuts, unless a parent set a time for homework |
| **PT4** | Charge 20 minutes on one stretch with both laptops in use. Give back 5, then all, then again. With a second stretch, press at 19:30 but stop at the warning, and press again the next day | 5, then 15, then "Already given back". The warning comes before anything is sent. Next day, that day's pot goes up |
| **PT5** | Table 6 with two pages, each reply held back and then lost | As the table, 18 times |
| **PT6** | Take back a gift with 40, 10 and 0 left, with the game on show and then hidden | Table 7. Two minutes only where it says so |
| **PT7** | A gift during a stop that outlasts fun. A gift at 08:00 on a school day. One at 19:05 | Nothing opens. Each time the page said so before the tap |
| **PT8** | Finding 5: a day with "No word", and one with a help stand-in, both with minutes counted near them. One name for gaps, then two | A second person cannot tell the help gap from any other by looking for a button |
| **PT9** | Play to the last second | "Less than a minute left", never "0 minutes" while the game runs |
| **PT10** | Stand-in clock. At 03:59 leave minutes and a gift unused, on a second day leave 20 too many used. At 04:01 a late minute from the day before arrives | Each new day starts with its own number only. The late minute is on the day it was played |
| **PT11** | Real Chromebook: ten minutes each by a wall clock of a game, a silent film, homework with a game behind it, and the lid shut | 10, 10, 0 and at most 1. Within one minute each |

## Not worth building

- **Carrying minutes over, or earning them.** It makes an evening off into something to spend, and rewards leaving a document open.
- **A limit for each site or group.** Finding 9.
- **Sharing the pot out between two laptops.** It strands minutes on a shut lid. The most a child can gain is one extra pot, away from home, and it shows.
- **Taking minutes for a false "For school".** Listing the site as fun does more, and nobody is punished for asking.
- **One pot for all the children.** One child could empty another's.
- **A graph, a score, or a total beside another child's.**

## Questions for a parent

1. **"Give 15" always means 15 more, even if they had already gone over?** Suggested: yes. (Finding 1)
2. **Minutes given back after fun has shut are lost at 04:00. Is it enough that the page tells you to press it tomorrow?** Suggested: yes. (Finding 2)
3. **A paused video in its little box, while they do homework: does it use fun time?** I suggest not. Today's plan says yes. (D7)
4. If a fault hides how much was used while home is away, should fun wait? Suggested: yes, with homework open. (Finding 7)
5. The numbers for each child: design question 11.

## How far to trust this

- **Strong:** what costs, one minute at most, nothing owed, and the empty pot. The study tried its cases in a small model, and design-v3 agrees.
- **Fair:** tables 5 to 7. They join rules from the study, the parent design and two reviews.
- **Weak:** table 8 and rows marked MINE. "Give minutes back" has one line in design-v3, and the papers behind it disagree.
- **Unproven on a real Chromebook:** all of it, above all whether a silent film, a covered window or a split screen is reported properly.
- When `context/DESIGN.md` arrives, only the last three kinds of page in table 2, and the third row of table 8, should need another look.
- No child has read any of these words.
