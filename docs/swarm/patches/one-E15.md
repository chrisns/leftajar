# E15. The setup page no longer waits on settings it does not need

**Short answer.** Real, and cured with one changed line in `extension/src/setup.ts` and a new test file. The base did not have it. No row in TUNE-QUEUE.md mentions this page, so the cure is the one in FIX-QUEUE.md.

## What was wrong

The setup page read what was saved, then asked Chrome for the managed settings until it got an answer, and only then drew anything. If Chrome never answered, a laptop that had already joined showed "One moment" for ever. It never used those settings: only the join form does.

Now a joined laptop skips the wait. A laptop that has not joined, or that the server no longer knows, still waits. That is on purpose: guessing would offer an address box on a laptop that has an address set.

## Proof

**The new test, before the change.** PROVEN by running:

```
× says a laptop has joined even if Chrome never answers about the managed settings
- This laptop has joined. It belongs to Robin.
+ Set up Leftajar
+ One moment. Chrome is getting this laptop's settings, which can take a minute when it has just started.
Tests  1 failed | 2 passed (3)
```

The two that passed guard what must not change: a laptop not joined, and one the server refused, both wait and then show the form with no address box.

**After:** `Tests  3 passed (3)`. All extension tests: `Test Files  6 passed (6)`, `Tests  75 passed (75)`. Type check: every package ok.

**In real Chromium.** The built extension joined a test receiver, then the page was opened with `storage.managed.get` replaced by a call that never answers. After 8 seconds:

```
before: "Set up Leftajar  One moment. Chrome is getting this laptop's settings, ..."
after:  "Set up Leftajar  This laptop has joined. It belongs to Juniper.  See the pictures"
```

**Patch:** applies to a fresh clone of the base with `patch -p1`, and passes `git apply --check`.

## Not done

- The full seven-minute browser run was not repeated. The short run above covers joining and the joined page.
- Not run on a Chromebook. The silent Chrome is made by hand here.

## Risks

- Very low. If the saved state cannot be read, the page behaves as before.
- The test uses a tiny hand-made page, because the project has no page library for tests. If `setup.ts` starts using something new, the test throws until that is added.

## What it may clash with

- No other patch saved when I looked changes `setup.ts`. `one-RT15.patch` only names it in a list of files to check for wording, and no wording changed.
- `one-E14.patch` opens this page from Options, usually on a joined laptop, so the two go well together.
- `setup.test.ts` is a new file. Another patch adding one of the same name would clash.
