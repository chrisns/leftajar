# P4. Dragging the slider fetched a full picture for every minute passed

**Status: built. This is row T8.1 of `TUNE-QUEUE.md` (`tune/8.md`, changes A and B), so it closes P6 as well. Do not mend P6 again.** The base had neither.

## What was wrong

- Each slider move drew the minute and at once asked for its full picture and the one on each side (`parent/src/viewer.ts`). One drag over a day of 700 asked for 359. PROVEN, measured below.
- The server writes one "opened-full" line for each full picture sent (`server/src/handlers.ts` 54), so the record said the parent opened them all. PROVEN by reading.
- Stepping to a gap replaced the slider and buttons, so the drag and the keyboard focus were lost (P6). It also hid some of P4, which is why they go together.

## What changed

- `viewer.ts`: while the slider moves, or an arrow key is held down, only the words change. The pictures are asked for once it has rested for 0.15 seconds. Taps, swipes and single arrow presses in the picture act at once, as before.
- `viewer.ts`: `data-key="about"` on both `.about` elements, so the slider and buttons stay in place.
- `pictures.ts`: room for 2,000 small pictures, not 800. One number, from T8.1, with no test and not measured.
- `browser.ts`: two new checks.

## Proof

Run 22 December 2026, in a real browser with a pretend household.

**Before**, `node parent/test/browser.ts`, new checks and old code. All 30 older checks passed:

```
      full pictures for one drag: 359
FAIL  a day of 700: only where the slider or a held key rests is fetched
      359 full pictures for one drag
FAIL  stepping into a gap keeps the slider and the focus
      the slider was replaced
2 FAILED
```

**After**, same command, all 32 checks:

```
      full pictures for one drag: 3
All passed
```

The first check stops at the drag, so the old run never reached its held-key half. To prove that half bites, I took out only the held-key part of the change, then put it back:

```
FAIL  a day of 700: only where the slider or a held key rests is fetched
      30 full pictures for one held key
```

Also after:

```
parent/tsconfig.json: ok
parent/tsconfig.tools.json: ok
pages.test.ts            Tests  19 passed (19)
with-server.ts           All passed
```

The patch passes `git apply --check` on a fresh clone of the base and gives the same files as my clone.

## Different from the fix queue, on purpose

- **No aborting of loads.** After this only a few are ever unwanted, and an abort can be mistaken for a failure.
- **No small picture while dragging.** The frame is empty until the finger rests. `tune/8.md` says why. If a parent finds it a nuisance, add it for the slider only.
- **The neighbours are asked for with the picture shown,** not 0.15 seconds later.

## Still true

- One rest still writes three "opened-full" lines, and two were not looked at. That is the rest of S6. `one-S6.patch` says so in the server README. If a household is ever shown the record, do that properly first.

## Risks

- A drag with pauses asks for up to 3 at each pause (more if several windows are on show). The test allows 6 for the drag and 8 for the held key, so one stall on a busy machine does not fail it.
- An arrow key on the slider itself now waits 0.15 seconds, even for a picture already here. If the "no blink" change goes in, a picture already here must not wait (`TUNE-QUEUE.md`, conflict 6).
- If the page's one-minute refresh lands in mid-drag, it asks for that minute's pictures at once: up to 3 more.
- Not tried on a real phone.

## May clash with

- M2, RT2, RT4, RT5, RT9 and RT20 touch `viewer.ts` or `browser.ts`. Each goes on cleanly with this one, in either order. The pairs were not run together.
- `10b.md` change 3 (stay close) rewrites `go()`. `tune/8.md` gives the two lines to change.
- `leftajar-next` has its own copy of the page and is not touched. It needs the same change. The child's page gets this only with the next extension release.
