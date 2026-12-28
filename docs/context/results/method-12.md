# Method 12 on the even files

23 December 2026. Tester, not maker. Nothing in `methods/12` was changed. It is a program, not a prompt, so no model stood in for anything. **PROVEN** here means counted on the 20 even files (160 invented sittings, 3,904 minutes, 582 stretches). It says nothing sure about real children. The word lists were made on the odd files.

## The answer

**It still beats the site alone on false "school", but by much less than the README shows. About one "school" minute in three is wrong. Do not show it to anyone as fact.** PROVEN.

## Stretches

A stretch reads as school if most of its minutes are called school (the rule used for methods 1 and 3). A second answer the truth file accepts counts. 9 stretches with no minute in the session file are left out. The method never says "not school", so nothing can be charged.

| Even files | Right | Wrong, charged | Wrong, free | Cannot tell | Total |
|---|---|---|---|---|---|
| **Method 12** | **100** | **0** | **48** | **425** | **573** |
| Method 12, any minute counts | 124 | 0 | 57 | 392 | 573 |
| Titles and addresses only, most | 69 | 0 | 33 | 471 | 573 |
| Plain school site list, most | 108 | 0 | 78 | 387 | 573 |
| Plain school site list, any | 150 | 0 | 124 | 299 | 573 |
| Odd files, method 12, most | 95 | 0 | 39 | 447 | 581 |

- School stretches (198): 85 right, 113 cannot tell (most-minutes rule).
- Wrong and free (48): 22 truly unclear, 12 own interest, 9 play, 5 worthwhile other.

## By the minute, beside the README

| | "School" that was fair | School found | Sittings with a wrong "school" | ...by 5 minutes or more |
|---|---|---|---|---|
| README, odd | 80% | 40% | 33 | 13 |
| **Even, unseen** | **66%** | **40%** | **37** | **20** |
| Even, titles and addresses only | 71% | 29% | 31 | 13 |
| Even, site table of addresses | 51% | 25% | 39 | 28 |
| Even, site table of site names | 49% | 26% | 40 | 31 |
| Even, plain school list | 56% | 48% | 72 | 46 |
| Even, one tap a sitting by a perfect parent | 78% | 81% | 48 | 22 |

- The site tables are learnt from the truth of the other even files, which is kind to them.
- The plain school list finds more school than method 12 (48% against 40%). Method 12's gain is fewer false "school", not more school found.
- Without the words on the page (all we have today) it finds 29%.

## Which rules let it down

Minutes called school, by the reason given.

| Reason | Even: fair | Even: wrong | Odd: fair | Odd: wrong |
|---|---|---|---|---|
| Class page | 105 | 7 | 75 | 20 |
| Class name | 54 | 6 | 74 | 10 |
| Parent's note | 254 | 99 | 126 | 22 |
| Teacher's name | 162 | 80 | 70 | 32 |
| Trip | 57 | 33 | 82 | 26 |
| **Next** | 45 | **102** | 136 | 47 |
| **School words** | 3 | **19** | 64 | 2 |

- **Next is wrong more often than right on unseen files.** Taking it away: fair 72%, found 37%, sittings wrong by 5 minutes or more 17 instead of 20.
- **Notes cost precision here.** Taking them away: fair 76%, found 29%. On the odd files they cost nothing in precision.
- **School words did not carry over.** 64 fair minutes on odd, 3 on even.

## Worst mistakes

**Wrongly free**

1. **22-1, 38 minutes.** Nursery songs running with nobody there are "school", by Next. Another 7 minutes in the same sitting share "table" and "song" with a note.
2. **24-01 (26), 40-7 (24) and 24-07 (21).** The child's own long stories: "Mr Pell", "Mrs Grool" and "Mr Tock" are read as teachers and look like story characters. 24-07 began as set work, so the harm there is small.
3. **24-02, 23 minutes.** A private book shares "open" and "forest" with a note about a different story.
4. **8-04, 18 minutes.** Finished group slides used as a chat room, matched to the note by "river" and "otter".
5. **34-3, 10 minutes.** Cruel comments about another child, with a threat, in a shared sheet: "school". The pictures must stay visible whatever the label.

**Missed** (costs nothing today, as "cannot tell" is free)

1. **38-2, 28 minutes.** Drawing a Roman road on paper from a web page.
2. **24-05, 27 minutes.** A set story with no note.
3. **34-1, 25 minutes.** A set party budget, with no note on record.
4. **30-1, 24 minutes.** A named animal watch table beside an owl camera.
5. **18-1, 21 minutes.** A snowflake slide the class notice asked for.

## Faults in the maker's files

- `score.ts even` stops with an error: some minutes have no site (`siteOf(null)`). `judge.ts` itself copes.
- It does not read the field `answer` in `truth/6.json`, so it would count 1,442 school minutes, not 1,522.

The minute figures above come from a copy of `score.ts` with those two lines mended. The judge itself was imported unchanged. `check.ts` passes, but it reads only odd files.
