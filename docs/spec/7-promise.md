# Update, undo and version order. What must happen

22 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened. Nothing was run on a laptop, a server or the test machine.** Some reviews and patch notes quote code. Where one says only "this is what the code does", it was not taken as a promise.

**How complete it is:** 188 combinations in 13 tables, folded into 64 rows. A script checked that each combination fits exactly one row. Tables 9, 10 and 14 are plain grids. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** how waiting things are kept and sent (`4-promise.md`), joining again (`6-promise.md`), and how long pictures are kept (`5-promise.md`).

## Words

- **Update:** newer code, under a higher number.
- **Undo:** older code, sent out under a **new, higher** number. Chrome will not go down in number, so there is no other way back.
- **A child's folder:** the place at home where one child's laptops look for updates. The trial has its own.
- **Home:** the server in a home. **The old account:** the child's Family Link account, if there was one, which is kept.

## The promise in twelve lines

1. No update, undo or failure of ours is meant to shut listed homework or a help site, or close what the child is typing. If one ever does, it is put right that evening (row 9.6).
2. **No child is watched more than they have been told,** by an update or by an undo.
3. Going back and going forward lose no picture, no joining and no fun minute.
4. A number is used once, ever. The highest number wins, and an undo always takes a new one.
5. Every child has their own folder. A new version reaches the trial first, then one child, then any other.
6. An undo waits for nothing but line 7: no test, no trial, no Saturday.
7. **A version with no limits never replaces one with limits until the old account is ready.**
8. A fetched version goes in when the child pauses, and within the hour if they do not, unless the laptop is too full to save.
9. If a version cannot start, the cure is always the same: put the undo out, then sign out and in.
10. The page says what the laptop last told us. "Mended" means the new number **and** a new picture.
11. When two sets of limits disagree, the laptop takes what the parents' page shows. If home has none, it keeps its own.
12. Home changes first and laptops after. Home understands every laptop that is still joined.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. No separate decision has been taken |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review or a plan says it, or I do ("mine") |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

**Seen** = it happened in our test machine, by the report named. **DOCUMENTED** and **GUESS** are for what Chrome or Google does. **Most of this file is PROPOSED.** The project has decided three things here: 0.1 updates itself, there is no tunnel, and a laptop that is behind reads as waiting.

*design n* = `design-v3.md` section n. U, V, B, RB, RE = `TEST-PLAN.md`. G = `ACCEPTED-GAPS.md`. C, E, S, M, NC, NE, NR = `FIX-QUEUE.md`. "Patch X" = the note `swarm/patches/one-X.md`, or `two-X.md` for NC.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **The planned card can leave a child with no limits for the evening.** Its numbered steps send the undo first. "Tell the other parent and the child first" comes in a paragraph after the steps. But a laptop can take the undo about two minutes after it is copied. And an old account, if there is one, may be set to zero, or no longer on that laptop at all (`family-link-exit/PLAN.md`) | Make it **step 2 of the card**: if this takes the limits away, open the old account's limits, sign in to it, and see one bite. Then undo. If it has been taken off the laptop, put the laptop away until it is back on | Owner of patch RT16 |
| **2** | **The first version with limits has no safe way back.** The only thing behind it is 0.1, which has none | Before a real child relies on limits, have **two** versions with limits that both ran on the trial. Then the first undo keeps the limits. This costs one more small release, no code | A parent: a gate before a real child |
| **3** | **"Told first" and "home first" pull against each other.** In 0.3, home starts reading words in pictures as soon as *it* is updated, including pictures taken **before** the child was told. An undo of the laptop does not stop it | The planned "messages off" switch, off for each child until a parent turns it on. Then neither an update nor an undo is the moment of change. When it goes on, start from that minute, never from older pictures (mine) | Builder. `growing-up/PLAN.md` Part B, widened to word reading |
| **4** | **An undo can break a promise.** Going back past the mend for "childline" searches pictures them again. The only guard is a sentence | Keep one line beside the releases: "never go back past 0.1.4: help searches". `status` shows it. `undo` refuses to pass it, and says to send a mended version | Builder. Small. Mine |
| **5** | **The way back for the server's database would break with patch RT21.** `tune/24.md` takes the database back to step 1 and rests on "newer versions only add tables". Patch RT21 adds two **columns** at step 2. The next 0.1 server would then add them again and stop: SQLite refuses a column that is already there (PROVEN, in an empty database; the rest is by reading the two notes). 0.2 also has its own steps 2 and 3 | Fix the step numbers when 0.1 and 0.2 are joined, before either goes live. After that a step never changes its meaning. The way back must go to the step the older server knows, not always to 1. Try it before relying on it | The integrator |
| **6** | **Two different sets of limits can carry the same number,** after home is put back from an older copy. The laptop then keeps the old ones, and nothing shows it. Patch NC1 says so and does not cure it | Compare the limits, not only the number. If they differ in any way, take home's. That covers higher, lower and equal with one rule, and needs no "save them once more". Home is the only place limits are written, so this is safe | Builder. Mine. It would replace NC1's cure |
| **7** | **After an undo, the number misleads.** 0.1's code sent out as 0.2.1 looks like a version with limits, and reads as "the newest" | Never judge what a laptop can do by its number. Go by what it last did (V91). And let the notice carry "this is 0.1.0 again", so the page can say it | Builder. The first part is `redteam/16.md` A |
| **8** | **A laptop too full to save never takes the version that would mend it,** unless somebody signs out. No line tells a parent that | Keep the wait: it protects what is owed. Add to the "laptop is full" words: "After making room, sign out and in" | Builder: words |
| **9** | **Files disagree.** Trial: "two days" (`reliability.md`) or "a day". Longest wait: 24 hours (`reliability.md`) or one (`redteam/16.md`). Old server: "never put it back" (patch RT16), a copy, or a script (`tune/24.md`). Smallest version set in Google: `security-privacy.md` says raise it, `platform/5.md` says leave it | A day of real use. One hour. Mend forwards; the script only if it has been tried; no copy, because it can keep titles past their day. Leave Google's setting alone | Owners of those files |

## 1. Something is wrong. Is an undo the answer?

16 combinations, 6 rows.

| | What changed | Would going back lose a mend that protects a child | Would going back lose the limits | Do this | Status and source |
|---|---|---|---|---|---|
| **1.1** | a new version of ours | no | no | **Undo, one version back.** Tables 4, 6 and 7 | WRITTEN: V41, V42. One version only is PROPOSED: `redteam/16.md` B |
| **1.2** | a new version of ours | no | yes | **First** make the old account ready, and tell the other parent and the child. **Then** undo. Finding 1 | PROPOSED: G41. The order is mine |
| **1.3** | a new version of ours | yes | any | **Do not undo. Send a mended version.** Until it is there the child uses the old account, or the laptop is put away | PROPOSED: patch RT16. The wait is mine |
| **1.4** | Chrome or ChromeOS | any | any | **Do not undo.** The older Leftajar meets the same new Chrome. Mend it, and keep a second laptop, if there is one, un-restarted | PROPOSED: `redteam/21.md` |
| **1.5** | home, or its server | any | any | **Leave the laptops alone.** They keep up to seven days. Morning is fine. Then table 13 | PROPOSED: `redteam/16.md` |
| **1.6** | somebody may have our signing key | any | any | **Never undo.** A thief can use the highest number there is. Use the stolen key steps: take Leftajar off, new key, join every laptop again | PROPOSED: V45 |

- "A mend that protects a child" means help sites, passwords, banks and sign-ins left out of pictures, or limits that hold.
- **Undo is a parent's act.** Software may say "this began when 0.1.2 arrived". It never goes back by itself.
- An undo can only be sent from the release computer at home (G52). If nobody who can send it is at home, the answer is "morning", or the old account.
- If the fault is only words on a page, neither. Mend it in the next ordinary version.

## 2. May this version go to a child, now?

54 combinations, 7 rows.

| | What is being sent | Does it watch more than this child has been told | Used on the trial laptop | The moment | May it go to a child? | Status and source |
|---|---|---|---|---|---|---|
| **2.1** | any | yes, and they have not | any | any | **No.** Tell the child first, or send something else. True of an undo as well: old code can picture what we have since promised to leave out | WRITTEN: `screens-child.md`, "again before any change". For an undo: DERIVED |
| **2.2** | an undo | no / yes, and they have now been told | any | any | **Yes, now.** It has been used before. No new tests, no wait | PROPOSED: `tune/22.md`, patch R1 |
| **2.3** | a mend for something wrong now | no / yes, and they have now been told | on a day of real use / for half an hour | any | **Yes,** a school night included. The moment never holds a mend back | PROPOSED: patch RT16 |
| **2.4** | a mend for something wrong now | no / yes, and they have now been told | not at all | any | **Not yet.** Half an hour in a parent's hands first | PROPOSED: the same |
| **2.5** | an ordinary version | no / yes, and they have now been told | on a day of real use | a good one | **Yes. One child first,** then any other when the first has had a day of use | WRITTEN for one child, then another: `reliability.md` 3B. "A day" for the second is mine |
| **2.6** | an ordinary version | no / yes, and they have now been told | on a day of real use | a bad one | **Wait** for a good moment | PROPOSED: patch RT16, G45 |
| **2.7** | an ordinary version | no / yes, and they have now been told | for half an hour / not at all | any | **Wait** for a day of real use | PROPOSED: patch RT16. `reliability.md` said two days: finding 9 |

- **A good moment** is Saturday morning, with somebody at home for the day. **A bad one** is Sunday evening to Thursday, or the last few days before a trip (G45).
- **"Used" means used.** A day on a laptop nobody opened proves nothing. The trial's laptop must show the new number and new pictures.
- **If only outside packages changed,** a week on the trial.
- Before a trip, even a mend is sent only if every laptop will be at home long enough to show the new number.
- **What counts as "more":** a new kind of thing seen, read, copied, counted or searched; pictures more often; kept for longer. Less watching needs no wait, but tell the child.
- **Told** means in person, each child alone, by a parent, before the **server** changes. The child's page draws the same list, but by then it is already happening. `sign.new` promises "It starts after you have read this". Until something enforces that, it is the parent's job.
- The same version sent a second time, after an undo, needs no second talk. Do say the first one was taken back.
- An undo that takes the limits away also needs row 1.2.

## 3. What number does it get?

9 combinations, 5 rows.

| | The parent asks for | The project's own file says | What happens | Status and source |
|---|---|---|---|---|
| **3.1** | the next number | the last number sent | The next number, one step up | PROPOSED: patch R1 |
| **3.2** | the next number | a higher one | **Refused.** Names both numbers, and says to ask for the exact one | PROPOSED: patch R1 |
| **3.3** | the next number | a lower one | **Refused.** "This may be an old copy of the code" | PROPOSED: patch R1 |
| **3.4** | an exact number, above every one ever used | any | That number | PROPOSED: patch R1 |
| **3.5** | an exact number, used already or lower | any | **Refused.** A number is used once, ever, by any folder, a failed or withdrawn version included | DOCUMENTED need: seen in the test machine |

- "Ever used" counts every folder, and the note kept beside the signing key, whichever is higher.
- **The order is by number, part by part:** 0.1.10 is newer than 0.1.9. Dates of files never matter.
- An undo is never refused because of the project's own file, and never lowers the number in it.
- **"Refused" means nothing changed.** If the number was recorded and a copy then failed, it says "NOT FINISHED", and one command finishes it (patch R2).

## 4. Which folders does an undo reach?

9 combinations, 4 rows.

| | This child's folder now carries | The parent named | What happens to this folder | Status and source |
|---|---|---|---|---|
| **4.1** | newer code than the one asked for | no folder / this folder | **The old code goes out under a new number,** one above every number ever used | WRITTEN: `reliability.md` 3B. Seen: `ship-verdict.md` |
| **4.2** | newer code than the one asked for | another folder | Untouched. Say which other folders still carry the newer code | PROPOSED. The reminder is mine |
| **4.3** | that same code | any | Untouched. **Judge by the code, not the number:** 0.1.4 that carries 0.1.0's code *is* 0.1.0 | DERIVED |
| **4.4** | older code | any | Untouched. An undo never moves a child forward | DERIVED |

If every folder is untouched, the undo is refused: "Nobody is on anything newer than that." The same command twice then does no harm.

**Go back one version at a time.** Each further step brings back more old faults.

## 5. From the trial to a child

6 combinations, 4 rows.

| | The trial's number, against this child's | Its saved package | What happens | Status and source |
|---|---|---|---|---|
| **5.1** | any | damaged or missing | **Refused.** The child's present package stays in place | PROPOSED: patch R3 |
| **5.2** | higher | whole | The child's folder gets the very same package and number. Nothing is built or signed again | PROPOSED: patch RT12 |
| **5.3** | the same | whole | Nothing to do, and it says so | DERIVED |
| **5.4** | lower | whole | **Refused.** Chrome would ignore it. "Send it again under a new number." Expect this after an undo: the child is on 0.2.1 with old code, the mended trial is on 0.2.0 | DERIVED from Chrome's rule |

- One child's damaged or missing package never holds up another child's undo. It gives a warning.
- A promotion made while a release is being tested is never lost (fix queue R4).

## 6. What does home offer?

8 combinations, 4 rows.

| | The package | The notice that names it | The server restarted since its last good one | What home offers | Status and source |
|---|---|---|---|---|---|
| **6.1** | arrived whole | there | any | The new version, at once, with no restart | PROPOSED: `redteam/16.md`, "The evening" |
| **6.2** | part copied, damaged or missing | there | no | **The last good one,** and a line in the log. Copy again | PROPOSED: S13, `redteam/20.md` B4 |
| **6.3** | part copied, damaged or missing | there | yes | **Nothing.** Laptops keep what they have. Copy again | PROPOSED to accept: fix queue C8 |
| **6.4** | any | taken away | any | **Nothing.** Laptops keep what they have. This is not an undo, and is never a step in one: it can cost five hours | PROPOSED: S14, `redteam/16.md` E |

- **Never tell a laptop about a version until it can be fetched.** One look that finds nothing can cost five hours. So both of home's programs must agree, and the one that serves the package comes first.
- Each laptop is told only of its own child's folder.
- After copying, ask home what it now offers, for each folder. A copy that failed says so.

## 7. How soon does it reach the laptop?

16 combinations, 5 rows.

| | On the home network | Leftajar on the laptop | Chrome looked in vain in the last five hours | The child signs out and in | When it is fetched | Status and source |
|---|---|---|---|---|---|---|
| **7.1** | no | any | any | any | **Not until it is home,** however good the hotel Wi-Fi | DECIDED: no tunnel now |
| **7.2** | yes | any | any | yes | **Within about two minutes** of signing in | WRITTEN: V41. Seen in 2 s, `ship-vm-run.md` |
| **7.3** | yes | runs, and hears home | no | no | **Within about two minutes** of being offered | Seen: 83 to 142 s, `ship-vm-run.md` |
| **7.4** | yes | runs, and hears home | yes | no | When Chrome looks again: **up to about five hours** | DOCUMENTED. Never timed to the end |
| **7.5** | yes | cannot hear home, or does not run | any | no | Only when Chrome looks by itself: **about five hours of being on** (GUESS) | DOCUMENTED. Two runs, 57 and 105 minutes, saw no look at all |

- **An undo cannot overtake a bad version that is fetched but not yet in.** The bad one goes in, then fetches its own cure. Lock the screen for ten seconds to hurry it (V43).
- A laptop that missed five versions goes straight to the newest. It must read what the oldest one left behind.
- **A version that needs a newer Chrome than the laptop has never arrives, and the parent page cannot say why.** So the release tool says it, twice: at release and at promotion (patch RT21). Every mend must also run on the oldest Chrome in use.
- A laptop that is new, or was reset, gets whatever its child's folder offers that day, an undo included.

## 8. It has been fetched. When does it go in?

32 combinations, 6 rows.

| | The laptop can save | A picture or a send is under way | It has waited | The child is | Half-typed work open (0.2) | What Leftajar does | Status and source |
|---|---|---|---|---|---|---|---|
| **8.1** | no | any | any | any | any | **Waits for room.** A restart would forget what is owed. Signing out and in still lets it in: finding 8 | PROPOSED: U5, `redteam/20.md` |
| **8.2** | yes | yes | any | any | any | Lets that finish, which takes seconds. Then asks this table again | PROPOSED: patch E18 |
| **8.3** | yes | no | an hour or more | any | any | **Goes in,** whatever the child is doing | WRITTEN: U69, V92 |
| **8.4** | yes | no | under an hour | using it | any | Waits | WRITTEN: U69 |
| **8.5** | yes | no | under an hour | away for a minute, or the screen is locked | no | **Goes in** | WRITTEN: RB5. By locking: V43, not tried |
| **8.6** | yes | no | under an hour | away for a minute, or the screen is locked | yes | Waits, up to the hour | WRITTEN: U69 |

- **Chrome may put it in by itself,** about 35 seconds after fetching, when Leftajar is asleep (seen, `ship-vm-run.md`). That is fine. Rows 8.1 to 8.6 are about what *we* do. So nothing may depend on our being asked first: whatever is owed is saved as it happens.
- Signing out and in always lets it in, whatever row applies.
- **The child is never asked.** No prompt, no count, no "restart now".
- If a page will not say whether work is half typed, the hour is still the end. An alert box on one page must not hold up counting, stop orders or this (fix queue NE4).
- Fun being played is not a reason to wait longer than the hour (0.2).
- **Our own restarts are at least ten seconds apart.** Chrome stops an extension that restarts again and again.

## 9. It is in. Did it work?

| | The new version | Pictures | Homework and help | Fun (0.2) | The child sees | A parent sees | The cure | Status and source |
|---|---|---|---|---|---|---|---|---|
| **9.1** | works | Go on. At most one minute is missing | Open | As before | Nothing | The new number **and** a new picture | None | WRITTEN: design 11, G3 |
| **9.2** | runs, but pictures fail | Stop | Open | Limits hold | `!` "Pictures are not working. It is not your fault." | After ten minutes, the same in red | Undo. It arrives by itself | PROPOSED: `redteam/16.md` A |
| **9.3** | runs, but limits will not start | Go on | Open | What is open shuts at its own deadline. New fun stays shut | "Leftajar has gone wrong. It is not your fault." | "In touch, but not counting or stopping anything" | Undo. It arrives by itself | WRITTEN: design 8, U50 |
| **9.4** | does not start | Stop | Open | What is open shuts at its own deadline. New fun **may** open until sign-out (GUESS) | "Leftajar is starting. If this stays, tell a grown-up. It is not your fault." | "Last heard from" stops. "0.1.1 is waiting" | Undo, then **sign out and in** | PROPOSED: patch RT16. V41 and V93, not tried |
| **9.5** | restarts again and again | Stop | Open | As 9.4 | As 9.4 | As 9.4 | As 9.4. It may take more than one sign-in | PROPOSED: V42, not tried |
| **9.6** | shuts homework by mistake | Go on | **Shut, wrongly.** Typed words are safe under the cover | Limits hold | "This site is closed" | Nothing, until the child says | Open that site from the phone at once. Then undo. Say sorry | PROPOSED: `redteam/16.md` |
| **9.7** | pictures something it promised not to | **Go on, wrongly** | Open | As before | The picture, on their own page | The picture | Tell the child. Undo, unless that loses a protecting mend (row 1.3). Remove those minutes with the planned command (U24) | PROPOSED: `redteam/16.md` 7 |

- All of this looks the same during a help visit as at any other time. No message about an update names a page.
- A version that has not started must never say "Pictures are on".

## 10. What is still there afterwards?

| | | After an update | After an undo | After going back to code with no limits, then forward again | After Leftajar is taken off, or a new key |
|---|---|---|---|---|---|
| **10.1** | This laptop's joining | Stays | Stays | Stays | **Lost.** A new code |
| **10.2** | Pictures and gaps not yet sent | Stay | **Stay.** Old code opens a newer store | Stay | **Lost** |
| **10.3** | Fun used today | Stays, to the minute before | Stays | Stays. **Fun in between is not counted, and is never charged later** | Home's count stays |
| **10.4** | Limits | Hold | Hold, or the last ones this code can read (row 12.4) | None meanwhile. Then home's newest, before a minute is counted | None until joined |
| **10.5** | Extra time given today | Stays | Stays | Stays, until its own end | At home, stays |
| **10.6** | A parent's order not yet carried out | Done once | Done once | Kept at home until its own end. Never done late (`4-promise.md` 11) | The same |
| **10.7** | "For school" pressed, still running | Goes on | Goes on | Ends. The minutes before stay as claimed | Ends |
| **10.8** | A warning already given | Not given twice | Not given twice | Starts afresh | Starts afresh |
| **10.9** | The page the child has open, and typed words | **Not reloaded. Words stay** | The same | The same | The same |
| **10.10** | A cover over a page that is shut | Stays, and its buttons work | The same | Its buttons may be dead. **Sign out and in** | The same |

**Status.** 10.1 and 10.2, first two columns: **seen**, with a bigger store, an extra saved key and pictures waiting (`ship-verdict.md`), but not with real 0.2 data (V90). 10.3 and 10.4: DERIVED. 10.5 to 10.8: PROPOSED, mine. 10.9: WRITTEN, V92, not tried. 10.10: PROPOSED, `redteam/16.md` C. Last column: G28, `6-promise.md` 14.

- **"My pictures" may close if it was open** (GUESS). Opening it again shows the same day.
- Chrome's own list of shut sites is put back at every start, not only the first. A fun page may show for a moment before that. Accept it.
- Nothing may outlive its seven days because older code does not know it is there. Home does its own clearing, so on a laptop this means waiting minutes and copied words only.

## 11. The laptop and home are on different versions

8 combinations, 7 rows.

| | The laptop's code | Home's code | Limits were set for this child | What must happen | Status and source |
|---|---|---|---|---|---|
| **11.1** | has no limits (0.1) | any | no | Pictures arrive. No limits, and nobody is told there are any | WRITTEN: design 11 |
| **11.2** | has no limits (0.1) | has limits | yes | Pictures arrive. **Nothing is limited.** The parent page says so in red, shows no "fun left" and offers no Stop button. The old account is in use | WRITTEN: V91, G41 |
| **11.3** | has no limits (0.1) | has no limits | yes | As above, but this page cannot know. **So every parent is told in person before it is done** | DERIVED |
| **11.4** | has limits (0.2 or later) | has limits | no | Pictures arrive. Nothing is shut: a child with no limits yet is not a child with none left | PROPOSED: U40 |
| **11.5** | has limits (0.2 or later) | has limits | yes | All of it works. The limits count as "on the laptop" only when that laptop says so | WRITTEN: U51 |
| **11.6** | has limits (0.2 or later) | has no limits | no | Pictures arrive. Nothing is shut | DERIVED |
| **11.7** | has limits (0.2 or later) | has no limits | yes | Pictures arrive. **The laptop goes on obeying what it holds,** and nobody can give time, stop fun or open a site. What it wants to tell home waits, by the rules in `4-promise.md` | PROPOSED: `tune/24.md` |

- "Home has no limits" covers a server that was put back. Limits that were set then exist only on laptops.
- Each laptop is judged by itself. A child with two laptops, one on each version, has limits on one and none on the other, and the page says which.

## 12. Which limits win? (0.2)

10 combinations, 4 rows.

| | Home's newest limits, against what the laptop holds | This version can read them | What the laptop does | Status and source |
|---|---|---|---|---|
| **12.1** | home has none | any | **Keeps what it holds.** Home forgot. The child did nothing | PROPOSED: V86, `6-promise.md` 12.3 |
| **12.2** | the same number, the same limits | any | Nothing to fetch. If it could not read them last time and our version has changed since, it tries once more | PROPOSED: fix queue NE10 |
| **12.3** | a higher number / the same number, other limits / a lower number | yes | **Takes home's.** What the parents' page shows is what the laptop obeys. The child gets one note that limits changed | A lower number: PROPOSED, patch NC1. The same number, other limits: mine, finding 6 |
| **12.4** | a higher number / the same number, other limits / a lower number | no | **Keeps the last ones it could read,** and says so. The parent page: "Blue laptop could not use the newest limits. The old ones hold." It tries again after every change of version, an undo included | WRITTEN for keeping and saying: U52. Trying again: NE10. "An undo included" is mine |

If the laptop holds none yet: "home has none" is nothing to do, and every other line counts as "a higher number".

Then, of the sets it holds:

4 combinations, 3 rows.

| | The newest limits start | The ones before started | Which are in force | Status and source |
|---|---|---|---|---|
| **12b.1** | today or earlier | any | The newest | PROPOSED: fix queue NR15 |
| **12b.2** | on a later day | today or earlier | The ones before, until that day begins at 04:00 | DERIVED. 04:00: U47 |
| **12b.3** | on a later day | on a later day | The last ones that have started. If none has ever started, no limits yet | DERIVED |

- **A late answer never beats an earlier one.** The laptop asks one question at a time, and drops an answer to a question it has given up on.
- **If the laptop had limits and can now read none of them,** it fetches them again from home at once. **Until it has some: OPEN.** Treated as row 9.3, our fault shuts new fun, as design 8 already accepts for broken code. Treated as "no limits yet", it is free play. Question 3 below.
- **"Which sites are school" is part of the limits.** So is the default for a site on no list. An update never changes either by itself. That choice stays in the one small replaceable function.

## 13. The server's own version

8 combinations, 4 rows.

| | The server is going | The newer one changed the database | A laptop already runs a version newer than the server | What to do | Status and source |
|---|---|---|---|---|---|
| **13.1** | forward | any | no | **Server first, laptops at least a day later.** Until a laptop has it, going back is easy | PROPOSED: `tune/24.md`, patch RT16 |
| **13.2** | forward | any | yes | The order was missed. Nothing is lost: do the server now. Pictures were taken or kept meanwhile | DERIVED |
| **13.3** | back | no | any | Put the old one back. Nothing is lost. Laptops with limits: row 11.7 | PROPOSED: `tune/24.md` |
| **13.4** | back | yes | any | **Do not. Mend it forwards, by daylight.** Laptops keep up to seven days. If it cannot be mended in two days, the way back in finding 5, once that has been tried | PROPOSED. Files disagree: finding 9 |

- **Never both on the same day,** unless a mend needs both. Then home first, and the laptops when home has been seen to work.
- Before going to a version that changes the database, try it on a made-up database from the version before.
- **Before any step back, open every child's call for help, and write the limits down.** A step back can delete both.
- While home is off, nothing is lost for about two days at least, usually more (`tune/24.md`, by sums). Limits hold, but nobody can give time. Say so to the child, and make it up tomorrow.
- After a step back and forward again, wait until each laptop has been heard from, then check that its limits are the ones on the page.

## 14. What may a new version change?

The rule behind tables 10 to 13. "Older" means any version a joined laptop may still run, or any version we might go back to.

| | The change | What a laptop sends home | What home sends a laptop | What a laptop keeps |
|---|---|---|---|---|
| **14.1** | Add something that may be missing | Yes. Older home ignores it | Yes. Older laptops ignore it | Yes |
| **14.2** | Add something that must be there | **No** | **No** | **No** |
| **14.3** | Let something be empty that never was | Yes, home first | **No.** An old laptop may stop, and then cannot hear of its own mend | **No** |
| **14.4** | Make a rule stricter | **No.** Good pictures from an older laptop would be refused | Yes | **No** |
| **14.5** | Take away or rename | Yes, once home no longer needs it | **No** | **Never** |
| **14.6** | Give an old name a new meaning | **Never.** Use a new name | **Never** | **Never** |
| **14.7** | A new kind of message | Yes, home first. If home does not know it, the rest goes on | Yes. Older laptops skip that one thing, not the whole answer | Yes |

- **Limits are the one exception to "ignore it".** A laptop that does not fully understand them refuses them whole and keeps the old ones (row 12.4). Half-understood limits are worse than old ones.
- **How long home must understand an old laptop:** until every joined laptop has reported a newer version, and for seven days after, because waiting minutes may be in the old form. A laptop in a drawer counts until it is cut off.
- **What home says in answer to a laptop's first call matters most.** It is how a laptop hears of its mend. Change it last and least.
- Status: PROPOSED, from C9, C10, patch E4 and `reliability.md` 3B. 14.6 and "seven days after" are mine.

## 15. What a parent reads about the version

8 combinations, 5 rows.

| | Against this child's own folder, the laptop's number is | Heard from since that was put out | The parent reads | Status and source |
|---|---|---|---|---|
| **15.1** | not comparable: nothing is offered | any | "0.1.1". Nothing more | DERIVED from patch S2 |
| **15.2** | lower | yes | "0.1.0. 0.1.1 is waiting. Chrome can take about five hours to fetch it. Signing out and in can be quicker." **Never "on its way":** it may already be there and dead | DECIDED that it says waiting: `must-fix.md` 2. Words: M2, S2 |
| **15.3** | lower | no | "0.1.0 when last heard from. 0.1.1 is waiting." A laptop that is off is not late | PROPOSED (mine) |
| **15.4** | the same | any | "0.1.1, the newest". After an undo: "0.1.2, the newest. It is 0.1.0 again." | WRITTEN: U25. The undo words are mine: finding 7 |
| **15.5** | higher | any | "0.1.2, which is not the one we give out". Plain words, no alarm | PROPOSED: U25 |

In short: **new number and new picture: mended. New number, no picture: still broken. Old number: not there yet, or there and dead.**

### What a child is told

| | When | The child |
|---|---|---|
| **15.6** | An ordinary update or undo | Nothing. No message, no sign |
| **15.7** | It will watch more | In person, before the server changes. Then their page shows the new line |
| **15.8** | It watches less | Told, with no hurry |
| **15.9** | An undo takes the limits away | In person, **first**: "Leftajar is broken. It is our job, not yours. Use your old account until we say." |
| **15.10** | Pictures went wrong because of a version | "That was us, not you." Nobody asks the child about the gap |
| **15.11** | A version made a mistake with fun time | A parent gives the minutes back. Nobody takes any away for time that was not counted |

Status: 15.6 and 15.7 WRITTEN (`screens-child.md`). The rest are mine, from "software never takes time away" and "never question a child about a gap".

## What Chrome and Google do

Opened on 22 December 2026 through a page reader, unless it says otherwise. Check the words before quoting. **None of it has been seen on a real Chromebook.**

| Claim | Mark |
|---|---|
| Chrome keeps a newer extension if an older one is offered. The updater's own default "always disallows rollback". Google's page says the same for an ordinary signed-in person | DOCUMENTED: [Chromium, main branch](https://raw.githubusercontent.com/chromium/chromium/main/extensions/browser/updater/extension_downloader_delegate.h), [Google](https://support.google.com/chrome/a/answer/11190170?hl=en), no date shown |
| After one look, Chrome refuses further requests for a time. An installed update clears it | DOCUMENTED: [Chromium 160.0.8195.16](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.16/chrome/browser/extensions/api/runtime/chrome_runtime_api_delegate.cc). Seen, `vm-platform-tests.md` section 3 |
| That time is about 5 hours | DOCUMENTED, read by others in [constants.h](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.16/extensions/common/constants.h). I did not open it. Watched for 3.5 minutes only |
| Chrome looks at start and "every few hours", and installs only when the extension is idle | DOCUMENTED: [Chrome](https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle), no date shown |
| Restarts within ten seconds of each other are counted, and too many stop the extension | DOCUMENTED: the same Chromium 160 file. The sixth: seen, `vm-platform-tests.md` |
| Old code that asks for a lower database version is refused | DOCUMENTED: [Indexed Database](https://www.w3.org/TR/IndexedDB/), 30 October 2026. PROVEN in Chromium 151, patch E4 |
| A number used before may bring back the old package from the laptop's own store | Seen: `vm-platform-tests.md` section 3 |
| ChromeOS updates itself and we cannot hold it back | DOCUMENTED, read by others: `redteam/21.md` |

**Two settings to leave alone in Google's console:** "Minimum version" at *No restriction*, and pinning at *Not pinned*. The first can turn Leftajar off, and crashes some 2026 versions of Chrome (`platform/5.md`). The second would hold back a mend.

## Tests

**Already planned:** U5, U21, U25, U50 to U52, U69, B1, V40 to V45, V90 to V93, V98, RB5, RE4, RE5. **Seen already, with a throwaway key** (`ship-verdict.md`): updates by home's word and at sign-in, one of them with pictures waiting, and an undo onto a bigger store. I did not find these in `TEST-PLAN.md`:

| | Do | Pass |
|---|---|---|
| **N1** | A parent who did not write it follows the card, on paper, from "0.2 to 0.1". Stop when they would copy the undo | The old account already works, and the other parent and the child have been told |
| **N2** | Two versions with limits. Set limits, use 20 minutes, undo from the second to the first | Limits hold throughout. 20 minutes still used. No warning twice |
| **N3** | Home and laptop both at limits 6, with different minutes. Then home lower, then home higher | The laptop holds home's within a minute, all three times. The child has one note each time |
| **N4** | Limits the older code cannot read. Undo to it. Then forward again | It keeps the last it could read, the page says so, then takes the newest |
| **N5** | Child on an undone 0.2.1, trial on 0.2.0. Promote. Then send it again as 0.2.2 | Refused, with the reason. Then it arrives |
| **N6** | Every rule in table 14, broken one at a time, against saved samples of the oldest version | Each break is caught before signing |
| **N7** | A 0.1 server with patch RT21's columns, taken forward to the joined 0.2 and back | It starts. Every picture opens. The same laptops are joined. **By reading, today's script fails this** |
| **N8** | Word reading in, switch off. Update home, wait an hour. Turn it on | Nothing read before. Nothing older than the switch is ever read |
| **N9** | A new version is copied to home, but the package cannot be fetched for a minute | The laptop is not told until it can. No five-hour wait |
| **N10** | A full laptop, a fetched mend, nobody typing for two hours. Make room. Then again, signing out in place of making room | It waits, then goes in. The second goes in at once. Write down what was lost |
| **N11** | Undo across the mend for help searches | Refused, naming the reason. A mended version goes out in its place |

**First three to do:** N1 needs only paper. N7 before 0.1 and 0.2 are joined. N3 with finding 6. **In the test machine first:** V41 and V90, because rows 9.4 and 10.2 rest on them.

## Not worth building

- **Undo by itself.** Software deciding on thin evidence, and a laptop that is off looks broken.
- **An undo button on the phone.** It would need the signing key, or ready-made old packages, on a server that must not hold them.
- **An "urgent" mark on a release.** Signing out and in already does it.
- **A lock that forbids promotion for a day.** It would hold back the mend on the one night it matters.
- **A copy of the database before each update.** It can keep titles past their day, and putting it back loses every picture since.
- **A safe mode, or a tiny starter file** (`reliability.md` 3B). Chrome's own look at sign-in should do the same job. Think again only if V41 fails.
- **Telling the child about each version.** It is noise, and hides the one message that matters.
- **Holding back ChromeOS updates.** It needs the wipe and the licence. Look at one laptop first instead.

## Questions for a parent

1. **Two versions with limits before a real child relies on them?** Suggested: yes (finding 2).
2. **May a bad version wait until morning,** when nobody who can mend it is to hand? Suggested: yes, and each parent knows how to open the old account.
3. **If a fault of ours loses the limits, is new fun shut or open until it is mended?** Suggested: shut, with "it is not your fault", and give the time back (table 12).
4. **Who tells the children before a version that watches more, and when?** Suggested: one parent, the weekend before, each child alone.
