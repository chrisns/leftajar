# P6. Stepping from a picture to a gap lost the slider and the keyboard

22 December 2026. **Built. Put P4 on first, or in the same go.** P4 (row T8.1) already carries the main cure. This patch has the same two words, plus one fault P4 leaves behind.

## What was wrong

1. The words under the picture had no key, so a step into a gap, or to a minute with more windows, threw away the slider and the buttons and made new ones. PROVEN.
2. **Not in the fix queue, and still there with the two keys alone:** if the keyboard was on the picture itself (after making it bigger and back), a gap has no picture, so the arrow keys stopped. The same at the first stop, where "Earlier" can no longer be pressed. PROVEN.

## What changed

- `parent/src/viewer.ts`: `data-key="about"` on both `.about` elements. Same as P4.
- `parent/src/viewer.ts`, end of `go()`: if what held the keyboard has gone or cannot be pressed, the slider takes it. The slider, not Close, so that Enter pressed again does not shut the picture.
- `parent/test/browser.ts`: two checks. One is a real mouse drag to the last stop and back to the first.

## Proof

Real browser (Playwright's Chromium), pretend household.

New checks on the old code:

```
FAIL  a drag goes on across gaps, and the keyboard is still there
      the slider was replaced
FAIL  the arrow keys go on when the button that was pressed has gone
      locator.waitFor: Timeout 6000ms exceeded.
2 FAILED
```

The drag by itself on the old code, with the earlier lines taken out:

```
      the drag stopped on the way
      '31' !== '47'
```

With the two keys only, the first check passes and the second still fails.

After: `node parent/test/browser.ts` 32 checks, "All passed". `pages.test.ts` 19 passed. `with-server.ts` "All passed". Type check of `parent` ok. The patch goes on to a fresh clone and gives the same files.

**With P4 as well:** 34 checks, "All passed", one drag still asks for 3 full pictures, type check ok.

## How to put it on

- By itself: `patch -p1`. **Not advised.** `tune/8.md` shows that mending the slider alone gives P4 its full force: about 359 full pictures for one long drag.
- After P4: `patch -p1 -N`. It says 2 of 3 hunks failed in `viewer.ts`. Those are the two keys P4 already put there. Delete the `.rej` and `.orig` files. The result is the same as the one tested. `git apply` would refuse it.

## Risks

- After such a step the keyboard is on the slider, where an arrow key waits 0.15 seconds with P4 in. Up and down arrows move it too.
- A refresh that removes the very picture in use does not go through `go()`, so it can still lose the keyboard. Rare, not mended.
- Not tried on a phone or with a finger. The drag was a mouse.

## May clash with

- P4: as above.
- `10b.md` change 3 (stay close) rewrites `go()` and can return early. The new line must run before that return.
- The child's page uses the same viewer, so it gets this with the next extension release. `leftajar-next/trial/parent` has its own copy and is not touched.
