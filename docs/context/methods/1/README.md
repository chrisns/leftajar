# Method 1: plain rules over the whole session

Judges what a session was for. It asks **who asked for this, and did what was on screen go into it?** The site only says what kind of thing is open (a document, a video, a game, a class page). It never decides the answer.

```
node judge.ts ../../sessions/1.json                 # everything, as JSON
node judge.ts ../../sessions/1.json --see titles    # without the words on the page
node judge.ts ../../sessions/1.json --see site      # site and typing only
node judge.ts ../../sessions/1.json --no-said       # without the child's own answer
node check.ts 1,3,5 --list                          # score against the truth, and list the misses
```

Node 24 or later, no packages. An odd or broken record gives "cannot tell", never an error.

## How it decides

1. **What was asked for?** The parents' list, and posts seen on a class page. Each has an end: handed in, marked, finished, or a test that has already been sat.
2. **Each thing made** (document, slides, sheet, program) is judged as a whole, from start to finish. Clues for school: it matches a task, it was handed in, a teacher or class is named, a tick list, set questions, a science write-up. Clues for something else: a club, a relative, a party, a present. Clues for the child's own idea: members' rules, a top five, a sequel. One weak clue is never enough for school.
3. **Everything else is judged by what it fed.** A video, search or chat belongs to the document if its subject turns up there and the child comes back to type. A game must leave new words or numbers in the next few typed lines.
4. **After the set work is finished**, more on the same subject is their own interest, and the game around it is play.
5. **No picture, a frozen screen or no clue is "cannot tell".** Every answer carries its reason in plain words.

It does not read the made-up "picture" description in the test files. A real picture has no such text.

## How well it does

Counted by the minute. A fair second answer in the truth file counts as right. "Free" means play or own interest.

On the 20 odd files the rules were built on (160 sessions, 3,610 minutes, 23 December). **This is not a held-out score**, so expect worse on the even files and worse again on real children.

| What the rules may read | Right | Said "cannot tell" | School minutes called play or own interest (of 1,529) | Play or own-interest minutes called school (of 1,288) |
|---|---|---|---|---|
| Everything | 72.6% | 31.6% | 27 | 96 |
| Without the child's answer | 70.3% | 35.7% | 27 | 96 |
| Titles, searches and typing | 46.3% | 52.9% | 108 | 204 |
| Site and typing | 28.8% | 78.5% | 98 | 67 |

Seeing everything, it found 73% of school minutes and 66% of play minutes. When it said "school", 85% of those minutes were school. "Exact" (no fair second answer) is 61.3%.

The last fixes (a class page needs set work on it; silence no longer makes "own interest") cost one point (73.6% to 72.6%) and made fewer accusations in both directions. They are kept.

**The tests are made up, by software, in pairs built to fool simple rules.** Both sets come from the same writers' brief, so real children will be messier. Treat these as a comparison between methods, not a promise.

**What the numbers say:** the words on the page do nearly all the work. With titles alone, or the site alone, it is not fit to use.

## How it feels to the child

- Nothing pops up and nothing stops. It judges a session after it ends, or after a quiet gap. Live, the first minutes of real homework often look like nothing in particular, because the proof (a tick list, the hand-in) comes last.
- They see the same line their parent sees: "16:42 to 17:02, school. It matches homework on the list." They can say "that was for a club" in their own words. A claim of school work never settles it alone: with nothing else shown it stays "cannot tell". "It is for my club" or "it is my own idea" is taken at their word, because it costs nobody anything yet.
- It must not say "you were not working". Two minutes of a silly video inside homework is shown, not counted up as a fault.
- Being wrong in the child's disfavour is the harm that matters. **"Play" and "own interest" are suggestions for a parent to read. They must not take time by themselves.** "Cannot tell" costs the child nothing until a parent says so.

## Taps for a parent

No screen for this exists yet. This is what it would need.

- **None** for most sessions: read or ignore.
- **One** to change a stretch (School, Something else, Cannot tell).
- **One** for each "cannot tell" stretch they care about. A question to the child is usually better.
- **Typing one line a week** should help most (GUESS, not measured): what was set and when it is due. "Spellings list 12, test Friday" is enough.

No answer from a parent teaches the rules anything. Someone must edit a word list. That is a real weakness, but also why it can be explained.

## What it costs, and what leaves the home

- **Money: nothing.** No service, no model, no graphics card. Ten files took 1.15 seconds in all, including starting Node each time (PROVEN, a desktop computer, 23 December).
- **Leaves the home: nothing.** The program has no network code. It reads one file and prints an answer.
- **The words are the real cost.** Google draws the body of a document on a canvas, so an extension cannot simply read it: DOCUMENTED, [Google, May 2021](https://workspaceupdates.googleblog.com/2021/05/Google-Docs-Canvas-Based-Rendering-Update.html), and PROVEN in `docs/topics/screens-docs-abuse.md`. They must be read from the picture on the home server. The 0.3 message search already plans that, with Tesseract, at about 0.4 seconds a picture on a desktop computer (PROVEN, `docs/topics/screens-triage.md`).
- **GUESS:** misread words will lower the score. The test files have perfect words. Test this before trusting it.
- `typing` must mean "keys were pressed", never which keys.

## Where it fails

- **Things only said aloud.** "Twenty minutes, any game" or "try the sounds game for your reading buddy" is invisible. No method that only watches the screen can know. It should say "cannot tell".
- **The child's own document with no clue in it.** It says "cannot tell", even when a person would guess.
- **School work dressed as something else.** A persuasive poster for a pretend cake sale reads as a real cake sale.
- **Family words in school work.** An interview with a grandparent needs a teacher's name or a hand-in to be seen as school.
- **Another child on the laptop.** It calls that play. It does not know whose hands they are.
- **English word lists.** New games, clubs and school phrases must be added by hand.
- **It can be fooled.** Typing "homework, Mrs Smith, hand in Friday" on a page would work. That is a talk to have, not an arms race.

## Is it worth using?

`../../EVIDENCE.md` advises against ever showing "own interest" or "worthwhile" as a verdict. This program still gives those labels, because the test asks for them. If the design shows facts only, or only "fits what was set", show every other answer as nothing.

Yes as the first pass, because it is free, private and says why. Not alone. A good join would be: these rules answer when they are sure, and only the "cannot tell" stretches go to a parent, or to a local model if one proves better. Keep `judge()` as the one replaceable place where this is decided.
