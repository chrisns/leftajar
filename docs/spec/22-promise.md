# Two laptops at once. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md`, the time study, the reviews and the other promise files. **No product code was opened, and nothing was run on a laptop.** Some reviews and fix-queue rows that I read quote code. Where one says only what the code does, it is not taken as a promise.

**Where this sits.** 0.1 has two laptops only as two strips of pictures (tables 7 to 10). Time, questions and orders are 0.2.

**How complete:** 138 combinations in ten tables, folded into 70 rows. A script checked that each combination fits exactly one row. This shows no gap or overlap inside a table. It does not show that the answers are right, or that no table is missing. Some answers are my own guess. Table 11 is a list.

**Not repeated here:** how one laptop decides a page asks for a minute (`15-promise.md` 2 and 3), how orders and questions travel (`4-promise.md` 10 and 11), the parents' front card for two laptops (`12-promise.md` 9, 11 and 12), joining and cutting off (`6-promise.md` 13), how warnings look (`17-promise.md`).

**What is school work is not decided here.** One small replaceable function answers for each page on no list. Two laptops change only what that judgement must be shown (finding 5).

## The promise in ten lines

1. **One child, one pot,** however many laptops. One real minute costs one minute at most.
2. Homework on either laptop never uses free time itself.
3. The child can see why the clock is running, even when the reason is on the other laptop.
4. A help page on either laptop is never counted, pictured, named or interrupted.
5. A gift, a stop and an answer are for the child. They reach every laptop. A gift counts once.
6. A page says "done" only when every laptop has it, and says plainly which has not.
7. One wish, one question, one answer, whichever laptop it was pressed on.
8. Out of touch never locks homework. It may mean two lots of fun, shown afterwards and never taken back.
9. Each laptop keeps its own pictures and its own gaps. A missing or late one is never blamed on anyone.
10. Nothing guesses who is sitting there.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. Not separately agreed |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **PROVEN** | A review says it read it in our code. I did not check |
| **DOCUMENTED** | A vendor page says it |

*design n* = `design-v3.md` section n. *policy* = `topics/time-policy.md`. U, V and E numbers are test or case rows. G = `ACCEPTED-GAPS.md`. **A and B** are one child's two laptops. Juniper is an invented child.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **A video left playing on the other laptop eats fun time while the child does homework.** Each rule is right alone: sound or video counts as use, and a home sum over both laptops. Together a child can lose an evening's fun to a lid left open | Keep counting it, or two laptops give free video. But **tell the child**, on the list read aloud and on the laptop in their hands: "A video on your other laptop still uses your time. Shut its lid." | Project |
| **2** | **The words for this exist only for one laptop.** "Shut it to stop the clock" (homework.mixed) is no help when "it" is in another room, and B learns of A only through home | A second line for the other laptop (table 2). It says "play", never which site | Builder |
| **3** | **The same wish can be pressed on both** before either has heard from home. "You have asked already" is promised on one laptop only | Home folds them into one card. A press made before that laptop heard the answer is not a new question | Builder |
| **4** | **"Stop" may reach the idle laptop and miss the one in use.** "On one laptop, not on every one yet" sounds mostly done | For stop, add "go and look" whenever any laptop is silent (table 6) | Builder |
| **5** | **Context is split across two strips.** A child may write on A from a video on B. A strip of one laptop alone misleads whoever judges, person or software | Anything that shows or weighs "before and after", a "For school" claim, a call for help, Keep, takes **both laptops' minutes for that child** | Builder |
| **6** | **Test V87 expects "the page says two laptops".** `redteam/4.md`'s judge dropped the line "In use on two laptops at once" | No new line. V87 should expect only "On one laptop, not on every one yet". The two strips already show it | Builder |
| **7** | **It has not been agreed that away from home two laptops can mean two lots of fun** (G32) | Accept. Say it in the parents' help text | Project |

## 1. Does this minute come off the pot? (0.2)

Both laptops joined to the same child. "A" and "B" are only labels. Each laptop answers for itself first, by `15-promise.md` 3; this table joins the two.

32 combinations, 7 rows.

| | Laptop A, this minute | Laptop B, the same minute | Home hears both | What must happen | Status and source |
|---|---|---|---|---|---|
| **1.1** | fun, someone there / fun left playing, nobody there | fun, someone there / fun left playing, nobody there | yes | **One minute, not two.** Charged once | WRITTEN: policy M2, O1, E57 |
| **1.2** | fun, someone there / fun left playing, nobody there | fun, someone there / fun left playing, nobody there | not yet | Each laptop counts its own minute. Home adds them when it hears and stops at one. Until then each shows too much left | WRITTEN: policy O1, O4 |
| **1.3** | fun, someone there | no fun page / not in use | any | One minute. If home has not heard yet, it is counted on the day it was played | WRITTEN: policy O1, M2 |
| **1.4** | no fun page / not in use | fun, someone there | any | The same | The same |
| **1.5** | fun left playing, nobody there | no fun page / not in use | any | **One minute. A video left playing on A costs time while they write on B,** or while they have left both. Finding 1 | DERIVED: design 3 (sound or video is use) and design 8 (muted or not) |
| **1.6** | no fun page / not in use | fun left playing, nobody there | any | The same | The same |
| **1.7** | no fun page / not in use | no fun page / not in use | any | Nothing | WRITTEN: policy M1 |

- A shut lid or a locked screen is "not in use", whatever was playing on it. WRITTEN: design 3, policy M4.
- "Nobody there" means no key or touch for two minutes with sound or video still going. Policy M4 says three; design-v3 wins.
- Help on either laptop costs nothing and is noted nowhere. It does not stop the other laptop counting. DECIDED, policy M1.
- Listed homework on one does not make fun on the other free. It never adds to it either. DERIVED: policy O1.
- Parts of a minute are added, up to 60 seconds, so half a minute on both may cost a whole one. To accept (`15-promise.md` 4).

## 2. What the child on B can see while A is using the pot (0.2)

The child is working on B. Something on A is counting.

16 combinations, 6 rows.

| | B is showing | A is counting | B has heard about A | What must happen | Status and source |
|---|---|---|---|---|---|
| **2.1** | homework or a neutral page | yes | yes | **Say where the clock is going.** "Play is still on, on your other laptop. Shut it there to stop the clock." Never "shut it" alone: there is nothing on B to shut. Never which site. Finding 2 | MINE. The same-laptop line is WRITTEN: homework.mixed |
| **2.2** | homework or a neutral page | yes | no | Nothing can be said. When B hears, the figure drops and the same line shows if A is still counting | DERIVED: policy O3, O4 |
| **2.3** | its own fun page | yes | yes | The ordinary clock. It falls by one a minute, not two. No line needed | DERIVED: policy O1 |
| **2.4** | its own fun page | yes | no | The ordinary clock. When A's minutes arrive it may jump down. Table 3 | DERIVED: policy O4 |
| **2.5** | help / nothing: not in use | yes | any | Nothing. **A help page is never covered, interrupted or told about play** | DECIDED; V76, V79 |
| **2.6** | any | no | any | The usual words for B's own page. Nothing about A | DERIVED |

- "Heard" means home has passed on A's minutes. How fast is not promised: GUESS, within two minutes.
- The line says only "play". It never names a page, so it cannot show what someone else did with a shared account.

## 3. A's minutes arrive and B's time changes (0.2)

16 combinations, 7 rows.

| | A fun page on B is showing or heard | Left after A's minutes are counted | It moved by two minutes or more | What must happen | Status and source |
|---|---|---|---|---|---|
| **3.1** | yes | none | any | **Two minutes on B, uncharged, once, then shut.** "Fun ends in 2 minutes. Save now." No name | WRITTEN: policy F2, E62 |
| **3.2** | yes | under 2 | any | The same two minutes | MINE, `17-promise.md` 5.6 |
| **3.3** | yes | 2 to 10 | yes | One message with the true figure | DERIVED: policy W1. Two or more: `17-promise.md` finding 5 |
| **3.4** | yes | 2 to 10 | no | No message. The number is corrected | PROPOSED: `17-promise.md` finding 5 |
| **3.5** | yes | over 10 | any | Nothing. The number is simply right | MINE: `17-promise.md` 5.11 |
| **3.6** | no | none | any | No message and no two minutes to collect later. The next fun page is shut | WRITTEN: policy F2, E86 |
| **3.7** | no | under 2 / 2 to 10 / over 10 | any | No message. The clock on B is right at once | WRITTEN: policy F2 |

- If both laptops have fun on show when the pot empties, each shuts. Neither gets a second two minutes by moving to the other. DERIVED: policy E86.
- Each warning mark is said once on each laptop showing fun, never once for each batch of minutes that arrives. PROPOSED: test WT5.

## 4. Offline: how much fun can two laptops give? (0.2)

From the last moment both knew the same figure, "N left".

8 combinations, 5 rows.

| | A reaches home | B reaches home | N | What must happen | Status and source |
|---|---|---|---|---|---|
| **4.1** | yes | yes | some | N between them | WRITTEN: policy E56 |
| **4.2** | yes | no | some | **Up to N on each.** Shown to parents afterwards, never taken back from tomorrow | WRITTEN: policy O4, E58. To accept: G32 |
| **4.3** | no | yes | some | The same | The same |
| **4.4** | no | no | some | Up to N on each, including a whole fresh day each if neither has heard since 04:00 | PROVEN by reading, not run: `redteam/14.md` |
| **4.5** | any | any | none | No fun on either that day. Being offline never adds minutes and never locks homework | WRITTEN: policy O3 |

- Do not lend each laptop a slice of the pot. It strands minutes on a shut lid. WRITTEN: policy O, "not worth it".

## 5. A question pressed on B when one was asked on A (0.2)

The same thing: time, or the same site.

16 combinations, 12 rows.

| | The first question, at home | B has heard of it | B reaches home | What must happen | Status and source |
|---|---|---|---|---|---|
| **5.1** | not there yet, A is offline | no | yes | B's is the first home sees. It is sent. When A's arrives, home folds it into this one: **one card, one answer** | MINE. Finding 3 |
| **5.2** | not there yet, A is offline | no | no | "Not sent yet. You can go and ask." Both may arrive later. One card | WRITTEN: ask.offline. One card: MINE |
| **5.3** | not there yet, A is offline | yes | any | Cannot happen: B cannot have heard of a question home has not got |   |
| **5.4** | waiting | yes | any | "You have asked already." No second card | WRITTEN: ask.already. Across laptops: DERIVED, one wish one question |
| **5.5** | waiting | no | yes | B sends it. Home already has one: no second card, and B is told "You have asked already" | PROPOSED: `20-promise.md`, one wish one question |
| **5.6** | waiting | no | no | "Not sent yet." When it arrives it joins the waiting one, or takes that one's answer | MINE |
| **5.7** | answered yes | yes | any | B shows the yes. A later press is a new question: they have the minutes or the site already, and are asking for more | DERIVED: `4-promise.md` 10.6 |
| **5.8** | answered yes | no | yes | Home sends the yes back. **A press made before B heard the answer is not a second wish.** No new card unless they press again after reading it | MINE. Finding 3 |
| **5.9** | answered yes | no | no | "Not sent yet." On arrival, the same: the yes is shown, no new card | MINE |
| **5.10** | answered no | yes | any | As asking again after a no (`20-promise.md` table 2), whichever laptop | PROPOSED |
| **5.11** | answered no | no | yes | B is shown the no, with the name. No new card from that press | MINE |
| **5.12** | answered no | no | no | "Not sent yet." On arrival, the no is shown | MINE |

- A yes is a yes on both laptops. Minutes go to the one pot, **once**. A site opens on each. WRITTEN: policy O1, E66.
- The answer pops up on whichever laptop is in use, and at most once on each. MINE.
- The five waiting site questions are five for the child, not five a laptop. MINE.

## 6. A parent presses "Give 15", "Stop", "Open for today" or "Fun until" (0.2)

The order is for the child, so it goes to every laptop. The parent does not know which one is in their hands.

16 combinations, 10 rows.

| | What was pressed | A | B | The order's own end has passed | What must happen | Status and source |
|---|---|---|---|---|---|---|
| **6.1** | any | has heard | has heard | any | "On the laptop, 17:04". Only now may it look done | WRITTEN: design 8, U51 |
| **6.2** | give / open / fun until | has heard | not yet | no | "On one laptop, not on every one yet." The gift is one gift in one pot: B does not add another 15 when it hears | WRITTEN: U51, V87, policy E66 |
| **6.3** | give / open / fun until | not yet | has heard | no | The same | The same |
| **6.4** | stop fun | has heard | not yet | no | "On one laptop, not on every one yet. If Juniper is using the other, go and look." **The silent one may be the one in use.** Finding 4 | MINE, from parent-ux 4 and U51 |
| **6.5** | stop fun | not yet | has heard | no | The same | The same |
| **6.6** | give / open / fun until | not yet | not yet | no | "Not on the laptop yet", and when each was last heard from | WRITTEN: U51, parent-ux 4 |
| **6.7** | stop fun | not yet | not yet | no | "Not confirmed. If Juniper is using one, you may need to go and look" | WRITTEN: parent-ux 4 |
| **6.8** | any | has heard | not yet | yes | "On one laptop." The other never heard and **does nothing** when it does. The waiting line goes, so it does not stand for ever on a laptop nobody opens | PROPOSED: `18.md`, `redteam/4.md` row 11 |
| **6.9** | any | not yet | has heard | yes | The same | The same |
| **6.10** | any | not yet | not yet | yes | "Too late, the laptop never heard" | WRITTEN: policy E64. Words PROPOSED: `4-promise.md` 11.3 |

- **Stop stops both.** A child cannot move to the other laptop to get round it, once it has heard. DERIVED: policy O1.
- New limits have no end. Each laptop takes them when it next hears, and the page says which has not. WRITTEN: `4-promise.md` 11.4.
- A warning that stands for weeks because one laptop is in a drawer is soon ignored. After two days silent, say "Blue laptop has not been heard from" instead. MINE.

## 7. The same minute, on two pictures

Two laptops in use in one minute make two records. Neither is merged, dropped or preferred.

16 combinations, 7 rows.

| | A's minute | B's minute | What must happen | Status and source |
|---|---|---|---|---|
| **7.1** | a picture | a picture | Both pictures, each under its laptop's name, at the same time of day | PROPOSED: `redteam/9.md`; `3-promise.md` 7 |
| **7.2** | a picture | a gap, any cause / not in use | A's picture. B's strip shows its own gap or "Not in use", worded as always. **A gap beside a picture is not explained and not marked** | DERIVED: design 3 |
| **7.3** | a gap, any cause / not in use | a picture | The same, the other way | The same |
| **7.4** | a gap, any cause / not in use | a gap, any cause / not in use | Each strip says its own. Never "nothing on either" | DERIVED: `3-promise.md` 7 |
| **7.5** | not arrived yet | a picture / a gap, any cause / not in use | B as above. **A shows as still to come, never as a gap** | DERIVED: `3-promise.md` 7 |
| **7.6** | a picture / a gap, any cause / not in use | not arrived yet | The same, the other way | The same |
| **7.7** | not arrived yet | not arrived yet | Nothing yet for that minute, and when each was last heard from | DERIVED |

- The front card takes the newest picture from either (`12-promise.md` 9).
- "Time on the laptop" counts a minute once, not once a laptop. MINE.
- **A picture on an untouched laptop with a video playing is not proof somebody was there.** Two at once is not proof of two people. PROPOSED to say so in the parents' help text.

## 8. What the child sees in My pictures

Opened on A.

4 combinations, 3 rows.

| | A reaches home | B's pictures for that day | What must happen | Status and source |
|---|---|---|---|---|
| **8.1** | yes | all home | Both laptops' pictures, the same day a parent sees, and who looked | WRITTEN: design 6 |
| **8.2** | yes | some still on B | What home has. B's unsent minutes are not drawn as gaps. A line: "Your other laptop has not sent everything yet" | DERIVED: design 6. The line: MINE |
| **8.3** | no | any | Only what waits on A, and "home did not answer". Nothing about B, and no empty hours | PROPOSED: `3-promise.md` 7 |

- Only that child's own. Another child signed in to their own account on the same laptop sees none of it. WRITTEN: screens-child 5.
- Somebody at an open laptop sees **both** laptops' pictures, not just that one's. My pictures has no second lock. To accept (`redteam/4.md` row 8).

## 9. Is B really part of it?

A is joined and up to date. The same child uses B.

8 combinations, 7 rows.

| | B | Limits are on (0.2) | What must happen | Status and source |
|---|---|---|---|---|
| **9.1** | joined, same version | yes | One pot, one set of limits, over both | WRITTEN: policy O1 |
| **9.2** | joined, same version | no | Pictures from both. No pot | WRITTEN: design 3 |
| **9.3** | joined, older 0.1 | yes | **Pictures but no limits on B, and its fun is not counted on A.** The page says which laptop. Update it | PROPOSED: `7-promise.md`, `12-promise.md` 11.1 |
| **9.4** | joined, older 0.1 | no | Pictures from both | DERIVED |
| **9.5** | never joined for this child | yes | **No pictures, no limits and no count on B,** and nothing tells home. With `mustJoin`, fun on B is shut and help and homework open | PROVEN by reading: `redteam/4.md` C. `mustJoin`: PROPOSED, U40 |
| **9.6** | never joined for this child | no | No pictures on B and nothing tells home. A "hello" would | The same |
| **9.7** | cut off by a parent | any | B stops sending and gets no orders. A carries on unchanged | PROPOSED: U63, `6-promise.md` |

- Join each child on each laptop they use. WRITTEN as advice: `6-promise.md` 13.
- For a family still on Family Link, its daily limit counts **each laptop separately** (DOCUMENTED: https://support.google.com/families/answer/7103340?hl=en-GB, as read on 22 December 2026 in `redteam/4.md`; not opened again).

## 10. Two children, two laptops, at once

Who is signed in decides everything. Nothing here can know who is holding it.

6 combinations, 6 rows.

| | Accounts in use | The child has joined there | What must happen | Status and source |
|---|---|---|---|---|
| **10.1** | each child their own | yes | Two pots, two strips, two cards. Nothing crosses, whichever laptop each took | WRITTEN: policy E61 |
| **10.2** | each child their own | no | Table 9, row 3, for that laptop | The same |
| **10.3** | one child on both, the other child holding one | yes | **Both filed as one child and one pot pays once.** Pictures show the account, not the hands. No software line accuses anyone. Ask before blaming | To accept: G14, G32 |
| **10.4** | one child on both, the other child holding one | no | The laptop that never joined is silent, as in table 9 | PROVEN by reading: `redteam/4.md` |
| **10.5** | two children on one account, one laptop | yes | Not "two laptops": one laptop, one account. Listed so nobody builds a guess about it | To accept: G14 |
| **10.6** | two children on one account, one laptop | no | Table 9, row 3 | The same |

- Each child's password or PIN is not known to the other. WRITTEN: G32.

## 11. Things done on one laptop that concern both

Not a full set of combinations. Each is one child's.

| | Done | What must be true of the other laptop | Status and source |
|---|---|---|---|
| **11.1** | "For school" pressed (0.2) | The 30 minutes a day are the child's, not each laptop's. Out of touch, each may give its own 30: accept with G32. Whether the press covers the same page on the other is **OPEN**, and belongs to the homework design | Allowance WRITTEN: design 5. Per child: DERIVED |
| **11.2** | A parent gives minutes back | Counted over both. Twenty played on two at once can give back 20 at most | PROPOSED: NR8 |
| **11.3** | "Yes, school" or a site added to the list | Holds on both, once each has heard | DERIVED: policy O1 |
| **11.4** | A parent shuts one document by its own address (0.2) | Shut on both, once each has heard. **The one out of touch still opens it until then,** and the page says which has not heard | Shutting one DECIDED (`18-promise.md` 9.3). The wait: `4-promise.md` 11.4 |
| **11.5** | "Someone was horrible to me" | **One call,** sent once. The held stretch takes both laptops' pictures, including any that arrive later. The words may be on the other one | PROPOSED: `4-promise.md` 13. Both laptops: MINE |
| **11.6** | Keep this | The same stretch on the other laptop is shown beside it and kept with it | MINE |
| **11.7** | Lock this away | It acts on the chosen picture. **Tell the parent at once if the other laptop has pictures for the same minutes,** as the same thing may be in them. Do not open them for the parent | MINE. Check against `5-promise.md` |
| **11.8** | One laptop's clock is wrong | Its minutes must never move, shrink or wipe what the other counted | DERIVED: policy T4, T5. Known faults NE1, NE2 |
| **11.9** | An update lands on one first | Each is judged by itself. Home must understand both | WRITTEN: `7-promise.md` 12 |

## What the child must be told

Add to the list read aloud, only when true of that version:

- "If you use two laptops, we see pictures from both." (0.1)
- "There is one play clock for both. A video left on still uses it." (0.2)
- "If you leave a laptop open, someone else can see your pictures from both, and what they do counts as yours."

PROPOSED for the last (`redteam/4.md`). The first two are MINE.

## Tests to add

| | Test | Expect | Version |
|---|---|---|---|
| **TL1** | 30 minutes of pot. Video playing untouched on A, a document being typed on B, both in touch, 10 minutes | Pot falls by 10. B says play is on, on the other laptop. No site named | 0.2 |
| **TL2** | The same with a help page on B | B shows nothing about time. The server and both laptops hold nothing about the help page | 0.2 |
| **TL3** | Press "more time" on A offline, then on B offline. Connect both | One card, one answer, one gift | 0.2 |
| **TL4** | Parent says yes. B, which has not heard, presses again. Connect | No new card. The yes shows | 0.2 |
| **TL5** | "Stop now" with A in touch and idle, B out of touch and playing | "On one laptop" and "go and look" | 0.2 |
| **TL6** | Call for help on A while B holds pictures of the same minutes, offline. Connect B a day later | B's pictures for that stretch are held too | step 2 |
| **TL7** | My pictures on A while B holds unsent minutes | No gaps drawn for them, and the line about the other laptop | 0.1 |

Already planned and not repeated: U51, U63, V87, E56 to E62.

## Not worth building

- **Lending each laptop a slice of the pot.** It strands minutes on a shut lid.
- **Signing the other laptop out automatically.** It could cut off homework, and is untested.
- **"Who is this?" prompts, or any mark saying two people.**
- **A line "In use on two laptops at once".** The strips show it.
- **Syncing the two laptops directly, or faster than once a minute.**

## Questions for a parent

1. Should a video left on the other laptop use fun time? (Suggested: yes, and tell them.)
2. Is it acceptable that away from home two laptops can mean two lots of fun? (Suggested: yes.)
3. Might a child use more than one laptop? If so, join that child on each.

## How far to trust this

- Tables 1, 4 and 9 rest mostly on the time study and reviews. Tables 2, 5, 7, 8 and 11 lean on my own guesses.
- Nothing has run on two real laptops. How quickly one hears of the other is a GUESS.
- "In use" differs between sources: two minutes (design 3) or three (policy M4). I used two.
