# Deletion after seven days. What must happen

22 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened and nothing was run.** Some reviews quote code. Where one says only "this is what the code does", it was not taken as a promise.

**How complete it is:** 153 combinations in 13 tables, folded into 78 rows. A script checked that each combination fits exactly one row. Tables 7, 15 and 17 are plain grids with every square filled. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** how pictures wait on a laptop, run out of room or meet a wrong laptop clock. That is `4-promise.md`, tables 1, 2, 5, 6 and 7. Which pages are never pictured is `2-promise.md`.

## The promise in twelve lines

1. A picture goes 7 x 24 hours after it was **taken**. Arriving late buys no time.
2. At that moment nobody can see it. Within an hour it is off the disk, if home is on.
3. If home was off, everything due goes before anybody is answered.
4. Everything that describes the picture goes with it: small copy, title, address, copied words, labels.
5. Nobody having looked buys no extra time. Nor does an unanswered question.
6. Only two things hold a picture longer: **a parent pressing Keep, and a child's call for help.** The child can see both.
7. "Lock this away" also stops deletion. Nobody can open it.
8. A hold that ends buys nothing. If the picture is past its day, it goes now.
9. No second copy of an ordinary picture, or of its title or address, exists anywhere we control.
10. One picture that will not delete never keeps the others.
11. More days never revive or stretch a picture taken under fewer days.
12. The number the child reads is the number the machine uses.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | A project decision, or a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. It has not been decided separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review or a plan says it, or I do ("mine") |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

**Seven itself is WRITTEN, not DECIDED.** It is design question 5, still unanswered. The roadmap rules "7, and two looks" for now.

Sources: *design n* = `design-v3.md` section n. *custody n* = `topics/screens-custody.md` section n. *strip, hi, sign, tell* = the child's words in `topics/screens-child.md`. U and V = `TEST-PLAN.md`. E, S and NC = `FIX-QUEUE.md`. G = `ACCEPTED-GAPS.md`.

**Due** = 7 x 24 hours or more since it was taken (or the family's number). **Held** = kept by a parent, or near a child's call. **Locked** = locked away. **Ordinary** = the rest.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **The child is told "7 days. Then they go", with no exceptions.** The list read aloud (`tune/13a.md`) leaves out three true things: a parent can keep one, a call for help keeps some, and pictures not yet sent can wait longer. Card 7 has the first. The list does not | When Keep is built, use: "The pictures are kept for 7 days. Then they go. If we need one for longer, we will tell you. On a trip, they can wait on this laptop until you are home." | Project agrees the words |
| **2** | **A call for help could outlive its own pictures.** The call waits until a parent opens it. Its pictures have a review date. Nobody says which wins if no parent opens it for a month | The review date starts only when a parent first opens the call (table 4) | Builder |
| **3** | **One damaged file could shut home down.** `tune/4b.md` says home should refuse to start if one old picture will not delete. Then no picture is taken in, and after a week laptops start losing theirs | Start. The cut-off already hides it. Say so on the parent page. Refuse only when *nothing* can be deleted (table 9) | Builder |
| **4** | **"We will let it go on Friday" may not be true.** Custody keeps kept pictures in nightly backups for 14 more nights. The backup plan says no second copy at all | No second copy in the first version, and say so beside the button. Then Friday means Friday | Project: backup plan, question 4 |
| **5** | **Going from 7 to 14 days stretches pictures the child was told would go.** Test U23 expects this, and rests on a parent remembering to wait | House rule for now: tell them, wait the old number of days, then change it. Later, if ever wanted: each picture remembers the number it was taken under, and the smaller wins | Project |
| **6** | **"Can this one go?" is written for the child, but nothing builds it.** It is not in the build order, and G12 says no button removes a picture | Leave the words out of version one. A child can ask out loud, and the command in table 14 does it. Do not show a button that does nothing | Project |
| **7** | **Removing a picture early could tell on a child.** The command leaves "one record line". If the picture was a help page taken by mistake, a line saying "16:02 to 16:12 removed" points straight at it | The line says who did it, for which child, and the date it was done. Never which minutes, and never why | Builder |
| **8** | **What the software learns must not outlive what it learned from.** The new homework design may learn from past answers. A saved title or address is the picture's description under another name | Anything learned from pictures goes with them. Only what a parent chose to save, such as a site on a list, stays | `context/DESIGN.md` |
| **9** | **Moving home to another machine can leave a week behind.** Nothing I read says to clear the old folder | If only pretend children were pictured, delete it that day. After that, treat it as table 16, last two rows | Whoever moves it |

## 1. Which rule governs a picture

8 combinations, 5 rows.

| | Locked away | Kept by a parent | Near a child's call | It counts as | Status and source |
|---|---|---|---|---|---|
| **1.1** | yes | any | any | **Locked.** Nothing deletes it by age | WRITTEN: custody 6 |
| **1.2** | no | yes | yes | **Held,** until the later of the two ends | DERIVED: each is its own promise |
| **1.3** | no | yes | no | **Held,** until its review date. If two Keeps cover it, the later one | WRITTEN: design 7. The later one is DERIVED |
| **1.4** | no | no | yes | **Held,** see table 4 | WRITTEN: screens-child 6 |
| **1.5** | no | no | no | **Ordinary** | WRITTEN: design 7 |

## 2. Goes or stays

18 combinations, 7 rows.

| | It is | Due | The hold | What happens at home | Status and source |
|---|---|---|---|---|---|
| **2.1** | ordinary | no | any | Stays | WRITTEN: design 7 |
| **2.2** | ordinary | yes | any | **Out of sight at once. Deleted within the hour,** with everything in table 7 | WRITTEN: design 7, custody 5 |
| **2.3** | held | any | running | Stays, whatever its age | WRITTEN: custody 5 |
| **2.4** | held | any | at review | Stays while both parents are asked, seven days at most (table 3) | WRITTEN: custody 5 |
| **2.5** | held | no | over | Becomes ordinary again. Goes when it is due | DERIVED |
| **2.6** | held | yes | over | As 2.2. A hold that ends buys no extra days | DERIVED |
| **2.7** | locked | any | any | Stays, opened for nobody. A parent is reminded every day. Only the form in custody 6 ends it | WRITTEN: custody 6. **Not yet agreed** |

**Nothing else buys time.** Not: nobody has looked (never build, `ACCEPTED-GAPS.md`); a parent is looking at it now; a "for school" claim is unanswered; an ask is waiting; the laptop was away; there is plenty of room.

Age counts from the time taken, or the time it arrived if that is earlier. So a laptop with a fast clock cannot buy days either.

### Exactly when

| Taken | Arrives | Last moment anybody can see it | Off the disk by |
|---|---|---|---|
| Mon 7 Dec 2026, 16:00 | 16:01 | Mon 14 Dec, just before 16:00 | 17:00 |
| Mon 7 Dec 2026, 16:00 | Sun 13 Dec, 20:00 | The same | The same |
| Mon 7 Dec 2026, 16:00 | Mon 14 Dec, 16:00 or later | Never seen. Home answers "not wanted" | Never saved |
| Sun 24 Oct 2027, 16:00 (summer time) | at once | Sun 31 Oct, just before **15:00**: clocks went back | 16:00 |
| Sun 21 Mar 2027, 16:00 | at once | Sun 28 Mar, just before **17:00**: clocks went forward | 18:00 |

It is hours, not dates, so the oldest day is a part day and up to eight dates show. A parent who looks at 18:00 one Sunday and 20:00 the next has lost two hours. That is the promise working. Look twice a week.

## 3. When a Keep reaches its review date

14 days after it was pressed, unless changed. Both parents are reminded three days before and on the day.

8 combinations, 4 rows.

| | The parents' answers | Seven days since the review date | What happens | Status and source |
|---|---|---|---|---|
| **3.1** | at least one says keep | any | Held again, 90 days at most, with a new date. The child sees the new date | 90 is WRITTEN: custody 5. Keep winning is PROPOSED (mine): deleting cannot be undone |
| **3.2** | both say let it go | any | The hold is over now | DERIVED |
| **3.3** | one says let it go, one is silent / both are silent | no | Waits | WRITTEN: custody 5 |
| **3.4** | one says let it go, one is silent / both are silent | yes | The hold is over | WRITTEN: custody 5 |

**Before the review date** a hold ends early only if both say so. If either presses Keep again, the later date wins.

## 4. When a call for help lets go

6 combinations, 3 rows.

| | Opened by | Review date and its seven days | The pictures near the call | Status and source |
|---|---|---|---|---|
| **4.1** | neither parent | any | **Stay, however long it takes.** The review date is not set until a parent opens the call | PROPOSED (mine): finding 2 |
| **4.2** | one parent / both parents | not passed | Stay. The date is 14 days after the first opening | 14 is WRITTEN: custody 5. The start is PROPOSED |
| **4.3** | one parent / both parents | passed, nobody said keep | The hold is over. The call itself goes with them | PROPOSED. No source says how long an opened call is kept |

"Someone was horrible to me" holds ten minutes before to five after, and any picture the child picks. The child is told that parents "will look at your pictures from around now". It does not say they are kept longer. Add to tell.ask: "We will keep those ones until this is sorted out." (Mine.)

## 5. Pressing Keep

Keep takes the minute pressed, ten before and five after.

12 combinations, 8 rows.

| | Which minute | What home has for it | What Keep does | Status and source |
|---|---|---|---|---|
| **5.1** | the one pressed | a young picture / a held picture | Kept | WRITTEN: custody 5 |
| **5.2** | the one pressed | a due picture | **Refused:** "This picture has already gone." Never rescued, even if the file is still on the disk | DERIVED: the promise ended first |
| **5.3** | the one pressed | a locked picture / nothing yet, still on the laptop / a gap, or lost | Nothing to press. If asked anyway, refused | DERIVED |
| **5.4** | one of the 15 round it | a young picture / a held picture | Kept, until the later date | WRITTEN: custody 5 |
| **5.5** | one of the 15 round it | a due picture | Not kept. The page says how many had already gone | DERIVED. The words are mine |
| **5.6** | one of the 15 round it | a locked picture | Not touched. Looks like any other gap | WRITTEN: custody 6 |
| **5.7** | one of the 15 round it | nothing yet, still on the laptop | Kept when it arrives | `4-promise.md` 5.5 |
| **5.8** | one of the 15 round it | a gap, or lost | Stays a gap. No reason given | WRITTEN: design 3 |

- **Keep and deletion at the same moment:** either it is kept whole, or the parent is told it has gone. Never "Kept" with nothing behind it.
- The child sees the hold at once, and that it covers the minutes round it. strip.kept says "this one". Custody noticed, and it still needs changing.
- A held stretch keeps its gaps as gaps.

## 6. Who can see what, moment by moment

24 combinations, 7 rows.

| | Who | It is | Due | Asked through | What they get | Status and source |
|---|---|---|---|---|---|---|
| **6.1** | any | ordinary | no | any | The picture. **The same for both people** | WRITTEN: design 6 |
| **6.2** | any | ordinary | yes | the day | The day starts at the cut-off. What is earlier is not drawn as a gap. A day wholly past it is not offered | PROPOSED: `redteam/18.md`, fix queue S4 |
| **6.3** | any | ordinary | yes | its own link | "This picture has gone", **even if deleting it has failed** | DERIVED from "7 days" |
| **6.4** | parent | held | any | any | The picture, who kept it, why, and its review date. Once due, only the held minutes show, not the rest of that day | DERIVED |
| **6.5** | child | held | any | any | The same picture, who kept it, and when it will be let go | WRITTEN: strip.kept |
| **6.6** | any | locked | any | the day | An ordinary gap while that day still shows, then nothing. The child's page also says "Some pictures are put away. A grown-up will talk to you." | WRITTEN: custody 6 |
| **6.7** | any | locked | any | its own link | Not opened, for anybody | WRITTEN: custody 6 |

**A page left open** drops what is due when it next refreshes, within a minute (mine). A picture already on somebody's glass cannot be called back. An open page must never turn into an error at the cut-off (S4).

## 7. What goes with the picture

| What | It grew too old | It was removed early | It was locked away | Status and source |
|---|---|---|---|---|
| **Full picture, and any half-saved piece** | Gone | Gone | Kept sealed, opened for nobody | WRITTEN: custody 5, 6 |
| **Small copy** | Gone | Gone | Gone | WRITTEN: custody 3, 6 |
| **Title, address, list of windows, "half was not seen" notes** | Gone | Gone | Sealed with it. **One exception:** the refused address stays readable until a parent clears it | WRITTEN: custody 6 |
| **Words copied from the page, words read from the picture, matches with the family's word list (0.3)** | Gone, and not findable | Gone | Gone, and not findable | DERIVED from custody 3, 5. Locked: PROPOSED, `4-promise.md` 12.3 |
| **Groups, labels, suggestions and their reasons** | Gone | Gone | Gone | WRITTEN: custody 3 |
| **The note that this minute existed, and gap notes** | Gone. A long gap is cut at the line, and its older part goes | Becomes an ordinary gap until it is due | Becomes an ordinary gap until it is due | Old: DERIVED. Early: U24. Locked: custody 6 |
| **A "for school" claim: site, the child's words, the parent's answer** | Gone, on its own seven days | Its site and words go. Its minutes stay | Its site and words go. Its minutes stay | DERIVED. No source gives claims a life of their own |

The early and locked gaps **must look exactly like every other gap**, to both people.

### Things with a clock of their own

| What | Goes | Titles, addresses, typed words | Status and source |
|---|---|---|---|
| Fun and homework minutes for each day | 90 days | Must hold none | WRITTEN: `topics/oversight.md` |
| Who looked, at which child's day | 90 days | Must hold none | WRITTEN: custody 4 |
| Who kept, released, exported, locked or removed | A year | Must hold none. See finding 7 | WRITTEN: custody 4 |
| An ask for more time | At the end of that day of play (04:00) | The child's reason goes with it | PROPOSED: NE5, U47 |
| An ask for a site | The days kept | Holds the address, so it goes on time | PROPOSED: NE5 |
| The answer to an ask | When it is over seven days old **and** its ask has gone | The address goes with the ask, not later with the answer | PROPOSED: NC4, NC6 |
| A child's call for help | Never while unopened. After that, with its pictures | Holds what the child chose | First part WRITTEN: design 4. Second PROPOSED (mine) |
| Limits and site lists | When replaced, but never one that a day still held needs | A parent wrote these, so they stay | PROPOSED: NC5 |
| The program's own log | Seven days | Must never hold any | WRITTEN: `topics/security-privacy.md` |

## 8. How sure "deleted" is

| Claim | Mark |
|---|---|
| Taking a file away does not wipe the disk. Old blocks can stay on solid-state disks and in snapshots. What stays is sealed, but **our key still opens it** | WRITTEN: custody 5. Not checked on a real server |
| SQLite overwrites deleted rows only if `secure_delete` is on, and it is normally off. Its built-in text search can leave traces even then, so do not use that for page words in 0.3 | DOCUMENTED: https://www.sqlite.org/pragma.html, no date shown, read 22 December 2026 |
| LevelDB, a store Chrome uses, drops old values when it next tidies up, not at once. So a deleted picture may linger on the laptop's disk. Another person needs the child's sign-in to reach it | DOCUMENTED for LevelDB: https://github.com/google/leveldb/blob/main/doc/impl.md, read 22 December 2026. That it applies to our pictures is a GUESS |
| Clearing browsing data does not clear an extension's storage | DOCUMENTED: https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies, no date shown, read 22 December 2026. V25 tests it |

**So say "deleted", and never "nobody could ever get it back".** The child's "It is gone" is fair: nobody in the family can see it, and no copy is held.

## 9. When deletion itself fails

Runs each hour, at start, and when the number of days is cut.

9 combinations, 5 rows.

| | When | Result | What happens | Status and source |
|---|---|---|---|---|
| **9.1** | any | everything due went | Nothing is said. "Oldest ordinary picture" on the parent page is within the days kept | WRITTEN: custody 5 |
| **9.2** | the hourly check / days kept just made fewer | one thing will not go | **The rest still go.** The stuck one is out of sight and tried again each hour. The parent page says so | The rest: PROPOSED, `tune/4.md` A. The page: WRITTEN, custody 5 (it complains past 8 days) |
| **9.3** | home has just started | one thing will not go | **OPEN: finding 3.** Suggested: start, hide it, and say so | `tune/4b.md` says refuse to start |
| **9.4** | the hourly check / days kept just made fewer | nothing can be deleted | Due pictures are out of sight. New ones are still taken. The parent page says old pictures are not being deleted | DERIVED |
| **9.5** | home has just started | nothing can be deleted | Home answers nobody. Laptops keep their pictures meanwhile | WRITTEN: custody 5, "before the server answers anyone" |

Something must **prove the hourly check runs**. If it silently stops, everything looks right, because due pictures are hidden (S12). The "oldest ordinary picture" line must therefore read what is really stored, not what is shown.

## 10. A picture and its record do not match

After a power cut, or a restore.

8 combinations, 6 rows.

| | Picture file | Its record | Due | What happens | Status and source |
|---|---|---|---|---|---|
| **10.1** | there | there | no | Normal | design 7 |
| **10.2** | there | there | yes | File first, then record. If power fails between the two, the next check finishes | WRITTEN: custody 5 |
| **10.3** | missing | there | no | Shown as lost, never as a broken picture. If it was held, both parents are told | DERIVED |
| **10.4** | missing | there | yes | The record goes | DERIVED |
| **10.5** | there | missing | any | Never shown. Deleted at start and at the hourly check, unless it is being saved at that moment | WRITTEN: custody 9, "stray files removed" |
| **10.6** | missing | missing | any | Nothing to do |  |

A stray file has no known age. It cannot be shown to be young, so it goes.

## 11. Home's clock is wrong

6 combinations, 6 rows.

| | Home's clock | Truly due | What happens | Status and source |
|---|---|---|---|---|
| **11.1** | right | no | Stays | design 7 |
| **11.2** | right | yes | Goes | design 7 |
| **11.3** | slow | no | Stays | DERIVED |
| **11.4** | slow | yes | **Stays too long,** by as much as the clock is slow. Goes at the first check after it is put right | DERIVED. No page would say so: test D9 |
| **11.5** | fast | no | **Deleted early, and nothing brings it back.** Home cannot tell a fast clock from a week with the power off, so there is no guard. Check the clock before starting home after a power cut | PROPOSED to accept: G47, `redteam/17.md` |
| **11.6** | fast | yes | Goes | DERIVED |

## 12. Days kept changed while a laptop was away

12 combinations, 5 rows.

| | The laptop is | Since it last heard, the days kept are | Older than the number it last heard | What the laptop does | Status and source |
|---|---|---|---|---|---|
| **12.1** | in touch | the same / more | no | Keeps it and sends it | design 8 |
| **12.2** | in touch | fewer | no | Takes the new number first, deletes what is now due, sends the rest | DERIVED. Fix queue E13 uses the smaller number |
| **12.3** | in touch | any | yes | Deletes it within a minute, unsent. More days never revive an old picture | E13. The last part is DERIVED |
| **12.4** | away | any | no | Keeps it | design 8 |
| **12.5** | away | any | yes | **Keeps it until it is in touch,** because its clock may be wrong. Then as 12.3. Meanwhile it is not shown. This breaks "7 days" unless the child is told | `4-promise.md` finding 2. Not showing it is PROPOSED (mine) |

Pictures near a child's call are the exception: `4-promise.md` 2.6. "In touch" means home has answered since the laptop's clock could last have changed.

## 13. Changing the number of days

18 combinations, 5 rows.

| | The new number | Child told, and the OLD number of days waited | It is | What happens | Status and source |
|---|---|---|---|---|---|
| **13.1** | fewer days | any | ordinary | Due by the new number: out of sight at once, gone within the hour. No need to wait. Tell the child the same day | WRITTEN: custody 9 |
| **13.2** | more days | no | ordinary | **Must not happen.** The child was told a smaller number about these pictures: finding 5 | WRITTEN: sign.new, "It starts after you have read this" |
| **13.3** | more days | yes | ordinary | The new number holds. Every picture taken under the old one has gone | PROPOSED: `redteam/13.md` fix 5 |
| **13.4** | missing, 0 or nonsense | any | ordinary | Refused. The old number stays. It never means "keep for ever" or "delete everything" | DERIVED |
| **13.5** | any | any | held / locked | No change | WRITTEN: custody 5 |

One number for every child, in whole days. A review suggests 14 as the most. The child's page, the foot of the parent page and the machine all read the same number. Above 7, NC4 must be mended first.

## 14. Removing one before its time

9 combinations, 9 rows.

| | Who asks | It is | What happens | Status and source |
|---|---|---|---|---|
| **14.1** | the child | ordinary | **OPEN: finding 6.** As written: a parent looks, then it goes, or stays until it is due. No answer never makes it stay longer | WRITTEN: strip.go. Not in the build order |
| **14.2** | the child | held | "{who} wants to keep it for now. Go and ask {who} why." | WRITTEN: strip.stay |
| **14.3** | the child | locked | They cannot see it, so there is nothing to press | DERIVED |
| **14.4** | a parent | ordinary | No button. One parent could remove what the other has not seen | PROPOSED to accept: G12 |
| **14.5** | a parent | held | Ends the hold by table 3. One parent alone cannot end it early | PROPOSED (mine), same reason |
| **14.6** | a parent | locked | Only by the form: who advised it, reference, date, then "delete everywhere" | WRITTEN: custody 6 |
| **14.7** | whoever runs the server | ordinary | A command removes a stretch of minutes at once, with everything in table 7. An ordinary gap is left. Copies still on the laptop are refused when they come | PROPOSED: `redteam/16.md` 7, U24. Refusing late copies is mine: the review says run it again |
| **14.8** | whoever runs the server | held | Refused until the hold is over | DERIVED: evidence |
| **14.9** | whoever runs the server | locked | Refused. Only by the form | DERIVED |

A naked or sexual picture of anyone under 18 is **not** a case for this table. Lock it away and ring the police: custody 6.

## 15. Copies in other places

| Where | Ordinary | Held | Locked | Status and source |
|---|---|---|---|---|
| **Snapshots, sync or another machine's backup of home's disk** | None | None | None | WRITTEN: design 7, custody 5. **To be checked on the real machine** |
| **Nightly backup** | None | OPEN: finding 4 | None. An older backup of a kept one may hold it: say so | WRITTEN: custody 5 |
| **A copy of the database before an update** | None on disk. It holds titles and addresses | The same | The same | OPEN. `redteam/16.md`: never. `tune/24.md`: in memory only, gone in a day. If allowed, a title can last a day too long. Clean first after putting it back |
| **The old folder after moving home** | None: finding 9 | Moved, then removed there | Ask the police first | PROPOSED (mine) |
| **The laptop, once home has it** | Gone at once | Gone at once | Gone at once. Waiting copies of that page go too | WRITTEN: custody 3, 6 |
| **Browser's own store, on any phone or laptop** | None | None | None | WRITTEN: custody 3, "no-store" |
| **A screenshot, print or export a parent made** | **Outside our reach.** Tell the child, and delete it by hand | The same | Never make one | PROPOSED: `tune/14.md`. Locked: WRITTEN, custody 6 |
| **Logs, alerts and error reports** | None: no picture, title or address | None | None | WRITTEN: `topics/security-privacy.md` |
| **Working files of software that reads pictures** | Gone when it has finished reading | The same | Never read | DERIVED |
| **Test evidence, agents' folders** | Never a real child's | Never | Never | DERIVED from the roadmap: no agent reads a real child's records alone |

## 16. Something ends

15 combinations, 8 rows.

| | What happened | It is | The pictures | Status and source |
|---|---|---|---|---|
| **16.1** | pictures turned off in Google / laptop removed at home | ordinary | Go when due. Home must stay on for that. Copies still on the laptop: `4-promise.md` finding 3 | PROPOSED: `retire-the-product/PLAN.md` |
| **16.2** | child taken out of the family file | ordinary | Still go when due. Better: leave the child in the file until the last has gone, so they can still see them | PROPOSED: the same plan |
| **16.3** | home off for days, then on | ordinary | Nothing goes while it is off. **Everything due goes before anybody is answered** | WRITTEN: custody 5 |
| **16.4** | pictures turned off in Google / laptop removed at home / child taken out of the family file | held | The hold runs on as before | DERIVED |
| **16.5** | home off for days, then on | held | The parents get their full seven days to answer, counted from when home is back | PROPOSED (mine): they could not have answered |
| **16.6** | pictures turned off in Google / laptop removed at home / child taken out of the family file / home off for days, then on | locked | Stay | DERIVED from custody 6 |
| **16.7** | home ended for good | ordinary | Wait the days kept and one more, with home running. Then delete the folder, the key and the disk's contents. **Switching it off keeps the last week; it does not delete it** | PROPOSED: the same plan, step 5 |
| **16.8** | home ended for good | held / locked | Settle each first. Locked: the police say | PROPOSED: the same plan, step 1 |

## 17. What each person reads

| The picture | The child | A parent |
|---|---|---|
| **Within its days** | "We keep these for 7 days." | The same number, and when the oldest day begins |
| **Held** | Who kept it, that it is to help, and the day it will be let go | The same, their note, and the review date |
| **Not sent yet, and due** | Finding 1's sentence. The picture is not shown | "Still to arrive" counts only what home will take (mine) |
| **Number not known yet** | "The pictures are kept for some days. Then they go. Your grown-up can tell you how many." | "Cannot reach home" |
| **Gone by age** | Nothing. That day is not offered | Nothing. After a week without looking, one plain line that earlier ones have gone (`redteam/14.md`) |
| **Removed early** | An ordinary gap. "That picture is gone" only if they had asked | An ordinary gap |
| **Copied by a parent** | The parent says so, out loud | "It is deleted here 7 days after it was taken." The copy is theirs to delete |

## Tests

**Already planned:** U12 and V33 (away for long), U18 (60 days), U23 (more days), U24 (removing early), and those written in E13, S4, S12, NC4 and NC6. I did not find the ones below in `TEST-PLAN.md`. D2 and D3 widen tests that custody 10 and `tune/4.md` already describe. All use made-up pictures and a made-up clock, except D11.

| | Do | Pass |
|---|---|---|
| **D1** | One picture. Read the day, its link and its small copy at 7 days less one second, then at exactly 7 days, with the hourly check switched off | Seen, then not seen by anybody |
| **D2** | One ordinary, one held, one locked, each with a title, address, copied word and label that appear nowhere else. Move on 8 days and run the check. Unseal and search the whole data folder for each word | Nothing of the ordinary one. All of the held one. Of the locked one, only what is sealed inside it and its refused address |
| **D3** | Three old pictures, one that will not delete. Do it at the hourly check, then again at a restart | Two go each time. The third is never shown, the page says so, and new pictures are still taken |
| **D4** | A child's call that nobody opens for 60 days. Then one parent opens it | All its pictures are there. The review date is 14 days after the opening |
| **D5** | Keep a picture two minutes before it is due, and another two minutes after | First: kept, with a count of those already gone. Second: refused |
| **D6** | Keep, then turn home off the day before the review date. Ten days later, turn it on | Both parents still get seven days to answer |
| **D7** | Remove ten minutes early. Compare the day, for parent and child, with one that had a real ten-minute gap. Read the record | No difference. The record names no minutes |
| **D8** | 7 days to 3 with one laptop away. 3 back to 7 before it returns | Nothing home had deleted comes back from home. Held and locked untouched. Write down what the laptop still sends |
| **D9** | Home's clock two days slow for ten days, then put right | All overdue ones go at the next check. Write down whether any page had said so |
| **D10** | Stop the hourly check only | Within a day of the first overdue picture, the parent page complains |
| **D11** | On the real machine, reading only: is there a snapshot, sync or backup of the pictures folder? | None. The backup plan has the commands, step 5. **Before a real child** |

**First three to write:** D2, D3, D1. They cover most of the promise.

## Not worth building

- **A guard against a fast home clock.** It cannot be told from a week with the power off.
- **Keeping a picture until somebody has looked.** It breaks the promise, and never ends for a busy family.
- **Wiping each picture's blocks, or a key for each day.** The gain is small while one key on the same machine opens everything, and more keys need a backup that forgets.
- **A bin with "restore".** That is a second, longer number of days.
- **Different days for each child,** or for homework and fun. One number can be remembered and checked.
