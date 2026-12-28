# Method 6 on the even-numbered sessions

23 December 2026. PROVEN means counted here on invented sessions. GUESS means my view. No real child or parent is involved.

## Result

**The maker's main conclusion holds: the learning is not worth building.** The score speaks no more often than a plain rule and is only slightly more often right. It is weaker on unseen files than its own page suggests.

Method 6 is code, not a prompt, so the real thing was run: `judge.ts` logic with the shipped `points.json`, unchanged. No stand-in model. Answers for all 160 sessions were computed and saved before the script read any truth file.

## Counts (PROVEN)

582 stretches in files 2 to 40. "Said school" means school on more than half of the stretch's minutes, the same test as the maker's `check.ts`.

| Count | Stretches | Meaning |
|---|---|---|
| right | 68 | Said school, and it was (63) or school was a fair second answer (5) |
| wrongFree | 26 | Said school when it was not. 13 were "truly unclear", 7 own interest, 4 play, 2 worthwhile other |
| wrongCharged | 0 | By construction: it cannot say "not school" |
| cannotTell | 488 | 135 were school stretches it missed, 353 were not school |

9 stretches have no pictured minute and count as "cannot tell".

## Against the maker's figures (PROVEN)

"Right" is of the stretches it called school. "Found" is of the 198 real school stretches.

| | Spoke | Right | Found | Right, by minute | Found, by minute |
|---|---|---|---|---|---|
| Maker, odd files, learnt and held out | 78 | 85% | 27% | 87% | 29% |
| **Shipped score, even files** | 94 | **72%** | **32%** | **76%** | **26%** |
| Plain rule, no learning | 97 | 68% | 30% | 72% | 27% |
| Points set by hand | 100 | 62% | 28% | 67% | 23% |
| Plain rule plus sheet wording and neighbours | 153 | 61% | 43% | 65% | 44% |

| | Files 2 to 30: right, found | Files 32 to 40: right, found |
|---|---|---|
| Shipped score | 76%, 35% | **53%, 18%** (15 spoken) |
| Plain rule | 68%, 29% | 68%, 33% (25 spoken) |

- The learnt points do beat the hand-set ones here (72% against 62%).
- The lead over the plain rule is 2 more right and 5 fewer wrong out of about 95. It reverses on files 32 to 40. Too small and unsteady to build on (GUESS).
- About one "school" in four is wrong, not one in seven.
- It still misses about two school stretches in three.

## Worst mistakes

### Said school, was not (these minutes would be free when they should use fun time)

| Session | Minutes | What it was | Why it spoke |
|---|---|---|---|
| 24-07 | 16:49 to 17:16 | Own interest (worthwhile other also fair): carried on with a copy of a story after handing it in | Task shown on a class page |
| 8-04 | 18:23 to 18:41 | Play: finished group slides used as a chat room | Words match set work |
| 36-5 | 09:30 to 09:47, 09:53 to 09:57 | Own interest: a long home-made book about signal boxes, when only maths was set | Sheet wording, matching words |
| 20-2 | 17:27 to 17:40 | Play: jokes in Google Translate and videos | Task shown on a class page |
| 28-2 | 14:24 to 14:34 | Another child building their own game in the homework project | Words match set work |
| 22-1 | 17:12 to 17:18 | Truly unclear: times table songs playing with nobody watching | Words match set work |
| 4-1 | 16:45 to 16:47 | Own interest: silly copy of a game already handed in | Words match set work |

The pattern: once a page or project shares words with set work, anything done inside it passes. The reason shown ("Several words here match work that was set") would look plainly false to a parent reading a chat or a joke (GUESS).

### Missed school work (said "cannot tell" for most or all of it)

| Session | Minutes | What it was |
|---|---|---|
| 18-4 | 31 | Live maths lesson on Meet, nothing said at all |
| 18-1 | 28 (8 covered) | Set snowflake slide, researched and posted |
| 38-2 | 28 | Writing on paper beside a page about Roman roads |
| 24-05 | 27 (12 covered) | A set story with no task on record |
| 34-1 | 25 | Party budget spreadsheet, a handed-out task |
| 30-1 | 24 | Owl watch notes in a named table |
| 18-3 | 23 | Group story |
| 38-7 | 20 | Set reading and quiz on a story site |

"Cannot tell" costs the child nothing by itself. But if unlisted pages use fun time, these are the children who pay.

## Other things found

- In file 4 the child's words are stored as `{asked, answer}`. `readSession` silently reads them as empty. Reading them changed none of those 8 sessions' answers (PROVEN). A real build should refuse an unknown shape loudly.
- File 6 names the truth field `answer`, and gives its fair second answers only in prose. They were not counted. No wrong stretch came from file 6.
- Limits: software wrote the sessions, with perfect page words. Real misread pictures would likely do worse (GUESS).
