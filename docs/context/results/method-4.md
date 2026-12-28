# Method 4 (matching to known assignments) on sessions it had not seen

23 December 2026. Tester, not maker. Nothing in `methods/4` was changed. It is plain code, not a prompt, so no model stood in for anything. **PROVEN** here means counted on the 20 even-numbered files (160 invented sessions, 582 stretches, 3,904 minutes). It says nothing about real children.

## The answer

**It is weaker on unseen files, it crashes on one of them, and the reason it shows is often not the reason it had.** Do not show its "school" label or its row reasons as they stand. A task seen on the class page is no longer "nearly always right".

## It crashes first

`node score.ts --even`, the maker's own command, stops with a `TypeError` and gives no answers at all. File 4 writes a task as `{subject, text, due}`, with no `title`. Sessions 4-1, 4-3 and 4-6 each throw, and one such session in a file stops the whole file. `check.ts` passes, but it reads only odd files and tests only missing minute fields.

To get figures, my marker passed `text` as `title` for those three tasks. This tests the matching, not a field name. It changes only session 4-6, adding 4 right and 3 wrong stretches. The row "bad tasks ignored" below leaves those tasks out instead. Truth files' `also_fair` notes were checked and change no count.

## Stretches

A stretch counts as school if more than half its minutes were called school (the rule in the maker's `score.ts`). A fair second answer counts as right. "Truly unclear" called school counts as wrong. The method cannot say "not school", so **wrong and charged is 0 by design, not by success**.

| Even files | Right | Wrong, charged | Wrong, free | Cannot tell | Total |
|---|---|---|---|---|---|
| **Looking back** | **58** | **0** | **19** | **505** | **582** |
| Live | 55 | 0 | 18 | 509 | 582 |
| Any minute counts | 67 | 0 | 25 | 490 | 582 |
| Bad tasks ignored | 54 | 0 | 16 | 512 | 582 |
| No typed lines, class pages only | 30 | 0 | 6 | 546 | 582 |
| Odd files, same rule | 67 | 0 | 7 | 522 | 596 |

- Of 198 school stretches it found 52. The other 6 right ones had school as a fair second answer.
- 8 of the 19 wrong ones are truly unclear stretches. The other 11 are marked not school.
- Of stretches it called school, 75% were right or fair. On the odd files it was 91%.

## Against the README

| | Claimed (odd) | Even, unseen |
|---|---|---|
| Right when it says school, by minute | 90% | **73%** (328 of 452). With fair second answers 80% |
| School minutes found | 30% | **22%** |
| Found where a line was typed | 69% | **52%** (257 of 490) |
| Found with no line | 10% | **7%** (71 of 1,032) |
| Play called school, line typed | 2% (9 of 372) | **18%** (41 of 224) |
| Class pages only: right when it says school | 99% | **82%** (193 of 234) |
| School minutes found when judged live | 403 of 1,529 | 278 of 1,522 |
| Sessions with a mostly wrong stretch, unclear left out | 3 | **6** (4-6, 8-04, 12-4, 18-6, 28-2, 34-3). As shipped, 5 and a crash, since 4-6 needs the adapter |

My marker reproduces the odd figures. The pass mark was no session wrongly called school, so it fails by more than before. "Looking back only ever added school minutes" holds. Counting any wrong minute, unclear ones too, 16 even sessions have at least one.

## Worst mistakes

**1. The reason on a row is only the first minute's reason.** `judge()` joins minutes into a row and keeps the first reason. Parent and child are told "The task page is open" for long spells when it was not.

| Session | Row and reason shown | What was really on screen |
|---|---|---|
| 34-3 | 18:40 to 18:56, "The task page ... is open" | From 18:43 a private party list, with cruel comments about an absent child. The class page was up for one minute |
| 12-4 | 16:15 to 16:48, the same reason | A maze, but also trending games and Slime Hopper. The class page was up for one minute |
| 28-2 | 14:10 to 14:42, the same reason | A Scratch maze, with another child adding a shop and a boss for fun |

**2. Naming the program passes any game in it.** 12-4: the task is "add a score to your maze in Scratch". "Scratch" becomes a telling word, so other people's games on Scratch count as "the program named in the task". 16 minutes carried that reason, and 14 play minutes sit in wholly wrong stretches.

**3. One shared word keeps a finished or misused document "school".**

| Session | What happened | Wrong minutes |
|---|---|---|
| 8-04 | Finished group slides used as a chat room: duck king, noughts and crosses. Matches "rivers" | 18 of 19 play |
| 34-3 | The private party list matches "party" | 14 own interest |
| 34-5 | A birthday wish list and toy shop pages match "party" | 6 of 13 own interest |
| 4-6 (with the adapter) | Football chat in the quiz document matches "romans". A club email is read inside a row that began there | 3 play, 2 worthwhile |
| 38-1 | A toddler pressing keys in the Roman roads document | 3 truly unclear |

The sixth mostly wrong session, 18-6, is small: one minute checking the snow forecast, inside a row that says the task page is open.

34-3 is the one that matters most. A parent would want to see those pictures, and the row tells them it was the class task.

**4. Set work it was told about and missed.**

| Session | Missed | What happened |
|---|---|---|
| 18-4 | 31 of 31 | A live maths lesson a parent had listed |
| 38-7 | 20 of 20 | Set reading, with the quiz |
| 4-1 (with the adapter) | 18 of 20 | The set maze game, built and handed in. As shipped it crashes |
| 2-8 | 17 of 18 | Set puzzles, marked as done |

With nothing typed it also missed long, plain school work: 24-05 (27 minutes, a story), 34-1 (25, a budget), 30-1 (24, a timed observation). The README says this will happen.

## What to keep

- The maker's advice to use it only as a helper showing facts is right. Go further: **no "school" label**.
- If a fact is shown, its reason must change when the reason changes, or it will be false. **PROVEN** above.
- Do not start from "class page tasks are nearly always right". It was 82% on unseen files (88% with fair second answers). Of the 28 minutes plainly wrong, 20 are in two sessions, 34-3 and 34-5, so this rests on few cases.
- Any reader of task lists must survive a task without a `title`. **PROVEN**.
- **GUESS**, not tried: a game or explore page should never pass on the program's name alone. Do not tune that on these files and then quote them.

The even files have now been used. Nobody should tune against them and quote the result as unseen.

## To repeat

The marker reads the truth field `answer` (file 6), which `score.ts` does not.
