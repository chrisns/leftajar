# Method 5: follow the chain

What led to this page, and what was made from it afterwards? 23 December 2026. **PROVEN** means counted here, on invented sessions only. **GUESS** means nobody has checked.

## In short

**The chain helps a little. Knowing what was set helps far more.** Build the task list first and treat this as an extra.

- With the chain, it finds 62% of school minutes. Without it, 56%. The extra minutes it calls school are right only about two times in three (PROVEN).
- Without the parents' task list and the class page, it finds 36% (PROVEN).
- When it says school, it is right 81% of the time (PROVEN). **Good enough for a hint, not good enough to move minutes.**

## Run it

Node 22.18 or later should do (run here on 26.8). No packages.

    node judge.ts ../../sessions/1.json            answers with reasons, as JSON
    node judge.ts --shown ../../sessions/1.json    the only lines a person should see
    node judge.ts --live ../../sessions/1.json     what it would have said at each minute
    node score.ts 1 3 5                            marks it against the truth files (add --show for each miss)

`judge(session)` is the one replaceable function.

## How it decides

1. **What was set:** the parents' list, and tasks seen on a class page. Finished tasks are dropped.
2. **What was made:** each document or practice site is one thread. It counts as school if it matches a task, was handed in, or has set questions, a teacher or a class on it. Signs of a club, a relative or the child's own idea count the other way. If both are strong, it cannot tell.
3. **The chain:** a page or video joins a thread if its words or numbers first appear in the work *afterwards*, or if the child left the work and came straight back. A search goes with the page it led to.
4. **Otherwise:** "cannot tell". So does a missing picture or one that never changes.

Inside, it also sorts play, own interest and other worthwhile things, so that methods can be compared. **`--shown` hides those.** A person sees only "May be school work", with a reason, or "Cannot tell from the screen".

## How well it does

All 160 odd sessions, 3,610 minutes. A fair second answer in the truth file counts as right.

| | Looking back | Live, minute by minute |
|---|---|---|
| Right or fair | 62.0% | 52.5% |
| Right when it says school | 81.2% | 82.8% |
| School minutes it did not call school | 27.4% | 39.6% |
| **School minutes called something else outright** | **2.6%** | **3.7%** |

Calling every minute school would score 46%. Row three allows a fair second answer, so it is kinder than the 62% found below.

**What each part is worth, looking back:**

| Taken away | School minutes found | Right when it says school | School called something else |
|---|---|---|---|
| Nothing | 62% | 81% | 2.6% |
| "Made afterwards" | 60% | 82% | 3.4% |
| "Left and came straight back" | 60% | 82% | 3.1% |
| Both | 56% | 84% | 4.1% |
| **Tasks and class pages** | **36%** | **82%** | **5.4%** |
| Hand-ins | 60% | 81% | 2.6% |
| The child's own words | 62% | 83% | 3.2% |

- **These are flattering figures.** The rules were written while looking at these same sessions. The even files were not used. Somebody else should run `score.ts` on them once, and that is the number to believe.
- The score by file runs from 36% to 86%. It is not steady.
- In 56 sessions with no school work at all, it wrongly said school in 5.
- **Do not trust its "sure" field.** "Clear" school was right in 50 minutes of 51, but in only 11 sessions. "Clear" play was wrong about one time in five.

## How it feels to the child

- Nothing pops up and nothing stops. It looks back after a session ends.
- **It must look back.** The proof often comes last. Live, a video watched for homework looks like any other video. So it cannot decide, at that moment, whether fun time should be running.
- They see the same line as the parent: "17:05 to 17:14. May be school work: a class page with a task on it."
- They can say what it was for. That can tip a doubtful one, but does not settle it alone.
- **Unfair part:** a child who watches, thinks and writes on paper leaves no chain. Nothing made must never be read as nothing done. A child who types up everything looks better than one who does not.

## Taps for a parent

- **None** to read it. Nothing happens if they ignore it.
- **One** to correct a line, if a page is built for it. None is built here.
- About one "cannot tell" line of 5 minutes or more in a session, and never more than three (PROVEN). 39 of 160 sessions had none.
- **But those lines hold 66% of all minutes**, much of it plainly play to a person. Do not make anyone answer them. Show the pictures.
- **The best use of a parent's time is one typed line for each task set.**

## What it costs, and what leaves the home

- **Money: nothing.** No model and no service. About 0.3 thousandths of a second for each session on a desktop computer (PROVEN).
- **Leaves the home: nothing.** It reads a file and prints. It has no network code.
- **It needs the words on the page,** including the child's own writing. On the real system those must be read from the picture at home. The test words are perfect and real ones will not be, so expect worse (GUESS). Titles alone cannot show "made afterwards".
- It needs `typing` as yes or no only, never which keys.

## Where it goes wrong

| What happens | Example from the odd files |
|---|---|
| A silly video in the middle of homework is swept in | Football goals during a set presentation |
| The same subject carries on after the homework is done | Volcanoes on other planets, then "funny falls" |
| The document itself gives no clue, so nothing joined to it can be judged | "fox story part 2", "Untitled document" |
| Research goes into speech, paper or a model | Finding bus times for a maths question |
| Chatting to an AI character for homework | Asking a pretend Viking about helmets |
| One shared word links two things by chance: right 57% of the time, against 87% for two or more (measured just before the last small changes) | "toilet paper" |
| Practice sites with shops and arcades | The shop is called play even when it was a moment's pause |

It can also be fooled by typing "homework, due Friday". That is a talk to have, not something to fix.

## Safety

- **It must never take or charge time.** 2.6% of school minutes called something else is still real homework.
- **Help sites must be removed before anything reaches it.** It has no filter of its own. A gap reads only "there is no picture", whatever the cause.
- A page about a hard subject can be homework. One test child asked an AI about an unkind friend for a problem-page task, and this method called part of it "own interest". `--shown` would say "cannot tell", which is right.

## Is it worth using?

**Not by itself.** Keep one piece: under a page, state the plain fact, "Opened between two visits to *Volcano report*" or "Words from this page appear in *Volcano report* afterwards". A parent can judge that at a glance, and it is still true when the guess about school would have been wrong. Leave out the word "school" until the even files, and then real evenings, show it has earned it.
