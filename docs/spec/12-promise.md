# The parent home screen: which state is shown when

Written 22 December 2026 for a parent and for whoever builds it. It covers the first screen a parent sees after signing in. **No product code was opened and nothing was run.** It says what must be true, not what is.

**How complete it is:** 309 combinations in 14 tables, folded into 85 rows. A script checked that each fits exactly one row. It checked the folding, not whether the answers are wise. Tables 2, 16 and 17 are lists.

**Not repeated here:** signing in, out and the lock (`11-promise.md`). The gaps on a day (`3-promise.md`). Keeping and deleting (`5-promise.md`). Who may see what (`10-promise.md`). Orders and questions on the laptop (`4-promise.md`). Versions (`7-promise.md`).

## The promise in twelve lines

1. **It is always clear how old the page is.** If home cannot be reached, it says so within 40 seconds and keeps what was there, with its time.
2. "No pictures yet today" is said only when home was asked, and has none.
3. **A child's call for help comes before everything else about a child, however old, for each parent until that parent opens it.**
4. A quiet laptop is plain grey. A broken one is red. The page never guesses which it is.
5. The red line needs a known fault. Nothing a child visits can cause it.
6. **The picture shows when it was taken, and no other remark.**
7. **A help visit leaves the same card as a new tab or a shut lid.** Only "Last heard from" can differ (finding 2).
8. It never says all is well. There is no tick, no green and no score.
9. One child's trouble never hides another child.
10. Nothing looks done until the laptop has done it.
11. Time left is what really ends first, and matches what the child sees.
12. It never says what a page was for. A parent judges that, with the context, on the day.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. It has not been agreed separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

*design n* = `design-v3.md` section n. *custody*, *parent-ux* and *time-policy* are in `topics/`. *strip, tell, sign* = the child's words in `topics/screens-child.md`. *redteam, tune* = the numbered files in `swarm/`. U, V, B, R = `TEST-PLAN.md`. E, S, P, M, N = `FIX-QUEUE.md`. *Plans* are in `future/`.

**Where they clash,** the project's stated aims win, then design-v3. The "Today" screen in `parent-ux.md` was drawn before pictures were the core, so it loses to both. **Every number of seconds or minutes from `tune/9.md` or `tune/23.md` is PROPOSED.** Tables marked 0.2 start with limits.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **The red line has two wordings.** The child's words, U3 and `3-promise.md` say "Pictures are not working". `redteam/20.md` and `tune/23.md` say "Pictures are having trouble. See Laptops, below." | The second, for parents. It is true when pictures are only stuck, and it says where to look. Keep the child's own words, which add "It is not your fault". Then mend U3 | Builder |
| **2** | **The card still gives a parent watching closely a hint.** "Last heard from just now" beside "Taken 15:45", at 16:42, means the laptop was on with nothing pictured. That is a help page, a bank, a new tab, a film outside Chrome, or a laptop left open. The page does not say which. But design-v3 promises that a second person "cannot tell" | Accept it, never remark on it, and tell each parent what it can mean. Hiding either time would hide a real fault. The test should say "cannot tell it from any other gap" | A parent |
| **3** | **A call can outlive its pictures.** U81 keeps it for the second parent until they open it. Its pictures have a review date. If that starts when the *first* parent opens it, as `5-promise.md` finding 2 suggests, Sam may open a call with nothing left to see | The call stays. It says: "Its pictures have gone. Ask Alex." | Parents |
| **4** | **The page cannot tell "wrong Wi-Fi" from "home is broken".** One sentence covers both, on purpose. And if home was never reached on that phone, the page itself may not open at all | Keep the sentence. Put it on the printed card too | Builder |
| **5** | **Every glance is a look.** The front page shows a picture, so opening it to give 15 minutes tells the child "Alex looked at this day" (`10-promise.md` 7.2). Soon the line may be there every day and mean nothing | Keep it for now, because it is true. If the child's line becomes noise, put the picture behind one tap. Do not quietly stop recording | A parent |
| **6** | **Does opening pictures need a passphrase after a restart?** design 7 says yes. A later plan says no | If no, delete row 7.3 and its words. Everything else stands | A parent |
| **7** | **A reset laptop could raise the two-day line for ever,** as its old entry stays silent (`6-promise.md` finding 5). Table 9 hides that while the other is in use. But it also hides a second laptop that really has gone quiet | Accept on the card. Each laptop keeps its own line under Laptops. Cut off the old one | Builder |
| **8** | **After midnight the card goes blank.** At 00:05 it can say "No pictures yet today", even with a laptop used all evening. U20 asks for this | Keep it. Yesterday's picture under "today" would be worse. The day is one tap away | Nobody, unless it annoys |
| **9** | **"Not sent" may be untrue.** `4-promise.md` 11 says "Not sent. Try again" when home does not answer. But the reply may be what was lost | "This may not have got through. Trying again is safe: it counts only once." (`tune/14.md`) | Builder |
| **10** | **When does the call for help arrive?** design-v3 puts the button in step 2, before a real child. The roadmap waits for it to ring a phone, later. This page works only at home, and nobody watches it | A parent chooses. Until then the child is told to come and find you, and **no part of table 15 is shown** | A parent |
| **11** | **Many rows name a parent:** "by Sam", "Alex has seen it". That needs two names, and with one shared name that cannot be done (`11-promise.md`, promise 1 and section 14) | Two names before a real child. Until then say "a parent", never a name that may be wrong. Table 15 cannot work at all with one name, as it is kept for each parent | A parent, then builder |

## Already in the queue

Known faults that break these tables. Not new, and not counted as findings: **P1** (a hung home raises no alarm), **P3** ("No pictures yet today" when today was not read), **P5** (last night called "Today"), **P7** (the page jumps), **P9** and **NP3** (signing out), **P12** (a damaged picture looks empty), **E1** (our own page pictured), **S2** and **M2** (what is said about versions), **NP8**, **NP10** and **NP15** (limits). P1 and E1 come first.

## 1. Which page is it?

"No answer" means the call failed, home answered with a fault, or 20 seconds passed. "Showing" means this page has already drawn a home screen or its lock.

18 combinations, 8 rows.

| | Sign-in | Home | Page | What the parent sees | Status and source |
|---|---|---|---|---|---|
| **1.1** | good | answers | any | **The home screen.** Table 2 onwards | DERIVED: design 8, "see the day" |
| **1.2** | ended, or none | answers | any | **The sign-in form.** Everything else goes. If a page was showing: "You have been signed out" | PROPOSED: `11-promise.md` 5.2 |
| **1.3** | locked (0.2) | answers | any | **The locked page:** the parent's name, the passphrase box, Sign out. If a child has called or asked: "Something needs a parent. Unlock to see it." Never who or what | PROPOSED: `11-promise.md` 9 |
| **1.4** | any | has not answered yet | opened fresh | "One moment". No names, no "no pictures", no "just now" | PROPOSED: P1, P3 |
| **1.5** | any | no answer | opened fresh | "Cannot reach home. This page works only on the home Wi-Fi. If this phone is on it, the server is off or has a fault." And Try again. See finding 4 | PROPOSED: `tune/14.md` |
| **1.6** | good / ended, or none | has not answered yet | showing | What was there, with its true age. Table 3. It cannot know yet that a sign-in has ended | PROPOSED: `tune/9.md` |
| **1.7** | good / ended, or none | no answer | showing | What was there, under "Cannot reach home". Table 3 | PROPOSED: `tune/9.md`, P1 |
| **1.8** | locked (0.2) | has not answered yet / no answer | showing | **Stays locked** | PROPOSED: Lock plan |

- **0.1 has no lock.** Whoever opens a parent's phone sees this screen, for every child, for up to 30 days. To be said plainly (`11-promise.md` 9.1).
- Pressing Sign out is `11-promise.md` table 4. The pictures go at the press, before home answers.
- A reply that arrives late never draws this screen over the form or the lock. PROPOSED: NP3.
- If only one part fails, such as one child's day or the limits, that part says so in its own place. The rest is drawn. PROPOSED: P3. For limits: MINE.

## 2. What comes first?

Several can be true at once. **They stack in this order. None replaces another, and none is folded away.**

| | Shown | When | One each for | Status and source |
|---|---|---|---|---|
| **2.1** | "Cannot reach home", or "Checking" | Table 3 | the page | First: PROPOSED, `tune/9.md`. It says how far to trust all below |
| **2.2** | **A child's call for help** | Table 15 | each call | First about a child: WRITTEN, design 4 |
| **2.3** | "The computer at home is nearly full. Pictures may stop. Whoever looks after it should make room." | Under 10% free (U19) | the page | WRITTEN: U19. Words PROPOSED: `redteam/20.md`. Place: MINE |
| **2.4** | "A laptop is using Juniper's account and has not joined. First heard 16:32. It may have been reset, or be somebody else's. No pictures or limits there." | Once it can say hello. Until it joins, or 30 days | each such laptop | PROPOSED: `6-promise.md` 15. Place: MINE |
| **2.5** | A child's question (0.2) | Table 13 | each question | Above pictures: PROPOSED, `tune/15.md` |
| **2.6** | **One card for each child.** In each: name, red line, "Last heard from", still to arrive, picture, "Taken", title, site, then time and buttons (0.2) | Tables 4 to 12 | each child | PROPOSED: `tune/9.md`. Time after the picture: MINE |
| **2.7** | Who changed limits (0.2) | Table 14 | each child | WRITTEN: RG5 |
| **2.8** | The day, in its own order | Always | the day | WRITTEN: design 4 |
| **2.9** | "If something worries you", what gaps mean, Laptops with versions | Always, same words | the page | PROPOSED: `tune/9.md`, `7-promise.md` 15 |

- **All of it stays when home is lost.** An old call for help is still a call. It simply sits under 2.1. DERIVED.
- Many questions push the pictures down. Accept: a question waits for an answer, a picture does not. MINE.
- **On a good day only 2.6, 2.8 and 2.9 show.** That is what makes the rest noticeable. Nothing may be added to an ordinary card without taking something off.
- Optional, PROPOSED: if nobody opened the page for over 7 days, one plain line says so, and that the earlier pictures have gone (`redteam/14.md`). No blame, no red.
- **Nothing here reaches a phone in a pocket.** No state on this screen rings. WRITTEN: design-v3 question 9, "today it does not".

## 3. How old is what I am looking at?

The page asks home each minute while it is in view, and at once when it is picked up. 90 seconds means one missed refresh.

12 combinations, 6 rows.

| | Home last answered | The call now | The day | What the page does | Status and source |
|---|---|---|---|---|---|
| **3.1** | up to 90 seconds ago | none, or under 1 second / 1 to 20 seconds | still the same | Nothing extra. An ordinary minute never flickers | PROPOSED: `tune/9.md` |
| **3.2** | longer ago | none, or under 1 second | still the same | Every age is put right **at once**, before home answers. No "just now" | PROPOSED: `tune/9.md` |
| **3.3** | longer ago | 1 to 20 seconds | still the same | The same, and "Checking" | PROPOSED: `tune/9.md` |
| **3.4** | any | failed | still the same | "Cannot reach home. This is how things were at 16:42." No "just now". The rest stays | PROPOSED: `tune/9.md`, P1 |
| **3.5** | any | none, or under 1 second / 1 to 20 seconds | has turned since | As the rows above. What is on show loses the word "Today" and carries its own day | PROPOSED: P5. Before home answers: DERIVED |
| **3.6** | any | failed | has turned since | "Cannot reach home. This is how things were on Monday at 21:00." Nothing on the page is called today | PROPOSED: P5 |

- **The alarm must come within 20 seconds of asking, 40 at worst.** Every trip out of the house with the page open ends here, as it works only at home.
- When home answers again, the line goes, and nothing on the page jumps. PROPOSED: P7.
- Ages are worked out from how far the phone's clock has moved, never from what it says. A page's own steady counter can stop while a phone sleeps, so it must not be used alone. DOCUMENTED: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now), page dated 18 December 2026, read in `tune/9.md` and not opened again by me. Still to be tried on each parent's phone (P5).

## 4. "Last heard from"

One line, straight under the name, unless a red line comes between. **Table 3 wins:** when home is lost or not yet asked again, "just now" becomes the time. Two and a half minutes exactly counts as "just now". Two days exactly counts as two days (MINE). Two days is counted to the moment home last answered, not to now, so a phone left in a drawer raises nothing.

16 combinations, 6 rows.

| | A laptop | Last heard from | Limits in force | The card says | Status and source |
|---|---|---|---|---|---|
| **4.1** | none joined | any | any | "No laptop joined". No age, and no picture slot pretending to wait | PROPOSED: `6-promise.md` 15. No slot: MINE |
| **4.2** | joined | never | any | "Not heard from yet" | PROPOSED: `tune/9b.md`. Words: MINE |
| **4.3** | joined | 2½ minutes ago or less | any | "Last heard from just now". Never "on now", never "in use" | PROPOSED: `tune/9.md` |
| **4.4** | joined | longer, but under 2 days | any | "Last heard from 36 min ago", then a time, then "yesterday at 18:29". Plain text, no colour, no remark | Plain grey WRITTEN: parent-ux 2. Words PROPOSED |
| **4.5** | joined | 2 days or more | no | The day and time, and "If the laptop has been used at home since, something is wrong." | PROPOSED: `tune/9.md` |
| **4.6** | joined | 2 days or more | yes | The same, and "Its limits may not be working." | PROPOSED: `tune/9.md` 4 |

- **Silence is never red, and never rings.** Nearly always it is a shut lid. We cannot tell that from Leftajar being gone. The parent can: they know whether it was used.
- After a weekend away the two-day line shows, and does no harm.
- **If a child's only laptop is cut off or forgotten,** the card reads as 4.1. Laptops says which, and that it may still take pictures. MINE.
- It never says "removed", "switched off" or "switched off by Juniper" (`6-promise.md` 15).

## 5. The red line

A laptop knows of a fault after ten failed or unsaved pictures with none good between (a GUESS in part: `3-promise.md` 9), or 30 minutes of being refused a look inside ordinary pages (WRITTEN: U3). Home knows after ten minutes of pictures lost, or stuck on the laptop with none arriving (`tune/23.md`). "In touch" is 2½ minutes or less. "Replaced" means another of this child's laptops was heard from two days or more after this one.

24 combinations, 5 rows.

| | Who knows of a fault | Replaced | This laptop is | The card says | Status and source |
|---|---|---|---|---|---|
| **5.1** | nobody | any | any | Nothing. **Not "pictures are fine"** | WRITTEN: design 4, never "all clear" |
| **5.2** | the laptop / home / both | any | in touch | **The red line, straight under the name, above the picture.** Words: finding 1 | Red line WRITTEN: U3. Place PROPOSED: `tune/9.md` |
| **5.3** | the laptop / home / both | no | not in touch | **The red line stays.** Silence mends nothing. "Last heard from" beside it shows how old the news is | PROPOSED: `tune/9.md`, `tune/23.md` |
| **5.4** | the laptop / home / both | yes | not in touch | Nothing on the card. Its own line under Laptops keeps the fault | PROPOSED: `tune/9.md`. Last part: MINE |
| **5.5** | the laptop / home / both | any | cut off, or not known to home | Nothing. It is no longer one of this child's laptops | DERIVED: `6-promise.md` 6.2 |

- **One good picture that has reached home clears it,** within about a minute of the laptop's next word. No tap clears it. There is no "OK".
- **A private page can never cause it, lengthen it or clear it.** 90 minutes on a help page changes nothing (`tune/23.md`, test 3).
- What to do is under Laptops, once: make room before restarting (`redteam/20.md`), then open an ordinary page and wait five minutes.
- It also shows while the red line's laptop is one of two and the other is well. It is still true.
- "Replaced" and "in touch" cannot both be true, by the meaning above. The row covers it all the same.

## 6. Pictures waiting on the laptop

Only minutes with pictures are counted. Counting private minutes would hint at a visit.

12 combinations, 5 rows.

| | Waiting | In touch | Red line on | The card says | Status and source |
|---|---|---|---|---|---|
| **6.1** | 0 or 1 | any | any | Nothing. One is always on its way | PROPOSED: `tune/9.md` |
| **6.2** | 2 to 10 | any | any | Nothing here. "Still to arrive" under Laptops | PROPOSED: `tune/9.md` |
| **6.3** | more than 10 | yes | no | One grey line: "212 minutes of pictures still to arrive" | PROPOSED: `tune/9.md` |
| **6.4** | more than 10 | yes | yes | The red line only. The count is under Laptops | MINE: one trouble, one line |
| **6.5** | more than 10 | no | any | Nothing here. The last count stays under Laptops | PROPOSED: `tune/9.md` |

- Coming home from a day out shows the grey line, never the red one, not even for a moment (`tune/23.md`, test 4).

## 7. What is in the picture's place?

For each child by itself. "Has a picture" means home holds one from today that may be shown. A look already written down this hour counts as "yes".

60 combinations, 8 rows.

| | Today, for this child | Pictures | Home can write down the look | The picture | In the picture's place | Status and source |
|---|---|---|---|---|---|---|
| **7.1** | not arrived yet | any | any | any | "Pictures not loaded yet". If an earlier one is on show, it stays, with its own time | PROPOSED: `tune/9.md`. Second part: DERIVED |
| **7.2** | could not be read | any | any | any | "Could not be read", for this child only. An earlier one stays, as above | PROPOSED: P3 |
| **7.3** | has a picture | locked since a restart | any | any | "Pictures are locked. Type the passphrase." The time and the site may show. The title may not. Only if a parent wants sealing: finding 6 | WRITTEN: custody 3. Site: DERIVED, `10-promise.md` 3.4 |
| **7.4** | has a picture | unlocked | no | any | "Pictures cannot be opened: home cannot write down who looked" | DERIVED: `10-promise.md` 7.3 |
| **7.5** | has a picture | unlocked | yes | opens | **The picture. Straight under it, "Taken 15:45" in bold.** Then the title, and the site | Picture WRITTEN: V6. Order PROPOSED: `tune/9.md` |
| **7.6** | has a picture | unlocked | yes | still coming | The last one stays with its own time until the new one is ready. If there was none: an empty frame and the time. **Never one picture under another's time** | DERIVED: `tune/10.md` |
| **7.7** | has a picture | unlocked | yes | will not open | "This picture could not be opened", and its time | PROPOSED: P12 |
| **7.8** | has only gaps / has nothing | any | any | any | "No pictures yet today". The same words for both, whatever the gaps are | WRITTEN: strip.none, U20 |

- **Which picture:** the newest today, from any of this child's laptops, by when it was *taken*. Yesterday's is never put here: it is one tap away. A late one that is older changes nothing. DERIVED from U20.
- **It is never a search that names a help service.** The page before that search stays, for the whole visit. DECIDED, V6.
- **The parent page is never the picture.** E1.
- **Removed, or locked away:** the one before it takes its place, as if there had been a gap. DERIVED from `5-promise.md` 6.6.
- **Several windows:** the whole desktop, grey boxes included, as on the day. A grey box has no name here either.
- **It says what the page was called and nothing about what it was *for*.** No "homework", no "fun", no guess. Context decides, and one picture is not context. DERIVED.

## 8. What must make no difference

The six gaps are: a help site or a search naming one; a bank, sign-in or password page; a new tab or a page still opening; something outside Chrome; nobody there or the lid shut; a picture that failed. The checker used all six, one by one.

14 combinations, 3 rows.

| | The newest minute was | An earlier picture from today | The card shows | Status and source |
|---|---|---|---|---|
| **8.1** | a picture | any | That picture | DERIVED from V6 |
| **8.2** | any of the six gaps | yes | **The earlier picture, with the time it was taken. Nothing else.** No gap wording, no "57 min ago", no dimming, no "on, but no new picture" | WRITTEN: V6. Nothing else: PROPOSED, `tune/9.md` |
| **8.3** | any of the six gaps | no | "No pictures yet today" | WRITTEN: strip.none |

- **The six kinds of gap give the same card, word for word,** whichever gap wording a parent chooses (`3-promise.md`). Only "Last heard from" may differ, and a tenth failed picture may bring the red line.
- **One thing does show, and cannot be cured:** finding 2.

## 9. One child, two laptops

They share one card. `6-promise.md` calls each a place.

16 combinations, 4 rows.

| | The two laptops | The card says | Status and source |
|---|---|---|---|
| **9.1** | At least one is in touch | "Last heard from just now". No two-day line | MINE |
| **9.2** | None in touch, at least one only quiet | The time of the one heard from last. No two-day line | MINE |
| **9.3** | None in touch or quiet, at least one silent | The time of the one heard from last, and the two-day line | MINE. Finding 7 |
| **9.4** | Both never heard from | "Not heard from yet" | MINE |

- **The picture** is the newest from either. **The red line** shows if either has a fault (table 5). **The waiting count** adds both that are in touch (MINE).
- Each laptop keeps its own line under Laptops, so nothing is lost by sharing.

**Children are never joined up.** A card each, always every one, always in the same order, whoever is busy or in trouble. A child with no laptop still has a card. One child's failure never dims, hides or delays the other's card. No line speaks for "the children". MINE, except that neither card hides the other: P3.

## 10. The time line (0.2)

One line, at the foot of the card. **The child's own page must give the same number** (DERIVED: RG4, both parents must be able to say what the child has now).

72 combinations, 10 rows.

| | Limits | Stop | Fun hours | Minutes left | The card says | Status and source |
|---|---|---|---|---|---|---|
| **10.1** | could not be read | any | any | any | "Limits could not be read." The last numbers stay only if they carry their time | MINE |
| **10.2** | none | any | any | any | "No limits set". No minutes, and no Give or Stop: there is nothing to give | PROPOSED: NP15, `redteam/24.md` missed 2 |
| **10.3** | start tomorrow | any | any | any | "Sam set some. They start tomorrow." No minutes for today | PROPOSED: `redteam/13.md` |
| **10.4** | in force | ends before fun shuts | any | some | "Stopped until 18:00, by Sam. 25 min of fun kept" | Kept PROPOSED: `4-promise.md` 11.1. Words PROPOSED: `redteam/24.md` |
| **10.5** | in force | lasts until fun shuts, or later | any | some | "Stopped until 18:00, by Sam. 25 min of fun not used". Not "kept": minutes never pass to tomorrow | PROPOSED: `redteam/24.md` missed 1 |
| **10.6** | in force | ends before fun shuts / lasts until fun shuts, or later | any | none | "Stopped until 18:00, by Sam. No fun time left today" | DERIVED |
| **10.7** | in force | none | open | some | **What really ends first.** "40 min of fun left", or at 18:55 "5 min until fun closes" | WRITTEN: `topics/time-policy.md` W1, the nearest limit. For this card: DERIVED |
| **10.8** | in force | none | open | none | "No fun time left today". Not "used up": somebody may have cut it | PROPOSED: `redteam/13.md` 1d |
| **10.9** | in force | none | not open yet | any | "Fun opens at 16:00", and the minutes for today | MINE |
| **10.10** | in force | none | shut for today | any | "Fun shut at 19:00". "Give 15 min" then needs a second tap that says "until 19:20" | Second tap PROPOSED: `tune/15.md`. Words: MINE |

- **Homework is never shown as running out.** If a parent sets a time for homework to shut, that is said as a time, not a countdown. DERIVED: listed homework never uses fun time, which is DECIDED.
- The very first numbers appear only once the laptop has them, or say "Not on the laptop yet" (table 12).
- Tomorrow's numbers never stand where today's belong. PROPOSED: NP8.
- **"Fun until" moves only the end** (DECIDED). It gives no minutes, so the card may still say "No fun time left today". The page should say so before the tap, not after. Last part: MINE.
- **No total beside another child's, and no "used more than usual".**

## 11. Is the laptop holding the limits? (0.2)

Only while limits are in force. "Newest" means the last ones saved. The plan tests "counting" with a laptop last heard about limits 20 minutes ago (U50) and names no exact limit: OPEN.

16 combinations, 6 rows.

| | In touch | Its version can hold limits | It is counting | It has the newest limits | An extra line on the card | Status and source |
|---|---|---|---|---|---|---|
| **11.1** | yes | no | any | any | "Juniper's laptop still has the older Leftajar, which takes pictures but cannot count or stop anything. It should update by itself." | PROPOSED: `tune/14.md` |
| **11.2** | yes | yes | no | any | **Red:** "In touch, but not counting or stopping anything" | WRITTEN: U49, U50 |
| **11.3** | yes | yes | yes | no | "Has not had the newest limits yet" | WRITTEN: U51 |
| **11.4** | yes | yes | yes | yes | Nothing | DERIVED |
| **11.5** | no | any | any | no | "Has not had the newest limits yet". It holds the old ones | WRITTEN: U51, design 8 |
| **11.6** | no | any | any | yes | Nothing. After two days, table 4 | WRITTEN: U50 |

## 12. After a press on this screen (0.2)

`4-promise.md` 11 owns what the laptop does. This is only what the parent reads.

16 combinations, 9 rows.

| | Pressed | What came of it | The card says | Status and source |
|---|---|---|---|---|
| **12.1** | any | sending | "Sending". Never longer than 20 seconds | PROPOSED: `tune/9.md` 4 |
| **12.2** | any | no reply | "This may not have got through", and Try again. Pressing again counts once. **Never "Not sent": we do not know** | Counts once WRITTEN: design 11. Words: finding 9 |
| **12.3** | any | refused: the other parent was first | "Sam has already said no. Nothing was changed." It stays until the page is loaded again or the day turns | WRITTEN: B10. How long PROPOSED: `redteam/24.md` 1 |
| **12.4** | any | home has it, laptop in touch | "Not on the laptop yet" | WRITTEN: U51. Design 8 says "waiting" |
| **12.5** | give, open, later, or yes | home has it, laptop away | "Not on the laptop yet", and when it was last heard from | WRITTEN: parent-ux 4, in other words |
| **12.6** | stop fun | home has it, laptop away | "Not confirmed. If Juniper is using it, you may need to go and look" | WRITTEN: parent-ux 4 |
| **12.7** | any | on one laptop, not all | "On one laptop, not on every one yet" | WRITTEN: U51, V87 |
| **12.8** | any | on every laptop | "On the laptop, 17:04". **The first moment it may look done** | Only when confirmed WRITTEN: design 8. Words PROPOSED: `4-promise.md` 11.1 |
| **12.9** | any | ended before any laptop heard | "Too late, the laptop never heard" | PROPOSED: `4-promise.md` 11.3 |

- The phone never keeps a press to send later. PROPOSED: `4-promise.md` 11.
- A sign-in that ended: nothing changes, and the form says so (`11-promise.md` 5.3).

## 13. A child has asked for something (0.2)

A card above the pictures, so that it is found without scrolling (PROPOSED: `tune/9.md`, `tune/15.md`).

15 combinations, 6 rows.

| | They asked for | It is | What this parent sees | Status and source |
|---|---|---|---|---|
| **13.1** | a help site | any | **Nothing, ever.** It opens without asking. If a site joins the help list later, the old question goes | Never logged DECIDED. The rest PROPOSED: NP2, NC2 |
| **13.2** | more time / a site | waiting | Who, what, when, their words, and the buttons. If this parent's "Give 15" is pressed instead, that *is* the answer to a question about time | WRITTEN: design 8, B10 |
| **13.3** | more time / a site | past its end | Nothing. A question about time ends at 04:00, one about a site after 7 days | PROPOSED: `4-promise.md` 10, `tune/15.md` |
| **13.4** | more time / a site | answered by me | The card goes. What was given is under "Changed today", below the cards | PROPOSED: `redteam/24.md` 1 |
| **13.5** | more time / a site | answered by the other, and I pressed too late | One line in its place: "Sam has already said no. Nothing was changed." | WRITTEN: B10 |
| **13.6** | more time / a site | answered by the other, and I pressed nothing | The card goes. Below the cards: who answered, and what, a no as well as a yes | PROPOSED: `redteam/24.md` 1 |

- Before a one-tap yes, the page takes one last look at home, so two parents do not both give (PROPOSED: `tune/15.md`). **Stop never waits for that look.**
- The questions load first, and show even if a child's day cannot be read. PROPOSED: `tune/15.md`.

## 14. Who changed the limits? (0.2)

So that the other parent learns it here, opening nothing (RG5).

6 combinations, 4 rows.

| | Changed for today | Something waits for tomorrow | The card says | Status and source |
|---|---|---|---|---|
| **14.1** | nobody | no | Nothing | DERIVED |
| **14.2** | nobody | yes | "Sam changed the limits. They start tomorrow." | WRITTEN: U53, RG5. Words: MINE |
| **14.3** | this parent / the other parent | no | "Limits or sites changed today, last by Sam at 16:10." | WRITTEN: U53. Words PROPOSED: `co-parent-workflow/PLAN.md` 4 |
| **14.4** | this parent / the other parent | yes | The same, and "See Limits for what starts tomorrow." | PROPOSED: the same |

- It names only the last to save, and not what changed. The plan accepts both. It is not a message, and never rings.
- "Today" turns at 04:00 for limits and at midnight for pictures. The line carries a time, so no parent need know that.

## 15. A child has called for help

**Only once the "Someone was horrible to me" button exists.** Nothing here may be half built: no card, no button. "Opened" means this parent pressed "I am going to talk to them", and home has it.

12 combinations, 5 rows.

| | This parent | The other parent has | Its hold is over | What this parent sees | Status and source |
|---|---|---|---|---|---|
| **15.1** | has not opened it | no | any | **First on the page, however old:** "Juniper has something to tell you. Go and find them. Listen first." And when | First WRITTEN: design 4. Words PROPOSED: `tune/9b.md` |
| **15.2** | has not opened it | yes | no | The same, and "Alex has seen it." | WRITTEN: U81 |
| **15.3** | has not opened it | yes | yes | **Two promises clash:** finding 3. Suggested: the card stays, and says its pictures have gone | OPEN |
| **15.4** | pressed, and it did not get through | any | any | It stays, with a way to try again | PROPOSED: `tune/9.md` 4 |
| **15.5** | has opened it | any | any | It goes from the top, for this parent only. It is still on its day | WRITTEN: U81. Second part PROPOSED |

- **It never says what the child chose.** A phone may be lying on a table.
- It shows even if pictures are locked, the day cannot be read, or home has since gone. On the lock page it is only "Something needs a parent."
- Two calls are two cards. A call from each child is two cards, oldest first (MINE).
- A picture a *parent* has marked is not a call and never appears here. PROPOSED: `redteam/24.md` 5.

## 16. What the child reads at the same moment

The two pages must never contradict each other.

| | The parent's card says | The child reads | Status and source |
|---|---|---|---|
| **16.1** | A picture, "Taken 15:45" | The same picture on My pictures | WRITTEN: design 6 |
| **16.2** | "No pictures yet today" | The same words. Or some still waiting: "Not sent home yet" | WRITTEN: strip.none, strip.wait |
| **16.3** | An older picture, during a help visit | "No pictures of this page". The same as for a new tab | WRITTEN: sign.off |
| **16.4** | The red line | "Pictures are not working. It is not your fault. You can carry on." If only home knows, the child reads nothing yet: MINE to accept | WRITTEN: sign.bad |
| **16.5** | "212 minutes of pictures still to arrive" | "Not sent home yet. These will go when the internet is back." | WRITTEN: strip.wait |
| **16.6** | "Last heard from Friday" | Nothing. It is off, or away and working | DERIVED: design 8 |
| **16.7** | "Cannot reach home" | Homework, help and saved limits as before | WRITTEN: design 8 |
| **16.8** | A picture on the front page | "Alex looked at this day" | WRITTEN: strip.look. Front page DERIVED |
| **16.9** | A call, not opened | "We told them." After ten minutes: "They may not have seen this. Go and find them." | WRITTEN: tell.sent, tell.wait |
| **16.10** | A call, opened by Alex | "Alex has seen this" | WRITTEN: tell.seen |
| **16.11** | "25 min of fun left" | The same number, within a minute | DERIVED |

## 17. What this screen must never do

- Say "all clear", "everything is working", "no problems", or show a tick or green. "All clear" and scores WRITTEN: design 4. The rest DERIVED.
- Say "in use but no picture", in any words, colour, count or order. WRITTEN: `topics/screens-child.md` 5.
- Name a kind of gap, or a site we did not picture. DERIVED: V6.
- Say "just now" when home has not just answered. PROPOSED: `tune/9.md`.
- Say why a laptop is quiet, or that a child did it. PROPOSED: `6-promise.md` 15.
- Guess "own interest". DECIDED. Or guess homework or fun: DERIVED. If `context/DESIGN.md` later offers suggestions, they belong on the day, with what came before and after. Placing them there is MINE.
- Compare the children, or count words, sites or "worrying" things. Compare: MINE. Scores: WRITTEN, design 4.
- Show what a child chose when they called for help. PROPOSED: `tune/9b.md`.
- Show a picture that home could not write a look for. DERIVED: `10-promise.md` 7.3.
- Offer Keep, Lock away or removal from the card. They need the picture open and a moment's thought. MINE.
- Put the version on the card. Under Laptops only. PROPOSED: `tune/9.md`.

## Tests

Already planned, and covering part of this: U3, U5, U6, U19, U20, U25, U47, U49, U50, U51, U53, U81, B10, V6, V9, V87, RG4, RG5, the tests in the queue items above, and M5.2 and M7.2 in `TUNE-QUEUE.md`.

**I found no row for these.** The first four matter most.

| | Test | Pass |
|---|---|---|
| **PH1** | Build every row of tables 1 to 15 from made-up answers. Save the words on each screen | Each matches its row. A state with no row fails the run |
| **PH2** | **The six gaps of table 8,** widening V9 and test 3 of `tune/23.md`, which try two to four of them. Each for 5, 30 and 125 minutes, clock fixed, laptop in touch, then again with limits in force. Compare the whole front card, hidden parts and labels for screen readers included | Not one letter differs, except where failed pictures have rung |
| **PH3** | Everything at once: home lost, an old call, nearly full, an unjoined laptop, three questions, one red line, one two-day line | The order of table 2. The call can be seen without scrolling on a small phone |
| **PH4** | Juniper's day fails to load, Rowan's works. Then the other way round. Then limits fail and pictures work | No other card is touched. Never "No pictures yet today" for the one that failed |
| **PH5** | Open the page at 23:58 with a call, a picture and a gift on it. Leave it until 00:03, then 04:01. Again with home lost at 23:59 | "Today" is never yesterday. The call stays. With home answering, the gift leaves "Changed today" at 04:00 |
| **PH6** | Laptop silent for 47 hours 59 minutes, then 48 hours. Heard 150 and 151 seconds ago. 1, 2, 10 and 11 waiting | The line changes exactly where tables 4 and 6 say |
| **PH7** | Two laptops: one failing and one well, then one silent for three days and one in use | Red in the first. No two-day line in the second. Each has its own line under Laptops |
| **PH8** | Swap the newest picture for a slow one, then a damaged one | Never an old picture over a new time |
| **PH9** | At 18:55, fun shuts at 19:00 and 40 minutes are left. Read both pages side by side | Both say 5 minutes |
| **PH10** | Show each parent, separately: a good day, a quiet laptop, a red line, home lost. Three seconds each. "Is anything wrong? What would you do?" This adds questions to M7.2 in `TUNE-QUEUE.md` | They tell quiet from broken. Nobody says "all is well" because there was no red |

## Not worth building

- **A "why is it quiet?" helper.** We do not know. Asking the child is faster.
- **An OK button to hide the red line.** It would hide a fault that is still there.
- **A family summary line.** It would be an "all clear" by another name.
- **Live updates by the second.** Pictures come once a minute.
- **A setting for the order of the page.** Two parents should see one page.

## Questions for a parent

1. Do you accept that a quiet hour can be seen, though never what it was? (Finding 2)
2. Is it right that a glance at the front page tells the child you looked? (Finding 5)
3. Should the call for help wait until it can ring a parent's phone, or come first without? (Finding 10)
4. When one parent has opened a call, should it stay for the other until they do too? U81 says yes.
5. **Will a parent open this page twice a week?** It never comes to them. (`future/reliability-week/PLAN.md`)

## How far to trust this

- **Strong:** help visits not being named, no "all clear", the call for help first about a child, nothing done until confirmed. design-v3 or the test plan says each.
- **Fair:** the seconds and minutes. They come from studies with pretend data, not from real phones.
- **Weak:** everything marked MINE, above all two laptops on one card, the exact order of table 2, and the time line in table 10. Show them to a parent before building.
- I checked no platform claim afresh. That a page works only on the home Wi-Fi is DECIDED. How phones treat a sleeping page: see table 3.
- `context/DESIGN.md` did not exist when I wrote this. If it puts anything on this screen, check it against table 17.
