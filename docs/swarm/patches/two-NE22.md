# NE22: "no script of ours in a help page" counted only drawn boxes

Tests only. The product code is not changed. Patch: `two-NE22.patch` (one file, `extension/test/parts.test.ts`). The base did not have this test.

## What was wrong
`extension/scripts/build.ts` adds `exclude_matches` for every help site to the content script. `parts.test.ts` read the built manifest but never looked at the exclusion. The browser check counts drawn boxes, and an idle `page.js` draws none, so losing the exclusion would pass.

## The fix
One new test builds the extension, reads `manifest.json` and asks which content scripts Chrome would put on three addresses for every help site (bare https, bare http, `www.` with a path). The answer must be none. Three look-alike addresses must still get `page.js`. It uses the pattern matcher already in `test/enforce/fake-chrome.ts`.

## Before and after (real output)
Code broken on purpose, one way at a time, then put back:

| Break in build.ts | Result |
|---|---|
| Exclusion taken out | 1 failed, 5 passed. 54 help addresses got a script |
| Same break, old test file | 5 passed. The gap was real |
| Bare name only (`*://domain/*`) | 1 failed, 5 passed. 18 `www.` addresses got a script |
| First site left off the list | 1 failed, 5 passed. 3 addresses got a script |
| https only | 1 failed, 5 passed. 18 http addresses got a script |
| A second content script with no exclusion | 1 failed, 5 passed. 36 addresses got a script |

The gap itself, real Chromium 151.0.7922.34 with the exclusion taken out: `https://www.childline.org.uk/ status titled | our worlds 1 | boxes drawn 0`. Zero boxes, so a box count sees nothing.

With the patch on a fresh clone of the base:

    Test Files  1 passed (1)
         Tests  6 passed (6)

Type check on the same clone: `extension/tsconfig.json: ok`, `extension/tsconfig.tools.json: ok`. The builder also ran the whole extension suite once, before the review change below: 146 passed.

## Does Chrome honour it? (PROVEN here, 23 December 2026, headless Chromium 151)
With our manifest and an empty worker, `cloudgame.example` had our isolated world with `page.js` in it; `www.childline.org.uk` and `kooth.com` had none. With the exclusion removed, both help sites had `page.js`. A throwaway probe over made-up local sites; not part of the patch.

## Found on the way, not fixed (not in this item)
With the real worker, the two help pages still get a world of ours: `page.js` is absent, but the worker injects its `lookInside` function. The call log shows `lookInside2` on `https://www.childline.org.uk/` and `https://kooth.com/a`. The source is `lookAt` in `extension/src/page.ts`, which runs `executeScript` before it judges the address, so it looks into a help page only to answer "do not picture". It returns address, visibility, "playing" and "password box", and I saw nothing keep them for a help page (read, not proven). The comment in `build.ts` ("A help page never carries a script of ours, not even an idle one") is therefore wider than the truth. A possible cure is to skip the look when the address is a help site; check what `minute.ts` needs from `hidden` and `playing` first. I did not find this in `must-fix.md` or `FIX-QUEUE.md` (searched by word, not read in full).

## Second look (another agent, 23 December 2026)
The fix stands. One change: the look-alike addresses must now *contain* `page.js`, not equal it, so a later second script for ordinary pages does not break a test about help sites. The rows for the old test file, https only and a second script are new, and every row was run again on a fresh clone. The browser result was not run again; its log was read and agrees with the notes.

## Risks
- The new test proves the manifest only. It says nothing about scripts the worker injects or registers (`mark.js` has its own exclusion, tested in `shutting.test.ts`).
- The matcher is the test fake's, not Chrome's; the real browser result above agrees with it for these cases.
- One extra build in `parts.test.ts`, under a second here.

## May clash with
Little. Tried by hunks only, not by running: in `parts.test.ts` this patch still goes on after T1_1, E14, RT16, RT18, RT19, TU4, TU5 and NP13, one at a time (TU4's own part does not go on this base alone). A second content script meant to run on help pages would fail this test, on purpose.
