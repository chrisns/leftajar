# Method 1 (plain rules over the whole session) on the even files

23 December 2026. Tester, not maker. Nothing in `methods/1` was changed. It is a program, not a prompt, so no model stood in for anything. **PROVEN** here means counted on the 20 even files (160 invented sessions, 3,904 minutes, 573 stretches; 9 more of the 582 have no minute in the session file and are left out). It says nothing sure about real children.

## The answer

**It is much worse on files its maker had not seen. Do not show its "school" or "play" label as it stands.** PROVEN.

## Stretches

A stretch takes the side (school, not school, cannot tell) covering most of its minutes; a tie is cannot tell. A second answer the truth file accepts counts. Charged: called not school when it was school or truly unclear. Free: called school when it was not, or was truly unclear.

| | Right | Wrong, charged | Wrong, free | Cannot tell | Total |
|---|---|---|---|---|---|
| **Even (unseen)** | **244** | **29** | **49** | **251** | **573** |
| Odd (the maker's files), same rule | 323 | 13 | 43 | 202 | 581 |
| Even, child's answer not read | 222 | 21 | 47 | 283 | 573 |
| Even, titles, searches and typing only | 156 | 29 | 40 | 348 | 573 |
| Even, site and typing only | 44 | 18 | 13 | 498 | 573 |

- Charged: 16 school, 13 truly unclear. Free: 30 not school, 19 truly unclear.
- School stretches (198): 102 right, 16 charged, 80 cannot tell.
- In 93 of the 251 "cannot tell" stretches that was a fair answer.
- The finer label (play, own interest, worthwhile other) is not in the table. Its commonest label per stretch was right or fair in 309 of 573 (odd: 399 of 581).

## Minutes, against the README

| | README (odd) | Odd, this scorer | Even, unseen |
|---|---|---|---|
| Right or fair | 72.6% | 74.0% | **50.9%** (1,987 of 3,904) |
| Said cannot tell | 31.6% | 31.6% | **44.9%** |
| School minutes found | 73% | 82% | **58%** (885 of 1,522) |
| Right when it says school | 85% | 88% | **72%** (815 of 1,134) |
| School minutes called play or own interest | 27 | 27 | **90** (5.9%) |
| Play or own-interest minutes called school | 96 of 1,288 (7%) | 94 (7%) | **211 of 1,355 (16%)** |

Compare the last two columns: fair second answers count in both. The README's 73% and 85% seem to be counted more strictly.

**Fault in the maker's `check.ts`:** `truth/6.json` uses the field `answer`, and some files use `also_fair`. It reads neither, so on the even files it prints 48.1%. The figures here read both (free-text values simply do not match anything). One odd file (33) also uses `also_fair`, the likely reason this scorer gives 74.0% there against the README's 72.6%.

## Worst mistakes

**Charged**

1. **34-1, 25 minutes, school.** A set maths budget for a party is "worthwhile other": "it is for an event or a cause, and the child says so". 34-8 (11 minutes) is the same fault.
2. **12-2, 14 minutes, set times-table practice**, and **16-6, 6 minutes:** a game on a practice site is "play".
3. **22-5, 20 minutes in three stretches.** Research to answer as a made-up Viking in class is "own interest" because the child says they like it. Liking homework should not count against them.
4. **14-7 (10), 10-4 (9), 14-2 (9 minutes):** school work, or work the teacher asked for, is "own interest".
5. **2-2, 12 minutes.** A castle built in Minecraft for a paper letter is "play". No screen method could know. It should have said "cannot tell".

**Free**

1. **22-1, 45 minutes in two stretches.** The set song was sung twice, then the laptop played on alone while the child had tea. Called school. **38-8 (15 minutes)** is a book left open, the same fault. The rules do not notice that nobody is there.
2. **36-2, 32 minutes.** A private record of lifts is "school": one maths task on paper, about fruit, was enough.
3. **24-02, 23 minutes.** The child's private book is "school" because "story" is on the list.
4. **8-04, 19 minutes.** Finished group slides used as a chat room stay "school".
5. **20-2 (14) and 34-5 (13 minutes):** play after the work is "school" because it came from the class page or was once handed in.

Most free stretches come from one loose match: "it matches homework on the list" (with or without a subject name) or "a teacher is named".

## What this means

- The main promise, few school minutes called play (27), does not carry over: 90 on unseen files.
- "The child says" moves the answer both ways. Not reading it gives 8 fewer charged stretches and 22 fewer right. "I like it" and "my party" should not turn set work into something else.
- It is still ahead of methods 3 and 5 on right stretches in their result files (181 and 174, against 244). Their counting rules are close to this one but not proven identical.
- Not tested: misread words, real children.
