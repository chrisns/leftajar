# Method 2, the evidence card, on the even files

23 December 2026. Held out: the 20 even files, 160 cards, 582 stretches. The program was run as it stands, and nothing in `methods/2` was changed. It is a program, not a prompt, so no model stood in for anything. All figures are **PROVEN** on invented sessions.

## Short answer

**It is much quieter on unseen files, and its set-task facts are much weaker than claimed.** When it speaks about a stretch it points the right way 115 times in 144 (80%). It says nothing usable about the other 438 of 582.

## How stretches were counted

The card gives no verdict, and its maker says not to score it as if it did. For this job only:

- A stretch with "fits school work" facts on any of its minutes, and none of the other side, reads as school. The reverse reads as something else.
- No fact, or both sides, is **cannot tell** (8 stretches had both).
- Fair second answers in the truth files count. "Truly unclear" with a fact on one side only counts as wrong.

| Rule | Right | Wrong, charged | Wrong, free | Cannot tell | Total |
|---|---|---|---|---|---|
| Any minute (used for the result) | 115 | 6 | 23 | 438 | 582 |
| Facts must cover half the stretch | 101 | 5 | 16 | 460 | 582 |

- **Charged:** 4 school, 2 truly unclear.
- **Free:** 8 own interest, 6 play, 9 truly unclear.
- **Cannot tell:** 135 school, 104 truly unclear (where silence is the fair answer), 92 own interest, 57 play, 50 worthwhile other.
- Of 198 school stretches, 59 were shown as school, 4 as something else, and 131 had no fact at all.

## Against the README

| | Odd files (claimed) | Even files |
|---|---|---|
| Empty cards | 78 of 160 | 94 of 160 |
| Empty cards that held school work | 40 | 46 |
| Cards with only "something else" (with school work) | 22 (6) | 27 (10) |
| School minutes with no fact | 68% | 77% |
| School minutes with a school fact, task noted | 51% | 57% of 490 |
| School minutes with a school fact, none noted | 20% | **4%** of 1,032 |
| Set task, worked on, opened or named (two kinds together) | 92% | **75%** of 324 minutes |
| Class page says "handed in" | 100% | 84% of 85 |
| Page names a class | 100% | 100% of 16 (2 cards) |
| Class page asking for something | 84% | 100% of 11 |
| Looked up, then typed | 77% | 70% of 44 |
| Game counters | 90% | 97% of 146 |
| Names a relation, club or party | 69% | 66% of 174 |
| Already finished task | 100% | 100% of 28 (3 cards) |

The rules check passed: 0 broken.

**Fault in the maker's `check.ts`:** `truth/6.json` calls the field `answer`, not `label`. The check counts its 178 minutes as "undefined", so running it on the even files understates several rows. The figures above read the field. Free-text "also fair" notes in that file were not applied.

## Worst mistakes

**Charged (the ones that would feel like being told off)**

1. **34-1, 16:30 to 16:54, school.** A set party budget. Four facts, all on the "something else" side, because pages say "Party". 20 of 25 minutes.
2. **34-8, 16:45 to 16:55, school.** The class post asks for ten party people. The card offers only that the spreadsheet says "party". The class post itself did not rescue it.
3. **34-7, 16:50 to 16:57, truly unclear.** The same "party" fact.
4. **4-7, 10:34 to 10:38, truly unclear.** A maze the teacher suggested adding to, flagged because it says "BIRTHDAY".
5. **4-5, 17:24 to 17:29, school.** A set game task, shown as "Game counters". **30-4, 16:05 to 16:09** is a smaller case of the same.

**Free (shown as school work when it was not)**

1. **8-04, 18:23 to 18:41, play.** Set slides used as a chat room, with a duck king and noughts and crosses. "Rivers" and "Otter" match, so 18 of 19 minutes "fit school work".
2. **28-2, 14:24 to 14:32, own interest.** Another child building their own game on top of the set maze.
3. **2-8, 16:38 to 16:43, own interest.** Matched on the one word "Minecraft".
4. **26-2, 17:19 to 17:34.** Football grounds and odd sights: "Khartoum" was later typed into the river study, so the card vouches for the browsing.
5. **38-1, 16:41 to 16:54.** A half sentence left while laying the table, then a toddler pressing keys.

**The pattern:** a shared word proves the page, not what was being done on it. And words such as "party" are ordinary in school work.

**Silent where it mattered:** long set work with no fact at all, such as 18-4 (31 minutes, a listed live lesson), 18-1 (28), 38-2 (28, writing on paper) and 24-05 (27).

## What this means

- The maker's warning that the odd figures flatter it was right.
- It cannot carry any decision about time. As lines beside pictures it is mostly harmless but usually empty.
- Without a noted task it is nearly blind (4%).
- If kept, drop "party" and "birthday" from the reader list, or show that fact only when no class page asks for it (**GUESS**, untested, and not to be tuned on these files and then quoted).
- Whether a parent answers better with the card than with pictures alone is still untested. That remains the question that decides it.
