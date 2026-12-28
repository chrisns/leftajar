# Method 12: one mark and one round trip

23 December 2026. **PROVEN**: counted here, on the 160 odd-numbered invented sittings. **GUESS**: my view. The even-numbered files were not opened. No child or parent has tried this.

## The answer

**It clearly beats the site alone, but it is a helper, not a judge.** It can only say "school" or "The computer can't tell". It never says "not school", takes time or touches the clock.

| 160 sittings, by the minute | "School" that was fair | School found | Sittings with a wrong "school" | ...by 5 minutes or more |
|---|---|---|---|---|
| Site alone, table of addresses | 62% | 31% | 44 | 26 |
| Site alone, table of site names | 61% | 44% | 56 | 40 |
| Site alone, plain school list | 63% | 43% | 55 | 38 |
| **Method 12** | **80%** | **40%** | **33** | **13** |
| Method 12, titles and addresses only | 76% | 25% | 26 | 10 |

All PROVEN. The two site tables were learnt from the truth of the other odd files, which is kind to them.

**Read the last row first.** Leftajar has pictures, titles and addresses today, not the words on the page. The higher figures need those words read from the pictures on the home server, which is not built. The test words are perfect, so expect worse than the 80% row (GUESS).

## How it works

1. **Mark.** A page is marked if it is the class page, says something school says ("hand in", "due Friday", "in your own words", a teacher or class name), or shares two telling words with a parent's note.
2. **Next.** A page opened straight from a marked page counts too, unless the marked page was a document.
3. **Trip.** Leave a marked page and come back to it within 5 minutes, and what was between counts too.

Pages that look like games ("lives", "coins", "level 3") are not marked. A video's own words cannot mark it. Help pages are dropped before anything is read. `judge()` in `judge.ts` is the one place to replace.

What each part is worth (PROVEN, taking one away):

| Without | "School" that was fair | School found |
|---|---|---|
| Nothing (as built) | 80% | 40% |
| The page's own marks | 81% | 17% |
| Parents' notes | 80% | 30% |
| Next | 82% | 32% |
| Trip | 80% | 34% |
| The game check | 75% | 41% |

**Next is the doubtful one.** Without it, sittings wrong by 5 minutes or more fall from 13 to 7, at the cost of 8 points of school found. Drop it if wrong "school" matters more than missed school.

## How it feels to the child

Nothing to do and nothing to answer. A stretch shows a plain reason they can see:

> 16:25 to 16:31. School. The page says "in your own words".
> 16:44 to 16:45. The computer can't tell.

"Can't tell" must cost nothing. The program prints this; no screen is built.

## Taps for a parent

- **None** needed.
- **One** to correct a page, either way. It beats every rule.
- **One typed line per task** ("Volcano report, due Friday") found 10 more points of school.

A pretend parent who is always right, tapping once on the longest open page (5 minutes or more), made 131 taps in 160 sittings: 50 said "school". Found rose to 82% and fair to 88% (PROVEN). That is a tap most evenings, and no real parent will be that right. A "school" tap also spreads by Next and Trip, so wrong minutes rose from 159 to 176.

## What it costs, and what leaves the home

- **Money: none.** No model, service or packages.
- **Leaves the home: nothing.** No network code.
- **Time: under 1 ms a sitting** (PROVEN). Reading words from pictures would cost far more and is not counted.

## Where it fails (PROVEN on the odd files, except the last two)

- **It misses most school work.** Practice sites no note names (tables, spelling, typing games), untitled or oddly named documents, searches and videos a child found for themselves.
- **It still says "school" wrongly.** 159 minutes: a child's own slides on a school topic, games opened from school pages, pages on a school's website, forms and letters meant for parents.
- **A mark outlives the task.** After "Handed in", more visits to a marked page still count.
- **Easy to game** by typing "homework" or "Class 4" into any document (GUESS, not counted).
- **English word lists, kept by hand.** "Miss Universe" reads as a teacher. A page saying "the mix" is taken for a help service and dropped.

The sittings were written by software to fool simple rules, so use the figures to compare methods, not to forecast home. The word lists were shaped on the odd files, so only the even files can test them fairly.

## Run it

Node 24 or later, from this folder.

    node judge.ts ../../sessions/1.json    the answers
    node check.ts                          promises that must hold. Reads odd files only
    node score.ts odd [--list]             the tables above. --list shows wrong and missed pages
