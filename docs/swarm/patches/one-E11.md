# E11. A clock corrected forwards is recorded as days of "not in use"

22 December 2026. Base: the base. Patch: `one-E11.patch` (apply from the top of the 0.1 tree with `patch -p1`).

**One thing to decide before this goes in.** The six hours come from `FIX-QUEUE.md`, and they change every ordinary night, not only a wrong clock. See "The cost".

## What was wrong

A clock that jumps forward looks just like sleep: no sign of life, then a later time. `explain()` in `extension/src/gaps.ts` called the whole jump `not-in-use`, however long. The limit `longestGapMs` was only used for joining gaps together. The base did not have a cure, and no row in `TUNE-QUEUE.md` closes E11.

## The cure

`explain()` now cuts each `not-in-use` gap to its first six hours and says nothing for the rest, so the server shows "No word". `failed` gaps are not cut. Nothing new is saved, so there is no migration.

Changed: `src/gaps.ts` (one statement), one new test in `test/worker.test.ts`, one changed number in `test/minutes.test.ts`.

## Proof before (new test, untouched source)

```
× calls no more than six hours of a jump not in use, since it may be the clock put right
AssertionError: expected 259142000 to be 21600000     (72 hours, not 6)
Tests  1 failed | 29 skipped (30)
```

## Proof after

With the cure in, one old test failed, as expected:

```
× throws away a picture taken after the lid was opened again
AssertionError: expected [ 'not-in-use 360' ] to deeply equal [ 'not-in-use 540' ]
```

It is a nine hour sleep. I changed its number to 360 on purpose. Then:

```
npx vitest run extension --maxWorkers=1
Test Files  5 passed (5)
     Tests  73 passed (73)
npm run typecheck: every package ok
```

The patch applies to a fresh clone of the base and gives the same files.

## The cost

A night of ten hours with the lid shut, with home in reach, in a throwaway test with the same six hour limit:

```
before: one gap, not in use, 10 hours
after:  [ 'not-in-use 0.0h to 6.0h' ]    the other 4 hours show as "No word"
```

The queue's Risk line says this only of a weekend. In fact it is any sleep over six hours, so most nights. "No word" tells the parent "The laptop was off, away from the internet, or not running Leftajar", which is less true than "shut".

**My view: 24 hours is the better number.** By reading, ordinary nights would stay true and a wrong clock could claim one day at most. I did not run it. I kept six because the queue asks for it and `redteam/19.md` repeats it. To change it, give `explain()` its own limit (`longestGapMs` also limits joining), put 540 back in `minutes.test.ts`, and change the length in the new test.

## With RT19 (fix J1)

RT19 says nothing about a jump while home is out of reach. I tried its unfinished copy, **without** this patch:

| Case | Base | RT19 alone |
|---|---|---|
| Offline, 3 days slow, put right | 72 h "not in use" | Cured |
| Home knew it was slow, put right online | 72 h | Cured |
| Jump of 3 days just after home answered | 72 h | **Still 72 h** |

So this patch still earns its place, but only for the last case, which should be rare. If a parent would rather not pay that cost, and 24 hours is not wanted, leaving E11 out once RT19 is in is reasonable. Both together: 81 tests pass.

## Risks

- The six hours claimed after a jump can still be false, and can still lie over real pictures. This makes the fault smaller. It does not remove it.
- The server joins neighbouring gaps with the same reason, so locked minutes before or after a cut gap can show as more than six hours.
- Tested with the stand-in for Chrome only. Not run in real Chrome or on a laptop.

## May clash with

- Dry runs apply cleanly to the working copies of M1, RT19, E2, E6, E8, E9, E10, E12, RT11, RT14, RT16, RT18, RT22 and S1 as they stood. Some were unfinished.
- `extension/README.md`, "Missed time", needs one more sentence: "No more than six hours of it: after that we say nothing." I left it out of the patch because M1 changes the next lines.
- 0.2 (`trial/`) is **not** changed here.
