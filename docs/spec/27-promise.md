# Rules: saving, versions and refusal. What must happen

23 December 2026. All of this is 0.2: 0.1 has no rules to save. "Rules" means what a parent saves for one child: minutes, hours, the site lists, days off.

Written from the project's decisions, `design-v3.md`, the words for the child, `TEST-PLAN.md`, the other promise files and the studies they cite. **No product file was opened and no product was run.** Some review notes searched quote code; only their plain statements are used.

**How complete:** 154 combinations in eight tables, folded into 55 rows, plus a list (table 3). A script checked that each combination fits exactly one row. That shows no gap or overlap inside a table. It does not show that the answers are right, or that no column is missing.

**Not repeated:** who may see and do what (`10-promise.md`), two parents pressing at once (`23-promise.md`), days off (`14-promise.md`), 04:00 (`13-promise.md`), away from home (`25-promise.md`), what a blocked page does (`18-promise.md`), releases (`7-promise.md`).

## The promise in seven lines

1. Only a named parent changes a rule, and the change shows who and when.
2. A save is all or nothing. Pressing again never saves twice.
3. Nobody's change is overwritten unseen.
4. A bad rule is refused twice: by home, then by the laptop.
5. A laptop that cannot use new rules keeps the old ones whole, and a parent is told.
6. No fault here ever shuts help or listed homework, or blames the child.
7. The parent is never told "on the laptop" before it is true.

## Marks

**DECIDED** the project or a fixed rule. **WRITTEN** design, child's words, test plan or a study, not separately agreed. **DERIVED** follows from those. **PROPOSED** only a review or queued fix. **MINE** nobody has said it: a guess to agree. **OPEN** sources disagree or are silent. policy = `topics/time-policy.md`. NE, NC, NP, NR = `swarm/FIX-QUEUE.md`. U, V = `swarm/TEST-PLAN.md`. parent-ux, reliability and `arch-extension-first.md` are in `topics/`; `redteam/` is in `swarm/`. No platform claim here has been tested.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **Today's change to a number that is also waiting for tomorrow.** Lists go into both sets. No source read says what a number does | Tomorrow keeps the waiting number. The page asks before the tap (4.8) | Project |
| **2** | **A laptop that was never able to use any rules has no agreed answer.** Sources give: stop nothing, a built-in 60 minutes, or shut new fun | Homework and help open, new fun shut, only once limits have been saved for that child. Before that, stop nothing | Project |
| **3** | **A server put back from a copy can reuse a number for different rules.** A laptop taking only higher numbers would not notice an equal one | Compare a fingerprint as well as the number (6.3) | Builder |
| **4** | **"The laptop keeps its old limits and says so" (U52), but says it to whom?** The home screen table (`12-promise.md` 11) has no row for a refusal | One line on the parent page. Nothing to the child | Builder |
| **5** | **"Ask the parent again when the change is very big"** (`reliability.md` A1) has no size | Not worth building. Show what today and tomorrow become before Save | Builder |
| **6** | **The most fun a day may hold is not agreed.** 240 minutes is one study's figure | Refuse over 240. A long trip can still use gifts from home | Project |

## 1. Does the save reach home?

One press of Save is one save, with its own mark. "Try again" sends the same one. Only a press that home answered may say "Saved".

12 combinations, 5 rows.

|  | Phone reaches home | Answer gets back | Parent then | What must happen | Status and source |
|---|---|---|---|---|---|
| **1.1** | yes | yes | any | Home decides (table 2) and the page says what it decided. Nothing else to do | DERIVED |
| **1.2** | yes | no | presses Try again | Home gives the first answer again. Nothing is saved twice. If it was saved, the page finishes the whole save and forgets the edits | PROPOSED: NP5. policy G1 |
| **1.3** | yes | no | closes and comes back / does nothing | The page never claims it failed: "We do not know if that saved." It shows what home holds now. Old edits are not laid over newer rules | PROPOSED: NP5. Words MINE |
| **1.4** | no | any | presses Try again | Sent now, as the same save, and judged against what home holds now (table 2) | DERIVED |
| **1.5** | no | any | closes and comes back / does nothing | Nothing was saved. **Nothing is queued on the phone.** "Not sent." Edits may be kept to press again, never sent by themselves | PROPOSED: `4-promise.md` 11, `25-promise.md` 5.1 |

## 2. Home has the save: take it or refuse it

Read the columns in order. The order is what matters: a repeat before a new save, "somebody else saved" before "this is wrong".

64 combinations, 9 rows.

|  | From a signed-in parent | Home has answered this save before | Home can write it down | Built on the newest rules | Contents allowed (table 3) | Changes anything against the newest | What happens | Status and source |
|---|---|---|---|---|---|---|---|---|
| **2.1** | no | any | any | any | any | any | **Refused. Nothing changes,** and the answer shows no rules | WRITTEN: U63. `10-promise.md` 1.7 |
| **2.2** | yes | yes | any | any | any | any | The first answer again. Nothing is saved or numbered twice, even if the other parent has saved since | WRITTEN: policy G1. Rules: PROPOSED, NP5 |
| **2.3** | yes | no | no | any | any | any | **"Not saved."** The old rules stand whole. No number is used up | PROPOSED: `redteam/20.md`, U48. Number: MINE |
| **2.4** | yes | no | yes | no | any | yes | **Not saved.** "Sam changed this at 16:10." That change is shown, this parent's edits sit on top, Save is pressed again | WRITTEN: parent-ux 6 rule 7. `23-promise.md` 5 |
| **2.5** | yes | no | yes | no | any | no | Already so. "Sam has already done this." No new number | DERIVED: `23-promise.md` code a |
| **2.6** | yes | no | yes | yes | no | yes | **Refused whole,** naming the line and why. The good parts are not saved without the bad one. Edits stay on the page | WRITTEN: U52, U66 |
| **2.7** | yes | no | yes | yes | no | no | A rule already stored is not allowed any more (the list of help sites grew, or a floor was added). The page points at it. It is put right in the next real save, and laptops ignore that line meanwhile | PROPOSED: NC2, `19-promise.md` 1.2. For other lines: MINE |
| **2.8** | yes | no | yes | yes | yes | no | Nothing is saved. No new number, no note to the child, no name on the front page | MINE |
| **2.9** | yes | no | yes | yes | yes | yes | Saved in one step with the next number, the parent's name and the time. Sent to the laptops (table 5). The page says from when | WRITTEN: policy C1, U53 |

## 3. What may not be in the rules

The same list must hold in three places: the parent page warns, **home refuses**, and **the laptop refuses again**, because it does not trust home. One bad line refuses the whole save. This is a list, not a grid of combinations.

| | What the set holds | Home | A laptop offered it anyway | Status and source |
|---|---|---|---|---|
| **3.1** | A help site shut, limited, timed or listed as anything | Refused, not saved | Refused. Help stays open | DECIDED. Laptop side: `reliability.md` A, `arch-extension-first.md` |
| **3.2** | A whole Google homework service, or a folder of it, shut or listed as fun | Refused | Refused (an old stored line: that line ignored, table 2 row 7) | DECIDED one document only. PROPOSED: NR2, `19-promise.md` 1.2 |
| **3.3** | One document shut by its own address | **Taken** | Obeyed | DECIDED |
| **3.4** | Our own pages or the sign-in pages shut | Refused | Refused | PROPOSED: `reliability.md` A1, `arch-extension-first.md` |
| **3.5** | Homework or the whole laptop closing before 19:00 | Refused | Refused, keeps the old set | PROPOSED: U52. The hour is the parents' to choose |
| **3.6** | Another time zone than the household's | Refused | Refused | PROPOSED: `redteam/19.md` |
| **3.7** | Impossible values: minutes below 0 or over a day, a time that is not a time, fun opening after it closes, no such date | Refused | Refused | MINE. Fun capped at 240 minutes: PROPOSED, `arch-extension-first.md`. Finding 6 |
| **3.8** | A part nobody knows, or a shape newer than the reader | Refused | Refused, keeps the old set | PROPOSED: `arch-extension-first.md` ("known fields only") |
| **3.9** | An address too long, or a list too big for Chrome | Refused, naming the line | Table 7 | PROPOSED: NE8. Limits: MINE |
| **3.10** | 0 minutes of fun | **Taken.** It means none that day | Obeyed | WRITTEN: policy L2, U53 |
| **3.11** | Very large but possible: hundreds of days off, very wide hours | **Taken,** after the page says what today and tomorrow become | Obeyed | MINE: `14-promise.md` |

## 4. Today or tomorrow

"Start tomorrow" means the next 04:00 (`13-promise.md` 3.6, 3.7). Days off have a stricter rule of their own (`14-promise.md` 3). "Both sets" means one save that changes today and the waiting set together, or neither.

24 combinations, 9 rows.

|  | Limits now | Parent picks | The save changes | Today | From 04:00 | Status and source |
|---|---|---|---|---|---|---|
| **4.1** | never set | today | any | Limits start now. Today is judged as the right kind of day, and minutes used before the save are not charged | The same set | WRITTEN: policy C1. Day kind: PROPOSED, NP1. Not charged: MINE |
| **4.2** | never set | tomorrow | any | No limits, and nothing on screen speaks of minutes | The set starts | PROPOSED: `15-promise.md`, NP15 |
| **4.3** | first set waiting | today | any | The waiting set, with this change, starts now. The page says so before the tap | The same | MINE |
| **4.4** | first set waiting | tomorrow | any | Still no limits | The waiting set with this change. Nothing else in it is lost | DERIVED from `23-promise.md` 5 |
| **4.5** | in force | today | any | Changes at once. Time taken away mid-game gives two minutes' notice | The change stays | WRITTEN: policy C1, F2 |
| **4.6** | in force | tomorrow | any | No change | The change starts | WRITTEN: policy C1 |
| **4.7** | in force, more waiting | today | a list line / a number or hour nobody else is changing | Changes at once | **Both sets** carry the change. What was waiting still starts | WRITTEN: U66, `23-promise.md` 5, NP6 |
| **4.8** | in force, more waiting | today | a number or hour the waiting set also changes | Changes at once | **OPEN.** Suggested: the waiting number still starts, and the page says "Tomorrow is still 90. Change it too?" before the tap | MINE. Finding 1 |
| **4.9** | in force, more waiting | tomorrow | any | No change | This change replaces the same line in the waiting set. The rest of the waiting set stays. The page showed it first | WRITTEN: `23-promise.md` 5 |

## 5. A laptop is offered rules

Each child has their own numbering. A laptop never applies one child's rules to another (`24-promise.md`). "Can use" means it can read all of it and it breaks no floor (table 3). "Damaged" means the laptop knows it had rules and cannot read them.

18 combinations, 7 rows.

|  | Laptop holds | Offered number against held | Laptop can use the offered set | What the laptop does | What it tells home | Status and source |
|---|---|---|---|---|---|---|
| **5.1** | none ever | any | yes | Takes it | The number it now holds | DERIVED |
| **5.2** | none ever | any | no | **OPEN, finding 2.** Suggested: homework, search and help open; new fun stays shut | "Could not use number N" | OPEN: policy O6, `18-promise.md` 2.8, `redteam/4.md` |
| **5.3** | a good set | higher | yes | Takes the whole set in place of the old (table 7) | The new number | WRITTEN: policy O3, `reliability.md` A |
| **5.4** | a good set | higher | no | **Keeps the old set whole.** Never half of each | "Could not use number N, still on M" | WRITTEN: U52, `reliability.md` A |
| **5.5** | a good set | same / lower | any | Keeps what it has. Never goes back to a lower number | The number it holds (table 6) | WRITTEN: `reliability.md` ("versions only go up"), NC1 |
| **5.6** | a damaged set | any | yes | Takes it, whatever its number. A damaged copy must never block a good one | The number it now holds | MINE |
| **5.7** | a damaged set | any | no | Fun shut, unless already open with an end it had. Homework and help open. "This is not your fault." Asks again | "Limits could not be read" | WRITTEN: design 8, `18-promise.md` 2.8 |

## 6. What home does when a laptop reports its number

This is how a saved rule is never stuck, even after the server is put back from a copy.

6 combinations, 5 rows.

|  | Laptop's number against home's newest | It says it refused the newest | What home does | The parent reads | Status and source |
|---|---|---|---|---|---|
| **6.1** | behind | no | Sends the newest only. Numbers in between are skipped | "Has not had the newest limits yet", until it reports it | WRITTEN: U51 |
| **6.2** | behind | yes | Does not push the same set again until the laptop's Leftajar version changes or a parent saves | "Juniper's laptop could not use the new limits. It is keeping the earlier ones." | Again after an update: PROPOSED, NE10. Line MINE: finding 4 |
| **6.3** | the same | no | Nothing, if it is the same set. If home was put back from a copy, the same number can name a different set: send a fingerprint with the number and compare both | Nothing | MINE. Finding 3 |
| **6.4** | the same | yes | A contradiction. Send the newest under a higher number and note a fault | "Could not use the new limits" | MINE |
| **6.5** | ahead | any | Gives its newest a number above the laptop's and sends it. An absurd number is not believed and is noted | "Has not had the newest limits yet", until it takes it | PROPOSED: NC1. `reliability.md` offers an "era" instead |

## 7. Putting a new set to work on the laptop

The parent page may say "on the laptop" only when the last row holds.

8 combinations, 6 rows.

|  | Can save it on the laptop | Chrome accepts the block list | Read back, it matches | What happens | Status and source |
|---|---|---|---|---|---|
| **7.1** | yes | yes | yes | In force. Reported as held | WRITTEN: `reliability.md` A3 to A5 |
| **7.2** | yes | yes | no | Put back the last good set. Report "not applied". Try again at next start | PROPOSED: `reliability.md` A4 |
| **7.3** | yes | no | any | The old block list stays whole. Stop, homework and the tab check still work. One bad line must not stop the others | PROPOSED: NE8. The tab check: WRITTEN, design 8 |
| **7.4** | no | yes | yes | Obey it now, stop included. Do not report it as held. Save it when there is room. After a restart, the old set, and ask again | WRITTEN: U48. Reporting: MINE |
| **7.5** | no | yes | no | Keep the old set. Report "not applied". Try again | MINE |
| **7.6** | no | no | any | Keep the old set. A waiting stop or gift still arrives | PROPOSED: U48, U57. MINE |

## 8. After an update or an undo

An undo goes out under a new number with old code (`7-promise.md` 4). Old code may meet rules it cannot read.

12 combinations, 8 rows.

|  | Leftajar since the last refusal or save | This code can read what is held | Home reached | What happens | Status and source |
|---|---|---|---|---|---|
| **8.1** | same code | yes | any | Nothing special. Held rules go on | DERIVED |
| **8.2** | same code | no | any | As a damaged set: table 5, rows 6 and 7 | DERIVED |
| **8.3** | newer code | yes | yes | Held rules go on. Any remembered refusal is forgotten and the newest is fetched | PROPOSED: NE10 |
| **8.4** | newer code | yes | no | Held rules go on. Fetch when home answers | WRITTEN: policy O3 |
| **8.5** | newer code | no | any | **A release fault: an update must read the last version's rules.** If it happens: fun shut, homework and help open, ask home again | WRITTEN: `reliability.md` 3B. design 8 |
| **8.6** | older code under a new number | yes | any | Held rules go on. A part the old code does not know is never half applied | PROPOSED: `reliability.md` 3B |
| **8.7** | older code under a new number | no | yes | Says it cannot use them. Fun shut, homework and help open. The parent page says so. It is mended by a better release, or by saving without the new part | MINE |
| **8.8** | older code under a new number | no | no | Fun shut, homework and help open, until home answers | DERIVED: design 8 |

## 9. What the child is told

Words and timing for names are `9-promise.md` 15. A note never cuts into a game: it shows at next use.

10 combinations, 6 rows.

|  | What happened | Starts | The child reads | Status and source |
|---|---|---|---|---|
| **9.1** | minutes, hours or unlisted-site rule saved | today | Who changed them, at once or at next use. If time now runs short, the two minute warning as well | WRITTEN: rule.time, U53, V77, policy F2 |
| **9.2** | minutes, hours or unlisted-site rule saved | tomorrow | Who, and from which day. Missed two changes: "A grown-up" | WRITTEN: U53. `9-promise.md` 15 |
| **9.3** | one site or one day off saved | any | No pop-up. The list on their own page is right from the moment it applies | WRITTEN for a site: U53. Day off: PROPOSED |
| **9.4** | the very first limits saved | any | No pop-up. A parent sets them sitting beside the child. Their page shows them and the day they start | PROPOSED: `redteam/13.md` |
| **9.5** | a save was refused or not sent | any | **Nothing.** Nothing changed for them | DERIVED |
| **9.6** | the laptop could not use or apply a set | any | No note about the new rules. Their page shows the rules really in force. Never words that blame them | DERIVED: design 6. `18-promise.md` 12.7 |

## Tests to write

| | Tables | Do | Pass |
|---|---|---|---|
| **RS1** | 1 | Drop the request, then drop only the reply, then Try again, reopen | One version or none. No old edits come back |
| **RS2** | 2 | All 64, against home with a stand-in contents check | Each fits its row. A refusal leaves every stored byte as it was |
| **RS3** | 3 | Each line sent straight to home, then served to a laptop by a false home | Both answer as written. Extends U52 |
| **RS4** | 4 | All 24, then lose one reply. Extends U66 | Both sets, or neither |
| **RS5** | 5, 7 | A false home serves higher, same, lower, unreadable and too long. Then storage fails, then Chrome refuses the list | Old set whole, stop still arrives, never "on the laptop" early |
| **RS6** | 6 | Put the server's database back one version, then save | The laptop takes the new rules without a second save |
| **RS7** | 8 | Refuse, update, check in. Then undo to code that cannot read the set | Fetched again. Homework and help open throughout |
| **RS8** | 9 | Each of the ten cases | Only the words in the row |
