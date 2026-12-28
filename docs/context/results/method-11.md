# Method 11, rules first and a model only when unsure, on the even files

23 December 2026. Held out: the 20 even files, 160 sittings, 582 stretches. Nothing in `methods/11` was changed. **PROVEN** here means counted on invented sessions. **No real model was run.**

## Short answer

**The rules alone are much weaker on unseen files. The stand-in added a lot, and also added much false "school".** The maker's advice to leave the model off can stand for now, but the rules alone are not worth much.

- Rules alone: school minutes found fall from 32% (odd files) to **18%**. Right when it says "school" falls from 94% to **81%**.
- With the stand-in model: **60%** of school minutes found, **83%** right. Sittings with 5 or more wrong minutes go from 6 to **17**.
- The stand-in's own "yes" minutes were 85% right, under the README's gate of 90% for turning a model on (the gate names other files). A hurried stand-in is neither a ceiling nor a floor for a real model.

## The stand-in

The model in the plan is Qwen3.5 4B. I answered in its place, from the `--print` prompts only: 133 sittings, 830 blocks, 282 "yes". The answers were saved before I opened `truth/`, and I did not open the raw even session files. Treat the figures with the model as **generous, and only a guess** at a real one:

- The stand-in is a far larger model than the one planned.
- I answered once and used that for both askings. The real program needs two "yes" answers with the choices in a different order.
- I often gave one answer to a whole sitting, so I did not judge each block as closely as the question asks.
- The rules-alone answers came from the program. I added the stand-in's "yes" answers by the rule in `judge()` with a few lines of my own, not through `--replies`.
- **I had read `results/method-2.md` first.** It describes the truth for about 15 even stretches. I had also read the README, with its odd-file figures.

## Counts by stretch

A stretch reads as school if the program says so on any of its minutes. A fair second answer counts as right. The free-text "also fair" notes on whole sittings in `truth/6.json` were not applied. The method never says "not school", so nothing can be wrong and charged.

| | Right | Wrong, charged | Wrong, free | Cannot tell | Total |
|---|---|---|---|---|---|
| **Rules plus stand-in** | **141** | **0** | **44** | **397** | **582** |
| Same, more than half the minutes | 125 | 0 | 32 | 425 | 582 |
| Rules alone (the maker's advice) | 60 | 0 | 20 | 502 | 582 |
| Same, more than half the minutes | 41 | 0 | 13 | 528 | 582 |

Of 198 stretches labelled school, rules alone called 56 school and the mix 128. With the stand-in, "cannot tell" was 70 school, 94 truly unclear, 92 own interest, 85 play and 56 worthwhile other.

## Counts by minute

| | Odd files (maker, rules) | Even, rules alone | Even, with stand-in |
|---|---|---|---|
| Said "school", right | 94% of 536 | 81% of 375 | 83% of 1,159 |
| School minutes found (even: of 1,507) | 32% | 18% | 60% |
| Sittings with 5+ wrong minutes | 3 | 6 | 17 |
| Most a perfect model could find | 82% | | 84% |

Where the 1,507 school minutes went: 277 found by the rules, 627 by the stand-in, 369 asked but answered "no" or "unsure", and 234 never asked.

The maker's `check.ts` passed (160 sittings).

## Worst mistakes

Nothing here takes time away. The harm is a parent reading "school" beside something else.

**From the rules**

1. **8-04, 18:23 to 18:41, play, 19 minutes.** Finished school slides used as a chat room, with a duck king and noughts and crosses.
2. **28-2, 14:24 to 14:32, own interest, 9 minutes.** Another child builds their own game on top of the set maze.
3. **34-5, 17:11 to 17:23, own interest, 9 minutes.** A birthday wish list and toy shop pages after a set party planner.
4. **22-1, 17:12 to 17:18, truly unclear.** Times table songs playing on by themselves with nobody watching.
5. **38-1, 16:41 to 16:44 and 16:52 to 16:54, truly unclear.** Nobody working: a half sentence left open, then a toddler on the keys.

**Added by the stand-in**

1. **4-3, 17:10 to 17:26, own interest, 17 minutes.** A volcano cartoon made by choice. The science looked like homework.
2. **38-8, 18:55 to 19:09, truly unclear, 15 minutes.** Books starting one after another with each quiz skipped. A parent's note asks for reading, so it looked like reading.
3. **18-7, 13:30 to 13:40, own interest, 11 minutes.** Planning a snowball game in a document named for English.
4. **16-1, 09:40 to 09:52, worthwhile other, 9 minutes.** A parent asked for typing lessons. The question is about school work and I still said yes.

**Missed: long set work shown as "cannot tell"**

24-05 (27 minutes, a set story the child calls private), 34-1 (25, a party budget), 30-5 (19, a match report), 12-5 (16, a height and goals study), 18-2 (16, the game the class page names), 16-2 (15, a day out costed).

## What this means

- The odd figures flattered the rules, as the maker warned. Without a model they show fewer than one school stretch in three.
- The model is where the gain is. A small one would probably get much less of it than the stand-in did (**GUESS**).
- A model's "yes" is often "this looks like learning", not "school set this". Own interest and work nobody set are where it goes wrong.
- The even files have now been used once for this method. Do not tune on them and then quote them.
