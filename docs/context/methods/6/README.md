# Method 6: a small score learned from parents' answers

23 December 2026. PROVEN: counted here, on the 160 odd-numbered invented sessions only. GUESS: my view. The even-numbered files were not opened. No real child or parent has used it.

## The answer

**It works, but the learning is not worth building.** A plain rule with no learning ("it matches set work, or it is a class page with a task on it") does as well for far less. Keep the list of facts. Leave the score out unless real stretches, marked by the parents, show it earning its place.

It also goes against two lines of [EVIDENCE.md](../../EVIDENCE.md): do not train on what parents say, and start by showing facts, not a verdict. I think EVIDENCE.md is right.

## How it decides

1. Cut the sitting into page runs: the same page, minute after minute.
2. Ask 17 yes-or-no questions of each run, such as "do two words match work that was set?" or "is this the wording of a handed-out sheet?" Each has points for or against. Points and a starting number are added up.
3. Say "school" only if the total reaches 0.8 **and** at least one of five solid facts is there. Otherwise say "cannot tell". It has no way to say "not school".
4. Give the solid fact as the reason, for example "Several words here match work that was set".

A parent's answer nudges the points. A question may shrink to nothing but never change sides. The 0.8 is not a real probability, so never show it.

## How well it does

Each file was judged by points that never saw it. "Right": of the stretches it called school, how many were, counting a fair second answer. "Found": of the real school stretches, how many it called school.

| All 20 odd files | Spoke | Right | Found | Right, by minute | Found, by minute |
|---|---|---|---|---|---|
| Plain rule, no learning | 74 | 82% | 23% | 87% | 25% |
| Score, points set by hand | 79 | 80% | 24% | 81% | 25% |
| **Score, learnt from the other 19 files** | 78 | **85%** | **27%** | **87%** | **29%** |

| Files 31 to 39, points from 1 to 29 | Spoke | Right | Found |
|---|---|---|---|
| Plain rule | 21 | 76% | 12% |
| Score, learnt | 21 | 71% | 15% |

- **It misses about three school stretches in four.** It says "cannot tell" for them.
- **The gap to the plain rule is too small to mean anything,** and on right answers it reverses in the second table.
- Of its 12 wrong stretches, 8 were ones the truth file calls unclear, 2 were play and 2 were own interest.
- **Not a clean test.** The word lists and hand-set points were written after reading odd files. The code notes say 31 to 39 were not read for that, but their scores have been looked at more than once. Only the even files can test it fairly.
- Blending each page with its neighbours made it worse on files 1 to 29 (right 79% against 91%, found 20% against 30%), so I took it out.

### Does it learn from a family's answers?

Average of 12 random draws, always starting from the hand-set points:

| Answers | Right | Found |
|---|---|---|
| None | 80% | 24% |
| 4 | 77% | 28% |
| 16 | 79% | 32% |
| 64 | 83% | 31% |

**The first few answers make it speak more and be wrong slightly more often.** At three answers a week, 64 takes about five months. Starting from no points at all, 64 answers found only 15%. These answers were also never mistaken, which real parents' will be. Starting from the ready-made `points.json` and adding one family's answers has not been measured.

The child saying "it's for school" learnt its way down to **nothing** here. So did "one word matches".

## How it feels to the child

- Nothing pops up and nothing stops. It takes no time away, and "cannot tell" costs nothing.
- They should see exactly what the parent sees: the page, the minutes and the reason.
- **It looks patchy.** In one fact file it says "school" for the document and "cannot tell" for the videos watched for it. A child could fairly find that unjust.
- The points can shift after a parent's tap, so the same homework may be treated differently next week. That is hard to explain to a child. A fixed rule is not.
- Some facts count against "school": game words, a club or birthday, chat, going on after handing in, and the child saying it was not homework. They can only turn "school" into "cannot tell", but EVIDENCE.md says no fact should count against the child. **If this is ever built, settle that first.** Honest words should never cost them.
- It holds one set of points for the home. Never one per child: that would be a profile.

## Taps for a parent

- **None needed.** It works from the ready-made points.
- **One tap** per stretch to teach it: Yes, No, Both, Don't know. Only Yes and No teach. One tap is one vote, however long the stretch.
- **One tap to undo,** if the screen offers it: delete that answer's rows and learn again.
- **Typing what was set** helps far more than tapping. The strongest facts depend on it.
- Do not add a daily "teach me" question. The table above does not justify it.

## What it costs, and what leaves the home

- **Money: none.** No service, model or packages. Judging 8 sessions took 0.11 seconds on a desktop computer.
- **Leaves the home: nothing.** There is no network code.
- **What it keeps:** for each answer, a row of noughts and ones, yes or no, and a weight. No words, page names, times or child. The screen would need its own link from a stretch to its rows for undo.
- **What it needs:** page name, address, whether keys were pressed, what was set, and the words on the page. Google Docs words must be read from the picture (see `docs/topics/screens-docs-abuse.md`). The test files have perfect words, so misreading will make it worse (GUESS).
- It does not use the invented "picture" descriptions, searches, age, day or clock time.
- Help sites must be gone before records reach it. It does not check. It never lets an answer cover a missing minute, and gives no reason for the gap.

## Where it fails

- Work set out loud or on paper, unless somebody types it in.
- The child's own document with no telling words in it.
- The same subject for fun: a volcano game beside a volcano report can match.
- A new game, club or school phrase that is not in the word lists. Tapping cannot add one: it only moves points.
- A typed page saying "homework, class: Kestrels" would fool it.

## Running it

Node 22.18 or later (run here on 26.8). From this folder:

    node judge.ts ../../sessions/1.json                      # answers, using points.json
    node judge.ts ../../sessions/1.json points-ours.json     # answers, using a family's points
    node check.ts ../.. 1 39 full                            # every number above
    node test.ts                                             # the promises: gaps, undo, one vote, nothing personal kept
    node learn.ts from-files ../.. > new-points.json         # makes the points again
    node learn.ts row ../../sessions/1.json 1-01 16:20 16:41 yes     # one tap, as rows
    node learn.ts from-answers rows.json > points-ours.json          # a family's answers

`points.json` was learnt from all the odd files, so judging an odd file with it flatters it. Use `check.ts` for odd files and `judge.ts` for even ones. `check.ts` and `learn.ts from-files` skip even files by design.

## If somebody still wants it

Mark about 40 real stretches by hand, then run the plain rule and this score over them. Build the score only if it finds clearly more school work without being wrong more often. I would expect it not to (GUESS).
