# P11. Zoom in portrait lands off the place tapped

**Built.** Patch: `one-P11.patch`. Apply in `leftajar/` with `patch -p1`. Two files: `parent/src/viewer.ts` (six lines) and `parent/test/browser.ts`. It goes out with the next server release. No laptop, server or contract change. No row in `TUNE-QUEUE.md` closes this item; `tune/10.md` only asks for it to go in before T10.2.

## What was wrong

The base still had it. The image fills the whole stage, and the picture sits in the middle of it with empty bands above and below (at the sides on a phone turned sideways). The sum counted those bands as picture, so every tap was pulled towards the middle.

- With an ordinary 1366 x 650 picture on the test phone it hardly shows: the enlarged picture can scroll only a little up and down, and the old check looked only at left and right.
- With a sharper picture, such as 1920 x 960, a tap near the top or bottom edge puts the place tapped out of view.

So Low is right. It is a nuisance, not a fault that hides anything: the parent can still scroll.

## The change

Work out how big the picture is really drawn from its natural size, and measure the tap from its middle.

I left out the queue's "keep the result within 0 to 1". The browser already stops at the edges when scrolling, and the new check proves that a tap in an empty band goes to the nearest edge.

## Proof (PROVEN, in headless Chromium)

One new check, run for a phone upright and sideways: five places tapped on a large picture, then both empty bands.

Before, base code with the new check:

```
FAIL  making it bigger goes to the place tapped, not past it: phone upright
      +   'tapped 0.02, 0.02: went to 0,34, not 0,0, and what was tapped is out of view',
      +   'tapped 0.3, 0.3: went to 381,125, not 381,0',
      +   'tapped 0.7, 0.7: went to 1149,255, not 1149,381',
      +   'tapped 0.98, 0.98: went to 1530,344, not 1530,381, and what was tapped is out of view'
FAIL  making it bigger goes to the place tapped, not past it: phone sideways
      +   'tapped 0.02, 0.02: went to 80,0, not 0,0, and what was tapped is out of view',
      +   'tapped 0.3, 0.3: went to 137,415, not 0,421',
      +   'tapped 0.7, 0.7: went to 218,1133, not 356,1141',
      +   'tapped 0.98, 0.98: went to 276,1561, not 356,1561, and what was tapped is out of view'
2 FAILED
```

After:

```
ok    making it bigger goes to the place tapped, not past it: phone upright
ok    making it bigger goes to the place tapped, not past it: phone sideways
All passed
```

- All of `parent/test/browser.ts` passes, old checks unchanged.
- `npm run typecheck -- parent`: both ok. `pages.test.ts`: 19 passed.
- `with-server.ts` (real server): **NOT RUN.** It could not be started. Run it once with the merged pages: `node parent/test/with-server.ts`.
- The patch applies to a fresh clone and gives the same files as mine.

## Risks

- None found. If the picture has not loaded, its natural size is nought and the page should open at the top left (by reading, not run).
- A click is told to the nearest dot of the screen, which is five to nine dots of a large picture. The check allows for that.
- Not tried on a real phone.

## Clashes

- Three-way merges with the clones of M2, P1 to P10, P12, RT2, RT4, RT5, RT9, RT18 and RT20 (wherever they had changed these two files) gave no clash. Some may still have been in progress, and I did not run the merged pages.
- **T10.2** (stay zoomed when stepping) edits nearby lines in `viewer.ts`. Put this in first.
- **0.2:** `leftajar-next/trial/parent/src/viewer.ts` has the same `zoom()` and needs the same six lines. I did not change it.
