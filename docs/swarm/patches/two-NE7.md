# NE7: a fault in the rules silenced an open game

**Status: built.** The base did not have it. Patch: `two-NE7.patch`, against `factory/two/base`. It applies cleanly to a fresh clone, and the result matches the tested copy.

## What was wrong

When the rules cannot be used, the worker sends each fun page a cover marked as our own fault. A page still inside its time rightly ignores it. The worker had already muted the tab and paused its videos, and did so again at later looks. Nothing was said to the child.

Also found: news ("Alex said yes") sent with such an order was marked as said, though the page had ignored all of it.

## The change

- `page/main.ts`: the page now answers whether it did as it was told. "No" means it is still inside its time.
- `deliver.ts`, for a fault only: silence the tab after the page says it is covered. If the page says no, leave it playing, give back any sound we took, and tell it again at the next look. If it does not answer, leave its sound alone.
- Every other reason (no time left, stopped, closed) still silences first, as before. This differs from the queue's wording, which would wait for the page's answer every time. The result is the same and a stop is not made slower by a page that hangs.

## Proof

| Test in `shutting.test.ts` | Before | After |
|---|---|---|
| 50 minutes left, rules break: plays on, silenced only after the deadline | `7 min: expected [ true, false ] to deeply equal [ false, true ]` (muted, playing) | pass |
| News is not marked said while the page ignores the order | `expected true to be false` | pass |
| A page that never answers: silenced at no time left, not for a fault | `a fault: expected [ true, false ] to deeply equal [ false, true ]` | pass |

The news test's setup was corrected after that first run: opening the page had reset its deadline. So its "before" failure is weaker evidence than the other two. It was not run again against the old code.

After, all of `extension/test/enforce`: `Test Files 6 passed (6)`, `Tests 81 passed (81)`. Type check: all 15 projects ok.

Real Chromium, `extension/scripts/mended-browser.ts`, with one new check: the rules broken for at least 25 seconds under a playing page.

```
PASS  the rules break: a page inside its time keeps playing with its sound on
All passed
```

The other six checks in that script passed too. **Not done:** the same browser check against the old code. I stopped it before it could run. The stand-in Chrome shows the old fault. The browser has only shown the cure.

Evidence: PROVEN in the stand-in Chrome and, for playing on, in Chromium. Silence at the deadline during a fault is proven only in the stand-in. Never tried on a Chromebook.

## Risks

- During a fault, a page that hangs keeps its sound until it answers. It still has its own deadline.
- During a fault, a page inside its time gets one extra small message at each look.
- A `data:` page, which cannot hold our script, is still moved away during a fault, as before.
- The child is still not told of the fault until the page's time ends. That is what the README promises.
- The browser check changes one line of the built worker so that it can break the rules. If that line changes, the script stops and says so.

## May clash with

Anything that edits `deliver()`, `tell()` or `silence()` (NE3, NE6, NE11, tune 16 patch 2), `hear()` in `page/main.ts`, or `FakePage` and `sendMessage` in `fake-chrome.ts`. The base already gives sound back on help sites (NE6), and that line is kept.
