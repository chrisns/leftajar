# two-RT14: what redteam/14.md still needed

23 December 2026. Base: `factory/two/base`. Patch: `two-RT14.patch` (four files, 11 lines in and 2 out). Checked and corrected by a second agent the same day. Nothing was tried on a laptop or in the VM.

## What was wrong

| Gap | Change |
|---|---|
| When pictures fail, the child's sign may be the only warning anybody sees, and it did not say they could mention it (14.md row 6, patch B) | The sign now ends "You can tell a grown-up." |
| A comment promised a 60 day warning about term dates that does not exist (row 10) | Sentence deleted from `contract/src/rules.ts` |
| Nothing told a parent to list the homework sites or add the days off before relying on limits (row 10, missed 1) | A short 0.2 section in `INSTALL.md` |

## What the second agent corrected

Both faults were in the `INSTALL.md` words. The code was right.

| It said | Why that was wrong | Now |
|---|---|---|
| Add "every site a teacher uses" as **Homework** | A teacher may use YouTube. As **Homework** all of it would be free, and stay open after fun shuts (`kindWords` in `parent/src/say.ts`, by reading). It also undid T19.1, which puts YouTube on the fun list | Only sites that are only for school. YouTube is named as one to leave out |
| "Do both once" | Days off are typed as dates, so next year's are missing | "Again each school year". "Then save" added too, and training days |

## Not built, because it has an item or was not recommended

| 14.md | Where it is |
|---|---|
| Patch A, old questions lapse | NE5, `two-NE5.patch` |
| The line in the child's list | T13.1, and `two-T13_2.patch` has the words for this tree |
| Weekly look, with a name on each week | T23.3, in the patch queue |
| One outside check | T23.4 |
| A name for each parent | `two-RT8.patch` |
| Child's "someone was horrible" | T9.3 |
| "For school" choice (missed 1) | The patch queue and T21.1. The default is left alone, and 14.md's advice to choose "Uses fun time" is not written down: context will decide what is school work |
| Patch C, "Nobody had opened this since" | Judged optional. Not built |
| Certificate look, 60 day measurements | TEST-PLAN RH3 and U rows |

## Proof, on fresh clones of the base

**Before,** new check with the old words (`npx vitest run extension/test/worker.test.ts --maxWorkers=1`):

```
   x reports failure on ordinary pages after ten minutes, and gives up on a stuck picture
Expected: /not your fault\. You can tell a grown-up\.$/
Received: "Pictures are not working. It is not your fault."
      Tests  1 failed | 28 passed (29)
```

**After,** `vitest run extension/test contract/test`:

```
 Test Files  16 passed (16)
      Tests  194 passed (194)
```

`npm run typecheck -- extension contract`: all four tsconfig files ok.

The patch goes on with `patch -p1` and changes only its four files. The INSTALL.md text has no test. Its button and heading names were read from `parent/src`.

## Risks

- Low. The sign's words show only when somebody points at it. Whether ChromeOS shows the longer tooltip whole is a GUESS.
- A site that is partly for school and partly for fun is on neither side of the INSTALL.md advice. Leaving it off the list is the safe answer until context decides.

## Clashes, tried on top of this patch (matching lines only)

| Patch | Result |
|---|---|
| `one-RT14` | Same sign and test change. Apply once |
| `two-RT20` | Refused in `sign.ts` and `worker.test.ts`. Take RT20's sign: it keeps the ending, so this patch's check still holds. Keep that check |
| `two-RT13`, `two-RT21` | One piece each refused in `INSTALL.md`, same place. Keep both texts |
| `two-RT6` | Goes on, but both add a section about the first limits. Move the two bullets here into its "The day the limits start" and drop this heading |
| `two-RT15`, `RT16`, `RT17`, `RT24`, `NP1`, `T19_1`, `NE5` | Nothing refused |
