# Method 3: the child says what it is for, then light checks

Work in progress on 23 December 2026. PROVEN: counted here on the 160 odd-numbered invented sessions. The even-numbered ones were not used. GUESS: my view. No child has tried this.

## The answer

**Keep the question, drop the idea that it settles anything. The checks do the work.** What the child says changes almost nothing about "school":

| All 160 sessions, by the minute | School found | School left open | Other time wrongly called school | Label fits |
|---|---|---|---|---|
| Words and checks | 61% | 34% | 18% | 59% |
| Checks only, child not asked | 61% | 35% | 18% | 56% |
| Every child says "for school" | 61% | 35% | 18% | 56% |
| Believe the child, no checks | 30% | 58% | 37% | 37% |

"Fits" counts any answer the truth file calls fair. "Other time" leaves out the truly unclear minutes.

- **A bare "it's for school" gains nothing.** If every child said it every time, and even named the topic, the result is the same as not asking. So it cannot be gamed by pressing the right button. An honest child gains nothing by it either.
- **Their words help with everything else.** "It's for my club" or "just mine" settles some minutes that would otherwise stay open.
- **Believing the child alone is worse than useless:** it finds half as much school work and wrongly calls twice as much else "school".
- **It would want to ask in 97 of 160 sittings.** That is too often. If this is used, cap it at one question a day.

## How it works

1. **Listen.** The child's sentence is sorted by word lists: school, someone else, mine, a game, not clear, nothing.
2. **Check the screen, one page at a time.** Does it match a task a parent noted? Does it read like set work ("due Friday", "in your own words", a teacher's name)? Is it the class page, or does it share words with it? Was it looked up between two bits of that work?
3. **Put them together.** Only the screen can say "school". The child's words can say "for somebody else" or "my own idea", when no clue disagrees. Everything else is "cannot tell".

"Own interest" is never guessed: it comes only from the child's own words. "Play" needs a word on the screen such as "lives" or "level 3".

## How it feels to the child

One quiet card, after they have finished, never during:

> **Volcano page, 12 minutes.** What was it for?
> Any answer is fine. None of them takes time away.
> [ a few words, or say nothing ]   Not now

- They are asked only when at least five minutes are still open. Never about a gap in the pictures, and never about a help site, which must not reach this program at all.
- They see the same line their parent sees, with their own words in it.
- Nobody is told that the screen disagrees with them. The line is "You said: my maths. The screen alone cannot settle it."
- No answer looks the same as "Not now", and is not shown to a parent.
- **The unfair part:** a child who truthfully says "it's my homework" may still see "cannot tell". That must cost them nothing, or they will learn that telling the truth is pointless.

## Taps for a parent

- **None** in most sittings.
- **One** to settle a stretch they care about. This program does not learn from it.
- **One typed line per task** ("volcano fact file, due Friday") helps more than any answer from the child.

**What a parent should be shown is only "fits what was set" with its fact, the child's own words, or "cannot tell".** The program also prints "play", "own interest" and "worthwhile other". Those are there so it can be scored against the truth files. Do not put them on a screen (see "What must never be used" in `docs/context/EVIDENCE.md`). Nothing here may take time away.

## What it costs, and what leaves the home

- **Money: none.** No model, no service, no packages.
- **Leaves the home: nothing.** There is no network code. It reads one file and prints an answer.
- **It needs the words on the page.** At home those must be read from the pictures on the home server, with mistakes. The test files have perfect words, so expect worse (GUESS).
- **Keep little.** The child's sentence should be deleted with that day's pictures. Never count how often they were "wrong".
- The real cost is the child's patience.

## Where it fails

- **It says "school" too easily.** It wrongly called 18% of the other time "school": 14% in the half of the files used for tuning, 21% in the other half. In that other half it also said "school" for 34% of the truly unclear minutes. Not fit to show as a fact.
- **Same words, different purpose.** A spare-time look at a school's website reads like a task about that school. A volcano game reads like the volcano report.
- **"List 4" and "Name:"** appear in games and clubs as well as on school sheets.
- **After the work is handed in,** more of the same still counts as school.
- **School work that looks like a game,** or the child's own plain document with no clue in it, stays "cannot tell".
- **One sentence for a whole sitting is blunt.** "For Grandad" is spread over every open page, even ones that had nothing to do with him. Asking about one page is better: see method 7.
- **English word lists,** kept by hand.

## What was tried and dropped (PROVEN)

Figures are for the other half of the files (3, 7, 11 and so on).

| Change | School found | Other time wrongly called school | If every child named what is on screen |
|---|---|---|---|
| As it stands | 58% | 21% | 21% |
| "For school" wins if they name what is on screen and nothing looks like a game | 62% | 26% | **66%** |
| The same, only on pages where something was made or typed | 61% | 23% | **40%** |
| Two matching task words needed, unless it is a document | 55% | 19% | 19% |
| Ignore "list 4" and "week 2" | 50% | 20% | 20% |

Letting the child's words win finds a little more school work, but anyone who names the page could then turn most of their other time into "school". So it was left out. The stricter checks lose about as much as they save.

## Is it worth using?

**Not as a judge.** Method 1 is a fuller set of checks, and method 7 asks a better question. Worth keeping from here: ask only about what is still open, ask afterwards, let the child's words be shown and not marked, and never let "for school" win by itself.

## Running it

Node 23.6 or later. From this folder:

    node judge.ts ../../sessions/1.json               # with the child's words
    node judge.ts ../../sessions/1.json --not-asked   # checks only
    node check.ts odd                                 # the table above. Add --rows for every stretch

Output is a list of stretches: `session`, `from`, `to`, `verdict`, `reason` and `look` (the minute that shows it). `judge()` is the one place to replace. `worthAsking()` decides whether to ask.

**How far to trust it.** The sessions were written by software to fool simple rules, so use the numbers only to compare methods. The word lists were shaped on the odd-numbered files, apparently mostly on 1, 5, 9 and so on, since those score better. Only the even-numbered files can test it fairly.
