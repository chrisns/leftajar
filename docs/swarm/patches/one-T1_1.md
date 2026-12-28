# T1.1: room for 600 million characters waiting

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-T1_1.patch`, applied inside `leftajar/` with `patch -p1`.

## Use RT18 instead, if RT18 goes in

**`one-RT18.patch` already contains this change and does more:** 4,000 pictures as well as 600 million characters. Apply one or the other, never both. This patch is the smaller one, for the case where RT18 is held back. This row's test also passes on RT18's numbers (run here), so nothing in T1.1 is lost by choosing RT18.

T1.1 alone is not a full cure for a heavy week: at five hours a day the 3,000 picture limit ends it at 5 days.

## What was wrong

The laptop keeps its pictures while it cannot reach home. It dropped the oldest once 300 million characters were waiting. With big pictures that came before the week was up. The base still had 300. The comment beside it, "about three weeks of use", was wrong too.

## What changed

- `extension/src/shelf.ts`: 300 to 600 million, and a true comment.
- `extension/README.md`: 300 MB to 600 MB.
- `extension/test/parts.test.ts`: one new test, using the real limits and the real dropping rule.

## Proof (PROVEN by running, made-up entries, not real pictures)

The numbers are minutes lost, two pictures each. "week" is 840 minutes: two hours a day at 190 KB. "heavy" is 1,500 minutes: five days of five hours at 140 KB.

Before, with the test in and the code not changed:

```
× has room for a week away, and for five heavy days
AssertionError: expected { week: 259, heavy: 697 } to deeply equal { week: +0, heavy: +0 }
     Tests  1 failed | 5 passed (6)
```

The heavy case kept 803 of its minutes, which is 2.7 days: the figure in the queue.

After:

```
parts.test.ts            Tests  6 passed (6)
all of extension/test    Tests  73 passed (73)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
```

The patch goes on to a fresh clone and gives the same files.

**Not proven:** the real browser database holding 600 million characters, picture sizes on a real Chromebook, and how long catching up takes. No browser was run.

## Risks

- Up to about 600 MB on the laptop for each child's account on it. `INSTALL.md` already asks for well over 2 GB free, and `unlimitedStorage` is already in the manifest.
- A laptop must have this before the trip. It cannot fetch it away from home.
- Above about 260 KB a picture, even two hours a day with two windows no longer fits a week. Measure real sizes (`tune/1.md` 5C).

## What it may clash with

Dry runs of every other `one-*.patch` there at the time, on top of this one:

- **one-RT18:** the same line in `shelf.ts` and in the README. Keep RT18's.
- **one-TU4:** the same README line, with more words after it. Take TU4's line and change its 300 MB to 600 MB. Its change to `shelf.ts` goes on.
- **one-M1:** one piece in `extension/README.md`, only because the lines are close. Keep both sets of words.
- `leftajar-next/trial` needs the same number. Not touched here.
