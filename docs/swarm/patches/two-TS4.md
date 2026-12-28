# TS4. TEST-PLAN.md row B11 as permanent tests

23 December 2026. Patch: `two-TS4.patch`, from the wave two base. Apply in the package root with `patch -p1`. Tests only. **No fault found, so no product code changed.** No FIX-QUEUE or patch queue row closes B11.

B11 pins a known gap (ACCEPTED-GAPS G16, `redteam/10.md` 13): a laptop's token can put made-up words on a real picture that had none.

## What the base had

`notes.test.ts` already showed that the first copy of the words wins and another laptop's are dropped, and `reading.test.ts` that a copied comment reaches the notes. Nothing made up words for a picture nobody had words for and then looked at the picture, and no test found by search pressed "See it".

## What is added

| File | What it holds |
|---|---|
| `server/test/control/reading.test.ts` | One test (in `npm test`): a picture with no words, then made-up words. They are listed with that picture's id, and the picture's bytes come back unchanged |
| `parent/test/with-server.ts` | The page half, real server and Chromium: the words show under "Every message", "See it" opens that picture at full width, and the open picture does not carry the words as text. The script now passes the real `findInDay`, as `family-main.ts` does, without which no message is ever listed |

The page half is **not** run by `npm test` or `prove`: run `node parent/test/with-server.ts` by hand, like the other browser checks.

## Proof (PROVEN in Playwright Chromium on a desktop computer, not ChromeOS)

    node scripts/typecheck.mjs                        all ok
    vitest run server/ parent/                        17 files, 145 passed
    node parent/test/with-server.ts                   All passed, including
      ok    words a laptop made up are listed, and "See it" opens the real picture, which is without them

Four checks were broken and seen to fail, then the code put back. Two were not tried: that the open picture does not carry the words, and that the author's name shows.

| Broken | Failure |
|---|---|
| `savePageWords` stores nothing | unit: expected the message, got `messages: [], notRead: 1` |
| the server hands back changed bytes for that picture | unit: `expected false to be true` on the bytes |
| `See it` removed from a message (`look.ts`) | page: `locator.click: Timeout` waiting for "See the picture from 16:30" |
| `See it` points at the next minute | page: `waitForFunction: Timeout`, the wanted picture never on show |

## For a parent to know (not changed)

- Under made-up words the page says "In a picture from 16:30". That is the laptop's word, and nothing checks it.
- I found no "open the picture before you act" sentence in `parent/src`. `two-RT10.patch` puts it in written advice.

## Risks and clashes

- The page step finds things by `.messages li`, the label "See the picture from 16:30" and `dialog[open] .stage img[data-picture]`, so a change to any of them breaks it.
- The whole of `with-server.ts` now runs with `findInDay` on, so `real-server-home.png` will look different when the pictures of the page are remade.
- `two-NF10.patch` also edits `reading.test.ts`. TS4 dry-ran cleanly over that file after NF10 (NF10 itself had one failed hunk in `find/src/day.ts` on the bare base, GUESS: it wants an earlier patch first). `two-RT5`, `two-RT10`, `two-RT13`, `two-T13_2` and `two-T14_2` change `look.ts`, and `two-RT5` also `viewer.ts`: re-run the page step after joining them. T11.3 ("See it" on a search result) is near but separate.
- On a busy computer, runs waited many minutes for a slot.
