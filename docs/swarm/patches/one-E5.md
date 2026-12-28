# E5. When no picture can be saved, the sign still says pictures are on: already done

**No patch.** The base already has the cure, with tests for it. An empty `one-E5.patch` would be refused by `git apply`, so there is none. No row in TUNE-QUEUE.md closes this item. `leftajar/extension/src/worker.ts` has the same line.

**The 0.2/0.3 trial still has the fault** (by reading, not run). In `leftajar-next/trial/extension/src/worker.ts`, line 162 sets the count to 0 when the capture works, and the inner catch after `addMinute` ("A picture could not be saved") never adds 1. When the trial is merged with 0.1, keep the base's `oneMinute` way of counting and its full-disk test. I did not touch the trial: this job is for the base.

## What was wrong

FIX-QUEUE.md describes older code. The count of failed minutes went back to 0 because Chrome took the picture, even if saving it then failed. So the child read "Pictures are on" and the parent's alarm stayed off.

## What the base does

- `extension/src/worker.ts`, `oneMinute`: if anything fails after the picture is taken, saving included, the catch sets `worked = false`. The count then goes up by 1. It goes back to 0 only after `addMinute` succeeds.
- A minute with nothing to picture leaves `worked` empty, so the count stays as it was. That is the risk the item named.
- The item's own test is in `minutes.test.ts`: "says a full disk is no room, on the sign too". The shelf refuses pictures for 12 minutes but still takes gaps. It expects the bad sign, `picturesFailing: true` and one 12-minute `no-room` gap.

## Proof (PROVEN by running, in the clone)

I put the old fault back by changing `worked = false` to `worked ??= false`, so that a picture taken but not saved counts as worked.

| Code | Files | Result |
|---|---|---|
| Base as it is | `minutes.test.ts` | 20 passed |
| Old fault put back | `minutes.test.ts`, `worker.test.ts` | **3 failed**, 46 passed |
| Line restored | the same two | 49 passed |
| Line restored | all of `extension/test` | 5 files, 72 passed |

The failure is the one in the report:

```
FAIL extension/test/minutes.test.ts > says a full disk is no room, on the sign too
-   "Pictures are not working. It is not your fault.",
-   true,
+   "Pictures are on. Click to see them.",
+   false,
```

The other two are "keeps the true reason through twenty minutes of a broken database" and "still reports in, says pictures are failing and hears of updates when its database is broken".

Type check: all 11 projects ok, exit 0. The clone matches the base again (`diff -rq`, leaving out node_modules and dist).

## What is left

- **The sign changes after 10 failed minutes in a row, not at once** (`failingAfter` in `send.ts`). That is the design. Until then the child still reads "Pictures are on".
- **The tests use a stand-in shelf, not Chrome's own database.** That a failed write in `shelf-database.ts` rejects, and so reaches the same catch, is PROVEN by reading. That Chrome's error then says "quota" is a GUESS. If it does not, the gap would read `failed` and not `no-room`, but the sign would still be right. A truly full disk was not tried.

## May clash with

`one-M1.patch` changes `oneMinute` in `worker.ts` a few lines lower and leaves the `worked` lines alone. E6 is likely to touch the same file. Whoever merges must keep `worked = false` in that catch. The three tests above will catch it if it goes.
