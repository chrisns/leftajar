# Method 9, a small language model reading a text timeline, on the even files

23 December 2026. Held out: the 20 even files, 160 sittings, 582 stretches, 3,863 pictured minutes (3,904 less 41 with no page: screen off, new tab or nothing recorded; no ordinary page was dropped). Nothing in `methods/9` was changed. All figures are **PROVEN** counts on invented sessions.

## Read this first

**The real model was not run. A larger model stood in for it.** It is a far larger model than the 4 billion parameter one the maker names. These figures test the rules with a good reader. They forecast nothing about a small model.

How the stand-in was done:

- I answered all 135 sittings that get asked, from the printed rules and prompt alone, before opening any truth file. The other 25 are never asked.
- One answer served for both askings, so the "asked twice and must agree" brake was **not tested**.
- I read them all in one go, so I saw related sittings together. A real model sees one at a time.
- I had read the code's rules first. And a look at `results/method-8.md` had shown me the truth for parts of 13 even sittings (22-2, 8-04, 18-5, 28-2, 22-4, 24-03, 40-7, 38-2, 18-8, 22-8, 30-3, 22-5, 14-2). Counts without them are below.

## Short answer

**The rules hold up with a good reader: little play gets through, but half of school work is missed.** This does not change the maker's advice. Do not build it now.

## Stretch counts

A stretch reads as school if any of its minutes is called school. A fair second answer counts as right. The method never says "not school", so nothing can be wrong and charged.

| What is counted | Right | Wrong, charged | Wrong, free | Cannot tell | Total |
|---|---|---|---|---|---|
| **What the code lets out** | **127** | **0** | **10** | **445** | **582** |
| Same, more than half the minutes | 106 | 0 | 7 | 469 | 582 |
| Same, without the 13 sittings I had seen | 114 | 0 | 9 | 409 | 532 |
| The stand-in's own words, before the code | 154 | 0 | 23 | 405 | 582 |

- School stretches called school: 119 of 198 (142 before the code).
- The 10 wrong: 5 truly unclear, 3 own interest, 1 play, 1 worthwhile other.

## By the minute, beside the maker's pretend models

From `score.ts` on a scratch copy of the even truth, with `truth/6.json` field `answer` renamed to `label`.

| Who answers | Said school | Right | School found | Sittings with a wrong "school" |
|---|---|---|---|---|
| Word matching (the bar) | 520 | 74% | 24% | 22 |
| Always says school | 1,884 | 52% | 61% | 86 |
| Perfect | 892 | 99% | 58% | 5 |
| **Stand-in, after the code** | **812** | **97%** | **50%** | **9** |
| Stand-in, own words | 1,229 | 94% | 73% | 17 |

"Sittings with a wrong school" here includes truly unclear minutes.

- The maker's cut-offs (90% right, clearly over 24% found, fewer than 16 bad sittings) would be met by the stand-in. They were meant for a real model on the odd files.
- Word matching is weaker on unseen files: 74% right, against 82% on the odd ones.
- The code throws away 350 school minutes that the stand-in had right.

## Worst mistakes

**School work the child did and got no credit for** (the biggest fault)

| Sitting | Minutes lost | What happened | Why |
|---|---|---|---|
| 38-2 | 29 | Copying from a web page onto paper, set on the class page | Two pages on from the class page, so no step ties it |
| 18-4 | 28 | A live maths lesson, listed by a parent | A video call is neither class page nor document, and nothing next to it is |
| 38-7 | 20 | Set reading on a reading site | No step: not opened from a class page, nothing typed |
| 28-2 | 18 | Set maze in Scratch | Scratch is not a "document", so changes on it count for nothing |
| 4-8, 12-4 | 17, 16 | Set work in Scratch | The same |

The stand-in itself also missed whole stretches where nobody had noted the task: 12-5 (a height and goals investigation, 16 minutes, answered "unsure"), 20-3 (14), 26-1 (13), 8-01 (12), 26-3 (12).

**Called school when it was not, and let out by the code**

1. **38-1, 16:41 to 16:44 and 16:52 to 16:54, truly unclear (7 minutes).** The child was laying the table: first an untouched half sentence, then a toddler hitting the keys, which counted as "words changed". The most serious kind: nobody was working at all.
2. **34-1, 16:55 to 17:01, worthwhile other.** A sleepover plan typed into a second tab of the party budget sheet. The words changed, so it passed.
3. **6-7, 16:46 to 16:49, play.** A banana joke slide in the set group slides. Changing words cannot tell a joke from work.
4. **34-5, 17:11 and 17:12, own interest.** A wish list of toys begun in the set party planner.
5. **18-8, 10:16 to 10:31, truly unclear.** The set lesson video still on the class page long after it could have ended.
6. **30-5, 13:31 to 13:32, own interest.** Football carried on after the report, passed for being next to it.

**Stopped by the code, so it is the brake working**

- 38-8, 15 minutes of further books after set reading (truly unclear).
- 28-2, 14:24 to 14:32, 9 minutes of another child building their own game on the set maze (own interest).
- 32-8, 5 minutes of shark videos behind a made-up "debate" document (own interest).

## What this means

- **The weak spot moved from false "school" to missed school.** Perfect answers would still only get 58% of school minutes through.
- Most false passes are inside a set document. No model helps there unless it reads what was typed, and the code cannot check that it did.
- "Changed words" counting only for documents loses Scratch work. Widening it would also let more play through (**GUESS**). I did not try it.

## Not tested

A real model, its speed, two askings in different orders, repeat runs, taking a parent's notes out, any real child.

## Files

- `methods/9/check.ts` passes (it reads odd files).
