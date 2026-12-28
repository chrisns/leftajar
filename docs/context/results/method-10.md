# Method 10, a hosted model reads the sitting as text, on the even files

23 December 2026. Held out: the 20 even files, 160 sittings, 582 stretches, 3,904 minutes. Nothing in `methods/10` was changed. It is a prompt for a language model, so **these figures come from a stand-in, not the real model.**

## Read this first

- **The stand-in was a larger model, in one long sitting. The method names Haiku 5.5, which was never called.** Haiku may well do worse (GUESS).
- **It was not fully blind.** I had read the method's code, and the results for methods 8 and 2, which give away some true answers in 18 even sittings. The counts without those are below.
- **The two askings were not independent:** one reader, one after the other. A real second asking could disagree more or less (GUESS).
- All replies were saved before any file in `truth/` was opened. Counts are **PROVEN** for these replies on invented sessions. What a real model would do is **GUESS**.

## Short answer

**Rarely wrong when it says "school", but it misses nearly half of school stretches and most school minutes. Do not build on it as it stands.** Two plain faults came out, both in code and not in the model:

1. **Some videos are hidden from the model.** A title ending " - YouTube" is treated as a page of search results, so its title and words are dropped. Here that is 240 of 673 minutes on YouTube videos, in 19 sittings (15 of them sent), mostly in files 22 and 26. A set times table song arrives as "(a page of search results)". I believe real browser titles usually end that way, which would make this much worse in use (GUESS).
2. **Children's names and home streets would be sent.** See "What left the house that should not".

## How stretches were counted

As for methods 2 and 8. A stretch reads as school if any of its minutes is answered "school". "Right" includes a fair second answer. "Truly unclear" called school counts as wrong. The method never says "not school", so nothing can be wrong and charged.

| Rule | Right | Wrong, charged | Wrong, free | Cannot tell | Total |
|---|---|---|---|---|---|
| Any minute (used for the result) | 111 | 0 | 17 | 454 | 582 |
| More than half the minutes | 99 | 0 | 11 | 472 | 582 |
| Any minute, without the 18 sittings I had hints about | 85 | 0 | 13 | 411 | 509 |

- **Free (17):** 11 truly unclear, 5 own interest, 1 play.
- **Cannot tell (454):** 103 own interest, 101 truly unclear, 94 play, 94 school, 62 worthwhile other.
- **School stretches:** 104 of 198 called school.
- **By the minute:** 729 minutes said school. 658 were school, 32 a fair second answer, 23 truly unclear, **16 plainly wrong**. It found 658 of 1,522 school minutes (43%).

For scale, method 2 (free rules, no model, counted a little differently) had 115 right, 6 charged, 23 free and 438 cannot tell on the same files. **The stand-in did not find more.** It was wrong less often.

## Where the 94 missed school stretches went

| Why | Stretches |
|---|---|
| Sitting never sent: nothing "could show set work" | 50 |
| Both askings said "fits" somewhere in it, but the code threw it out | 12 |
| Only one asking said "fits" | 16 |
| Neither did | 16 |

- **54 of 160 sittings are not sent** (odd files: 44). They hold 418 school minutes, 27% of all.
- **The wording rule costs more than it saves.** The 12 thrown out rest on proof such as "Mrs ...: igh done. 5 ticks", "Miss ...: I need real prices by tomorrow", "About 100 words. Use two sources" and a sheet shared with a teacher. None matches the code's word list. It stopped 1 wrong stretch (28-3).
- 11 of the 94 had at least one video hidden by the fault above (not all were lost because of it).
- The 12 depend on which proof the stand-in named. In 36-1 a class page saying "Handed in" would have passed, and a real model might name it.

## Against the README

| | README (odd files) | Even files |
|---|---|---|
| Sittings sent | 116 of 160 | 106 of 160 |
| School minutes left at "cannot tell" by a perfect model | 20% | 33% (`check.ts`) |
| Plainly wrong minutes if the model says "fits" to all | 1,142 | 1,374 (`check.ts`) |
| Safety checks | 17 passed | 17 passed |
| Cost to try 160 sittings on Haiku | $0.28 | $0.28 (estimate) |

**Fault in `check.ts`:** `truth/6.json` calls the field `answer`, not `label`, so the check scores those school minutes as wrong. With the same replies it says 610 right and 64 plainly wrong. Reading the field gives 658 and 16. The two `check.ts` figures in the table have this fault too.

## What left the house that should not

The text the program would send, checked by search (PROVEN):

- **Home streets and village:** 26-5 sends "Cobbler Lane, Wexcombe" and "Heron Close, Little Marding", with "our balcony" from the child's own sheet. Titles of public pages are not scrubbed.
- **A name in the title, most likely the child's own (GUESS):** "Roman roads - Tilly" (38-1), "Mummies - five facts - Nell" (14-1), "- Tobi" (14-2), "Titanic diary - Kit" (14-8), "By Bryony" (24-02).
- **A classmate:** "ALL ABOUT TILLY" (8-03, 8-07), a card in one and unkindness in the other.

The README says no child's or friend's name was seen in the odd files. These names are also ordinary words or are not caught by the word list, and `check.ts` passes all the same. A `--family` list would hide the names it holds. It was not used here, and nobody lists every street.

## Worst mistakes

**Called school when it was not** (both askings, stand-in's own errors)

1. **28-2, 14:24 to 14:32, own interest.** Another child building a shop, boss and lasers on the set maze. All 9 minutes.
2. **38-1, 16:41 to 16:44 and 16:52 to 16:54, truly unclear.** The set document open while the child laid the table, then a toddler pressing keys. 7 minutes.
3. **18-8, 10:16 to 10:31, truly unclear.** A finished lesson video, screen idle. 5 minutes.
4. **34-5, 17:11 to 17:23, own interest.** A birthday wish list inside the set party sheet. 2 of 13 minutes.
5. **6-7, 16:46 to 16:49, play.** A joke slide inside the group's school file. 1 of 4 minutes.

The pattern: a set page on screen looks like set work, whoever is at the keys and whatever is added to it.

**School work it could not see**

1. **34-1, 16:30 to 16:54.** A set party budget, 25 minutes. Not sent.
2. **30-1, 16:22 to 16:45.** A named owl watch table, 24 minutes. Not sent.
3. **30-5, 12:57 to 13:28.** A match report, 32 minutes. Not sent.
4. **36-1, 16:15 to 16:33.** A set inventions sheet, 19 minutes. The stand-in said "fits". The code refused the sheet as proof.
5. **12-5, 10:42 to 10:57.** A tidy investigation with no class mark, 16 minutes. The stand-in said "cannot tell", as the prompt asks.
6. **22-5, 16:20 to 16:30.** A Vikings video, 11 minutes. Its title and words never reached the model.

## Before trying the real model

- Fix the " - YouTube" rule. Without that, a trial measures the fault and not the model.
- Decide what to do about names and streets in page titles. Until then, invented sessions only.
- Widen or drop the proof wording rule.
- Then the README's trial (about $0.28) is still the only way to know what Haiku does.

## Not tested

- Any real model. No request was sent.
- Words read from real pictures, and a `--family` list.
- Screen text that gives orders. I saw none in the 106 timelines sent, so the prompt's rule about it was not tried.
- Whether a parent finds the reason shown useful.
- One small oddity, not followed up: 4-5 and 4-8 have a minute marked "(none)" that gets through as a block.
