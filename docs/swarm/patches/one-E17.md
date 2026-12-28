# E17. A password box inside a visible frame was never tested: tests added

Patch: `one-E17.patch`, against the base. **Tests only. `extension/src/` is not touched.** The base did not have this test, and no row in TUNE-QUEUE.md closes the item.

## What was wrong

The product code was right: one password box on show, in any frame, stops the picture. But nothing proved it. The fake Chrome answered for the main frame only, and the one framed box in the rig is hidden. A later change that looked at the main frame alone would have passed every fast test, and sent a picture of the password box.

## What changed

- `test/fake-chrome.ts`: the fake now answers for every frame, and for the main frame alone if `allFrames` is not asked for, as Chrome does. `inFrames` says what is inside a frame, by its address.
- `test/worker.test.ts`: one new test. A page with a sign-in frame is pictured while no box is on show. Once the box is on show there is no picture, and the gap says "not-pictured".
- `scripts/rig.ts` and `scripts/browser.ts`: a new page, `club.example`, with a visible frame from another site, and one check on a real minute. Neither address keeps the page out, so only the look inside the frame can.

## Proof (PROVEN by running, Chromium 151, made-up pages)

The code was broken in two ways, one at a time, then put back.

**Break 1:** `judge` asks `main.password` only. **Break 2:** `allFrames: true` taken out. Both gave the same result:

```
 FAIL  extension/test/worker.test.ts > leaves out an ordinary page with a password box on show in a frame from another site
AssertionError: expected [ { …(7) }, { …(7) } ] to have a length of 1 but got 2
      Tests  1 failed | 29 passed (30)

FAIL  a page with a password box on show in a frame from another site is not pictured: Error: found [1,[]], wanted [0,["not-pictured"]]
```

The other 29 tests passed with the code broken. In real Chromium a minute with a picture was sent.

**Code put back** (compared with the base: the same):

```
      Tests  30 passed (30)
PASS  a page with a password box on show in a frame from another site is not pictured
```

- Type check of the extension, tests and scripts included: ok.
- All extension tests: 73 passed (72 before).
- The whole of `browser.ts`, code intact:

```
Chromium 151.0.7922.34
PASS  opens the setup page by itself when first installed
PASS  joins through the setup page
PASS  pictures arrive a minute apart with the worker stopped between each: 60.0, 60.0, 60.0 seconds apart, stopped 3 times
PASS  a document with a hidden sign-in frame is pictured, with no query sent: 186393 bytes, small copy 10140
PASS  with seven windows on show, only the two that may be are pictured
PASS  nothing sent names a page that was left out
PASS  a window behind the others is not pictured
PASS  a page with a password box on show in a frame from another site is not pictured
PASS  a help site alone is a gap like any other
PASS  a help tab shown for a moment while the picture is taken is not in it: tried 2 times, kept neither
PASS  with the server gone, a minute waits on the laptop
PASS  and so does a gap for a help site, which nothing held on the laptop names
PASS  and the child can still see it
PASS  within seconds, if home takes the question and never answers
PASS  after a browser restart it is still joined and the timer runs by itself
PASS  after moving to a new version it is still joined, runs by itself and sends what was waiting
PASS  the child sees their day: pictures, gaps and the notice
PASS  a tap opens a picture, and an arrow moves on, to gaps as well
PASS  the real database passes the same checks as the stand-in: 14 checks
PASS  the real database opens what version 0.1.0 left
PASS  after an undo, the real database still opens when a newer version has added to it
PASS  no notes of trouble but the one that was made to happen, and none on the server
All passed
```

- The patch applies to a fresh clone of the base and gives the same files.

The older checks in `browser.ts` were not run against the broken code.

## Risks

None to the product. `browser.ts` takes about half a minute longer.

Still not tested, and not part of this item: a video playing inside a frame, and a frame Chrome gives no answer for.

## May clash with

On 22 December, each of the other saved patches that touch these four files (E3, E6, E12, M1, RT11, RT14, RT16, RT18, RT22) applied on top of this one in a dry run, one at a time. They were not run together. Any patch that changes `executeScript` in the fake, or `lookAt` in `page.ts`, should run this test again.
