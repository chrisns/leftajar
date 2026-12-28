# Method 3 on the even-numbered sessions

23 December 2026. PROVEN: counted here on the 160 even-numbered invented sessions (files 2, 4 to 40), with `methods/3/judge.ts` run unchanged. It is a program, not a language model, so no stand-in was needed. The sessions were written by software, so this says nothing sure about real children.

## The answer

**It does much worse on sessions its maker had not seen. Keep it off the parent page as a "school" label.** It mostly says "cannot tell", and when it gives stretches the benefit of school it is too often wrong.

| By stretch | Total | Right | Wrongly charged | Wrongly free | Cannot tell |
|---|---|---|---|---|---|
| **Even (unseen)** | 573 | **181 (32%)** | **6** | **64** | **322 (56%)** |
| Odd (seen by the maker), same rule | 581 | 273 (47%) | 9 | 60 | 239 (41%) |
| Even, main truth label only | 573 | 167 | 8 | 76 | 322 |
| Even, child not asked | 573 | 173 | 5 | 64 | 331 |
| Even, every child says "for school" | 573 | 173 | 5 | 64 | 331 |

**The rule.** One count for each truth stretch, by the side (school, not school, cannot tell) covering most of its minutes; a tie is cannot tell. A label the truth file also accepts counts. "Wrongly charged" is school work called not school. "Wrongly free" is anything else called school, including truly unclear stretches. The finer label (play, own interest, worthwhile other) is not scored.

| Even, by what the stretch really was | Total | Right | Wrongly charged | Wrongly free | Cannot tell |
|---|---|---|---|---|---|
| School | 198 | 106 | 6 | 0 | 86 |
| Not school | 266 | 57 | 0 | 40 | 169 |
| Truly unclear | 109 | 18 | 0 | 24 | 67 |

40 of the 160 sessions have at least one wrongly free stretch, and 6 have a wrongly charged one.

By the minute, against the maker's odd figures: school work found **49%** (odd 61%); other time wrongly called school **20%** (odd 18%); label fits **45%** (odd 59%). It would ask the child a question after **114 of 160** sittings (odd 97).

## What holds up

- **A bare "it's for school" still gains nothing.** Saying it every time, even naming the page titles, scores exactly as not asking.
- **The child's words add little:** 8 more stretches right and 1 more wrongly charged.
- **It rarely charges school work,** 6 stretches of 198. That is mostly because it says "cannot tell".

## Worst mistakes

**Wrongly charged** (none would cost anything today, as nothing takes time away):

1. **34-1, 25 minutes.** A set budgeting task about a party is called "worthwhile other", because the child said "my party".
2. **6-6, 10 minutes.** Football clips that are the task are called play because a title says "compilation". The child had said "We've got to watch how they do it."
3. **34-4, 9 minutes.** Finishing a set group task, "worthwhile other" for the same "party" reason.
4. **16-6, 6 minutes.** The set typing races are play because the screen says "Lap 2".
5. **16-2 (3 minutes)** and **26-3 (4 minutes).** A sum done in a museum shop page is play ("Shop"); a geography game for a school team is play ("Score 0").

**Wrongly free:**

1. **34-3, 10 minutes, and 8-07, 9 minutes.** Children being unkind in a shared file is called school. This is the case a parent would most want to see, so a "school" label must never hide pictures from them.
2. **22-3, 28 minutes.** Drawing videos for fun are "school" because they share words with a class page. The child said "Nothing. Just YouTube."
3. **24-01 (26 minutes) and 40-7 (24 minutes).** The child's own long stories are "school" because of "Mr Pell" and "Mrs Grool", taken for teachers and apparently story characters.
4. **36-2, 32 minutes in two stretches.** A private spreadsheet about lifts is "school"; the child said "It's maths. It's graphs."
5. **8-04, 19 minutes.** Finished school slides used as a chat room stay "school".
6. **20-2, 14 minutes.** Joking with Translate's voice stays "school" after real French.

Where the 64 wrongly free stretches come from:

| Check that said "school" | Stretches | Minutes in them |
|---|---|---|
| Matches a task on the list (often one word, such as "water" or "sign") | 27 | 156 |
| Matches the class page | 13 | 85 |
| Same piece of work as before | 10 | 62 |
| Reads like set work (a "Mr" or "Mrs", "homework") | 9 | 108 |
| Looked up for the work, or class page open | 5 | 43 |

**Missed school work** (cannot tell) is mostly work with nothing on record: a set story with a three-part plan (24-05, 27 minutes), a timed animal watch (30-1, 24 minutes), a class talk on a topic the child loves (8-06, 19 minutes), a live match report (30-5, 19 minutes).

## Faults found on the way

- **The child's answer is lost in file 4.** It is stored as `{asked, answer}`, which `listen()` turns into "[object Object]" (all 8 sessions). Not fixed, so the figures include it.
- **`methods/3/check.ts` misreads `truth/6.json`,** which uses `answer` where other files use `label` or `truth`. Run as it stands on the even files, it counts all of set 6 as not school (school found 48%, wrongly school 22%). The figures above read `answer`. Any other scorer of the even files should too.
