# Two parents at once. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md`, the studies, `redteam/24.md` and the other promise files. **No product code was opened and nothing was run.** `redteam/24.md` quotes code, so what rests on it alone is marked PROPOSED at most.

**The question.** Alex and Sam each hold a phone. Both press something about Juniper, a moment apart. What happens, and what does each person read?

**How complete:** 175 combinations: 12 in table 1, 50 in table 2, 20 in table 3, 50 in table 4, 18 in table 5, 9 in table 6 and 16 in table 7. A script checked that every cell of the grids in tables 2, 4, 5 and 7 is filled and every code is defined. That shows there is no hole in a grid. It does not show that an answer is right, or that a grid has every kind of press. Tables 8 to 10 are lists.

**Versions.** 0.1 has only looking, join codes, cutting off and signing in (table 8). Tables 2 to 6 are 0.2. Table 7 comes with Keep and the call for help, before a real child.

**Left to other files:** one parent's asking and answering (`20-promise.md`), what a gift does (`15-promise.md` 5 to 7), who may do what (`10-promise.md`), orders on their way (`4-promise.md` 11), what a parent reads after a press (`12-promise.md` 12 to 14).

## The promise in ten lines

1. Two parents, equal powers. Neither is asked to approve the other.
2. **Home puts every press in one order.** The order of arrival at home decides, not the laptop and not the clock on a phone.
3. **Nobody changes what they have not seen.** A press from an out of date page is shown what the other did, and pressed again.
4. **Stopping is never held back** for that look. Stop, shut and lock away go through at once.
5. One question, one answer. The first stands.
6. One wish, one gift.
7. About school work, the kinder answer holds. About a stop, the longer.
8. Both are named. No press vanishes without its parent being told.
9. The child reads what happened and who did it, never that the two disagreed.
10. It settles nothing between the parents. It shows who did what.

Sending "shut" and "lock away" through unseen (line 4) is mine.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study says it. Not separately agreed |
| **DERIVED** | Follows from the above |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. To be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

No platform claims are made. *policy* = `topics/time-policy.md`, *parent-ux* = `topics/parent-ux.md`. NP, NR and NC numbers are in `FIX-QUEUE.md`.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **All of this needs two sign-ins.** With one shared name the program sees one person: "first answer wins", both names and "Sam gave 15" all mean nothing. | A name and passphrase each, before any of it is tested | Project |
| **2** | **There is no one rule, and none has been agreed.** The sources give first wins (answers), longer wins (stops), kinder wins (school work), newest wins (end of fun, lists) and both needed (letting a kept picture go). design-v3 states only the kinder one | Take them as below. Read the ten lines together once | Project |
| **3** | **The one last look before giving watches gifts only** (`tune/15.md`). A parent can still give straight after the other's stop or "no", without knowing | The look reports gifts, stops and today's answers for this child | Builder |
| **4** | **A lift from an old page could end a stop its presser never saw.** No source says | A lift names the stop it ends. A newer stop stands | Builder |
| **5** | **An old page can cut short a later end set by the other.** "Newest wins" (policy G7) lets 19:30 replace 21:00 unseen. `redteam/24.md` accepts it. It is against line 3 | Ask before moving an end earlier than one the page never showed | Project |
| **6** | **Shut against open, at the same moment.** No source says which wins when neither has seen the other | Shut wins. A wrong shut takes seconds to undo | Project |

## 1. A second press: is it even a second one?

12 combinations (3 by 2 by 2), 6 rows.

| | The second press is | The first reached home | The second parent's page showed the first | What must happen | Status and source |
|---|---|---|---|---|---|
| **1.1** | the same press, sent again | yes | yes / no | **Once.** The same reply as before | WRITTEN: design 11, policy E66 |
| **1.2** | the same press / same parent, new / other parent | no | yes / no | There is no first. This one is judged alone. ("Yes" cannot happen) | DERIVED. The lost press says "may not have got through", never "not sent" (`12-promise.md` 12.2) |
| **1.3** | same parent, new | yes | yes | Meant. Tables 2 to 7 | WRITTEN: parent-ux 6, rule 4 |
| **1.4** | same parent, new | yes | no | **Held.** The button is dead until the page shows the first | PROPOSED: NP4 |
| **1.5** | other parent | yes | yes | Meant. Tables 2 to 7, "showed" | WRITTEN: parent-ux 6 |
| **1.6** | other parent | yes | no | Tables 2 to 7, "did not yet" | DERIVED |

A phone just out of a pocket shows an old page for a moment. That counts as row 1.6 (`redteam/24.md`, missed 3).

## 2. Time: any press after any press

The first press is down the side, the second along the top. 25 pairs, each with the page up to date or not: 50 combinations, 11 rules. A "yes" to a question about time is a gift (table 3).

| First \ then | Give minutes | Take back a gift | Stop fun | Lift the stop | Move tonight's end |
|---|---|---|---|---|---|
| **Give minutes** | A | B | C | B | B |
| **Take back a gift** | B | D | B | B | B |
| **Stop fun** | E | B | F | G | H |
| **Lift the stop** | B | B | I | J | B |
| **Move tonight's end** | B | B | H | B | K |

| Code | Rule | The second parent's page showed the first | It did not yet | Cells | Status and source |
|---|---|---|---|---|---|
| **A** | Both gifts stand | Asks first: "Sam gave 15 at 16:42. This would be on top." Then 30, both names | One last look at home, then "Sam gave 15 at 16:42. Nothing was changed." A second tap asks as before. Inside the same second: 30 | 1 | WRITTEN: policy E68. The look: PROPOSED, `tune/15.md`. Same second: ACCEPTED-GAPS G44, not agreed |
| **B** | Each does its own thing. Neither touches the other | Both done, each with a name | The same | 14 | DERIVED. A take back names one gift, so it can only hit one the parent has seen |
| **C** | The stop wins. The minutes wait | The stop sheet says what is kept, and says it only if it can be played before fun shuts today | **Stop goes through at once, never a look first.** The reply then says a gift had just landed, and whether it survives | 1 | Stop beats give: WRITTEN, parent-ux 6. Never waits: PROPOSED, `tune/15.md`. Only if true: PROPOSED, `redteam/24.md` |
| **D** | One take back for each gift | Same gift: once. Two gifts: both go. Never below nought | The same, "Already taken back by Sam" | 1 | WRITTEN: policy G6. Once: PROPOSED, `redteam/24.md` |
| **E** | The gift does not lift the stop | Before the tap: "Sam stopped fun until 18:00. These are kept for after", or "cannot be used today" | The last look sees the stop too, and says the same before adding anything | 1 | `15-promise.md` 5.3, 5.7. The look seeing stops: MINE, finding 3 |
| **F** | The longer stop holds | A shorter one changes nothing, and the page says "To end sooner, lift the stop" | Never waits. The reply shows the longer stop and whose it is | 1 | WRITTEN: parent-ux 6, rule 6. Words: MINE |
| **G** | A lift ends only a stop its presser has seen | The stop ends, for either parent. Kept minutes can be played | The lift was aimed at an older stop. **The new one stands**, and the presser is shown it | 1 | Either may lift: WRITTEN, parent-ux 6. Only what was seen: MINE, finding 4 |
| **H** | The end moves, the stop stays | The page says fun is still stopped | The same, said after | 2 | DECIDED: "fun until" moves only the end. That it does not lift: DERIVED |
| **I** | A new stop after a lift stands | Stopped, until the new time | Stopped at once | 1 | DERIVED |
| **J** | Lifted once | The second is told "Already lifted, by Sam" | The same | 1 | MINE |
| **K** | The newest end holds, even if it is earlier. When it passes, the older one does not come back | The page shows "Sam moved it to 21:00" before the tap, so an earlier time is a choice | **Later: done. Earlier: OPEN.** Suggested: the same last look, "Sam moved it to 21:00. Still make it 19:30?" | 1 | Newest: WRITTEN, policy G7. Not coming back: PROPOSED, NR7. The look: MINE, finding 5 |

- Minutes never pass to the next day. A stop ends by 04:00 at the latest. WRITTEN: policy E69, P4.
- "Both stand" still obeys the usual table of what is open (`18-promise.md` 1).

## 3. A question, and two parents

What home holds when the second press arrives, against what was pressed. Either parent. 20 combinations.

"Give, question on that screen" means the child's question was on the page where Give was tapped, so the gift is sent as its answer.

| Home holds | Yes | No | Give, question on that screen | Give, question not on that screen |
|---|---|---|---|---|
| **Waiting** | Done. First answer | Done. First answer | Done. It is the answer | Gift added. **The question stays:** nobody has answered what they have not seen |
| **Answered yes** | "Alex has already said yes. Nothing was changed." | The same. The yes stands | "Nothing was added." One gift | A second gift: table 2, A |
| **Answered no** | "Sam has already said no. Nothing was changed." | The same | The same, "Nothing was added". A second tap gives, named | **Say the no before adding** (finding 3). Then allowed, named |
| **Waiting, but the other has given since** | The card says "Alex gave 15 at 16:42" and asks. Then both stand | **Show the gift first:** "Alex gave 15. Still say no to more?" | Asks "on top" first. Then it is the answer | Table 2, A. The question stays |
| **Ended (past 04:00 for time)** | "That question was from yesterday. Nothing was changed." | The same | The same. A second tap gives a plain gift | A plain gift |

Sources: the first three rows, WRITTEN: policy E67, parent-ux 6 rules 1 and 5, B10. Not answering what was not seen, and gifts beside a question: PROPOSED, `tune/15.md`, `15-promise.md` 6. Ended: PROPOSED, `20-promise.md` 3.1. The words for a no beside a gift: MINE.

- A refused parent keeps the line on screen. It does not leave with the card. PROPOSED: `redteam/24.md` 1.
- A question about a site: only yes and no apply, and the first stands. Gifts do not answer it. A second yes on other terms (homework or fun, today or always) is refused too: change the list instead (table 4). DERIVED.
- A list change that opens the asked page leaves the question waiting, and the card says "Sam has opened this". MINE.

## 4. One site, two presses

Both about **the same address**. First down the side, second along the top. 25 pairs, up to date or not: 50 combinations, 5 rules.

| First \ then | Open just today | List as homework | List as fun | Shut | Take off the list |
|---|---|---|---|---|---|
| **Open just today** | a | b | b | c | b |
| **List as homework** | d | a | b | c | b |
| **List as fun** | d | b | a | c | b |
| **Shut** | e | b | b | a | b |
| **Take off the list** | b | b | b | c | a |

| Code | Rule | The second parent's page showed the first | It did not yet | Cells | Status and source |
|---|---|---|---|---|---|
| **a** | Already so. One line, one name, the first | Nothing more to do | The same, "Sam has already done this" | 5 | DERIVED: one tap counts once. For two openings `redteam/24.md` 11 says the newest wins |
| **b** | The second replaces the first | Done, and both names are on record | **Not done.** "Sam changed this at 16:10", both versions shown, press again | 13 | WRITTEN: parent-ux 6, rule 7 |
| **c** | Shut wins | Shut. Within a minute on a laptop in touch | **Done at once all the same**, then "Sam had just changed this" | 4 | Shut beats time: policy P2. Going through unseen: MINE, finding 6 |
| **d** | It is open already | Nothing is added and nothing is narrowed: a listed site does not turn into "today only" | The same | 2 | DERIVED |
| **e** | A shut site is not opened in passing | "It is shut. Take it off the shut list first." No yes reaches the child | **Not done.** "Sam shut this at 16:10" | 1 | Never a yes that opens nothing: PROPOSED, `18-promise.md` 10.1. The words: MINE |

**Different addresses, one inside the other** (not in the grid):

| | Case | What happens | Status and source |
|---|---|---|---|
| **4.1** | One parent closes one document, the other opens or lists the site around it | The document stays shut, the rest opens | DECIDED: one document may be closed. That it beats the wider line: DERIVED |
| **4.2** | One shuts a whole site, the other opens a page in it "just today" | The page opens only if the parent opening it was shown the shut and meant it | OPEN: `18-promise.md` 1.6 and its note on the closest line pull two ways. Suggested: shut wins |
| **4.3** | Each changes a different site | Both hold. Neither loses the other | PROPOSED: NP6 |
| **4.4** | A change for every child, against a change for one | The line of each child is judged alone by the grid | PROPOSED: NP7 |

Help sites are never in any of this: they cannot be shut, listed or logged. DECIDED.

## 5. Limits

First down the side, second along the top, **when the second parent's page showed the first**. 9 cells.

| First \ then | Limits from today | Limits from tomorrow | A site, from today |
|---|---|---|---|
| **Limits from today** | The second replaces the first | Today's change holds today. The second starts at 04:00 | Both hold |
| **Limits from tomorrow** | The second holds today. **The waiting one is not lost unnoticed:** the page says what becomes of it before the tap | The second replaces the one waiting | The site changes today **and stays in the set waiting for tomorrow** |
| **A site, from today** | The second holds, and its sheet already shows the site | The waiting set carries the site | Different sites: both. The same site: table 4 |

**When it did not yet** (the other 9): the second is **not saved**. "Sam changed the limits at 16:10." That change is shown, this parent's edits are kept on top, and Save is pressed again. WRITTEN: parent-ux 6, rule 7. 18 combinations in all.

- "Try again" after a lost reply finishes the whole save, then forgets the edits. Old edits must never undo the other parent later. PROPOSED: NP5.
- A change that takes time away mid-game gives two minutes' notice, once. WRITTEN: policy F2.
- A gift and a limits change do not overwrite each other. DERIVED.

## 6. "Was that school?"

Two parents on one stretch the child said was for school. 9 combinations. Home gives the same result whether or not the page was up to date.

| First \ then | Yes, school | Leave it | Give minutes back |
|---|---|---|---|
| **Yes, school** | School. Both names | School stands | School, and the minutes go back |
| **Leave it** | School | As it was | Minutes go back |
| **Give minutes back** | Given back, and school | The minutes stay given | **Once.** "Already given back, by Sam" |

- Kinder holds: WRITTEN, design 5. Once: PROPOSED, `15-promise.md` 8.4. There is no "own interest" answer: DECIDED, guesses of it are dropped.
- "Leave it" is not a no. It never undoes what the other answered. DERIVED.
- There is no button that takes minutes. PROPOSED: `redteam/13.md` fix 3.

## 7. Pictures and calls

First down the side, second along the top. 16 cells. Seen or not, the result is the same: these are judged on what home holds.

| First \ then | Keep | Let a kept one go | Lock away | Open a call for help |
|---|---|---|---|---|
| **Keep** | Held, until the later date | Still held: before the review date both must say so | **Locked.** Opens for nobody | Both stand |
| **Let a kept one go** | Held again. Keep wins | Two parents: the hold is over. One parent twice: still held | Locked | Both stand. A call nobody had opened keeps its pictures |
| **Lock away** | Refused. It cannot be opened or kept | Refused. Only the written form removes it | Once. The first name stands | The call shows. The locked picture does not |
| **Open a call for help** | Both stand | Both stand. Opening starts the date of the call | Locked. The call still shows | **Still waiting for the parent who has not opened it** |

| | Also | Status and source |
|---|---|---|
| **7.1** | Keep wins over silence and over one "let go": deleting cannot be undone | PROPOSED: `5-promise.md` 3 |
| **7.2** | Lock away takes the picture off the other parent's open page within a minute. What they have already seen cannot be called back | PROPOSED: `5-promise.md` 6 |
| **7.3** | A child's call waits until **each** parent has opened it | PROPOSED: `redteam/24.md` 9, U81. design-v3 4 says only "until opened" |
| **7.4** | The one who opens first reads "Still waiting for Sam". The child is told before pressing that both get it | Words: MINE. Telling: PROPOSED, `redteam/7.md` |
| **7.5** | No button lets either parent remove one ordinary picture | PROPOSED: G12 |

Grid sources: `5-promise.md` 3, 4 and 14, custody 5 and 6. Cells with a call beside another press: DERIVED. Lock beating the picture of a call: MINE.

## 8. The household

| | Two parents | What happens | Version | Status and source |
|---|---|---|---|---|
| **8.1** | Both look, at once or not | Both see the same pictures. The child reads each name once for that day, no times | 0.2 names | WRITTEN: U54 |
| **8.2** | Both make a join code for one child | Only the newer works, and the older page should say so. **One parent makes codes, one laptop at a time** | 0.1 | PROPOSED: `redteam/24.md` 1. Saying so: MINE |
| **8.3** | A code each, for two children | Both work. Say the name of the child at the laptop | 0.1 | PROPOSED: the same |
| **8.4** | One cuts off a laptop while the other sends it something | The cut off wins. The other reads "Sam cut this laptop off", never "waiting" for ever | 0.1 cut off, 0.2 orders | MINE |
| **8.5** | Both type the passphrase after a restart | Either opens it. The second finds it open | step 2 | WRITTEN: custody 3 |
| **8.6** | One mistypes their sign-in ten times | Only that name waits. The other is not locked out | 0.1 | PROPOSED: G50, `redteam/24.md` 1 |
| **8.7** | One signs out, or "everywhere" | Their own only | 0.1 | PROPOSED: U63 |
| **8.8** | One takes pictures off while the other is looking | Off. The page goes quiet. Back on only when both agree. **Say it aloud** | step 2 | PROPOSED: `10-promise.md` 9 |
| **8.9** | One gives time in Family Link, if a family still uses it, one here | They do not add up and nothing can tell. **Once limits start, give time here only** | 0.2 | PROPOSED: `redteam/24.md`, missed 5 |
| **8.10** | One sends out or undoes a version | Tell the other first. No program checks | 0.1 | PROPOSED: `7-promise.md` |

## 9. The laptop hears late

The rule: **the laptop ends where home is.** Hearing two presses late, together or out of order, gives the same result as hearing each at once.

| | The laptop | Must | Status and source |
|---|---|---|---|
| **9.1** | is in touch | Obey in the order home has, within a minute or so | WRITTEN: design 8 |
| **9.2** | is away, back the same day, with a stop and a gift waiting | Stopped, minutes kept, whichever was pressed first | WRITTEN: parent-ux 6, rule 6, and U65 |
| **9.3** | is away past 04:00 | Gifts and stops from yesterday do nothing, and **each parent** who pressed is told. List and limit changes still hold | WRITTEN: policy E64. "Each": MINE |
| **9.4** | is one of two, and one is away | The card of each parent says "On one laptop, not on every one yet" | WRITTEN: U51 |
| **9.5** | is sent an older set of limits after a newer | Ignore the older | PROPOSED: `4-promise.md` 11.4 |
| **9.6** | gets a gift only after it was taken back | No minutes, and no "you have 15 more" | DERIVED |

## 10. What each person reads

| | Who | Reads |
|---|---|---|
| **10.1** | The parent who was second | What the other did and when, and whether their own press was used. Never a press that just disappears |
| **10.2** | The parent who was first | The list of changes for that day, with both names. No buzz |
| **10.3** | The child, on a gift, stop, lift or answer | One line, with the name of whoever did the thing that now holds |
| **10.4** | The child, on a refused second answer | **Nothing.** They had one answer |
| **10.5** | The child, on a gift taken back | One line, once, with the name |
| **10.6** | The child, never | "Alex and Sam disagree", or a count of who says yes more |

10.3 and 10.5: WRITTEN, design 8 and U67; the name on a taken back gift is MINE. 10.4: DERIVED, one question one answer. 10.6: MINE. child-ux 5 already rules out scores and comparisons.

## Tests

U65 (720 orders), B10 and RG4 (two real phones) are already planned. Add only these. Each is one file.

| | Do | Pass |
|---|---|---|
| **2P1** | Table 2 in one loop on a made-up clock, 50 cases. Leave the OPEN case out until answered | Each matches. Laptop and home give the same minutes left |
| **2P2** | From an old page: after a stop by one, the other gives, lifts, and moves the end earlier | Nothing unseen is ended or cut short. Each is told |
| **2P3** | Table 3 in one loop, 20 cases | One answer. Never two gifts from one wish |
| **2P4** | Table 4 in one loop, 50 cases, then rows 4.1 and 4.3 | Shut never waits. A stale save is shown what changed |
| **2P5** | Table 5: 18 saves, then lose the reply and Try again | No set is lost or brought back |
| **2P6** | Table 7 against a test server | No path opens a locked picture |

## Not worth building

- **Both parents to approve anything more.** It blocks the parent who is there.
- **A main parent, or a rota.** parent-ux 6 rules it out.
- **Live push between the two phones.** One look at the moment of pressing does the job.
- **Messages between parents in the app.** Talk.
- **Settling quarrels.** It shows who changed what, and stops there (G57).

## Questions for a parent

1. A sign-in each? (Finding 1)
2. Are first, longer, kinder and newest the right rules? (Finding 2)
3. May one parent bring the end of fun forward without having seen that the other moved it back? Suggested: no. (Finding 5)
4. Does shut win over open at the same moment? (Finding 6)

## Weak points

- The grids cover pairs. Three presses at once are left to the orders in U65.
- Tables 4 and 7 have thinner sources than tables 2 and 3.
- Words in quotes are drafts, not yet tried on a parent.
- "Showed" means the page showed it, not that the parent read it.
- Nothing was tried on two phones.
