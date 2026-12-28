# T13.2. Covers say when a page opens, answers name the question, long notes stay

Patch: `two-T13_2.patch`, against `factory/two/base`. In a clone: `patch -p1 < two-T13_2.patch`. It is section 4 of `tune/13.md`, joined by hand to the newer base. Applies to a fresh clone and gives the same files.

## What was wrong (the base did not have it)

- A cover gave no opening time. Only the "not open" page did, and it could say 04:00.
- "Alex said not this time." named no question. An ask that had not gone home looked sent.
- Every pop-up note went after 12 seconds, however long, and notes could overlap.
- The strip said "30 min free left" when fun was gone and the page was about to shut.

## Joined by hand

- `words.ts` `warning()`: the base had a new third argument, `opened`. `uses` is now the fourth. Without this the patch would have passed "trust" as "opened".
- `view.ts`, `judge.ts`, `worker.ts`, `shutting.test.ts`: refused pieces put in by hand, keeping the base's `isWaiting` and `heldWork`.
- `fake-chrome.ts`: the cover type gained `body`, or the type check failed.
- `mended.test.ts`: now expects "Saved for your grown-ups" where it expected "Asked" (the patch's own reply to an ask).
- Added `note-time.test.ts` and exported `noteMs`, as section 4 had no test for long notes.

## Proof (PROVEN on a desktop computer)

Before: the new and changed tests on the base source.

```
Expected: "Homework still works, and never uses fun time. This page opens at 15:30 tomorrow."
Received: "Homework still works, and never uses fun time."
Expected: "Not using fun time"      Received: "30 min free left"
-       "answer": "not sent home yet, so go and ask",   +       "answer": null,
-   "About 10 min left before this page uses fun time."
+   "About 10 min of free time left. After that this page uses fun time."
note-time.test.ts: TypeError: noteMs is not a function (not exported in the base)
Test Files  6 failed | 2 passed (8)      Tests  9 failed | 75 passed (84)
```

After:

```
npx vitest run extension parent find rules:  Test Files 26 passed (26), Tests 418 passed (418)
npm run typecheck:                           every package ok
```

## Not run

- `parent/test/control-browser.ts` and `extension/scripts/enforce-browser.ts`. The patch changes both. They waited a long while on 23 December and never got a test slot. **Run both before this goes near a laptop.** The "Ask for more time" button, note stacking, `curtain.ts` and `main.ts` rest on them.
- A red run of `note-time.test.ts` that fails on the number. The base does not export `noteMs`, so it fails as "not a function". The base value is a flat 12,000 and the test asks for at least 44,333 for 62 words.
- The cost of `opens()` on each covered tab (`13.md` 6 asks for under 10 ms a look). Not timed.
- A Chromebook and a child.

## Risks

- The list read to a child also changes (256 words, part of section 4). "A video call is pictured, faces too" is true of this base, which leaves no call site out. If a later decision about which call services to leave out is joined here, reword it. `late-T13_1` and `late-ZOOM` change the 0.1 list in the other tree, so do not copy either list over the other without reading both.
- "Your grown-ups do not look at them all" is a promise a parent has to be able to keep (`13.md` 7). Still to confirm.
- The "Saved for your grown-ups" reply also appears in `tune/15.md`. A patch for that will refuse the same line in `worker.ts`.

## May clash with

- `two-T16_1`: `words.ts`, `deliver.ts`, `view.ts`, `curtain.ts`, `say.ts`, `shutting.test.ts`, both browser scripts. `13.md` 5 gives the joined strip code. Keep `opened` third and `uses` fourth in `warning()`.
- T17.2: `words.ts`, `worker.ts`, `link.ts`, `corner.ts`, `curtain.ts`, `home.test.ts`, `enforce-browser.ts`. In `corner.ts` put `noteMs(text)` inside its count.
- T11.2 is to go before this (patch queue order). The base has neither it nor NF1. Neither patch file I checked for NF1 touches these files.
