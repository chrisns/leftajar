# E12. Joining as another child during a minute left the first child's picture on the laptop

**Short answer.** Fixed with one line in `extension/src/worker.ts`. The base did not have it. No row in TUNE-QUEUE.md closes this item.

## What was wrong

A picture for child A was being taken when a parent joined the laptop to child B. Joining cleared A's things, then the picture finished and was saved under A. It was never sent, and stayed until the kept days ran out or somebody joined again. If the picture failed instead, A's gap was still open, so B's next failure grew from it: B's record began before B had joined.

This needs a laptop whose place a parent has removed (joining is refused otherwise) and a join within the few seconds a picture takes. So it is rare.

## The change

When the laptop gets a new place, the minute under way is given up. The worker already knows how to throw away a minute it gave up on, so nothing else was needed.

The queue suggested comparing `deviceId` just before saving. This is better for one reason: with that check, B's first minute would still be skipped, because A's would still count as "under way". Now B's first minute is taken at once.

Joining again for the same place changes nothing: its minute under way is kept.

## Proof (PROVEN by running, with the stand-in Chrome)

One new test in `worker.test.ts`, run two ways: A's picture works, and A's picture fails.

Before:

```
× keeps nothing of a minute under way when the laptop joins as another child, if its picture works
  expected [ 'laptop-1' ] to deeply equal []
× keeps nothing of a minute under way when the laptop joins as another child, if its picture fails
  expected 1796749381000 to be 1796749391000      (B's gap starts 10 seconds before B joined)
Tests  2 failed | 29 passed (31)
```

After:

```
worker.test.ts          Tests  31 passed (31)
all of extension/test   Test Files  5 passed (5)   Tests  74 passed (74)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
```

The patch applies to a fresh clone of the base with `git apply --check` and `patch -p1`, and gives the same files as my clone.

## Risks and what is left

- **The same child, given a new place:** the one minute under way is dropped, with no gap to say so. Before, it was stranded and never sent, so the parent loses nothing they had.
- **Not closed:** if the join lands in the short time before the picture starts, while an earlier missed minute is being noted, one of A's gaps can still get through. It holds times and a reason, never a page or a picture. Normally this lasts milliseconds, or some seconds if the laptop's database is broken. By reading, not run. Not worth more code.

## May clash with

I put this patch on top of each saved patch that touches the same two files, one at a time:

```
E6: clean
M1: clean
RT11: clean
RT14: clean
RT16: clean
RT18: clean
RT20: clean
```

With M1, RT20 and RT11 all on one clone with this one, all of `extension/test` passed (84 tests in 6 files). M1 also relies on `picturing`: its count of silent ticks is then reset by B's first minute, not by A's.
