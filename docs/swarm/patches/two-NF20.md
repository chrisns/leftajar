# NF20: the warnings for folded and removed messages are now checked

## What was wrong
`find/src/look.ts` (aboutMessages) adds "Some were folded away in N picture(s)" and "N message(s) no longer on the page" to the messages row in "What to look at". No test read either sentence, so either could be deleted unnoticed. The base did not have a test.

## Change
One test in `find/test/find.test.ts`, expecting the whole sentence with one folded picture and one removed message. No product code changed.

## Proof (all runs made here)
The product code is right today, so the test was proved by breaking the code, one line at a time, then putting it back (`look.ts` is identical to the base).

With the test, code untouched:
```
Tests  38 passed (38)
exit 0
```
"Folded away" line removed:
```
Expected: "2 messages on “Rivers project”. Some were folded away in 1 picture. 1 message no longer on the page. Names shown: Linden Example and Nell Example"
Received: "2 messages on “Rivers project”. 1 message no longer on the page. Names shown: Linden Example and Nell Example"
      Tests  1 failed | 37 passed (38)
exit 1
```
"No longer on the page" line removed:
```
Expected: "2 messages on “Rivers project”. Some were folded away in 1 picture. 1 message no longer on the page. Names shown: Linden Example and Nell Example"
Received: "2 messages on “Rivers project”. Some were folded away in 1 picture. Names shown: Linden Example and Nell Example"
      Tests  1 failed | 37 passed (38)
exit 1
```
Type check, `node scripts/typecheck.mjs find` (source, and tests with the tools config):
```
find/tsconfig.json: ok
find/tsconfig.tools.json: ok
exit 0
```

All of find's tests:
```
Tests  49 passed (49)
exit 0
```
The patch applies to a fresh clone of the base with `patch -p1`.

## Risks
None to the product: tests only. Rewording the sentence will need this expectation updated.

## May clash with
Many patches edit `find/test/find.test.ts`: NF1, NF2, NF3, NF4, NF6, NF7, NF8, NF9, NF11, NF12, NF13, NF14, NF16, NF21, RT7 and T14_2. This one only adds four lines in "messages", so any clash should be easy to settle. NF1, NF12, NF14 and T14_2 also edit `find/src/look.ts`: if they reword or reorder the row, update the expected sentence.

## Noticed, not changed
"Cut short" also covers more messages than the copy limit (`find/src/in-docs.ts` line 44), so the row then says "Some were folded away" although nothing was folded (PROVEN by reading, not run). It does not add "so look at them". This item is tests only, so I left it.
