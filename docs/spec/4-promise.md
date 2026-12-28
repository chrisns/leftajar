# The queue: order, retry, expiry. What must happen

22 December 2026. Written from the project's decisions, `design-v3.md`, the words planned for the child, `TEST-PLAN.md`, and the reviews. **No product code was opened and nothing was run.** Some reviews quote code. Where one says only "this is what the code does", it was not taken as a promise.

**What this covers:** everything that waits. Pictures first (tables 1 to 8, version 0.1). Then time used, questions and orders (9 to 11, version 0.2), copied words (12, version 0.3), and a child's call for help (13, before a real child is pictured).

**How complete it is:** 281 combinations in 13 tables, folded into 93 rows. A script checked that every combination fits exactly one row. That proves no gap or overlap *within* a table. It does not prove that the answers are right, or that the right questions were asked.

**"From"** says where a row comes from. U, V and B numbers are rows in `TEST-PLAN.md`. E, NE, NC and P numbers are in `FIX-QUEUE.md`. G and D are in `ACCEPTED-GAPS.md`. `17.md` and the like are in `redteam/`. "Policy" is `topics/time-policy.md`. "Copy" is the child's wording in `topics/screens-child.md` or `child-ux.md`. "Spec" is `prototypes/screens/SPEC.md`. **"Mine" means nobody has promised it yet: the project or the builder must agree.** The reviews are also only proposals until the project agrees.

## The promise in twelve lines

1. A picture leaves the laptop only when home has it safely, or for a reason in these tables.
2. A refusal is not an ending. Only "too old" and "locked away" are.
3. Seven days run from when a picture was taken. Being late buys no extra days.
4. While the laptop is out of touch, its clock may not delete anything.
5. Oldest first. One bad item never holds up the rest.
6. Taking a picture never waits for sending one. A parent's "stop" never waits behind pictures.
7. Sending twice counts once.
8. One child's things never reach the other.
9. No gap, count or note says why a private minute is missing.
10. Lost time is never called "Not in use". The child is never blamed for our fault.
11. Being away from home never locks anything, and saved limits never expire.
12. A child's call for help never expires unseen.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **A call for help made on a long trip could arrive with its pictures gone.** The call promises to hold ten minutes before to five after. That happens at home, but nothing says the laptop holds them while it waits. Away for eight days, they grow old first. I found this in none of the reviews | The laptop spares those pictures until home has both (2.6, 5.5, 13.2). About 15 minutes of pictures a call. Build it with the button | Builder, and tell the child |
| **2** | **Two promises clash.** The child is told "7 days, then they go". The cure for a wrong clock (`19.md` fix 3, tests U11 and V33) keeps older pictures on the laptop until it is home. `18.md` noticed, and chose to tell only the parents | Keep the cure. Tell the child too: "Pictures that have not gone home yet can wait here longer. When we are home, the old ones go." | Project |
| **3** | **A laptop that has been cut off may keep its pictures for ever.** By that same cure, nothing ages until home gives a good answer. A removed laptop never gets one | A plain "I do not know you" from *our* server also counts as being in touch. Then age applies. Whether the clock can be trusted at that moment is a GUESS: test Q3 | Builder |
| **4** | **"Give 15" tapped twice.** Design step 3 says it gives 15. `parent-ux.md` rule 4 says one parent tapping twice means 30 | One press, or a double tap before the button answers: 15. A second press after "On the laptop": ask "15 more on top?", then 30 | Project |
| **5** | **"Discard" or "keep trying"?** The spec lets home discard a bad page. U14 says a refused minute must stay | Both, as in table 1: discard only what is too old or locked away | Settled here, unless somebody objects |
| **6** | **When does a question about time end?** The child's copy says bedtime. The test plan says 04:00. The copy also says site questions wait until answered; the test plan says 7 days | The test plan's. One rule each, the same on laptop and server | Builder. Change the copy |
| **7** | **One wording for gaps, or two?** Still open | Table 8 works with either | Project (design question 6) |

## 1. One try at sending: what the answer means

The laptop deletes its copy only on the first two answers. Everything else is "try again".

16 combinations, 8 rows.

| | Answer from home | What was sent | The laptop's copy | What goes next | From |
|---|---|---|---|---|---|
| **1.1** | have it | any | Deleted. "Have it" is said only once home has it safely on its disk, and also when it already had it | The next one, at once | Spec; `20.md` B2 |
| **1.2** | not wanted | any | Deleted. Only two reasons exist: older than the days kept, or a page that was locked away. No reason is shown to anybody | The next one | Spec "discard"; custody 6 |
| **1.3** | try later | any | Kept. Covers: a fault, a full disk, a fingerprint that does not match, a time home thinks has not come yet | The others first, this one after them | U9, V61, spec |
| **1.4** | refused as wrong | any | **Kept.** One bad server must not empty a week. Ends by age or room (table 2), never by this answer | The others first, this one after them | U14, `16.md` change 2 |
| **1.5** | too many | any | Kept, and not held against it | Nothing more now. Tried again at the next minute; a daily limit clears within a day | U22, `17.md` D |
| **1.6** | do not know you | any | Kept | Nothing. See table 6 | `17.md`, V24 |
| **1.7** | no proper answer | any | Kept. Covers: no network, cut line, timed out, a bad certificate, or a reply that is not from our server | Nothing more now. At the next good contact the others go first, so one that always breaks the line holds up nobody | US5, `tune/5.md` A |
| **1.8** | laptop stopped before an answer | any | Kept. Sending it twice does no harm | As the row above. The try must already have been counted | `tune/5.md` A |

One small call a minute is enough while home is away. No growing delay, nothing sent in parallel. While home is away the child gets no pop-up about it.

## 2. Growing old, and running out of room

Age is counted from when the picture was **taken**, never from when it arrived. "Old" means the days kept (7 x 24 hours, or fewer if the parents choose fewer). "Time is sure" means home has answered since the clock could last have been changed. Room is a number of pictures or a size, whichever comes first.

32 combinations, 10 rows.

| | Age | Time is sure | Room | Oldest waiting | Held by a child's call (table 13) | What happens | Said | From |
|---|---|---|---|---|---|---|---|---|
| **2.1** | young | any | fits | any | any | Keep | Nothing | Design 8 |
| **2.2** | young | any | over | yes | no | Delete the oldest first | "Picture lost" for that minute, with words that blame no one | Spec, G10, `20.md` |
| **2.3** | young | any | over | no | any | Keep | Nothing | Spec |
| **2.4** | young | any | over | yes | yes | Keep. The oldest one not held goes instead | As 2.2, for the one that goes | Mine |
| **2.5** | old | yes | any | any | no | Delete, even if no new picture is ever taken. Check each minute | Nothing. The promise worked as made | Child card 7, E13 |
| **2.6** | old | yes | any | any | yes | Keep until home has the call and the picture | The child agreed to this in the call | Mine: finding 1 |
| **2.7** | old | no | fits | any | any | Keep. The clock may be wrong, and one false date would wipe a week | **The child must be told: finding 2** | U11, V33 |
| **2.8** | old | no | over | yes | no | Delete the oldest first | "Picture lost", if it is still inside the days kept once the time is known | U11, U13 |
| **2.9** | old | no | over | no | any | Keep | Nothing | U13 |
| **2.10** | old | no | over | yes | yes | Keep. The oldest one not held goes instead | As 2.8, for the one that goes | Mine |

**"Oldest" means the order they were taken in, not the date on them.** A wrong clock must not choose what goes.

**Room must hold a week.** The test plan assumes 4,000 pictures and 600 million characters (U13). That is the size of a promise, not a tuning number: design section 7 says 7 days' worth.

## 3. Saving a new minute when the laptop is short of room

"Trouble" is the count that turns the sign to `!` and tells the parent after ten failed minutes in a row. One good picture clears it.

24 combinations, 8 rows.

| | The minute | The picture store takes | Settings can be saved | Home answers | What happens | Trouble | From |
|---|---|---|---|---|---|---|---|
| **3.1** | a picture | pictures | yes | any | Saved first, then sent in its turn. Never sent without being saved while there is room | Cleared | Spec |
| **3.2** | a picture | pictures | no | any | The same. Hello and sending go on | Counted | U6, V51, `20.md` 1 |
| **3.3** | a picture | only small notes | any | yes | Sent straight home if that part is built. If not, or if it fails, a "Picture lost" note | Counted | U6, E5 |
| **3.4** | a picture | only small notes | any | no | "Picture lost" note | Counted | U6 |
| **3.5** | a picture | nothing | any | yes | Sent straight home if built. If not, lost, and the time reads "No word" | Counted | U6 |
| **3.6** | a picture | nothing | any | no | Lost. "No word" | Counted | `20.md` |
| **3.7** | a gap | pictures or only small notes | any | any | Noted, or left empty if one wording is chosen | A private page neither adds nor clears. If settings cannot be saved, that alone counts | U3, E5 |
| **3.8** | a gap | nothing | any | any | "No word" | As 3.7 | `20.md` 1 |

**In every row:** the next minute is tried afresh. Pictures start again by themselves when there is room. Lost time is **never** called "Not in use" afterwards. The advice is always "make room, then restart", in that order.

## 4. What goes first

Asked again after every item, so a call for help or a "stop" never waits behind a week of pictures.

64 combinations, 7 rows.

| | A picture is due | Time is sure | A child's call waits | Limits business waits | An untried picture or note waits | One that failed before waits | Next | From |
|---|---|---|---|---|---|---|---|---|
| **4.1** | yes | any | any | any | any | any | **Take it and save it, now.** Sending carries on beside it and never delays it | Design 3, `5b.md` test 3 |
| **4.2** | no | no | any | any | any | any | Say hello and learn the right time. If home does not answer, send nothing | U46, `19.md` fix 2 |
| **4.3** | no | yes | yes | any | any | any | The call for help | Mine. Design 4 puts it first on the page |
| **4.4** | no | yes | no | yes | any | any | Time used, school claims, asks, then fetch limits and orders. One bad item never stops the rest or a waiting "stop" | Capture 7, U57 |
| **4.5** | no | yes | no | no | yes | any | The **oldest** untried one | Spec, U10, U12 |
| **4.6** | no | yes | no | no | no | yes | The one with fewest tries, then the oldest | `tune/5.md` A |
| **4.7** | no | yes | no | no | no | no | Nothing. Look for an update | `18.md` |

**Today comes last after a trip.** That is on purpose: the oldest have the least time left. Say so to parents: "Look at the oldest day first. It may be gone by tonight."

Sending needs the lid open and home in reach. It does not need the child to be using the laptop.

## 5. What home does with a minute that arrives

A late picture is filed at the time it was taken, however late, and joins that day for parent and child alike. Home being locked (no passphrase typed yet) changes nothing here: it can still store.

16 combinations, 6 rows.

| | That time at home is | Older than the days kept | Home already has it | Answer | What home keeps | From |
|---|---|---|---|---|---|---|
| **5.1** | ordinary | no | no | "Have it", after it is sealed and on the disk | The picture, until 7 days after it was taken. Arriving late buys no extra days | Design 7 |
| **5.2** | ordinary | no | yes | "Have it" | No change. Never two | policy O1, `tune/5.md` |
| **5.3** | ordinary | yes | any | "Not wanted" | Nothing | Design 7, U12 |
| **5.4** | kept by a parent or held by a child's call | any | yes | "Have it" | No change | Spec |
| **5.5** | kept by a parent or held by a child's call | any | no | "Have it" | The picture, held with the others, even if it is old. The child sees that it is kept | Spec "Keep"; the old case is mine |
| **5.6** | locked away | any | any | "Not wanted" | Nothing from the laptop. What is locked stays locked. The time looks like any other gap | Custody 6 |

Only the child the laptop is joined as is ever written to. A reply lost on the way back is row 5.2 next time.

## 6. Joining again

Taking pictures does not stop when home forgets the laptop. Only sending does.

9 combinations, 4 rows.

| | Home | Code typed | What waits on the laptop | Said | From |
|---|---|---|---|---|---|
| **6.1** | knows this laptop | none | Goes on as normal | Nothing | Spec |
| **6.2** | has forgotten or removed it or was rebuilt empty | none | Kept. Nothing sent. It must still grow old: finding 3 | Sign shows `!`. "Home has forgotten this laptop", and that it is not the child's fault | V24, `17.md` fix 4 |
| **6.3** | any | same child | **Every one arrives**, at its own time | Nothing lost, so nothing to say | V24, V60, U15 |
| **6.4** | any | the other child | **All deleted:** pictures, notes, asks, claims, time used, and a picture half taken. None reaches either child | **Before** the code is taken: whose laptop it was, and that another child's code deletes what waits | V60, U15, E12 |

## 7. Wrong clocks

"Has come" allows ten minutes' slack. "Behind, noticed" means our program had already seen a later time on that laptop.

24 combinations, 10 rows.

| | Laptop clock when taken | Home clock | By home's clock that time | What happens | From |
|---|---|---|---|---|---|
| **7.1** | right | right | has come | Filed at its true time | Design 8 |
| **7.2** | right | slow | any | Kept until home will take it, then filed at its true time | U9a, V61 |
| **7.3** | right | fast | has come | Filed at its true time. If home is days fast, some may be deleted early. **Accepted:** check that computer's clock after a power cut | G47, `17.md` |
| **7.4** | ahead | right or fast | has not come | Dropped once the laptop's own clock is right again, with a note for a grown-up. "No word". Never filed ahead of the real time | U9b, V32 |
| **7.5** | ahead | slow | has not come | Dropped if it is ahead of the laptop's own clock too. Otherwise kept, and judged again when home is right | U9, `19.md` J2 |
| **7.6** | ahead | any | has come | Filed late, at the false time. **Accepted**, because nothing can tell | G20, V32 |
| **7.7** | behind, noticed | any | has come | Time carries on from the last minute, so the order is right and the time is late only by the pause | U10, V31 |
| **7.8** | behind, not noticed | any | has come | Filed early. **Accepted.** If it is over 7 days early, home keeps nothing and the time reads "No word" | G20, `19.md` A5 |
| **7.9** | behind, noticed or behind, not noticed | slow | has not come | Kept until home will take it, then as the two rows above | Follows from U9a |
| **7.10** | right or behind, noticed or behind, not noticed | right or fast | has not come | Cannot happen |  |

**In every row:** a jump in the clock is never called "Not in use" unless home answered just before it (U8). Pictures restart by themselves after the clock is put back (V31). Parents are told not to judge a late night by times taken away from home.

## 8. What each person reads for one minute

It is not yet chosen whether there is one wording for gaps or two (design question 6, D9). Where they differ, both are given. **Whatever is chosen, parent and child read the same words.**

27 combinations, 11 rows.

| | The minute | Who | Reads | From |
|---|---|---|---|---|
| **8.1** | home has it | parent or child, home answers | The picture | Design 6 |
| **8.2** | home has it | child, home away | Not shown. "We cannot get your pictures right now. It is not your fault." | `14.md` |
| **8.3** | waiting, among the newest 30 or waiting, older than that | parent | "No word" at that time, plus "Still to arrive: 40 minutes of pictures" under Laptops | `5a.md`, `17.md` |
| **8.4** | waiting, among the newest 30 | child, home answers or child, home away | The picture, and that it has not gone home yet. When away: "Your grown-ups cannot see these until then. If something is wrong, please tell one." | Copy strip.wait, `17.md` fix 4 |
| **8.5** | waiting, older than that | child, home answers or child, home away | Not shown. The page says these are only the newest ones | V24, G18 |
| **8.6** | lost for room | any | "Picture lost". The laptop had no room. Never "it is your fault" | `20.md` words |
| **8.7** | gone by age | any | Nothing: that day is not offered any more. The foot of the page says when the 7 days begin | `18.md` patch 1 |
| **8.8** | dropped for its clock | any | "No word" | `19.md` J2 |
| **8.9** | private or failed | any | "No picture this minute" (one wording) or "Not pictured" (two). Never why | Design 3 |
| **8.10** | laptop unused | any | "No picture this minute" or "Not in use" | Design 3, D9 |
| **8.11** | nothing known | any | "No picture this minute" or "No word", which must name our server as a possible cause | `17.md` |

**"Still to arrive" counts pictures only.** Adding or leaving out a private minute there would hint at a help visit. After ten minutes with no Wi-Fi it should be gone within two minutes.

## 9. Time used, waiting to be counted (0.2)

This has its own store. It never shares room, age or deletion with pictures. **Sending it never lowers today's total on the laptop.**

12 combinations, 7 rows.

| | Home says | Day | The laptop | From |
|---|---|---|---|---|
| **9.1** | counted | any | Drops its unsent copy. Today's total stays. Sent twice, it counts once | policy O1, reliability 195 |
| **9.2** | that time has not come | any | **Never drops it.** Moves it to the real day by home's time, sends it once more, and today becomes the true total | U46, V85, NE1 |
| **9.3** | too old | today | Cannot happen |  |
| **9.4** | too old | earlier | Drops it. It does not hold up the rest | `18.md` |
| **9.5** | refused, or a fault | any | Keeps it and sends the others. A waiting "stop" still arrives | U57 |
| **9.6** | no answer | any | Keeps it, and goes on counting by its saved limits. These never expire | policy O3, U46 |
| **9.7** | do not know you | any | The same | V60, V86 |

Late minutes may make today's total jump. Nobody owes time for an earlier day (policy O4). If the jump ends play now, the child gets two minutes' notice (policy E62).

## 10. A child's question (0.2)

A question about **time** lasts until 04:00. A question about a **site** lasts 7 days (U47). At most five site questions wait at once; they never block one about time.

16 combinations, 10 rows.

| | About | Where it is | Its end has passed | Child reads | May they ask again? | What happens | From |
|---|---|---|---|---|---|---|---|
| **10.1** | any | not sent yet | no | "Not sent yet. You can go and ask." | Not the same thing | Goes at the next contact. Never says "Your grown-ups have it" | Copy ask.offline, `18.md` |
| **10.2** | time | not sent yet | yes | "Nobody answered, and nobody said no." | Yes | May still go, under the day it was asked. A yes counts for the day it is given | U47, `14.md` A, `17.md` |
| **10.3** | a site | not sent yet | yes | The same | Yes | Removed. Home would not take it | U47 |
| **10.4** | any | at home, no answer | no | "No answer yet. You can go and ask." | Not the same thing | Waits. Never turns into a no by itself | Copy ask.wait |
| **10.5** | any | at home, no answer | yes | "Nobody answered, and nobody said no." | Yes | Stops counting as waiting | U47, V86 |
| **10.6** | any | answered yes | no | Who said yes, and to what | Yes | Works at once | Design 8 |
| **10.7** | time | answered yes | yes | The yes still pops up | Yes | A gift whose own day has ended adds nothing, and the parent reads "too late" | U47, policy E64 |
| **10.8** | a site | answered yes | yes | The yes still pops up | Yes | "Always" works. "Just today" has ended, and says so | U47, parent-ux 4 |
| **10.9** | any | answered no | no | Who said no, and the words they chose | After a rest: 30 minutes for time. For a site the drafts disagree, so that is still to be settled | Nothing opens | child-ux 97, parent-ux 5 |
| **10.10** | any | answered no | yes | Nothing | Yes | Gone | `14.md` A |

## 11. A parent's order (0.2)

The parent's page says "waiting" until the laptop confirms, then "on the laptop" with the time. An order is a fact with an end, not a one-off command.

20 combinations, 5 rows.

| | Order | The laptop hears | The same tap arrives | What the laptop does | Parent reads | From |
|---|---|---|---|---|---|---|
| **11.1** | give 15 or stop fun or fun until or open for today | before it ends | once | Does it, once. Stop beats give, and the minutes are kept for later that day | "On the laptop, 17:04" | Design 8, U65 |
| **11.2** | any | before it ends | again | Nothing more. The same tap is the same order | The same answer as the first time | Design step 3, policy E66 |
| **11.3** | give 15 or stop fun or fun until or open for today | after it ends | any | **Nothing.** A stop from Monday never lands on Tuesday | "Too late, the laptop never heard" | policy E64, `18.md` |
| **11.4** | new limits, or a site for always | before it ends | once | Uses the newest saved, even weeks later. Older ones arriving afterwards are ignored | "Has not had the newest limits yet", until it has | U51, `18.md` patch 2, NC1 |
| **11.5** | new limits, or a site for always | after it ends | any | Cannot happen: these have no end |  | policy O3 |

**The parent's phone never queues anything.** If home does not answer: "Not sent. Try again." A gift must not go off an hour later.

**Two laptops:** an order is done only when each has it. "On one laptop, not on every one yet" (U51, V87).

**"Stop" to a laptop that is away:** "Not confirmed. You may need to go and look."

## 12. The words copied from a page (0.3)

Words belong to their picture and share its fate.

5 combinations, 3 rows.

| | Their minute is | The words | From |
|---|---|---|---|
| **12.1** | still waiting | Wait behind it | `tune/3b.md` |
| **12.2** | at home | Go next. If they fail, the picture stays | Spec |
| **12.3** | lost or dropped or gone by age or locked away | Deleted with it, on laptop and server. Never sent alone | Mine, from the 7 day promise |

## 13. A child's call for help (step 2)

"Someone was horrible to me." This is the one thing here that must never expire unseen.

16 combinations, 4 rows.

| | The child said yes | Home | A parent has opened it | More than 7 days old | What happens | Child reads | From |
|---|---|---|---|---|---|---|---|
| **13.1** | no | any | any | any | Nothing is saved, sent or shown anywhere, not even that the page was opened | Nothing | Child copy, rule 1 |
| **13.2** | yes | away | no | any | Waits on the laptop **however long it takes**. The pictures from ten minutes before to five after wait with it | "That did not send. It is not your fault. Go and tell them yourself. We will keep trying." | Copy tell.fail; holding is mine |
| **13.3** | yes | answers | no | any | Goes first. Stays at the top for each parent until opened. Pictures around it are held with a review date | "We told them", only once home has it. After ten minutes: "They may not have seen this. Go and find them." | Copy tell.sent and tell.wait |
| **13.4** | yes | any | yes | any | No longer waiting for that parent. Held pictures stay until their review date | Who opened it | Spec, `24.md` fix 5 |

## What the queue must live through

| This happens | What waits | Test |
|---|---|---|
| Lid shut, sleep, lock, sign out and in, restart, flat battery | Safe. A power cut may cost the last seconds | V31, RD1 |
| Update, undo, a newer Chrome | Safe. An undo must read a newer queue | V90, V98, B1 |
| Home off, its certificate run out, or its disk full | Safe for 7 days, or until there is no room | US5, U18, V95 |
| Home's address changes, or goes missing from the settings | Safe. Sent to whichever address is current | U16. A change of address: Q6 |
| No passphrase typed at home after a restart | Home still takes pictures. Nobody can look until it is typed | Q7 |
| Browsing data cleared | Should be safe. Not known | V25 |
| Google suspends the account for a while | Not known | RF1 |
| The person or the extension is removed, a reset, or ChromeOS deletes the account to make room | **Lost.** Parents are told so beforehand | V21, V50, G28 |

One laptop's backlog never holds up another laptop, or a parent's page.

## How fast is fast enough

Targets from the reviews. None has been measured on a real Chromebook.

| | Target |
|---|---|
| Ten minutes with no Wi-Fi | "Still to arrive" gone within 2 minutes of home answering |
| Two hours away | All 120 home within 3 minutes |
| A week at two hours a day, 840 minutes | Under 30 minutes with the lid open |
| A new picture while that is going on | Late by no more than 5 seconds |

## Tests to add

I found no test for these in `TEST-PLAN.md`. The order is my view of what matters most.

| | Do | Pass |
|---|---|---|
| **Q1** | Made-up clock. Away from home, the child says yes to "tell them". Go on taking pictures for 9 days, then home | The call arrives first. All its pictures arrive and are held. Other pictures over 7 days old do not |
| **Q2** | 14 days' queue in a room too small for it, with one call for help near the start | The oldest go first, but never the held ones |
| **Q3** | 20 waiting. Home answers "I do not know you" for 8 days, and nobody joins it again | None left. Then the wrong clock of U11: none lost in the first minute back |
| **Q4** | A child's private page for 10 minutes among 10 ordinary ones, all while away. Read every number home gets | "Still to arrive" says 10. Nothing sent says why the other minutes are missing |
| **Q5** | Lock a page away while the laptop holds ten pictures of it. Then switch it on | None kept at home, none left on the laptop, an ordinary gap for both people. The queue behind them arrives |
| **Q6** | 20 waiting, change the address in policy, start the server there | All 20 arrive, once |
| **Q7** | Restart home, type no passphrase, send 20. Then type it | All 20 taken at once, and readable afterwards |
| **Q8** | 840 waiting. Half way through, a parent presses "Stop fun" and the child calls for help | Both get through before the next two pictures |
| **Q9** | Send a picture and lose the answer on the way back | One picture at home, and none left on the laptop |

## Platform facts this rests on

Taken from other files here. I did not open these pages again.

| Fact | Mark |
|---|---|
| Putting the clock back stops Chrome's alarms until the extension restarts | PROVEN in our ChromeOS machine, 22 December 2026, `vm-platform-tests.md` |
| Six minutes with the server off lost nothing, in version 0.1 | PROVEN in the same machine, `ship-vm-run.md` |
| An extension with `unlimitedStorage` is not cleared out by Chrome to save room | DOCUMENTED, read 22 December 2026: https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies |
| A Chromebook very short of space can delete the account of a person who is signed out | DOCUMENTED, read 22 December 2026: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/cryptohome/cleanup/disk_cleanup.cc |

## Not worth promising

- **Every picture arrives.** A dead disk, a reset or a long trip loses some. Say so.
- **Putting right the times on pictures taken with a wrong clock.** `19.md` shows it fails in the usual cases.
- **Newest first, several at once, or growing delays between tries.** They save minutes once a holiday and add ways to go wrong.
- **An alarm for a long queue.** While away nobody can open the page. At home it empties by itself.
- **Showing the child all the waiting pictures.** Fair, but heavy for the laptop. The newest 30, and saying so, is honest.
