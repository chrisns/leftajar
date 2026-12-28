# NF4: some word list entries could never match

Built. Base: factory/two/base. Patch: two-NF4.patch (find/src/text.ts, find/test/find.test.ts).

## What was wrong
The message text was tidied (apostrophes, punctuation, short forms, letters spelled out). A list entry was only lower-cased and had apostrophes removed. So "you're ugly", "ur mum", "go away!" or "shut-up" did not match even their own words, with no error.

## Cure
`wantedWords()` puts each entry through the same `tokens()` as the text and takes the first spelling of each word (no letter-for-symbol guesses, so entries do not widen that way). A "*" on its own is still any one word.

## Proof (PROVEN by running)
Before (new test, old code):
```
FAIL  find/test/find.test.ts > marks only point > every entry in the parents' list matches its own words, apostrophes, short forms and punctuation and all
AssertionError: expected [ 'you\'re ugly', 'ur mum', …(9) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "you're ugly",
+   "ur mum",
+   "i'm watching you",
+   "go away!",
+   "shut-up",
+   "u r a loser",
+   "k.y.s",
+   "i h8 u",
+   "r u ok?",
+   "! go away",
+   "* , ur dad",
+ ]

 ❯ find/test/find.test.ts:113:95


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 37 passed (38)
   Duration  937ms (tests 50%, transform 31%, import 18%, worker 1%)
```
After:
```
 Test Files  1 passed (1)
      Tests  38 passed (38)
find/tsconfig.json: ok
find/tsconfig.tools.json: ok
EXIT 0
```
All find/ tests:
```
 Test Files  4 passed (4)
      Tests  49 passed (49)
EXIT 0
```
The word list counts pinned in the tests did not move, and no suggested entry (find/src/word-list.ts) has a short form, spelled-out letters or punctuation other than a lone "*", so none behaves differently. The patch applies to a fresh clone.

## Risks
- A short form in an entry now means the long form: "ur mum" also matches "your mum" (wanted). A bare "u" or "r" entry would match "you" or "are".
- "youre ugly" and "you are ugly" both listed give two marks on one message.
- "u r a loser" is treated as spelled-out letters, as in the text, so it does not match "you are a loser".
- An entry with no letters or numbers (an emoji, "!") still never matches, and still says nothing. Not fixed here.
- A "*" inside a word ("f*ck") is not a wildcard: it matches that text or "f ck", not the plain spelling.

## May clash with
- two-RT7.patch: dry run on top of this patch applies cleanly (not test-run together).
- NF5 and NF6 are likely to add tests to find.test.ts. tune/11 (and 11b) touch find/src near the listedWords import.
