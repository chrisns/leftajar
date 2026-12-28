# NC3. A yes "until" a time, though the page stays shut

**Already done in the base (0.2 and 0.3 joined). No patch: nothing needed changing.**

## What was wrong
In the older code the "until" road of a yes did not check for a closer rule. A yes for all of YouTube left Shorts shut while the child read "yes".

## What the base does now
`sayYes()` in `server/src/control/asks.ts` asks `decide()`, the same engine as the laptop, about the page the child asked for, with the new order laid on top. If the answer is still `closed` or `ask`, it refuses with "Another rule would still shut the page they asked for". The queue suggested `closest()`; this is better, as it also sees closer orders already in force.

The test is in `server/test/control/mended.test.ts`: "a yes for a while opens the page asked for, or is refused".

## Proof (PROVEN, run in a clone of the base)
1. The queue's own case (Shorts asked for, yes to youtube.com until 20:00) added for now to `asks.test.ts`, code untouched. Both files: `Tests 14 passed (14)`.
2. The check switched off with `false &&`. Both files: `Tests 2 failed | 12 passed (14)`, each with "promise resolved ... instead of rejecting":
   - `asks.test.ts`: the Shorts case
   - `mended.test.ts`: the test the base already has
3. Code and test put back. The clone is the same as the base.

The Shorts line was not kept: the base's own test already catches the fault. Type check not run, as no code changed.

## Not covered, on purpose
A closer `play` rule under a wider "homework" yes is not refused here, though "always" refuses it. By reading: a laptop offers "Ask for this site" only on a page that is `ask` or `closed` (`extension/src/enforce/cover-words.ts`), so it could only happen if the rules changed between the ask and the yes. Not worth code. A test of this was written but never ran, so this part is reading only.

## Clashes
None from this item. `tune/21a.md` rewords the message to "Another line on the list would still shut"; it must change the text here, and the "Another rule" in both `asks.test.ts` and `mended.test.ts`.
