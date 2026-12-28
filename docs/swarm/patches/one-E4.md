# E4. Undo to 0.1.0 after a later database upgrade stops every picture: already done

**No patch.** The base already has the cure and a real browser test for it. An empty `one-E4.patch` would be refused by `git apply`, so there is none. No row in TUNE-QUEUE.md closes this item. TEST-PLAN.md assumes `redteam/16.md` change 1 over the queue's own fix (listed there as not yet settled), and that is what the base has.

## What was wrong

0.1 asked for database version 1. 0.2 makes it version 2. After an undo, Chrome refused every open, so nothing was saved or sent. FIX-QUEUE.md describes that older code.

## What the base does

- `extension/src/shelf-database.ts`, `#database`: opens at its own version. Only if Chrome says `VersionError` does it open again with no number, which takes the database as it is. A new laptop never goes that way, so it cannot get an empty database.
- The rule is written beside `upgrades`, in README.md and in extension/README.md: a later version may add stores and indexes, never remove or reshape one.
- `extension/scripts/browser.ts` has the test: "after an undo, the real database still opens when a newer version has added to it".

## Proof (PROVEN by running, in the clone, Chromium 151.0.7922.34, 22 December 2026)

I ran the base's own test code by itself, not the whole seven-minute browser run. I added two more: the real 0.2 database code from `leftajar-next/trial` with five minutes waiting, and a new laptop.

As it is:

```
PASS  base's own undo test: [2,1]
PASS  real 0.2 code, then this code, then 0.2 again: {"version":2,"sent":["m1","m2","m3","m4","m5","m6"],"gaps":1,"wordsKept":1,"after":2}
PASS  a new laptop: [1,1]
```

With the `VersionError` line taken out:

```
FAIL  base's own undo test: Error: page.evaluate: VersionError: The requested version (1) is less than the existing version (2).
FAIL  real 0.2 code, then this code, then 0.2 again: Error: page.evaluate: VersionError: The requested version (1) is less than the existing version (2).
PASS  a new laptop: [1,1]
```

That also settles the queue's GUESS that Chrome refuses the lower version. "sent" here means read from the queue in order and removed, not sent to a server.

The line was put back (`cmp` says same; `diff -rq` of the clone shows nothing). Type check: all 11 projects ok. `undo.test.ts` and `release.test.ts`: 50 passed.

The base's own test saves after the upgrade and counts, but does not read a waiting minute back. My second case does, and it is not in the suite. I left `browser.ts` alone because `one-E3.patch` changes it.

The script was a throwaway and is not in the project.

## Not built, on purpose

The queue also asked for the database version in each release, and for `undo` to refuse unless forced. The base has neither. `redteam/16.md`'s judge asked only for change 1. An undo past a newer database now works, so a refusal would only slow a parent down on a bad night. What an undo from 0.2 does still cost is every limit, which is words for INSTALL.md (`redteam/16.md`, change 5), not this item.

## What is left

- **`leftajar-next/trial` does not have this cure.** Its `shelf-database.ts` still opens at version 2 only. If a later version raises it to 3, undoing to 0.2 has the same fault. `leftajar/` has the same cured file and test as the base. Carry this change over when 0.2 is merged onto 0.1, and before 0.2 is sent.
- **For 0.2 to judge (by reading, not run):** this older code does not know the `words` store. When it loses, forgets or refiles a minute, that minute's words stay behind, or stay under the old laptop's number, for a mended 0.2 to find.
- The whole undo with signed packages on ChromeOS is still V90 in TEST-PLAN.md. Not run.

## May clash with

Nothing to merge here. `one-E3.patch` changes `browser.ts`, which holds the test, and `one-RT12.patch` changes `release.ts`. Neither touches `shelf-database.ts`. Whoever merges must keep the `VersionError` line and its test.
