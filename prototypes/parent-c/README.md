# Parent page C: a day you can drag

A parent page built around today's timeline, one lane per child. **Practice data only**: the server is a fake inside the page (`src/fake.ts`), nothing is stored, and no laptop is contacted.

Run from `prototypes/`:

| Command | What it does |
|---|---|
| `node parent-c/build.mjs` | Makes `parent-c/dist/index.html`, one file. Open it from disk |
| `npx vitest run parent-c` | Tests the plan edits and the fake |
| `node parent-c/check.mjs` | Does every job in Chromium against the built page |
| `node parent-c/shots.mjs final` | Takes the pictures in `shots/final` |

Add `?scene=holiday` (one laptop silent) or `?scene=evening` (after hours) to the address for other days.

## How it works

- Drag the edge of a block, use the arrow keys on it, or press **Hours** to type times. Nothing is saved until you say **Just today** or every day like it.
- "Just today" writes a one-day plan into the policy calendar. Inside a holiday it splits the holiday entry in two, because entries may not overlap.
- More time after hours, or close to closing, also sends an `hours` grant, so the minutes can be used.
- A finger on the page holds back redrawing, so a refresh cannot remove a button as it is pressed.

## Where things are

`plan.ts` policy edits, no page or server. `store.ts` data and saving. `lane.ts` timeline and dragging. `sheets.ts` dialogs. `index.ts` layout. `shots/r1` to `r4` show how the design changed.

**The pictures are one step behind the code.** `r4` was taken before the last fixes: at desktop width it shows the timeline running off the bottom of the page. Playwright's browser cache then went missing, so the fixes have not been seen in a browser. In that last browser run 17 of 19 checks passed. The touch drag and the keyboard edit failed, after passing the round before; both have since been changed but not rerun. Rerun `check.mjs` and `shots.mjs final` once Chromium is back.
