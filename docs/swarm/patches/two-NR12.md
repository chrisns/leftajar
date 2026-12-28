# NR12. A note and an unsent minute could land on the same minute

## What was wrong

When home says the laptop's clock was ahead, `checkIn()` (`extension/src/enforce/link.ts`) laid the notes and the unsent minutes back separately with `notAfter()`. Each list took the last free minute before now, so two real minutes became one. Home and the laptop both count one minute once, so about a minute was lost, in the child's favour.

## The change

`link.ts` only, three lines: one call to `notAfter()` over both lists, then split again (a note has `ms`, an unsent minute has `seconds`). `rules` is unchanged. One test with two cases in `extension/test/enforce/mended.test.ts`. NE1 ("do it with NE1") is test only.

## Changed by the second look

- The two type imports are gone. TypeScript works the types out by itself, and the clash with RT13 went with them.
- The unsent minute in the first case is now 17:59, before the note at 18:00. It was 18:01, after it, which does not happen.
- The test sits before the last few tests, not at the end of the file, where it clashed with RT6.

## Proof

PROVEN by running on a fresh copy of the base, with a pretend Chrome and the real server code. Not run on a Chromebook.

With the test but the old `link.ts`:

```
× one unsent minute and one note, both dated wrong: both reach home
× one unsent minute and one note, only the note dated wrong: both reach home
AssertionError: expected 60 to be 120   (both cases)
Tests  2 failed | 33 skipped (35)
```

With the whole patch:

```
extension and rules: Test Files 16 passed (16), Tests 320 passed (320)
node scripts/typecheck.mjs: every package ok
```

## Limits

- Not mended here: a minute home already has is not in either list, so a moved minute can still land on it and be counted once. It was so before.
- A note and an unsent minute with the same wrong time and kind move to the same minute, as two entries within one list already did. The worker joins such a pair while the first is still unsent.
- The test sets the stored clock and minutes by hand rather than playing them.

## May clash with

None found. Every other patch in this folder that touches either file was tried on top of this one, those two files only, as text: NE1, NE4, NE6, NE10, NE15, NE17, NR3, NR5, NR11, RT6, RT13, RT18, RT21, RT24, T13_2, T15_1, T17_2, TU6. All went on. Their tests were not run together. The NR12 row in `two-RT13.md` is out of date: nothing needs joining by hand.
