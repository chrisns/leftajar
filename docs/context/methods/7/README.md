# Method 7: ask the child one good question at a natural break

22 December 2026. PROVEN: counted here, on the 160 odd-numbered invented sessions only. GUESS: my view. The even-numbered files were not opened. No child has been asked.

## The answer

**Build the question as a way for a child to be heard. Do not build it as a judge.** On these deliberately hard sessions, believing the child's words was right for 306 minutes and wrong for 364. That is no better than a coin toss. Used carefully it is safe, but it says very little.

Try it on paper for two weeks first (last section). If asking rarely changes a parent's mind, do not build it.

## What the child sees

One quiet strip with a small picture of the page and its name:

> **Volcano talk, 12 minutes**
> Did someone ask for this, or did you pick it?
> Any answer is fine. None of them takes time away.
> [A teacher asked] [Someone else asked] [I picked it] [Not sure, or both] ... Not now

Then an optional line: "Want to say what you were making or finding out? You can leave this blank." The reply is always "Thanks for telling us."

- **Why not "Is this homework?"** That asks for a verdict and hints at the good answer. Who asked is a plain fact. It also gives clubs a place, and helps a child doing a set game who would say "playing a game". GUESS: these words are untested.
- **One question a day at most, one tap.** All buttons look the same. "Not now" is final for that page and leaves no trace.
- **It never covers anything,** makes a sound, or appears while they type, straight after a minute with no picture, or late in the evening.
- **It never asks about** searches, messages, email or pages with worrying words. The word list is short and will miss some. The strip shows a page name, so someone beside them can read it.
- **If no break comes,** one card waits on the child's own page until the end of the next day, then goes.
- It cannot know who is at the keyboard. "That was someone else" goes in the optional line.

## What the parent sees

*Volcano talk, 12 minutes. They said: someone else asked for it.*

- **Usually no taps.** After "A teacher asked": one optional tap, "Yes, it was set" or "Leave it". "Yes" should add it to the noted set work and allow minutes to be given back.
- No answer shows nothing at all. Never "did not reply".
- The software says "school" only when the child says a teacher asked **and** two telling words match set work a parent noted. Otherwise it says "cannot tell". It never says "not school". **Leave even the "school" label off at first** and show only their answer, as `docs/context/EVIDENCE.md` advises. Three pages is not enough to earn it.
- **No answer moves the clock or opens a closed page.** If one did, children would learn which button to press. So real homework on an unlisted page after fun closes still needs a parent. That must be built separately.

## Cost, and what leaves the home

No money, no language model, no noticeable processor time. **Nothing leaves the home.** The page name, the answer and any words typed go to the home server and should be deleted with that day's pictures. The real cost is the child's patience: up to seven questions a week.

## What the count showed

| Measure | Result |
|---|---|
| Sittings with a question | 107 of 160 (67%), treating each sitting as its own day |
| Asked during the sitting / left waiting | 29 / 78 |
| Child later went back to that page, so it was not a real break | 11 of the 29 |
| Share of all minutes the question was about | 36% |
| Minutes on one page that shared one purpose | 96% |
| Careful rule said "school" | 3 pages, 32 minutes: 29 right, 3 wrong |

| What their recorded words were sorted into | Page was school | Was not | Unclear |
|---|---|---|---|
| A teacher asked | 13 | 16 | 3 |
| Someone else asked | 1 | 7 | 0 |
| I picked it | 13 | 8 | 1 |
| Not sure | 2 | 1 | 1 |
| Could not be sorted | 29 | 11 | 1 |

What this means:

1. **Ask about one page, not the evening.** One page usually had one purpose. Spreading the answer further is where it goes wrong.
2. **"I picked it" is not proof of play.** School was the commonest truth behind it here.
3. **A break is hard to spot.** When we waited only two minutes, about half came back. At three it was 11 of 29. Waiting longer did not help: 10 of 20 at four minutes, 6 of 14 at five. The waiting card is the safer half: if only one is built, build that.
4. **Many short pages get no question.** Four short videos in a row are missed. I would leave that alone rather than ask more.
5. If every child tapped the truest button, 1,152 minutes would be right and 14 wrong. That is a ceiling, worked out from the truth files. It is not a forecast.

**How far to trust it.** The recorded words answered a wider question about the whole session, not this one about one page. Writers chose tricky cases, and my word sorter is crude. So the table tests the danger of believing words. It does not test these buttons. The careful rule spoke three times: too few to claim anything. The word rule was chosen after looking at these same sessions, so only the even-numbered ones can test it.

## Running it

Node 22.18 or later, no packages. From this folder:

    node ask.ts ../../sessions/1.json            # careful, the proposal
    node ask.ts --believe ../../sessions/1.json  # believes every answer, for measuring only
    node try.ts                                  # the counts above, then the safety checks

Output is a list of `answers` with `id`, `from`, `to`, `answer` and `reason`. `--believe` can print "not school"; the proposal cannot. The real build must itself remember that today's question has been used, and drop old cards.

## Before building: two weeks on paper

Three evenings a week, a parent picks one page, privately writes "school", "not school" or "cannot tell", then asks the child the question above. Tell them it tests the tool, not them, and that no answer costs time.

| If | Then |
|---|---|
| Asking changes the parent's mind less than once in five | Do not build it |
| Every answer is "A teacher asked" | Something still rewards that button. Fix that, not the child |
| A child sighs, hides or hurries | Ask less, or stop |
| "Not sure, or both" is never used | Consider dropping it |

The cut-offs are GUESSES. The reasons behind the design are in `docs/context/research/11.md`, `13.md` and `16.md`.
