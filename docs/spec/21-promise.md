# Gifts, stops and corrections. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md`, the reviews and the other promise files. **No product code was opened and nothing was run on a laptop or server.** Some reviews and queue entries quote code. Where one says only "this is what the code does", it was not taken as a promise.

**All of this is 0.2.** Version 0.1 gives, stops and counts nothing, and must show no button that says it does. Until 0.2 takes over, a family on Family Link has its limits there. After that, time is given in one place only.

**How complete:** 178 combinations in eleven tables, folded into 82 rows. A script checked that each combination fits exactly one row. That shows no gap or overlap *inside* a table, not that the answers are right.

**Not repeated here:** how much a gift is worth, two presses of Give, taking a gift back out of the pot and the minutes given back (`15-promise.md` 5 to 8), warnings (`17-promise.md`), orders, retries and two laptops (`4-promise.md` 11), answering a child's question (`20-promise.md`), the card's words after a press (`12-promise.md` 12), covers (`18-promise.md`), wrong clocks and 04:00 (`13-promise.md`). What is school work is decided by one replaceable function, and not here.

## The promise in ten lines

1. Only a named parent gives, stops or corrects. Software never does.
2. **A stop shuts fun and nothing else.** Never homework, never help.
3. A stop beats a gift. No stop runs past 04:00.
4. "Fun until" moves only the end. It gives no minutes and never opens fun early.
5. **Corrections only give.** No button takes minutes for a wrong claim. Taking back a gift is the one way the number drops.
6. Minutes already played are never asked for again.
7. Nothing looks done before the laptop says it is.
8. An undo that the laptop has not heard has not happened.
9. The child reads who did it, once, in plain words. A gap never gets a button or a reason.
10. Whatever was pressed and then lost does nothing late: yesterday's order never lands today.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **"Stop" does not stop a page the function calls not fun,** such as one marked "For school" (G34). The planned button says "Fun stops at once" | Keep the rule. Say beside the button: "School pages stay open. To shut one, list it as fun." (`18-promise.md` finding 1) | Project |
| **2** | **Lifting a stop may not reach the laptop.** It heard the stop, then left home Wi-Fi. It stays stopped until the stop's own end, while the parent may tell the child "you can play" (table 9) | The card says "Not confirmed. It may stay stopped there until 18:00." Default to short stops | Builder |
| **3** | **Can "Give minutes back" be taken back?** Pressed on the wrong stretch, nothing I read undoes it | Yes, as a gift, today only, with the same rules | Project |
| **4** | **Three stop lengths, two effects.** "Until I say" and "rest of today" both end when lifted or at 04:00 (table 4) | Offer "1 hour" and "Rest of today". Drop "Until I say" | Project |
| **5** | **Two rules for two parents.** A child's question: first answer stands. A judgement of school work: the kinder holds (table 11). Both are written, and they only look alike | Keep both. Say so on the parents' help page | Builder |

**Already in the queue, so not findings:** NR6 ("Fun until" opens fun early), NR7 (a longer end comes back), NR8 (given back twice over two laptops), NR9 (no warning for a second stop), NP4 and NP12 (one wish, two gifts), NP10 (yesterday's gifts offered), NE4 (an alert box holds up a stop). The open pot questions are `15-promise.md` findings 1 and 2.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **TOLD** | A default put forward and not objected to (`knowledge/DECISIONS.md`) |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. Not separately agreed |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a queue entry or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

*design n* = `design-v3.md` section n. *policy* = `topics/time-policy.md`. *parent-ux* = `topics/parent-ux.md`. U, V = `TEST-PLAN.md`. G = `ACCEPTED-GAPS.md`. N.. = `FIX-QUEUE.md`. Names such as lock.now are lines in `topics/child-ux-copy.json`.

Alex and Sam are invented parents, Juniper an invented child. No platform claim is made here.

## 1. Which buttons the card shows

`12-promise.md` 10 owns the words on the card.

40 combinations, 9 rows.

| | Limits | Button | Something of that kind to undo | What must happen | Status and source |
|---|---|---|---|---|---|
| **1.1** | none | any | any | **None of them.** "No limits set" | PROPOSED: `12-promise.md` 10.2 |
| **1.2** | start tomorrow | any | any | None for today. "Sam set some. They start tomorrow" | PROPOSED: `12-promise.md` 10.3 |
| **1.3** | in force | Give / Stop / Move tonight's end | any | Shown. A change that could open nothing says so before the tap | WRITTEN: design 8, policy G2 |
| **1.4** | in force | Start fun again / Take back a gift | yes | Shown, with who did the thing and when | WRITTEN: parent-ux 6 |
| **1.5** | in force | Start fun again / Take back a gift | no | Not shown | DERIVED |
| **1.6** | cannot be read | Stop | any | Shown. A stop needs no numbers | MINE |
| **1.7** | cannot be read | Give / Move tonight's end | any | Not offered. "Limits could not be read" | MINE |
| **1.8** | cannot be read | Start fun again / Take back a gift | yes | Shown, if the stop or gift itself could be read | MINE |
| **1.9** | cannot be read | Start fun again / Take back a gift | no | Not shown | DERIVED |

## 2. A stop arrives at the laptop

Warnings are `17-promise.md`. No stop ever gives two extra minutes.

12 combinations, 6 rows.

| | Stop pressed | A fun page is on show or heard | What else is ending fun | What must happen | Status and source |
|---|---|---|---|---|---|
| **2.1** | any | any | fun is already shut | Nothing shuts now. The stop is kept and holds, so a gift or the opening hour does not open fun until it ends | WRITTEN: policy P4 |
| **2.2** | now | yes | nothing inside 5 minutes / something inside 5 minutes | **Shuts at once,** no notice. Minutes stay. The child reads who, and until when | WRITTEN: policy E85, lock.now |
| **2.3** | now | no | nothing inside 5 minutes / something inside 5 minutes | One message. The next fun page meets the closed page | WRITTEN: policy E85. Message: DERIVED |
| **2.4** | in 5 minutes | yes | nothing inside 5 minutes | "Alex will stop fun at 17:15", another at 3 minutes, then shut | WRITTEN: policy E89 |
| **2.5** | in 5 minutes | no | nothing inside 5 minutes | The same first message. A fun page opened inside the 5 minutes gets the true figure | WRITTEN: policy E89, W2 |
| **2.6** | in 5 minutes | any | something inside 5 minutes | **The earlier end shuts fun.** One message, naming the stop | WRITTEN: policy P9. One message: `17-promise.md` 2.6 |

- A "now" pressed over a waiting "in 5 minutes" shuts at once.
- Only fun shuts. Typed words elsewhere survive. WRITTEN: policy F3.

## 3. What a stop shuts

9 combinations, 7 rows.

| | The page | What must happen | Status and source |
|---|---|---|---|
| **3.1** | a help site | **Never shut, never noted** | DECIDED |
| **3.2** | our own pages or Chrome's / bank, sign-in or password | Open. Not fun | WRITTEN: policy P1, P3. `2-promise.md` |
| **3.3** | listed homework | **Open.** Only a time set for homework, or a shut document, closes it | DECIDED |
| **3.4** | listed fun / on no list, the function says fun | Shut | WRITTEN: policy P4 |
| **3.5** | on no list, the function says not fun | **Open,** even if the parent meant it too. The button says so (finding 1) | To accept: G34 |
| **3.6** | on no list, the function cannot tell | Whatever the one function does with a doubt. Not settled here | OPEN |
| **3.7** | shut by a parent | Shut already. A stop changes nothing | WRITTEN: policy P2 |

## 4. When a stop ends

The lengths are from parent-ux 4: 1 hour, until I say, rest of today.

12 combinations, 3 rows.

| | Length | Pressed | Lifted by a parent | What must happen | Status and source |
|---|---|---|---|---|---|
| **4.1** | any | any | yes | Ends when the laptop hears the lift (table 9) | WRITTEN: parent-ux 6 |
| **4.2** | 1 hour | any | no | After 1 hour, or at the next 04:00 if that is sooner | WRITTEN: policy P4 |
| **4.3** | until I say / rest of today | any | no | At the next 04:00. **No stop runs into tomorrow** | WRITTEN: policy P4, E11 |

## 5. A stop on top of a stop, and lifting one

12 combinations, 7 rows.

| | Standing now | I press | What must happen | Status and source |
|---|---|---|---|---|
| **5.1** | no stop | a stop that ends later / a stop that ends sooner or at the same time | Fun stops | WRITTEN: parent-ux 4 |
| **5.2** | no stop | Start fun again | Only from an old page. "Nothing was changed" | MINE |
| **5.3** | my stop / the other parent's stop / one from each | a stop that ends later | The later end holds, under my name | WRITTEN: parent-ux 6, rule 6 |
| **5.4** | my stop / the other parent's stop / one from each | a stop that ends sooner or at the same time | The longer stop still holds. I am told whose, and until when | WRITTEN: rule 6. Telling: MINE |
| **5.5** | my stop | Start fun again | Lifted | WRITTEN: parent-ux 6 |
| **5.6** | the other parent's stop | Start fun again | Lifted, after one line to me: "This is Sam's stop." | Either may lift: WRITTEN. The line: MINE |
| **5.7** | one from each | Start fun again | Every stop on my screen is lifted. One that lands in the same moment stays, and I am told | PROPOSED: `redteam/24.md` 5 |

## 6. Something else is pressed while fun is stopped

14 combinations, 7 rows.

| | The stop ends | Pressed | What must happen | Status and source |
|---|---|---|---|---|
| **6.1** | before fun shuts tonight | Give minutes / Yes to a question about time | Minutes added, usable after the stop. **A gift never lifts a stop.** Parent and child are told both | WRITTEN: parent-ux 6, rule 6 |
| **6.2** | when fun shuts, or later | Give minutes / Yes to a question about time | Before the tap: "These cannot be used unless you also start fun again". Never "saved for after" | PROPOSED: `redteam/24.md` missed 1 |
| **6.3** | any | Move the end later | The end moves. The stop holds. If the stop now ends before the new end, fun returns then | DERIVED: policy P4, G7 |
| **6.4** | any | Move the end earlier | The end moves. The stop holds. Nothing opens | DERIVED |
| **6.5** | any | Take back a gift | The number drops. **No two minutes:** nothing was on show | DERIVED: policy F2, `15-promise.md` 7.4 |
| **6.6** | any | Open a fun site | On the list, still shut until the stop ends. The words must not say "you can play" | DERIVED: policy P4 |
| **6.7** | any | Open a homework site | Opens now, free | DECIDED: homework is not fun |

## 7. "Fun until": moving tonight's end

It gives no minutes and never opens fun early. While fun is stopped, table 6 applies as well. It never passes 04:00.

18 combinations, 9 rows.

| | The new time is | Fun right now | Minutes left | What must happen | Status and source |
|---|---|---|---|---|---|
| **7.1** | already past | any | any | Not offered. To end fun now, use Stop | MINE |
| **7.2** | still to come, sooner than the end in force | shut for the night | any | Cannot happen | DERIVED |
| **7.3** | still to come, sooner than the end in force | not open yet | any | The end moves. If it is before opening time there is no fun today, **and the page says so before the tap** | DERIVED. Telling: MINE |
| **7.4** | still to come, sooner than the end in force | open | some | Warned against the new end. If under 2 minutes remain, the child gets 2, uncharged | WRITTEN: policy E70, F2. `17-promise.md` 5.6 |
| **7.5** | still to come, sooner than the end in force | open | none | Nothing changes now | DERIVED |
| **7.6** | later than the end in force | not open yet | any | **Only the end moves.** Fun opens at its usual hour | TOLD (DECISIONS). Fault NR6 |
| **7.7** | later than the end in force | open | some | Plays on to the new end | WRITTEN: policy G7 |
| **7.8** | later than the end in force | open / shut for the night | none | Nothing opens. Before the tap: "No minutes left", with Give beside it | DERIVED: policy E8 |
| **7.9** | later than the end in force | shut for the night | some | Fun opens again. The cover offers the way back and **the child taps** | WRITTEN: end.back |

- Two moves of the end: the newest holds (policy G7), and an older, longer one does not come back when it ends (NR7).

## 8. Taking something back: what can be undone

The pot sums for a gift are `15-promise.md` 7.

18 combinations, 11 rows.

| | What was done | Its day | What must happen | Status and source |
|---|---|---|---|---|
| **8.1** | a gift or a yes about time | still today | "Take back", by either parent. Played minutes are never asked for | WRITTEN: policy G6 |
| **8.2** | a gift or a yes about time / a stop / a moved end / a site opened just today | over | **Nothing to take back.** Not offered | PROPOSED: NP10 |
| **8.3** | a stop | still today | "Start fun again" (table 5) | WRITTEN: parent-ux 6 |
| **8.4** | a moved end | still today | Move it again (table 7) | WRITTEN: parent-ux 4 |
| **8.5** | a site opened just today | still today | "Close it again". Applies from now | MINE |
| **8.6** | a site added for always | any | Change the list. From now on. If it becomes homework, offer "give back" | WRITTEN: policy C2 |
| **8.7** | one document shut | any | List that one document as homework. **It stays shut until a parent does** | DECIDED: by its own address. `18-promise.md` 9.6 |
| **8.8** | a no | any | Not rewritten. A gift or an opening is a new thing, named to the child | DERIVED: `10-promise.md` |
| **8.9** | minutes given back | still today | May a parent take these back? No source says. Suggested: yes, as a gift | OPEN (finding 3) |
| **8.10** | minutes given back | over | Nothing to take back | DERIVED: gifts die at 04:00 |
| **8.11** | "Yes, school" or "Leave it" | any | The other may be pressed, while the pictures are kept. No minutes move | MINE |

## 9. Sent, then heard, or not

"Undo" is Start fun again, Take back, or moving the end back. `4-promise.md` 11 owns retries and two laptops.

18 combinations, 9 rows.

| | Pressed | The laptop | The order | What must happen | Status and source |
|---|---|---|---|---|---|
| **9.1** | a new order | hears before the order would end | any | Done once. "On the laptop, 17:04" | WRITTEN: design 8 |
| **9.2** | a new order | stays away until after it | any | Nothing, ever. "Too late, the laptop never heard" | WRITTEN: policy E64. Words: `4-promise.md` 11.3 |
| **9.3** | an undo of one the laptop never heard | any | any | Nothing happens on the laptop. **The child reads nothing** | DERIVED from U67, which gives one line only for a gift that reached them |
| **9.4** | an undo of one the laptop has | hears before the order would end | stop | Fun may start again. The cover goes and the child taps to go back. **No "taken back" line** | WRITTEN: end.back, U67, CS8 in `18-promise.md` |
| **9.5** | an undo of one the laptop has | hears before the order would end | gift | The number drops, one line, once. Two minutes if it empties under a game | WRITTEN: U67, policy E70 |
| **9.6** | an undo of one the laptop has | hears before the order would end | moved end | The old end returns. If it has passed, 2 minutes, uncharged, then shut | WRITTEN: policy F2. Moved end: DERIVED |
| **9.7** | an undo of one the laptop has | stays away until after it | stop | **The laptop stays stopped until the stop's own end.** The parent must read "not confirmed", never "started" | DERIVED: design 8 |
| **9.8** | an undo of one the laptop has | stays away until after it | gift | The child keeps the gift and may play it. Never asked back | DERIVED: policy O4 |
| **9.9** | an undo of one the laptop has | stays away until after it | moved end | The moved end holds there until the day turns | DERIVED |

## 10. Correcting a charge or a guess about school

The stretch is a run of minutes on the day page. Only a named parent moves minutes, and **no button takes any**.

16 combinations, 8 rows.

| | Those minutes | The parent presses | What must happen | Status and source |
|---|---|---|---|---|
| **10.1** | are a gap: no picture and no reason | any | **No button,** and no word of minutes there | WRITTEN: U62, `3-promise.md` 10 |
| **10.2** | used fun time | "Yes, school" | The child reads it. "Give back 20 too?" is offered in the same step | Answer: WRITTEN, design 5. Offer: MINE |
| **10.3** | used fun time | "Give minutes back" | Given, at most what was taken, once. This press is the answer. When: `15-promise.md` 8.5 to 8.7 | WRITTEN: design 5 |
| **10.4** | used fun time | "Leave it" / nothing | They stay used. The child's words stand on the page | WRITTEN: design 5 |
| **10.5** | used the "For school" allowance | "Give minutes back" | Returned to that allowance, not the pot. For the function to settle | WRITTEN: `topics/screens-homework.md` |
| **10.6** | used the "For school" allowance | "Yes, school" / "Leave it" / nothing | No minutes move. After "Yes, school" the child reads it | WRITTEN: design 5 |
| **10.7** | cost nothing | "Yes, school" / "Leave it" / nothing | No minutes move. **Never charged afterwards,** whatever anyone decides it was | DECIDED for software. For parents: WRITTEN, design 5 |
| **10.8** | cost nothing | "Give minutes back" | Not offered | DERIVED |

- "That was not school" has no button. To change what happens next time, list the site as fun.
- Software may suggest "cannot tell" or "school". It presses nothing. DECIDED.

## 11. The two parents answer the same stretch

Questions a child asked are different: there the first answer stands (`20-promise.md` 5).

9 combinations, 6 rows.

| | First | Then the other parent | What must happen | Status and source |
|---|---|---|---|---|
| **11.1** | "Yes, school" | "Yes, school" / "Leave it" | "Yes, school" stands. The second parent is told | WRITTEN: design 5, the kinder holds |
| **11.2** | "Leave it" | "Yes, school" | "Yes, school" stands | WRITTEN: design 5 |
| **11.3** | "Leave it" | "Leave it" | Counts once | DERIVED |
| **11.4** | "Yes, school" / "Leave it" | "Give minutes back" | Given: it is the kinder | WRITTEN: design 5 |
| **11.5** | gave minutes back | "Yes, school" / "Leave it" | The minutes stay given. Nothing is taken | DERIVED |
| **11.6** | gave minutes back | "Give minutes back" | "Already given back, by Sam" | PROPOSED: `redteam/24.md` 8 |

## What the child is told

A list, not a table of combinations.

| What happened | They read | Source |
|---|---|---|
| Minutes given | Who, and how many | WRITTEN: yes.time, design 6 |
| A gift taken back after it reached them | One line, once, naming who | WRITTEN: U67. The name: MINE |
| A stop | Who, and until when, on the cover and their own page | WRITTEN: lock.now. Cover: `17-promise.md` finding 8 |
| A stop lifted | No message. The cover goes, or offers the way back | WRITTEN: U67, end.back |
| End of fun moved | Who, and the new time, once | PROPOSED: `17-promise.md` 5.10 |
| "Yes, school" or minutes given back | Who said so, and the minutes | WRITTEN: why.yes |
| "Leave it" | Nothing new | DERIVED: design 5 |

All of it is also listed, dated, on their own page for as long as the day is kept (DERIVED: design 6, no secret surveillance).

## Tests

U65 (every order of two parents' presses) and U67 (the child's line) already exist. Do not write them twice. Each below is one file or one short sitting, with a made-up child and clock.

| | Do | Pass |
|---|---|---|
| **GS1** | Tables 2 to 4 against the laptop's rules, with the function replaced by a stand-in for each answer | Each fits its row |
| **GS2** | Tables 5 and 6, both parents, both orders | As written. No gift ever lifts a stop |
| **GS3** | Table 7 at 08:00, 17:00 and 19:05, fun 15:30 to 19:00 | Fun never opens before 15:30 |
| **GS4** | Table 9: the laptop hears a stop, goes away, the stop is lifted, it returns before and after the end. The same for a gift and a moved end | The parent page never says done early. The minutes agree once it is back |
| **GS5** | Tables 10 and 11 on the server | No path lowers the child's minutes. A gap has no button |
| **GS6** | Stop at 00:10 for 1 hour, and "rest of today" at 03:50 | Both over at 04:00 at the latest |
| **GS7** | Test Chromebook: stop with a game on show and a half-typed document beside it | Game shut, sentence whole |

## Not worth building

- **A button that takes minutes,** or marks a claim false. Talk instead.
- **A free pass for a special evening** (policy P5). "Give" and "Fun until" do it.
- **Pausing the whole laptop.** It is in the studies, not design-v3, and it stops homework.
- **A history of who undid whom.** The record and one line are enough.

## Questions for a parent

1. School pages stay open during a stop. All right? (Finding 1)
2. May you take back minutes you gave back by mistake? Suggested: yes, that day. (Finding 3)
3. Are two stop lengths enough, "1 hour" and "Rest of today"? (Finding 4)

## Weak points

- Tables 1, 6, 8 and 9 rest most on rows marked DERIVED or MINE.
- No source says what the parents' page does for a stop when limits cannot be read.
- Nothing was tried on a Chromebook, and no child has read these words.
