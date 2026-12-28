# Method 7, ask the child one question, on the even files

23 December 2026. Held out: the 20 even files, 160 sittings, 582 stretches. Nothing in `methods/7` was changed. It is a program, not a prompt, so no model stood in. All counts are **PROVEN** on invented sessions. **No child tapped anything:** the maker's word sorter turns the invented children's words into a button.

## Short answer

**The careful rule is much worse on unseen files.** It said "school" on 4 pages, 72 minutes. By the truth files' first label, 18 of those minutes were school, 23 truly unclear and 31 something else. On the odd files it was 29 school and 3 not, out of 32.

The "school" label should not be built. The question as a way for a child to be heard is untested by any of this.

## It does not run on all the even files

- **It crashes on `sessions/2.json`** (exit 1). A minute with no picture has `site: null` there, and `ask.ts` calls `toLowerCase` on it. One such file stops the whole run. The other 19 run.
- **It cannot read the answers in `sessions/4.json`,** which are written as `{asked, answer}`. All eight count as no answer.

To count at all, my scorer dropped the 29 null minutes, leaving a gap in the times as other files do. The method was not patched.

## Stretches

A stretch counts as "school" if the method said so on any of its minutes (as in `method-2.md`). Fair second answers in `also_acceptable` count.

| Rule | Right | Wrong, charged | Wrong, free | Cannot tell | Total |
|---|---|---|---|---|---|
| **Careful, the proposal (the result)** | 9 | 0 | 7 | 566 | 582 |
| Careful, over half the stretch | 8 | 0 | 6 | 568 | 582 |
| Believes every answer (not proposed) | 63 | 13 | 30 | 476 | 582 |

- **No charged mistakes is by design,** not skill: the careful rule can never say "not school".
- Of the 13 charged in the last row, one was truly unclear (20-4) and 12 were school.
- Of 198 school stretches, the proposal labelled **4** by their first label. The other 5 "right" ones are fair second answers.
- Even if the child tapped "A teacher asked" every single time, the label could reach only 34 of 582 stretches.
- Reading file 4's answers changes nothing in the careful rows.
- 14 stretches had no pictured minute and count as cannot tell. Free-text `also_fair` notes in `truth/6.json` were not applied.

## The asking itself

| | Odd files (maker) | Even files |
|---|---|---|
| Sittings with a question | 107 of 160 | 115 of 160 |
| Asked at a break / left waiting | 29 / 78 | 33 / 82 |
| Child came back to the page, so no real break | 11 of 29 | **18 of 33** |
| Page had one purpose (share of its minutes) | 96% | 92% |
| Asked while typing | 0 | 0 |
| Words the sorter could not read | 41 of 107 | 66 of 115 (8 are file 4) |

"A teacher asked" came out 29 times. The page was mainly school 11 times, something else 16 and unclear 2.

The break rule is now wrong more often than right. The maker's advice holds: if anything is built, build the waiting card.

## Worst mistakes of the proposal

All are free (play shown as school). Each starts from a child honestly naming set work, then spreads it over the whole page.

1. **8-04, 18:23 to 18:41.** Finished river slides used as a chat room, with a duck king and noughts and crosses. 17 of 19 minutes labelled school. The shared words included "table" and "otter".
2. **26-2, 17:22 to 17:34.** Football grounds, an air base and odd videos on Google Earth. "river" and "nile" matched earlier work, so it all stayed "school". 17:19 to 17:21 too.
3. **38-1, 16:41 to 16:44 and 16:52 to 16:54.** A half sentence left while laying the table, then a toddler pressing keys. Truly unclear, shown as school.

The cause: the two telling words are looked for anywhere on the page, then every minute of that page gets the label. In 38-8 one of the three "telling" words was "every" (it happened to do no harm).

## If answers were believed

Minute counts on the pages asked about: 356 right, 297 wrong, 10 said "not school" on unclear time. No better than the maker found.

- **The child's words really do mislead:** 2-1 (videos "for" instructions homework), 28-3 (platform game, "I did my homework"), 30-4 (kart racing, "I'm doing my maths"), 8-04 and 26-2 above.
- **The sorter misleads, and a tapping child would not:** 12-8 is "a teacher asked" because "you **dont** have to" contains "have to". 38-4 likewise ("You have to wait for it. That's the game"). 34-1 and 34-5 are school work charged as "not school" because the answer says "party".

## A harm the counts do not show

The card shows the page name, and it landed on things a child had wanted kept to themselves:

- 8-03 and 8-07: "all about tilly". The child in 8-03 calls it a secret from Tilly.
- 24-06: "Diary". "It's a secret."
- 30-7: a present being sewn. "Don't tell Nana."
- 24-05: "Don't look! It's my story and it's private."

The word list for delicate pages catches none of these. Someone beside them could read the strip. **GUESS:** show the small picture and name only after the child opens the card, and never on anything called a diary.

## What this means

- Keep "cannot tell" and show the child's answer as their words, never as a label.
- Fix the crash and the answer shape before anyone relies on the code.
- The paper test in the README is still the thing to do. These files cannot say how a real child would tap.
