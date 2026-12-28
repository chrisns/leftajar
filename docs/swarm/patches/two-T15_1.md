# T15.1. A gift answers the question on screen, the question loads first, and a yes after closing time opens fun

23 December 2026. From `tune/15.md` section 3. Patch: `two-T15_1.patch`, against `factory/two/base`, apply with `patch -p1`. It goes on a fresh clone whole, and the result matches my clone file for file.
PROVEN means run here with a made-up family. **Nothing was tried on a real laptop, in the ChromeOS VM or on two real phones.** This does not close a FIX-QUEUE item by name.

## Already in the base, so not built again

- One more look at home before minutes are given (`give()` in `control.ts`, `press()` in `give.ts`). Kept in place of `lookFirst`.
- The parent whose one-tap answer was too late is told (`settle()`). Kept in place of the "Already answered" list.
- Minutes that open nothing are not one tap (`needsALook`).
- An old time question no longer blocks a new one on the laptop (`redteam/14.md` A).

## What was wrong, and what changed

| Wrong | Change |
|---|---|
| "Give 15 min" left the question waiting, so the other parent's yes could add a second lot | A time question on show is answered by the gift, from the card and from the "..." sheet |
| The question waited for overview, days, then control | `control` is asked first and drawn at once. Notes are read afterwards |
| After closing time the sheet was set to give minutes that open nothing | The later time is chosen already |
| The later time covered all fun left over | It covers only the minutes given now (18:35 becomes 17:15 in the test) |
| A no from the other parent showed nowhere, and sheets did not say who | "Answered today", "Sam said no at ..." on the next card, and the server's words in refusals |
| Yesterday's time question was still offered | `asksToShow` leaves it out. Site questions still wait |
| A laptop picked up again waited for the next tick | `idle` "active" asks home at once |
| Yesterday's yes about time popped up today | Not said. A yes about a site still is |
| "Asked. The answer will pop up here." | "Saved for your grown-ups. The answer will pop up here. You can go and ask, too." |

## Proof

Before, new tests on unchanged source: 3 of 17 failed in `asks.test.ts` and `home.test.ts`, and all 7 new browser jobs failed.

```
× somebody back at the laptop: it asks home at once, not at the next tick
× a yes about time is not said the next day; a yes about a site is
× a question about time is for its own day ...  expected [ 'time', 'site' ] to deeply equal [ 'site' ]
FAIL  T15 minutes from the card answer the question on show
...
7 failed.
```

After:

- `asks.test.ts` and `home.test.ts`: 17 of 17 passed.
- `control-browser.ts`: every job done, the 7 new ones included.
- `npm run typecheck`: all ok.
- `vitest run server extension parent`: 291 passed, 1 failed, on the old cover word "Asked". I changed that expectation. **The rerun of that one file did not start:** the test queue stayed full. Run `npx vitest run extension/test/enforce/mended.test.ts`.
- `mended-browser.ts`: 2 failed at first, both on words this changes. After updating them, all passed.
- `browser.ts`: all passed.

Old tests changed: the closing time (18:35 to 17:15), two refusal wordings, job O (the later time is now chosen, so it taps "Leave it" before reading the warning) and the pretend server's refusal, which now says what the real one says.

## Risks

- A gift of 5 against a question for 30 counts as the answer. "Other" does that already.
- A question that has not reached the giver's page stays open.
- Two taps inside one round trip can still give two lots.
- When "Give 15 min" answers a question the other parent has just said no to, that parent sees the line at the top and also a refusal under the buttons.
- "Answered today" adds a block to the parent page on days with questions.
- Not run: `enforce-browser.ts`, `npm run evening`, and the measures in `tune/15.md` section 5.

## May clash with

- **T17.2** edits the same spot in `link.ts`. The patch queue says keep T17.2's there.
- **NC2** touches `asksToShow`. **T9.2** and **RT** patches touch `parent-page.ts`. **T13.2** touches cover words.
- `redteam/24.md` fixes 1 to 3 and `redteam/6.md` hole 9 are covered here (partly by the base). Do not apply them again.
