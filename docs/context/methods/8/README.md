# Method 8: ask nothing live, sort it out in the weekly look

22 December 2026. **PROVEN**: run here, on invented sessions only. **SUM**: arithmetic. **GUESS**: nobody has checked.

## In short

**The software does not judge school work. A parent does, once a week, sitting with the child.** During the week nobody is asked anything. A page on no list uses a daily free half hour first, then fun time. At the weekly look, only the things that used fun time are listed. One tap says "School" and gives the minutes back.

- **It needs one change to the clock:** the free half hour must apply to every unsure page, with no button pressed. Today it is spent only when the child presses a button. With no button, fun time goes at once (PROVEN, read in `rules/src/case.ts`). With the change, a made-up week of ten sittings left about 4 things to answer and 5 taps. Without it: 18 things and 29 taps. Nobody would keep that up. (GUESS)
- **It does not work as an automatic judge.** I built one to help. On files it had not been tuned on it was right for 71% of the minutes it called school. **So it is not shown to anybody.**
- **Its real weakness is delay.** Homework charged on Sunday comes back on Saturday. In the week, fun time runs out sooner.

**My view:** use this as the base layer under any other method, with "give back" also open on any evening. Do not rely on Saturday alone.

## How it feels to the child

- No questions, no buttons they must press, no "are you still working?".
- They see one number of fun minutes left. When an unsure page starts to use it: "This uses fun time now. If it is for school, a grown-up can give it back." Only say that if somebody will look.
- On Saturday they sit beside a parent and see the same list. They can say what each thing was. A parent taps.
- Minutes come back with a reason: "12 minutes back. The Vikings page was school."
- "Not school" costs nothing more. The minutes were already used, and nothing is taken.
- **Unfair part:** a hard homework evening can cost them that evening's game. Six days is a long wait for a young child. They may also have forgotten what a page was for by Saturday. (GUESS)

## What the parent does

| | |
|---|---|
| Each row | Name, day, minutes, fun minutes used, pages with it, the child's own words if there are any, and the pictures |
| Answers | **School: give back N min. Some of it. Not school. Leave it.** None chosen beforehand |
| "Some of it" | Tap each part that was school |
| Under 3 minutes | Swept into "Odds and ends. Give them all back", one tap |
| Nothing used fun time | "Nothing to answer." The strips are still there to look at |
| No answer | Nothing happens. It is not a mark against anybody |

A row is one document or site, plus the videos and searches that belong with it. A video joins if it shares a telling word, or if the child left the document and came straight back. It never says "may be school", and never "not school".

### Taps in a week (PROVEN as counts)

160 invented sittings (odd files), made into 16 weeks of ten. Google Docs and Classroom counted as listed. The pretend parent always knows the right answer, which real ones will not. Fun time is 60 minutes a day unless stated.

| Two sittings an evening | Rows: middle, most | Taps: middle, most | School minutes charged | Given back | Other minutes given back too | Undecided play let through free |
|---|---|---|---|---|---|---|
| No free minutes (today, if no button is pressed) | 18, 21 | 29, 39 | 942 | 934 | 156 | 0% |
| 15 free | 10, 14 | 15, 24 | 469 | 467 | 110 | 33% |
| **30 free (today's number, but for every unsure page)** | **4, 7** | **5, 13** | **137** | **137** | **50** | **79%** |
| 45 free | 0, 2 | 1, 3 | 15 | 15 | 6 | 97% |

- **One sitting an evening, 30 free:** 7 school minutes charged in all 16 weeks. In 11 of the 16 there was nothing to do.
- **Only 15 fun minutes a day:** 15 school minutes were shut out altogether. **A Saturday refund cannot mend that.**
- The most given back in one week was 37 minutes, so there is no huge lump.
- With one tap for each row and no "Some of it", 109 of the 137 school minutes came back.
- **The last column is the price.** The half hour lets most play through too. It limits a long evening. It does not judge.

## What it costs and what leaves the home

- **Money: £0.** No model and no service.
- **Leaves the home: nothing.** It reads page names, words and times already on the home server.
- **Kept that was not kept before:** the parent's answer and the minutes. No score, no history of "not school", nothing learned from taps.
- **Parent time:** about five minutes a week. (GUESS)

## The judge I built and then hid

It says "school" only if the document was worked on and shares two telling words with something set, or has clear school wording such as "Due Monday". It goes quiet if the page names a club, a party or a relation, and after "Handed in".

| Odd files | Minutes it called school | Right | School minutes found |
|---|---|---|---|
| First try, files 1 to 19 | 414 | 63% | 34% |
| After fixing, the same files | 206 | 80% | 21% |
| **Then files 21 to 39, not tuned on** | **260** | **71%** | **24%** |
| After a last fix, all odd files | 355 | 86% | 20% |

The third row is the honest one. The last is flattered by tuning. It also failed the hard test in `research/16.md`: it called some play "school". What fooled it: a song written for fun that shared words with the class page, and a detour in the middle of a real poster.

**Do not polish it.** To beat a blank page it would need to be right nine times in ten. The parent's memory and the child beside them do that job better. (GUESS)

## What goes wrong

| Problem | What to do |
|---|---|
| **Pictures go after 7 days.** A look at 10:00 on Saturday has already lost last Saturday before 10:00. A look a day late loses a day | Two short looks a week, as `TUNE-QUEUE.md` advises. Or keep 8 days |
| Nobody looks | Homework that was charged stays charged. **If two weeks in a row are missed, this method is unfair: use another** |
| A child learns that a parent says "School" to everything | Talk. The half hour already gives most of it away |
| Refund lands on a day with no room for it | `whereItLands()` already moves it to the next day with play |
| Two parents tap | Give back once only. NR8 in `FIX-QUEUE.md` must be mended first |
| A help site was open | It is not pictured or logged, so no row or gap mentions it. This program does not filter for that: the laptop must, before anything reaches it |

## Joining it to the real thing

1. The clock rule is one small function, `liveCost()`. It is a stand-in for the one replaceable function in the real rules, follows the proposal in `research/19.md`, and cannot see the judge. What to do with the two buttons is for `DESIGN.md`. This method does not need them.
2. The rest is a page: `cardsOf()` makes the rows and `weekOf()` picks the ones that cost something.
3. Rows can be answered on any evening, not only Saturday. That mends most of the delay for free.
4. A parent must accept one thing first: **homework may cost fun time for a few days before it is given back.** The project rule today is that it never does.

**Try it for two weeks.** Stop if there are more than 7 rows in a week, if a look is missed twice, or if a child says it was unfair.

## Run it

Node 24 or later, no packages.

    node sort-week.ts <sessions.json>            judgements as JSON
    node sort-week.ts --page <sessions.json>     the weekly page as text, one file as one week
    node measure.ts <docs/context> odd           the counts above

The JSON is a list of `{ id, stretches: [{ from, to, label, why }] }`. The label is "school" or "cannot tell". **For a fair test of this method, score the weekly look (`measure.ts`), not the JSON alone.** The JSON is the hidden judge.

## Limits

- The even files were not opened. Somebody else should run `measure.ts <docs/context> even`, once.
- Before writing the rules I had read a few of the odd files above 20 with their answers, so "not tuned on" is not quite "never seen".
- Sessions were written by software to be hard, and each is a different child. Ten of them are not a real week. Nothing here forecasts home.
- The titles of documents stand in for their addresses. The real thing should use the document's own number.
- No screen was built and nobody has tried the words on a child.
