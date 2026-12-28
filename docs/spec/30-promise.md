# What is written in the record. What must happen

23 December 2026. "The record" is home's list of who looked and who did what. It is not the pictures, the day's strip, or a server log. Written from the project's decisions, `design-v3.md`, the words for the child, `TEST-PLAN.md`, the custody study, the other promise files and the reviews. **No product file was opened and nothing was run.** Some reviews and plans quote code; what rests on those is marked. No platform claims are made.

**One thing is decided here:** help sites are never recorded. Nothing else about the record has been decided.

**How complete:** tables 1, 2, 5 and 6 cover 136 combinations in 31 rows. A script checked that each combination fits exactly one row. Tables 3, 4 and 7 are lists. That shows no gap or overlap inside a table, not that an answer is right.

**Left to other files:** what counts as a look (`10-promise.md` 7), who sees which page (`10-promise.md`), the child's look line (`9-promise.md` 8), Keep and Lock (`29-promise.md`), what goes with a picture (`5-promise.md` 7).

## The promise in eight lines

1. A line says **who, what, which child, which day or laptop, and when.** Never what was seen or said.
2. **The line is saved before the act is shown or done.** A look that cannot be written down shows nothing.
3. A visit to a help site leaves no line, of any kind, anywhere.
4. A child opening their own pictures leaves no line.
5. Each parent is written under their own name.
6. The same look within an hour is one line. Everything done on purpose is written every time it changes something.
7. Looks go after 90 days, everything else after a year. No button edits it.
8. It is an honest family record, not proof.

## Marks

**DECIDED** a project decision, or a fixed rule of the job. **WRITTEN** design-v3, the child's words, the test plan or a study says it, and it has not been decided separately. **DERIVED** follows from those. **PROPOSED** only a review or another promise file says it. **MINE** nobody has said it. **OPEN** sources disagree or are silent: do not build a guess. *custody n* = `topics/screens-custody.md` section n.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **"Both see the same record of looks" (custody) has no page.** The record is reported to open only with a command on the server (`redteam/13.md`), so only one parent may be able to read it | The day page's "Alex looked at this day" covers looks. Add one short list on the parent page: locks, removals, laptops cut off, sign-outs everywhere. No search or filter | Project, then builder |
| **2** | **With one shared parent name every line is worthless** (`10-promise.md` finding 2) | Two names before a real child | Project |
| **3** | **Is the child's own look written?** `10-promise.md` says never. `tune/4.md` and `redteam/10.md` report that it is, "as that laptop", which also shows a stolen laptop's looks | Never. A count of how often a child opens the page with the help button on it is watching of its own | Project |
| **4** | **Search (0.3): two answers.** The child is to see "who searched, and for what" (`10-promise.md` 7.9). The record holds no words, and a searched word may name a classmate or a site | Who and when only, for both. A parent who wants to say what for can say it | Project |
| **5** | **A full disk could stop a parent cutting off a lost laptop** or signing out a lost phone, if no act happens unwritten | Those, which only shut a door, happen anyway and say so | Builder |
| **6** | **A year, or 90 days?** Custody and `5-promise.md` say a year for Keep, Lock and the rest. `future/chores-and-rewards/PLAN.md` reports the code deletes all lines at 90 days | A year, as written. One test for each side of each line (R7) | Builder |
| **7** | **"Which one, and how many" is not agreed.** Custody: a number for a sitting, never which. `tune/4.md`: one line for each full picture, with its id. "Sitting" is defined nowhere | One line for a child and a day each hour. No count, no id: nobody reads either | Builder |
| **8** | **Some commands write nothing.** `redteam/9.md` reports that removing a laptop by command leaves no line | Every command that changes what is held, or who can get in, writes one. It has no signed-in name, so it asks for one to be typed and says "by command" | Builder |
| **9** | **The police reference is the one thing a parent types into the record** (`29-promise.md` 10.4) | Letters and digits only, 30 at most. Every other line has no free text | Builder |
| **10** | **A dead disk loses the record.** It is not in custody's backup list | Accept. Say "may be incomplete after a failure" if asked | Project |

## 1. Looks

"Same line" means the same person, child, day and kind of look, under an hour old. A clock put back does not count as written.

80 combinations, 14 rows.

|  | Who | What | Same line already written this hour | Home can write | What happens | The line | Status and source |
|---|---|---|---|---|---|---|---|
| **1.1** | not signed in, or ended | any | any | any | Refused. Says nothing about what exists | None | WRITTEN: design 7. No line: MINE |
| **1.2** | a laptop asking for the other child's | any | no | yes | Refused | "A laptop tried the other child's", which laptop, when | PROPOSED: `10-promise.md` finding 9 |
| **1.3** | a laptop asking for the other child's | any | yes | any | Refused | No second line | MINE |
| **1.4** | a laptop asking for the other child's | any | no | no | **Still refused** | Lost | DERIVED |
| **1.5** | the child, their own | any | any | any | Their own is shown as usual, even when the record cannot be written | **None, ever** | PROPOSED: `10-promise.md` finding 9. See finding 3 |
| **1.6** | a parent, signed in | a page with no picture | any | any | Opens. Not a look | None | MINE: `10-promise.md` 7.1 |
| **1.7** | a parent, signed in | a day opened, or a front page with a picture / one picture full size | yes | any | Shown | No second line | PROPOSED: `tune/4.md` C |
| **1.8** | a parent, signed in | a day opened, or a front page with a picture / one picture full size | no | yes | **The line is saved first,** then the picture is sent | Who, which child, which day, when | WRITTEN: custody 4, design 7 |
| **1.9** | a parent, signed in | a day opened, or a front page with a picture / one picture full size | no | no | **No picture.** Times and gaps still show. "Pictures cannot be opened: home cannot write down who looked" | None, and nobody looked | DERIVED: `10-promise.md` 7.3 |
| **1.10** | a parent, signed in | a picture fetched early, not shown | yes | any | Fetched | No second line | PROPOSED: S6 |
| **1.11** | a parent, signed in | a picture fetched early, not shown | no | yes | Fetched | Noted as "fetched". The child is not told of it | PROPOSED: S6, `10-promise.md` 7.7 |
| **1.12** | a parent, signed in | a picture fetched early, not shown | no | no | Not fetched. The page is only slower | None | DERIVED |
| **1.13** | a parent, signed in | a word search (0.3) | any | yes | Runs | **One for every search,** never folded into an earlier one: who, which child, when. Words: finding 4 | PROPOSED: `redteam/13.md`, `tune/4.md` |
| **1.14** | a parent, signed in | a word search (0.3) | any | no | Does not run | None | DERIVED |

## 2. Things done

*Keeps or changes*: Keep, release, limits, gift, stop, lift, answer, list, joining code. *Shuts a door*: sign out, sign out everywhere, cut off a laptop, new passphrase. *Removes*: the `forget` command, delete on police advice.

40 combinations, 8 rows.

|  | The act | The request | Home can write | What happens | Status and source |
|---|---|---|---|---|---|
| **2.1** | keeps or changes / Lock / shuts a door / removes | never reached home, or not signed in | any | Nothing happens, no line. The page never says it was done | DERIVED: `23-promise.md` 1.2 |
| **2.2** | keeps or changes / Lock / shuts a door / removes | a repeat, or already so | any | Nothing changes. **No second line.** The first name and time stand | `29-promise.md` 2.5, 4.5. For other acts: MINE |
| **2.3** | keeps or changes / Lock / shuts a door / removes | refused by a rule | any | Refused, no line. A press the rules turn down is not an act | MINE |
| **2.4** | keeps or changes / Lock / shuts a door / removes | does something new | yes | Done, with one line. **The act and the line are one save** | `29-promise.md` 2.6. For other acts: DERIVED from `27-promise.md` 2.3 |
| **2.5** | keeps, changes or gives: Keep, release, limits, gift, stop, lift, answer, list, joining code / removes: the `forget` command, delete on police advice | does something new | no | **Not done.** "Not saved. Try again." Old rules and holds stand | `27-promise.md` 2.3, `29-promise.md` 9.2. Removal: MINE |
| **2.6** | Lock | does something new | no | Not locked. "Not locked. Try again. Ring the police anyway." A new look shows nothing meanwhile (1.9) | `29-promise.md` 9.2 |
| **2.7** | shuts a door: sign out, everywhere, cut off a laptop, new passphrase | does something new | no | **OPEN: finding 5.** Suggested: done, and "Done, but not written down" | MINE |
| **2.8** | home's own work: deletion by age, refusing a private picture | any | any | **Happens whether or not anything can be written. No line.** A line for a private page could point at a help visit | Deletion: WRITTEN, design 7. No line: DECIDED for help sites, MINE for the rest |

## 3. Every act, and whether it has a line

Every line by a parent carries their own name. No line holds more than section 7 allows.

| | Act | Line | Beyond who, child and when | Kept | Source |
|---|---|---|---|---|---|
| **3.1** | a parent opens a day or a picture | yes, table 1 | which day | 90 days | custody 4 |
| **3.2** | a picture fetched early | yes | "fetched" | 90 days | PROPOSED: S6 |
| **3.3** | a word search (0.3) | yes, every one | nothing | 90 days | PROPOSED. 90: MINE |
| **3.4** | Keep | yes | which day | a year | custody 4 |
| **3.5** | let a kept one go | yes, for each parent who says so | which day | a year | custody 4. Each: MINE |
| **3.6** | Lock | yes | which day. **No address, title or note** | a year | custody 4, `29-promise.md` |
| **3.7** | clearing a refused address | yes | nothing: **not the address** | a year | MINE |
| **3.8** | "police have it" or "deleted on police advice" | yes | date, reference (finding 9) | a year | custody 6 |
| **3.9** | make a PDF | yes | which day | a year | custody 4 |
| **3.10** | `forget`: a command removes minutes | yes, "by command" | the date it was done. **Never which minutes, never why** | a year | `5-promise.md` finding 7 |
| **3.11** | change a limit, list or calendar | yes | which part changed. **No site name** | a year | PROPOSED: `future/calendar-and-routines/PLAN.md` |
| **3.12** | give or take back time, stop, lift | yes | minutes, or until when | a year | PROPOSED: `future/chores-and-rewards/PLAN.md` |
| **3.13** | answer an ask | yes | yes or no, minutes. **Not the child's reason or the site** | a year | PROPOSED: the same. Without: MINE |
| **3.14** | open a child's call for help | yes | nothing | a year | PROPOSED: U81. A year: MINE |
| **3.15** | make a joining code, a laptop joins, a laptop is cut off | yes | which laptop | a year | PROPOSED: `redteam/9.md` |
| **3.16** | a parent signs in, signs out, signs out everywhere | yes | nothing: no address or device details | a year | PROPOSED: passkeys plan. A year: MINE |
| **3.17** | a wrong passphrase or name | **no line.** Counted only | what was typed is kept nowhere | | PROPOSED: `11-promise.md` |
| **3.18** | a new passphrase, a new version of the family file, going back a version | yes, "by command" | nothing | a year | MINE: finding 8 |
| **3.19** | a child's ask, "For school", "Someone was horrible to me" | **no line.** The thing itself is shown to parents and keeps its own time | | | `5-promise.md` 7. No line: MINE |
| **3.20** | the heart, a help site, the Childline button, a click on the sign | **never** | | | DECIDED for help sites. WRITTEN: `ACCEPTED-GAPS.md`, "Never build" |
| **3.21** | pictures sent, gaps, heartbeats, orders obeyed, deletion by age | **no line** | | | MINE |

## 4. What the child reads from it

The child never sees the record itself. Their page shows these, and nothing else from it.

| | After | The child reads | Not shown | Source |
|---|---|---|---|---|
| **4.1** | a parent looks | "Alex looked at this day", once for each parent | time, how often, which picture | WRITTEN: strip.look |
| **4.2** | Keep | who, and until when | | WRITTEN: custody 5 |
| **4.3** | Lock | "Some pictures are put away" | who, when, address | WRITTEN: custody 6 |
| **4.4** | a limit, gift or stop | who, and from when or until when | | WRITTEN: design 8 |
| **4.5** | `forget` | an ordinary gap. **Nothing else** | that anything was removed | `5-promise.md` D7 |
| **4.6** | sign-ins, fetches, refused tries, laptops cut off | nothing | | MINE |

## 5. How long a line stays

A line goes by its own age. It does not go early because its picture, laptop or rule has gone.

6 combinations, 4 rows.

|  | The line is about | Its age | What happens | Status and source |
|---|---|---|---|---|
| **5.1** | a look, early fetch, search or refused try / anything a person did: Keep, release, lock, remove, limits and the rest | under 90 days | Held | WRITTEN: custody 4 |
| **5.2** | a look, early fetch, search or refused try | 90 days to under a year / a year or more | Deleted | WRITTEN: custody 4 |
| **5.3** | anything a person did: Keep, release, lock, remove, limits and the rest | 90 days to under a year | Held | WRITTEN: custody 4. **Plans report that the code deletes at 90 days: finding 6** |
| **5.4** | anything a person did: Keep, release, lock, remove, limits and the rest | a year or more | Deleted | WRITTEN: custody 4 |

## 6. Who can read or change the record

10 combinations, 5 rows.

|  | Who | Wants to | What happens | Status and source |
|---|---|---|---|---|
| **6.1** | a parent on the parent page | read the whole record | **OPEN: finding 1.** Today only a command shows it | `redteam/13.md` |
| **6.2** | whoever runs the server, by command | read the whole record | Shown. Reading it writes no line | WRITTEN: `redteam/13.md`. No line: MINE |
| **6.3** | the child / a laptop's software / anybody else | read the whole record | Refused. The child reads only what table 4 gives them | DERIVED |
| **6.4** | a parent on the parent page / the child / a laptop's software / anybody else | change or delete a line | No button and no call. Lines go only by age | MINE |
| **6.5** | whoever runs the server, by command | change or delete a line | No command does it. They could still edit the file, so **never call the record proof** | WRITTEN: custody 4, G48 |

## 7. What a line may hold

| May | Never |
|---|---|
| a parent's name, "that laptop", or a typed name "by command" | a page title, address or site name |
| what was done, from a fixed list | words from a picture, a document, a search or a message |
| which child, which day, which laptop | a child's reason, a parent's note or comment |
| the time, by home's clock | a passphrase, key, code, cookie or anything typed at sign-in |
| minutes, "until" time, yes or no | where somebody was: network address or place |
| "fetched"; a police reference (finding 9) | picture id, or which minutes were removed |
| | anything that shows a help site was visited, a missing minute included |

The server's own log follows the same "never" column.

## Tests

Made-up names, pictures and clock.

| | Do | Pass |
|---|---|---|
| **R1** | Do every act in table 3 with marker words as site, title, note, reason and search. Read the whole record and the log | No marker word anywhere |
| **R2** | Ask for a day 60 times in 59 minutes, then at 61. Put the clock back and ask. The other parent asks | One line, then two. A third after the clock change. Their own line |
| **R3** | Make the record unwritable. Open a new day, search, Keep, change a limit, cut off a laptop | No picture, no results, not kept, not saved. The laptop as finding 5 is settled |
| **R4** | The child opens their pictures and tries the other child's address | No line for the first. One "laptop tried" line, nothing shown |
| **R5** | Childline stand-in, heart and sign, then five minutes on a new tab. Compare the record | No difference |
| **R6** | Send one press twice, then have the other parent repeat it | One line each thing that changed |
| **R7** | A look and a Keep. Move on 90 days less a moment, 90 days, a year less a moment, a year | Look gone at 90, Keep at a year, neither a moment early |
| **R8** | Run `forget`, then read the record and both day pages | A line with no minutes. The gap looks like any other |

**First three:** R1, R5, R3.

## Not worth building

- A record page with search, filters or export. A short list is enough (finding 1).
- Counts of looks, or "last looked" times. They start quarrels.
- Signing or chaining lines to prove nobody edited them. The server's owner can get round it.
- A backup of the record.
