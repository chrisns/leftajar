# T2.1: the time counter stops searching pages while a child is active

23 December 2026. Built on factory/two/base, which did not have it. From tune/2.md patch 1. No other patch queue or FIX-QUEUE item closes with it. Checked and corrected by a second agent the same day: the code is unchanged, the unit test is new.

## What was wrong
`lookInside` in `extension/src/enforce/look.ts` walked every element of a page, looking for hidden parts that might hold a moving video. It did this in every looked-at tab, even while the child was using the laptop, when the answer changes no minutes. PROVEN: the new test sees both tabs searched on the old code. The cost on a child's laptop has not been measured by anybody.

## The change
A page is searched only when Chrome says idle, the tab is in front and it cannot be heard. The quick questions (hidden, ordinary video moving, floating, controller) are still asked every time, and the search stops once the answer is known. The pictures' own search (`page.ts`) is untouched.

## Proof
**Unit test** (`counting.test.ts`). The first version read only the argument sent to the page, so it passed even if the page ignored it. The new one runs the real `lookInside` against a small stand-in page with a silent video in its closed part, and checks who was asked, who was searched and the minutes counted. All seen to fail:

| Code | Result |
|---|---|
| The patch | 15 passed |
| Old code | new test fails: both tabs searched while active |
| `deep` always false | fails: the video is no longer counted |
| Without `idle`, without `inFront`, without `!audible` | fails, each |
| The page ignores `deep` | fails |
| No early stop once a video is found | fails |

The early stop for a controller has no test of its own.

**Chromium 151.0.7922.34** (`enforce-browser.ts`), the new line:

    the patch:         PASS  the stream moving inside a closed part of the page: counted: 10 s
    deep = false:      FAIL  ... 0 s, wanted about 12

**Fresh clone:** extension tests 146 passed (11 files), type check ok, whole browser run "All passed" (28 checks). After the browser run only two `let` lines in the unit test changed, for the type check. The tests and type check were run again after that.

## Risks
- A silent video inside a hidden part of a page: with a child active, the tab is no longer marked busy. Counting is the same (a page on show is in use anyway). After two untouched minutes it is found again. The next call home may not be held open, so a parent's "stop" may be up to about 30 seconds late, once.
- A cover's "pause" runs only on a busy tab. It never reached videos inside hidden parts, so nothing is lost there.
- Speed gain is by reading only. Measure with tune/2.md test 1.

## Joining
Each patch that touches the same three files was applied after this one, alone. Text only, tests not run on the joins.

| Patch | By hand |
|---|---|
| NE12 | `look.ts`. Its `inFrames()` must take and pass on `args: [deep]`. Without that no page is ever searched and silent hidden videos go uncounted. The new unit test is written to catch it |
| NE3 | `look.ts`, one piece: keep its `judgeTab` line and this patch's `deep` |
| RT23 | `look.ts`, `lookInside`: `deep` goes in, `boxed` comes out. Its box check does not need the search |
| RT21 | `counting.test.ts`, the import line only |

Go on cleanly: NE2, NE19, NE20, NE21, NE24, NE27, RT2, RT7, RT13, T13_2, T17_2, TU1, TU8, NE9, NE23, NR1, NR4, RT6, RT24, T16_1, T20_2, TU2. T3.2 comes after this, and only if measuring M5.4 fails.
