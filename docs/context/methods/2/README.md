# Method 2: the evidence card

23 December 2026. **PROVEN**: run here, on invented sessions. **DOCUMENTED**: a source says so. **GUESS**: nobody has checked.

## In short

**The card lists what fits school work and what fits something else. It never says which it was.** There is no score, percentage, count or colour. A parent decides, or leaves it.

- **When it speaks, it mostly points the right way.** When it can say nothing, it says so.
- **It is quiet a lot:** 78 of 160 cards were empty, and 40 of those sessions held school work. 68% of school minutes had no fact at all. (PROVEN)
- **My view:** worth having as the lines beside the pictures, not as the way homework gets free time. Something else must decide what an unanswered page costs.

## What it looks like

    Saturday, term time, 10:05
    Set: we don't know of anything set
    They said: "I have to make one that goes off. It's for Monday, I did say."
    Fits school work
      - "model volcano plan" says "Oak class".
        10:14 to 10:16, 10:31 to 10:32, 10:44 to 10:45  [see 10:14]
    Fits something else
      - Game counters on "Lava Leap": "Level 2", "Lives".
        10:35 to 10:36  [see 10:35]
    Some minutes have no picture. That says nothing about anyone.
    [School]  [Something else]  [Leave it]

What was set and what the child said come first, as typed and as spoken. Two facts a side show; the rest sit behind "more". Each fact speaks only for the minutes under it and opens the picture it came from.

## The facts it may state

Minutes are from the 160 odd-numbered sessions. "Right way" means the answer file agrees, or calls it a fair second answer. (PROVEN)

| Fits school work | Minutes | Right way | Cards |
|---|---|---|---|
| Shares words with a set task **and** was worked on, opened straight from the class page, or is the very book or clip named | 378 | 92% | 41 |
| The class page says "handed in", and the work before it | 52 | 100% | 11 |
| The page being made names a class or year | 57 | 100% | 6 |
| Class page on screen, asking for something | 31 | 84% | 27 |
| Something looked up, then typed into work that fits | 61 | 77% | 15 |

| Fits something else | Minutes | Right way | Cards |
|---|---|---|---|
| Two different game counters ("Lives", "Coins") | 244 | 90% | 32 |
| Names a relation, club or party | 101 | 69% | 12 |
| Matches a task already finished | 14 | 100% | 2 |
| A form for a parent or carer | 3 | 100% | 1 |

**These numbers flatter it.** The rules were tuned on these same sessions. The rows with few cards prove little.

**Never used:** the site alone, time of day, how long, typing alone, switching about, the child's style, or anything missing. A bare topic match is not shown: it was right about half the time.

**Dropped after counting:** "looked up, then used in something that is not school". It pointed the right way for only 3 of 8 minutes.

## How it feels to the child

- Nothing pops up, stops or asks. The card is made after a session.
- They see the same card as the parent, word for word.
- Their own words sit near the top and are never marked true or false.
- An empty card says "The computer has nothing to add. That is ordinary."
- If only the second side has facts, the card adds: "The computer cannot see work set on paper or out loud."
- **The unfair part:** "Fits something else" can still feel like an accusation. 22 cards had only that side, and 6 of those sessions held school work. One was a poster for a pretend cake sale. Another was set questions for a grandparent. Try the wording with a child before building it. (GUESS)

## Taps for a parent

| | Taps |
|---|---|
| Ignore it | 0. Nothing happens, and it is not a mark against anybody |
| Answer a whole session | 1 |
| Look at a picture first | 1 more for each |
| Say only part was school | 2: tap the fact, then the answer. **Designed, not built** |

- **One answer for a whole evening is often wrong:** 21.6% of minutes even with a perfect judge (PROVEN, `research/5.md`). Build the tap on a fact before relying on this.
- **One typed line for each thing set helps most.** Where a task was noted, 51% of school minutes had a supporting fact. Where none was, 20%. Two thirds of these sessions (106 of 160) had none.
- It learns nothing from answers. Someone must edit the word lists.

## What it costs and what leaves the home

- **Money: £0.** No model, service or package. Eight sessions took about 0.1 seconds on a desktop computer. (PROVEN)
- **Leaves the home: nothing.** The program reads one file and prints. It has no network code.
- **The real cost is reading the pictures.** Google draws the body of a document on a canvas, not as ordinary page text (DOCUMENTED: [Google, May 2021](https://workspaceupdates.googleblog.com/2021/05/Google-Docs-Canvas-Based-Rendering-Update.html)). The words would come from the picture on the home server, at about 0.4 seconds each when tried on a desktop computer (PROVEN, `docs/topics/screens-triage.md`). A home server's speed was not tested.
- **Misread words will lose facts.** The test sessions have perfect words. (GUESS on how many)
- **Nothing new to store.** Cards can be made again from what is kept. Only a parent's answer needs saving.

## Help sites

They should never reach this program. If one does, that minute becomes a gap like any other. `check.ts` puts one into every session and checks that the card is identical to one with a missing picture. The child's own spoken answer is not filtered. If they name a help service there, their parent sees it.

## Where it goes wrong

- **Set aloud or on paper, with no note:** usually an empty card.
- **The same topic, for fun:** a child's own "Volcanoes" slides were shown as fitting the set volcano task. Seen in 6 sessions with no school work, for several reasons like this.
- **School games:** a spelling game with coins shows its counters, even when it was set.
- **Two windows side by side** count as one page, so facts there are weak.
- **Easy to fool:** type "Oak class" on a page. That is a talk to have, not an arms race.
- **English only,** with fixed word lists.

## Run it

Node 24 or later, no packages.

    node card.ts ../../sessions/1.json            every card, as a parent sees it
    node card.ts ../../sessions/1.json 1-08       one card
    node card.ts ../../sessions/1.json --json     as data
    node check.ts                                 counts and rules, odd files only
    node check.ts 2 4 6                           chosen files

`check.ts` fails if a fact quotes words not on the page, points to a missing minute, runs over 20 words, uses a judging word, or leaves the second side standing alone. All 160 cards pass. (PROVEN)

## To judge it fairly

- **The even files were not opened.** Somebody else should run `check.ts` on them once, and change nothing afterwards.
- It gives no label, so do not score it like the other methods. Ask two things: do the facts point the right way, and **do parents answer better or faster with the card than with pictures alone?** Nobody has tested the second, and it is the one that matters.
- **Drop it if** a parent stops reading it within two weeks, or a child says it feels like being told off.
