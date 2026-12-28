# T3.3: index the saved words (patch two-T3_3.patch)

Against factory/two/base. Patch queue row T3.3. It closes no FIX-QUEUE item.

## What was wrong
The list of words waiting to go home (up to 1,000 pages) had no index, so addWords, nextWords, loseMinute, settle and forgetOthers each read all of it into memory. Base had no T3.3 yet.

## The change
- shelf-database.ts: a **third** upgrade step adds indexes next, order and minuteId. Cursors and key reads replace the whole-list reads.
- Not the in-place edit of step 2 that tune/3.md sketches. A profile already at version 2 would then never get the indexes, and words calls fail (PROVEN: indexes moved into step 2 in a throwaway clone, checkOldWords said "NotFoundError: The specified index was not found"). Overflow and settle use the same index, so would fail too (GUESS, from the code). A third step costs the same, so there is no timing condition and nothing to wipe.
- Fitted by hand, not copied. nextWords(…, 0) now gives nothing (the sketch gave one).
- "Full" is now counted after the write. It differs from before only if one call brings over 1,000 pages or repeats an id. It now matches the stand-in.
- Tests: new test/database-spec.ts, run by scripts/browser.ts; two order and full-list checks in shelf-spec.ts (17 to 19).

## Proof (headless Chromium)
Before (tests in, source unchanged):

    PASS checkShelf 19
    FAIL checkWordsReads page.evaluate: Error: times the whole list was read: found 5, wanted 0
    PASS checkOldWords

After:

    PASS checkShelf 19
    PASS checkWordsReads
    PASS checkOldWords

The shelf-spec and old-list checks pass both ways: they guard behaviour, they are not the red test. They were not mutation-tested.

Time, 1,000 pages of 10 KB (one run each, on a busy computer, so rough): filling 16.7 s before, 5.5 s after; twenty "next eight" 805 ms before, 21 ms after. Memory (the other half of M4.4) was not measured.

npm run typecheck: all ok. vitest run extension: 11 files, 145 tests passed.

## Full browser.ts
Three runs with the change (queued behind many other jobs):

1. 3 failed: the two first timed minutes, and "all sent" after a version change. The words and database checks passed.
2. 6 failed, different ones ("a minute arrives" never happened, "not-in-use"), then the test receiver crashed with EADDRINUSE.
3. **All passed**, 19 database checks and both new ones.

Run 1 also passed "no notes of trouble, and none on the server", so the extension recorded nothing wrong. Run 2 crashed before that check. No other item's logs show the same three messages.

Base, one run: all passed. My reading of runs 1 and 2 is a busy or idle computer (GUESS: a different set failed each time, and run 3 is the same code). Not proven. None of it is in the VM or on a Chromebook.

## Risks
- An extension rolled back to a build with two steps cannot open a version 3 database (DOCUMENTED: a lower version gives VersionError, https://www.w3.org/TR/IndexedDB/#open-a-database, read from memory on 23 December 2026, not fetched). Same for any upgrade step; never roll back past this once it has run on a laptop (ship a higher version instead).
- The stored-version test files are all database version 1.
- nextWords still walks every row ahead of a match, so words of minutes not yet sent are passed over one by one. The 21 ms is the best case (nothing waiting).

## Clashes
Every patch touching one of my five files was tried with git apply --check on base and on base plus this one.
- **two-RT19 only**: applies on base, not after this (shelf-database.ts imports, parts.test.ts count). By hand: keep the index line for words inside its new #drop, drop wordsOrder from its import, and add its parts.test checks to 19.
- Apply both before and after: one-P13, one-T12_3, two-NP13, two-RT16, two-RT17, two-RT18. two-RT3 also applies on top.
- The other hits (late-TODAY, late-TS3, late-TS4, one-E14, E16, E17, E3, RT16, RT17, RT18, RT23, T1_1, T12_4, TU4, TU5) do not apply to base either.
- Any other patch that adds an upgrade step: the steps must stay in the order they shipped.
