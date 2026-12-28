# T20.3. One keyboard stop for each page visited

**Status: built, checked and corrected by a second agent.** 23 December 2026. Patch: `late-T20_3.patch`, against `factory/late/base`. Closes no FIX-QUEUE item.

## What was wrong

Every picture in the strips was its own Tab stop: 110 on the practice household. The base did not have the cure (PROVEN, the new test fails on it).

## The change

- `parent/src/day.ts`: the first picture of each page has `tabindex="0"`, the rest `-1`. A gap stands alone, so it keeps its stop. Parent and child pages share this code. Taps and the mouse are unchanged.
- `parent/test/browser.ts`: one check. One stop in every group, then real keys: Tab goes from a page's first picture to the next page's, and Enter then Right arrow reaches the next picture.

## What the second look changed

- **The patch would not go on after T10.1 with `git apply`** (only with `patch`, which guesses). It carried a line that T10.1 edits. It now has less around each change and goes on strictly, with or without T10.1.
- The code is one line shorter and the test about a third shorter. It no longer depends on Juniper's second strip.

## Proof (PROVEN, on fresh clones)

```
before (base day.ts, new test)
      110 stops for 110 pictures in the strips
FAIL  9,9,1,4,2,2,2,1,14,16,7,12,11,10,10    (1 expected in each)
after
      15 stops for 110 pictures in the strips
All passed
```

| | Base and this | Base, T10.1 and this |
|---|---|---|
| `git apply` | clean | clean |
| `node parent/test/browser.ts`, whole | All passed | All passed, 15 stops |
| `npx vitest run parent` | 39 passed | 40 passed |
| `npm run typecheck` | every package ok | not run |

- Not run: the 7 minute `extension/scripts/browser.ts`. It uses the same `day.ts`; a search of it found no Tab key.
- T10.1 was the `late-T10_1.patch` on disk at the time. If that patch changes, run `parent/test/browser.ts` once more.
- "Stepping into a gap", which timed out once for the first agent, passed in all four whole runs here.

## Risks

- A keyboard user can no longer Tab to a picture in the middle of a page. They open the first and use the arrows. That is the intent.
- Closing the picture puts them back on the one they opened from, not the last one they stepped to. As before.
- "15" counts pictures only. The site buttons above the strips are still stops until T10.1 removes them.
- Screen readers are not tested. The buttons are all still there with their names.
