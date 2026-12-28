# one-RT14: the sign says the child can tell somebody

22 December 2026. From `redteam/14.md`, "a parent forgets Leftajar exists for two months". One sentence in `extension/src/sign.ts` and one check in an existing test. Nothing was tried on a laptop or in the VM.

## What was wrong

When pictures fail, the parent's red line is on a page nobody is opening. The child's sign is then the only warning anybody sees, and it did not say they could mention it.

| | The sign, when pictures fail |
|---|---|
| Before | Pictures are not working. It is not your fault. |
| After | Pictures are not working. It is not your fault. You can tell a grown-up. |

The words are the judge's, an offer and not a duty. The same sign shows when home no longer knows the laptop, and the new sentence is right there too.

## Everything else in 14.md

Only the judged version counts, where it and the first draft differ.

| Item | Answer |
|---|---|
| Patch B, the line in the child's list | **T13.1** has it, in shorter words. Not built twice. It is not in the base yet, so T13.1 must still go in |
| Patch C, "Nobody had opened this page since..." | Judged "accept for 0.1", optional. Not built |
| A weekly look, with a name on each week | **T23.3**, with its paragraph in the tuning queue. Not in the base yet |
| One outside check that home answers | **T23.4**, on the server, if a parent says yes |
| A name for each parent | Already in `one-RT8.patch` |
| Look at the certificate before it runs out | `TEST-PLAN.md` RH3 |
| Patch A, old questions lapse. "For school". Holidays | 0.2. NE5, and the tuning queue |
| A child's "someone was horrible" | 0.3. T9.3 |
| The 60 day tests | Measurements, not changes: `TEST-PLAN.md` U18 |

So no INSTALL.md change was left to make.

## Proof

**Before,** with the new check and the old words (`npx vitest run extension/test/worker.test.ts --maxWorkers=1`):

```
   × reports failure on ordinary pages after ten minutes, and gives up on a stuck picture 8ms
- Expected:
/not your fault\. You can tell a grown-up\.$/
+ Received:
"Pictures are not working. It is not your fault."
      Tests  1 failed | 28 passed (29)
```

**After,** all the extension's tests, then its types:

```
 Test Files  5 passed (5)
      Tests  72 passed (72)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
```

**On a fresh clone of the base,** `patch -p1` went on with no refusal and gave the same files.

## Risks

- **Low.** The words show only when somebody points at the sign. A child who sees the "!" and never points at it learns nothing new. A tooltip on a touch screen is hard to get at.
- Whether ChromeOS shows the longer tooltip whole is a GUESS. Look once in the VM.

## What it may clash with

- `one-RT11.patch`, the only other saved patch that touched these two files when I looked: this one goes on after it, no refusal.
- **`redteam/20.md`** wants the first part to say "Leftajar has a problem. Pictures may still be taken. It is not your fault." If that goes in, keep "You can tell a grown-up." at the end. The check looks only at the ending, so it still passes.
- **`redteam/17.md` fix 4** gives a forgotten laptop its own words, ending "A grown-up can click here." That is better for that case, and leaves this one alone.
- **`leftajar-next/trial`** has the same line and needs the same change, as `14.md` says.
