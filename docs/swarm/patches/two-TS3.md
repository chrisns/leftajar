# two-TS3: TEST-PLAN rows B8, B9 and B10 as permanent tests

Base: `factory/two/base`. Patch: `two-TS3.patch` (`patch -p1`). It goes on a fresh clone and gives the same files as my clone. PROVEN means run here with made-up people and sites, in Chromium on a desktop computer. Nothing was tried on a Chromebook.

## The main thing to know

Most of what these rows came from is **not in the base**. It is in four other patches that are not joined yet. I did not write those tests twice.

| Row | Already tested elsewhere (join it) | Tested here |
|---|---|---|
| B8 video in a floating box | `two-RT23`: what it costs, playing, paused, nobody there | Fun runs out: playing and paused, from a page and from a frame. Gone within 10 s, still gone 10 s later |
| B9 cover and Childline | `two-RT7`: "your grown-ups will see which page it was" | The Childline link: new tab, not muted, covered page stays |
| B10 two parents | `two-T15_1`: (b), a gift answers the question | (a) both buttons, (c), (d), (e) |

**So B8 is only fully met with RT23, and B9 only with RT7.** On the base alone a paused box still uses fun time with nobody there.

## Faults found and mended

1. **The cover had no Childline link** (B9). Plain text, so a child had to type the address. Mended with the same five lines as `two-T13_2`, which has the cure and no test for it.
2. **"Give 15 min" on the child's card after the other parent said no gave 15 anyway** (B10a). The page looked again, the question had gone, so the tap went as a plain gift. Mended with the same lines as `two-T15_1` in `control.ts`: a question on show at the tap is answered by the tap, so the no wins and is said. T15_1's own tests do not tap before the page has heard of the no.

## Where the tests are

- `extension/scripts/rows-browser.ts`, new: `node scripts/rows-browser.ts [part of a name]`, about six minutes. B8, B9. No script or `prove.ts` runs it for you, the same as `mended-browser.ts`.
- `parent/test/control-browser.ts`: five jobs whose names begin "B10".

## Proof

**Red, then green:**

~~~
B9, curtain.ts as in the base:
FAIL  B9 the Childline link on the cover ... Error: No link on the cover
B10a, control.ts as in the base:
FAIL  B10a Sam has said no: Give from the child's card says so and gives nothing
~~~

**The other rows passed on the base's code, so each was broken on purpose:**

| Broken | What failed |
|---|---|
| the worker no longer puts a floating box away (`deliver.ts`, `silence`) | B8 both "from a frame" |
| that, and the cover no longer does either (`curtain.ts`) | B8 both "from a page" |
| no look before giving | B10c |
| "Try again" looks again | B10e |
| "Stop fun" looks first | B10d |

Breaking **only** the cover's line fails nothing: the worker puts the box away too. The two cover for each other in a page. Only the worker reaches into a frame.

**After:**

~~~
node extension/scripts/rows-browser.ts     All passed (B9, four B8, nothing about Childline sent or kept)
node parent/test/control-browser.ts        Every job done
vitest run parent extension                Test Files 15 passed (15), Tests 191 passed (191)
npm run typecheck                          all ok
~~~

With the other patch underneath: base + RT23, the four B8 jobs passed. Base + T13_2, B9 passed. Base + T15_1, all of `control-browser.ts` passed, its own new jobs and mine.

## Where the row and the code differ

- **B10c** says "the sheet on the next tap". The page opens the sheet on the **first** tap and gives nothing until it is pressed. That is better, and T15_1 kept it on purpose. The test says so.
- **B9 sound:** headless Chromium did not report the page as audible, so the test only proves that the page was playing, was muted by the cover, and that Childline's new tab is not muted. Hearing it is a look by a person (GUESS that a real Chromebook behaves the same).

## Risks

- B8 lets a real minute run down four times, so it is slow. Do not run it between 23:00 and 04:00: fun is shut then in any rules, as for the other browser scripts.
- The link goes in the cover only. A page that blocks new tabs leaves the number and address readable.

## May clash with

My two source hunks are copies of other patches'. I put each `two-*.patch` that touches `control.ts`, `curtain.ts` or `control-browser.ts` on a fresh clone and then tried mine (`two-NP6` does not go on the base by itself, so it was not really tried). Anything not named here was clean.

| Patch | What refuses | What to do |
|---|---|---|
| `two-T13_2`, `two-T20_2` | my `curtain.ts` hunk: they change the same line | Keep theirs. Both have the same link |
| `two-T15_1` | my three `control.ts` hunks | Take T15_1's `control.ts`. Best order: T15_1 first, then drop mine. The other way round, 3 of its 7 hunks refuse, so take its file whole |
| `two-NP4`, `two-T9_3` | one `control.ts` hunk, the "Give 15 min" case | It meets T15_1 too. Keep the `timeAsked` lines and theirs |
| `two-T9_3`, `two-RT13` | my new jobs at the end of `control-browser.ts` | Keep both |

`two-RT23` and `two-RT7` go on with mine.
