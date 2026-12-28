# Warnings and running out. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened. Nothing was run on a laptop or server.** Some reviews quote code, and `tune/13.md`, `16.md` and `17.md` hold patches that I saw. Where one says only "this is what the code does", it was not taken as a promise. I have not checked whether the product does any of this.

**All of this is 0.2.** Version 0.1 limits nothing, so it warns about nothing.

**How complete it is:** 178 combinations in 9 tables, folded into 61 rows. A script checked that each combination fits exactly one row. A second small script worked out the evenings under table 3. Tables 10 to 12 are lists. This proves no gap or overlap *inside* a table. It does not prove the answers are right. Some combinations can hardly happen. They fall into the row that does least harm.

**Not repeated here:** what uses a minute, and how gifts add up (`15-promise.md`). A wrong clock, and the two ends a game's own deadline needs (`13-promise.md` 9 to 11). A changed day off (`14-promise.md` 4 and 8). How orders travel (`4-promise.md` 11). The parents' time line (`12-promise.md` 10). Tables 3 and 5 here say more than `15-promise.md` 9 and 10, and are meant to agree with them.

**What is school work is not decided here.** `context/DESIGN.md` did not exist when I wrote this. One small replaceable function answers for each page on no list, and tables 1 and 9 say only what the child is told.

## The promise in twelve lines

1. Fun warns at **10 minutes and 3 minutes**, then shuts.
2. The number is the time to whatever comes **first**: the minutes, the closing time, or a parent's stop.
3. At 10 it says find a place to stop. At 3 it says save.
4. Each is said once. Changing page repeats nothing.
5. One thing happens, one message comes.
6. If somebody else brings the end close, the child still gets **two minutes, uncharged**. "Stop now" and shutting a site give none, and the parent knows it.
7. **Only fun shuts.** Listed homework carries on in the middle of a sentence.
8. **Nothing is ever said on, or about, a help page.** Help never shuts.
9. What was typed is kept under the cover. What a listed game has not saved can be lost, so the child is told to save in time.
10. A person who decided is named. The child is never blamed.
11. A guess by the software never brings an end nearer and never sends a warning.
12. A warning is usual, not certain. Table 10 lists when none comes.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. No parent has agreed it separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

*policy* = `topics/time-policy.md` ("policy E42" is a case in it). *child-ux* = `topics/child-ux.md`; names like warn.3 are in `topics/child-ux-copy.json`. *tune* and *redteam* are in `swarm/`. U, V, B, RG = `TEST-PLAN.md`. G, D = `ACCEPTED-GAPS.md`. NE, NP, NR = `FIX-QUEUE.md`.

Alex and Sam are invented parents. Numbers are examples: 60 minutes, fun shuts at 19:00. **"The end"** is the moment a page stops being allowed. **"A mark"** is 10 or 3.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **How long does a warning stay, and is it silent?** child-ux: until tapped, and read aloud once for a younger child. `tune/16.md` and `17.md`: 12 seconds, no sound | Start with 12 seconds and silence, but **count them from when somebody next moves**, so it is not wasted on an empty chair. If a watched child misses the 3 minute one on two of three days, change one thing at a time, as `tune/16.md` 7 says | A parent, after watching |
| **2** | **"Stop in 5" heard late gives no warning.** A laptop that was asleep or out of touch hears "stop at 17:05" at 17:20, and the game goes at once. The parent had picked the gentle button. `tune/16.md` lists it as a known gap | Two minutes, uncharged, as for any other change from outside. "Now" still means now | A parent agrees. Builder |
| **3** | **15 and 3, or 10 and 3, before homework shuts?** policy W1 and child-ux say 15. design 8 gives only 10 and 3, and speaks of fun. `tune/17.md` uses 10 for both | **10 and 3 for everything.** One rule to explain and to test | Settled unless a parent objects |
| **4** | **A site a parent has shut, opened when fun is over: which reason does the child read?** child-ux 4 puts the hour first. policy puts the shut site first (P2) | **The shut site first.** Otherwise the page promises "opens at 15:30 tomorrow", and tomorrow it is still shut | Builder |
| **5** | **A second laptop could make warnings chatter.** Its minutes arrive in small lots, and each one moves the end a little. I found no rule for that | Only a move of two minutes or more is news, unless it leaves under two. Smaller ones just correct the number | Builder |
| **6** | **Do warnings show over homework?** child-ux: no, the clock is stopped. policy E81: yes, before the laptop closes. `redteam/11.md`: yes, if a hidden tab is using fun | All three are right, about different ends. Tables 4 and 8 join them. **The plain case is silence:** a child writing at 18:50, with no fun going, is told nothing about fun | Settled unless a parent objects |
| **7** | **Nobody knows if a warning can be seen over a full-screen game.** child-ux 3 calls this the most important test on the child's side. The test plan has Cloudgame shutting on time in full screen (RG2). I found no row that looks for the *warning* | Add it to RG2: WT1 below. If it cannot be seen, tell the child before 0.2 starts, and try the next step in `tune/16.md` 7 | A parent with the laptop |
| **8** | **Does the closed page say who stopped fun?** lock.now names them. `tune/13.md` leaves the name to the message, which shows once | Name them on the page too. A child who comes later never saw the message | A parent |
| **9** | **One set of words for every age?** child-ux gives a younger child no numbers, a shrinking bar and a spoken line. `tune/13.md` and `16.md` say one set, read together first | One set. Before 0.2, show a child both messages and ask what they would do. If a younger child cannot say, change the sentence for both. "One more go" is already written | A parent |

**Settled by an earlier file:** the notice is two minutes, not the three in `parent-ux.md` 6 (`15-promise.md` 7). **"Finish my go" is not in the first version** (suggested in `TUNE-QUEUE.md` B7; no parent has answered yet), so no warning may offer it. No "Ask for 15 more minutes" on the strip either (`tune/16.md` 3).

**Already in the queue, not counted as findings:** the strip that says 1 hour with 5 minutes to go, and warnings that do not say what to do (`tune/16.md`). A message hidden behind our own cover, one decision said twice, and fun news over homework (`tune/17.md`). **NR9**, warnings lost after a stop is taken back, or repeated. **NE3**, a blank-tab game that never shuts. **NE14**, a covered tab that can be unmuted. **NE11**, a cover drawn on a help page. And a help page left silent in a tab that was muted.

## 1. Has this page an end at all?

28 combinations, 7 rows.

| | Limits in force | The page | A parent set a time for homework to shut | What must happen | Status and source |
|---|---|---|---|---|---|
| **1.1** | no | any | any | **Nothing is warned about and nothing shuts.** That is 0.1, limits not set yet, limits that start tomorrow, and an undo to 0.1 | WRITTEN: U40, V91, `7-promise.md` 12b.3. A laptop that has not joined is another matter: D6 |
| **1.2** | yes | help | any | **No end, ever.** Never warned, timed or shut | DECIDED |
| **1.3** | yes | ours, Chrome's own, a saved PDF | any | No end | WRITTEN: U41 |
| **1.4** | yes | search, bank, sign-in / listed homework | no | **No end.** No warning about fun belongs to this page | DECIDED for homework. Search: WRITTEN, policy P3. Bank and sign-in: DERIVED |
| **1.5** | yes | search, bank, sign-in / listed homework | yes | One end: that time. Table 8 | WRITTEN: policy P6, W1. Bank and sign-in: DERIVED |
| **1.6** | yes | counts as fun | any | **It ends at whichever comes first.** Table 2 | WRITTEN: policy P9, W1 |
| **1.7** | yes | on no list: the function says not fun / on no list: it says "cannot tell" | any | **OPEN.** The one replaceable function says whether the page has an end, and what comes after it. Table 9 says only what the child is then told. If homework has a time to shut, that is an end here too | The function: DECIDED. The end: OPEN |

- A day with "no limit" on minutes still has a closing time, so it still warns. WRITTEN: policy E94.
- **"No limits" means silence everywhere:** no number, no strip, no line about fun. PROPOSED: NP15.

## 2. Which end is it, and what is it called?

"First to come" means if the child plays on without a break.

10 combinations, 6 rows.

| | First to come | Another comes in the same minute | What must happen | Status and source |
|---|---|---|---|---|
| **2.1** | the minutes | no | "About 10 min of fun left today." | PROPOSED: `tune/16.md`. Naming the nearest: WRITTEN, policy W1 |
| **2.2** | fun's closing time | no | "About 10 min until fun closes." **Even with 60 minutes unused** | WRITTEN: policy E3. Words: `tune/16.md` |
| **2.3** | a parent's stop | no | The first message names the parent: "Alex will stop fun at 17:05." Later ones: "until fun closes" | WRITTEN: policy E89. Words PROPOSED: `tune/17.md` |
| **2.4** | a site opened "until" | no | "About 3 min until this site closes." Only that site shuts | PROPOSED: `tune/16.md`. Only that site: WRITTEN, policy F3 |
| **2.5** | the time homework shuts | no | "About 10 min until the laptop closes" | PROPOSED: `tune/16.md` |
| **2.6** | any | yes | **One message.** It names the one that more minutes would not cure: a stop, then homework shutting, then fun closing, then the site, then the minutes | One message: WRITTEN, policy W2. The order: DERIVED from child-ux 4, so nobody asks for minutes that would not help |

- The marks are kept for each kind of end. So a 10 for the minutes, then a 5 for the closing time after a spell of homework, are two honest messages. DERIVED: policy W2.
- **A ten minute stop is not the end of the day.** The words never say "today" for a stop. MINE.

## 3. Is a warning due now?

24 combinations, 7 rows.

| | Minutes to the nearest end | How it got there | This mark already said, for this end | What must happen | Status and source |
|---|---|---|---|---|---|
| **3.1** | over 10 | any | any | No warning. If a person moved the end, table 5 or the bullet on gifts says what the child reads | WRITTEN: policy W1 |
| **3.2** | over 3, up to 10 | it ran down to this | no | **The 10 minute message.** "Find a place to stop." Not "save": what is done after saving would be lost | At 10: WRITTEN, design 8. Words: `tune/16.md` |
| **3.3** | 3 or less | it ran down to this | no | **The 3 minute message.** "Save now." | At 3: WRITTEN, design 8, warn.3 |
| **3.4** | over 3, up to 10 / 3 or less | a fun page opened, or came back | no | **One message, with the true figure.** Opened with 2 left, it says 2, and nothing more comes | WRITTEN: policy W2, E79 |
| **3.5** | over 3, up to 10 / 3 or less | the end moved nearer | any | One message: who moved it, if a person did, and the true figure. A mark still ahead comes later. Under two minutes: table 5 | WRITTEN: policy E89. One message: `tune/17.md` |
| **3.6** | over 3, up to 10 / 3 or less | the end moved further off | any | One message: who gave it, how many, and the true figure. A mark still ahead comes again | Again: WRITTEN, policy W3, E80. One message: DERIVED |
| **3.7** | over 3, up to 10 / 3 or less | it ran down to this / a fun page opened, or came back | yes | **Nothing.** Leaving for homework and coming back repeats nothing | WRITTEN: policy W2, E88 |

- **After any move, the marks still ahead of the new figure come again,** whatever was said before. That covers a gift, "Fun until", a stop taken back, and a second stop. WRITTEN for added time: policy W3. For stops: NR9. Moving from page to page is not a move.
- **Gifts:** the child reads one line: "Alex gave you 15 more minutes. You have 23." WRITTEN: yes.time. If the gift cannot be used yet, it says so. DERIVED: `15-promise.md` 5.
- "Fun until" set later is told the same way. If no minutes are left it opens nothing, so the line must not say "you can play". DERIVED: policy E8.
- **If a parent has already moved tonight's end later, nothing says fun is closing at the old time.** DERIVED: policy E90.
- How exact: within 20 seconds of the mark. MINE.

**Evenings worked out by the small script.** The number in quotes is what the child reads.

| What happens | Messages | Fun shuts |
|---|---|---|
| Plays from 17:00 | 17:50 "10", 17:57 "3" | 18:00 |
| Starts at 18:20 | 18:50 "10", 18:57 "3" | 19:00, with 20 unused |
| Starts at 18:55 | 18:55 "5", 18:57 "3" | 19:00 |
| Starts at 18:58 | 18:58 "2" | 19:00 |
| Plays from 17:00, "Stop in 5" at 17:10 | 17:10 "Alex will stop fun at 17:15", 17:12 "3" | 17:15 |
| Plays from 17:00, given 15 at 17:52 | 17:50 "10", 17:52 the gift, 18:05 "10", 18:12 "3" | 18:15 |
| Plays from 17:00, limit cut to 45 at 17:50 | 17:50 "2", with Alex's name | 17:52 |
| Plays from 17:50, homework 18:44 to 18:55, plays again | 18:40 "10" (minutes), 18:55 "5" (closing), 18:57 "3" | 19:00 |
| Plays from 18:20, lid shut 18:45, open 18:58 | 18:58 "2" | 19:00 |
| The same, open 19:20 | None | At once |

## 4. Where is it said?

12 combinations, 8 rows.

| | In front | Fun is also | What must happen | Status and source |
|---|---|---|---|---|
| **4.1** | help | nowhere else | Nothing | DECIDED |
| **4.2** | help / homework, or another free page / a page we cannot draw on | on show beside it | **On the fun page, not on the one in front** | Never on help: DECIDED. The rest: MINE |
| **4.3** | help | hidden, but heard or playing | **Nothing, for as long as help is in front.** On the next page that can show it, one message with the figure then true. If fun ended meanwhile, nothing | Never on help: WRITTEN, `tune/17.md`. Waiting: MINE |
| **4.4** | a fun page | any | On that page. One message, though two games are on show | WRITTEN: policy W2. On which page: DERIVED |
| **4.5** | homework, or another free page | nowhere else | **Nothing about fun,** though its closing time comes nearer | WRITTEN: child-ux 4. PROPOSED: `tune/17.md`. Finding 6 |
| **4.6** | homework, or another free page | hidden, but heard or playing | **Here, and it names the tab:** "Fun time is going on another page that is playing sound: example.org." A bank or `/login/` is only "Another tab". A help page is never named | WRITTEN: U60, V79 |
| **4.7** | a page we cannot draw on | nowhere else | Nothing | DERIVED |
| **4.8** | a page we cannot draw on | hidden, but heard or playing | It is not used up. It is said on the next page that can show it, with the figure then true | PROPOSED: `tune/16.md` patch 2 |

- **Nothing goes home when a warning could not be shown,** and the parents' page never says one was missed. "Could not be shown at 18:50" would point at a help page. MINE, from `2-promise.md` 5 in its brief: private pages must all look the same.
- A game left on show, with nobody touching it, is still warned about its closing time. Its minutes have stopped, so they come no nearer. DERIVED: `15-promise.md` 3.6.
- A message takes no key or click meant for the page, and does not cover what the child is writing. Not covering: WRITTEN, child-ux 3. No keys: PROPOSED, `tune/17.md`.
- It must be readable **over our own cover** too. PROPOSED: `tune/17.md` part A.

## 5. The end came from somewhere else

Minutes are measured to the *nearest* end after the change. "None" means it has already come.

48 combinations, 11 rows.

| | What changed | Minutes left after it | A fun page is on show or heard | What must happen | Status and source |
|---|---|---|---|---|---|
| **5.1** | any | any | no | No message now, and **no minutes to collect later.** The next fun page meets table 3, or is shut. The child's own page is right at once | WRITTEN: policy F2, E86. Not over homework: `tune/17.md` |
| **5.2** | "Stop now" | any | yes | **Shut at once.** No notice. The parent chose "now", and was told that a game can close unsaved | WRITTEN: policy E85, F2. Being told: `tune/16.md` |
| **5.3** | a parent shuts this site | any | yes | Shut at once, that site only | WRITTEN: policy F2 |
| **5.4** | the child's own tap, such as "Finished" | none | yes | Shut at once. A tap never buys two minutes | WRITTEN: U44, V75 |
| **5.5** | the child's own tap, such as "Finished" | under 2 / 2 to 10 / over 10 | yes | As table 3 | DERIVED |
| **5.6** | a parent brings the end nearer: limits cut from today, a gift taken back, closing time moved / no person: other laptop, or the clock put right | none / under 2 | yes | **Two minutes from now, uncharged, once.** "Alex changed today's limits. Fun ends in 2 minutes. Save now." With no person, no name | WRITTEN for none left: policy F2, E62, E70, E91. For under 2: MINE |
| **5.7** | "Stop in 5" | none / under 2 | yes | It was heard late. **OPEN: finding 2.** I suggest two minutes, uncharged | Today none: `tune/16.md` 8 |
| **5.8** | "Stop in 5" / a parent brings the end nearer: limits cut from today, a gift taken back, closing time moved | 2 to 10 | yes | One message, now: the name and the true figure. Then the 3, if it is still ahead. No extra minutes at the end | WRITTEN: policy E89 |
| **5.9** | no person: other laptop, or the clock put right | 2 to 10 | yes | One message with the true figure, **if it moved by two minutes or more.** Less is not news | Figure: DERIVED, policy W1. Two or more: finding 5 |
| **5.10** | "Stop in 5" / a parent brings the end nearer: limits cut from today, a gift taken back, closing time moved | over 10 | yes | One line, once: who, and when fun now ends. Both warnings still come | PROPOSED: `tune/17.md`. Limits: U53, V77 |
| **5.11** | no person: other laptop, or the clock put right | over 10 | yes | Nothing. The number is simply right | MINE |

- **The two minutes are given once for each change, never stacked, and never to a child who had none.** Fun that was already shut stays shut. DERIVED: policy F2, E86.
- They may run past fun's closing time, but not past the time homework shuts, if there is one. DERIVED: policy E84, "sleep wins".
- Moving a site from homework to fun is not shutting it. If fun has run out, it counts as the third kind of change, and gets the two minutes. DERIVED: policy C2, F2.
- The message never guesses why the parent did it. If they wrote a note, it is shown word for word. WRITTEN: answer.note.

## 6. The end has come: what happens to the page?

14 combinations, 7 rows.

| | The page | What has come | What must happen | Status and source |
|---|---|---|---|---|
| **6.1** | listed fun, nothing typed in it | any | **Left, for our own page.** Its address is kept. What was not saved in it can be lost, which is why the 3 minute message says save | Shuts: WRITTEN, RG2. The address: policy F3. Left, not covered: PROPOSED, `tune/16.md` |
| **6.2** | listed fun, words typed or a framed game clicked / another page that counts as fun | any | **Covered, silent and stopped, with the page kept underneath.** Typed words are still there and can be copied: "Your words are safe while this page stays open" | WRITTEN: B5, V92. Words: `tune/16.md` |
| **6.3** | a game in a blank tab, or a saved game file | any | Shut, and it stays shut | WRITTEN: V72, V73. Known fault NE3 |
| **6.4** | a floating video | any | Gone within 10 seconds, and stays gone | WRITTEN: B8 |
| **6.5** | listed homework | fun's end | **Nothing at all.** The half-typed sentence carries on | DECIDED, design 11 |
| **6.6** | listed homework | homework shuts too | Covered, and kept underneath. "Homework is closed now too. If you need something, go and tell a grown-up." | Shuts: WRITTEN, policy E5. Words: `tune/13.md` |
| **6.7** | help | any | **Open, untouched, not muted** | DECIDED. V76, B9 |

- **It holds with our program stopped.** Each fun page carries its own end. WRITTEN: design 8. **It should carry its own two marks as well,** or a fault gives a stop with no warning. MINE.
- Within 10 seconds late, and never more than 3 seconds early. Late: WRITTEN, V79, RG3. Early: PROPOSED, NE23.
- "Leave site?" never asks the child to choose. PROPOSED: `tune/16.md`, in its evening test.
- A page that keeps tearing our cover down is moved away, and typed words may then be lost. A parent has yet to agree: D8.
- **A site for drawing or making things should be listed as "Fun, at times school",** so that it is covered and kept, not left. PROPOSED: `tune/16.md` 9.
- **Pictures go on as before,** by the same rules. DERIVED: `1-promise.md` I.

## 7. What does the closed page say?

Read from the top: the first reason that fits. This is for a page that counts as fun.

24 combinations, 6 rows.

| | The site is shut by a parent | Fun is stopped | Fun's hours | Minutes left | What must happen | Status and source |
|---|---|---|---|---|---|---|
| **7.1** | yes | any | any | any | "This site is not open." **No opening time and no "Ask for more time":** neither would open it. A site that only needs a yes offers "Ask for it" | OPEN: finding 4. Policy P2 puts it first |
| **7.2** | no | yes | any | any | "Alex has stopped fun until 18:00." Go and see Alex. If the stop outlasts fun, it says when fun next opens. If the minutes are gone as well, it does not promise play at 18:00 | WRITTEN: lock.now. Time: DERIVED. Name on the closed page: finding 8 |
| **7.3** | no | no | over for today | any | "Fun is closed now", and when it opens: "15:30 tomorrow". Minutes left are not mentioned | WRITTEN: policy E4. Words: `tune/13.md`. Last part: MINE |
| **7.4** | no | no | not open yet | any | "Fun is closed now. It opens at 15:30." On a day with no minutes: "No play time today", and the next day that has some | WRITTEN: policy P8, clock.noplay. Words: `tune/13.md` |
| **7.5** | no | no | open | none | **"Play time is done."** Never "you used it all": somebody may have cut it. When it opens next, homework, and asking | WRITTEN: end.time. Never "you": `redteam/13.md` |
| **7.6** | no | no | open | some | It is not shut. If the closed page is still showing, it says so and offers the way back. **The child taps. Nothing jumps** | WRITTEN: end.back |

- On every one of them: **Childline is open, and one press away.** The press is not stored or sent. WRITTEN: child-ux 4.
- When home is away, "Ask" says so: "not sent home yet, so go and ask". PROPOSED: `tune/13.md`.
- When the time left cannot be worked out: "We can not see your time. This is not your fault." Never a made-up number. WRITTEN: clock.unsure.

## 8. Before homework shuts

Only if a parent sets a time for it. Whether one will is still a question (`TUNE-QUEUE.md` A5).

12 combinations, 5 rows.

| | A time is set | Home | Minutes to it | What must happen | Status and source |
|---|---|---|---|---|---|
| **8.1** | no | any | any | **Nothing, all evening.** This is how it starts | PROPOSED: `tune/16.md`: off at first. DERIVED: with no time there is no end |
| **8.2** | yes | answers | over 10 | Nothing | DERIVED |
| **8.3** | yes | answers | over 3, up to 10 | One message, **over homework too:** "About 10 min until the laptop closes. Finish what you are writing." | WRITTEN: policy W1, E81, but at 15: finding 3 |
| **8.4** | yes | answers | 3 or less | "Finish and save now." | WRITTEN: warn.bed3. Words: `tune/16.md` |
| **8.5** | yes | away | any | **OPEN:** `13-promise.md` finding 5 suggests homework is not shut by the clock while home is away. If so, no warning either: it would be false | OPEN |

- **This warning matters most.** Real work is on the screen. If no page can show it, it is said at the next look. PROPOSED: `tune/16.md` patch 2.
- A time set for "today" that has already passed: two minutes' notice first, not a cover in mid-sentence. DERIVED: policy F2. `tune/16.md` 8 lists the bare cover as a known gap and says choose "Tomorrow". Build the notice, or tell the parent.
- Help stays open, with no warning.

## 9. A page on no list, if the function gives it minutes of its own

design-v3 gives both buttons 30 shared minutes a day. The project has since decided that context decides. So this table holds only *if* such minutes remain.

6 combinations, 4 rows.

| | The function gives the page | When they are gone | What must happen | Status and source |
|---|---|---|---|---|
| **9.1** | none | any | No warning and no figure. "Not using fun time" | DERIVED. Words: `tune/13.md` |
| **9.2** | minutes of its own | it stays free | No warning. **Never a countdown to something that does not happen** | PROPOSED: `tune/13.md` |
| **9.3** | minutes of its own | it uses fun time, and there is some | At 10 and 3: "30 min before this uses fun time", with the true figure. No "save": nothing shuts. From then on it is a fun page, and table 3 starts | At 10 and 3: WRITTEN, `topics/screens-homework.md`. Words: `tune/13.md` |
| **9.4** | minutes of its own | it would shut | At 10 and 3: "before this page shuts", and "Save now" at 3 | The same |

- **A suggestion, or "cannot tell", never brings the end nearer** and never sends a message. Software never takes time away: DECIDED. The rest: DERIVED.
- The warning never asks whether it was really homework. DERIVED: design 13, question 13, talk instead.

## 10. When no warning comes: what "usually" hides

The child is told they **usually** get a warning (`9-promise.md`, row T). These are the exceptions. If the list grows, change the word.

| | When | What happens | Status and source |
|---|---|---|---|
| **10.1** | A parent pressed "Stop now", or shut that site | It shuts at once | WRITTEN: policy E85, F2 |
| **10.2** | The lid was shut on a game, and opened after the end | It shuts on waking. No two minutes, or a shut lid would buy play after bedtime. What the game had not saved may be lost | PROPOSED: `tune/16.md` 8. The reason: MINE |
| **10.3** | A fun page is opened with 3 minutes or less left | One message, not two | WRITTEN: policy E79 |
| **10.4** | A full-screen game hides it | **Not known.** Finding 7 | OPEN |
| **10.5** | Nobody was looking | It waits for a movement, if finding 1 is agreed. The end does not wait | PROPOSED: `tune/17.md` part C |
| **10.6** | Our program has stopped | It shuts on time. A warning comes only if the page carries its own marks | WRITTEN: design 8. Marks: MINE |
| **10.7** | Android apps, or anything outside Chrome | Never warned and never shut by us | To accept: `tune/16.md` 8, G3 |
| **10.8** | The child was on a help page | Nothing until they leave it (row 4.3) | MINE |

## 11. Every place gives the same number

| Place | What it shows | Status and source |
|---|---|---|
| The message, the strip, the child's own page, the parents' card | **The time to the nearest end,** never more than a minute apart | WRITTEN: policy E3, W1; RG4. A minute: PROPOSED, `tune/16.md` 7 |
| The child's page and the parents' card, during a stop | The minutes kept, if they can still be used today | PROPOSED: `12-promise.md` 10.4, 10.5 |
| The last minute | "Less than a minute left". Never "0" while it still runs | PROPOSED: `15-promise.md` finding 8 |
| The sign on the toolbar | No number. It answers another question | PROPOSED: `8-promise.md` |
| Beside homework | No countdown. If a parent sets a time for it, the two messages in table 8, and otherwise a time of day | DERIVED: `12-promise.md` 10 |

## 12. Never

| Never | Why |
|---|---|
| "Blocked", "denied", a red page, a sad face | WRITTEN: child-ux 1 and 5, end.time |
| Praise for stopping, a streak, or a comparison with another child | WRITTEN: child-ux 5 |
| Ticking seconds or flashing | PROPOSED: `tune/16.md` 8. No flashing: WRITTEN, child-ux 4 |
| A warning in Chrome's own pop-ups | PROPOSED: `tune/17.md` 3. child-ux wanted it as a spare |
| "You have been on a while" | PROPOSED: `tune/17.md` 3 |
| Telling the child to press "For school" to save a drawing | It teaches them to misuse the honest button. PROPOSED: `tune/16.md` 3 |
| A ring on a parent's phone because fun ran out | PROPOSED: `tune/17.md` 3 |
| A note to the parents that the child ignored a warning | Nobody needs it. MINE |

---

## Tests

Rows that already cover part of this: U40, U41, U44, U53, U60, V70, V72, V73, V75 to V79, V91, V92, B4, B5, B8, B9, RG1 to RG4, and the tests in `tune/16.md` 7 and `tune/17.md` 7. **I found no row in `TEST-PLAN.md` for these.** All use a made-up child. WT1 to WT3 matter most.

| | Do | Pass |
|---|---|---|
| **WT1** | Real Chromebook, with RG2: Cloudgame in full screen with a controller, 12 minutes left. Film it. Then a full-screen video | Write down whether each message can be seen. This decides finding 7 and row 10.4 |
| **WT2** | Table 3 in one loop: 24 cases, with a stand-in clock. Then the ten evenings under it | The same messages, at the same minutes |
| **WT3** | A help stand-in in front, a game sounding behind it, 11 minutes left. Stay for 9, then open a document. Then again with the game on show beside the help page. Read everything sent home, and the parents' page | Nothing on the help page. First run: one "2" on the document, naming the game. Nothing sent or shown says a message waited |
| **WT4** | Table 5 with a game in use: the 24 cases with "yes". Then the same with only a document open | Two minutes only where it says so. Nothing over the document, and nothing to collect later |
| **WT5** | Two laptops. The other one's minutes arrive one at a time, 8 times, while the game here goes from 20 left to the end | The two marks, once each. No other message |
| **WT6** | Table 7: 24 cases. Read when each closed page says it opens. Then move the clock there | It opens when it said it would, every time |
| **WT7** | A half-typed sentence in a document beside a game. Let each kind of end but homework's come in turn | The sentence is whole and the cursor has not moved |
| **WT8** | Stop our program at 11 minutes left | Shuts on time. If the page carries its marks, both come |
| **WT9** | Swap the stand-in function between its answers | Only the pages on no list change |

## Not worth building

- **A third warning, a sound, or a bar that shrinks,** until a watched child has missed the two we have.
- **Different marks for each child, or a setting for them.** Two numbers for everybody can be explained in one sentence.
- **Holding the end back for a level, a match or a film.** We cannot see where one ends. A parent can give five minutes.
- **A list of warnings shown,** for settling "it never told me". Believe the child, then look at WT1.

## Questions for a parent

1. **"Stop in 5" reaches the laptop late. Two more minutes, or shut at once?** Suggested: two more. (Finding 2)
2. **Should the closed page say which parent stopped fun?** Suggested: yes. (Finding 8)
3. **Will a parent sit beside the child while fun runs out, on three evenings, saying nothing?** It decides findings 1 and 9, and no paper can.
4. Does homework ever shut? If not, table 8 is not needed at all. (`TUNE-QUEUE.md` A5)
5. **A parent tells the child two things:** save before you shut the lid. If something you made is under a cover, leave it open and come and get a grown-up.

## How far to trust this

- **Strong:** 10 and 3, the nearest end, only fun shuts, two minutes for a change from outside. The study tried most of these in a small model, and design-v3 agrees on the first and third.
- **Fair:** tables 4, 5 and 7. They join rules from several papers.
- **Weak:** whether a child sees a message and does anything about it. The one study cited is of children aged 1 to 5, and there a parent's two minute warning went badly (child-ux 2).
- **Unproven on a real Chromebook:** all of it, above all full screen.
- When `context/DESIGN.md` arrives, look again at row 1.7 and table 9.
