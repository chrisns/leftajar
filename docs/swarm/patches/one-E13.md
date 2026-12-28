# E13. Unsent pictures can outlive the days the child is promised: already done, no patch

**Short answer.** The base already has the fix the queue asks for, and tests for it. I changed nothing, so there is no `one-E13.patch` (`git apply` refuses an empty one). No row in TUNE-QUEUE.md closes this item. `leftajar/extension` is the same as the base.

## What was wrong

Pictures waiting on the laptop were kept for 7 days whatever the household had set, and old ones went only when a new picture was added. FIX-QUEUE.md describes that older code.

## How the base cures it

- `extension/src/worker.ts`, `everyMinute` and `dropOld`: every minute, before anything else is tried, whatever is older than the smaller of 7 and `keptDays` is dropped. It does not need a new picture, a connection or an unlocked screen.
- `extension/src/shelf-database.ts`, `dropOld`: the picture goes, for every place the laptop has had, and a `no-room` gap is left in the same step. A note for a grown-up says so.
- `keptDays` comes with joining and with every heartbeat.
- Tests: `minutes.test.ts`, "keeps nothing longer than the household does" (1, 7 and 30 days), and the last two checks in `shelf-spec.ts`.

## Proof (PROVEN by running, in the clone)

I ran `minutes.test.ts` and a throwaway test of the queue's own case: `keptDays` 3, screen locked, offline, a minute still there after 2 days, and gone from `newest()` one tick after 4 days.

| Code | Kept test (1, 7, 30 days) | The queue's case |
|---|---|---|
| Base as it is | 3 pass | pass |
| Always 7 days, `keptDays` ignored | **1 day fails** | **fails** |
| No clear-out each minute | **all 3 fail** | **fails** |
| Put back | 3 pass | removed |

The failures are for the right reason, the picture was still there:

```
× keeps nothing longer than the household does (1 days)
  AssertionError: expected 3 to be +0        minutes.test.ts:199
× keptDays 3, a minute 4 days old, no new one: gone from newest() after one tick
  AssertionError: expected [ { …(5) } ] to deeply equal []
```

Those use a stand-in for the database. In real Chromium (151, headless, on a plain page, not inside the extension) the real one passed all 14 checks in `shelf-spec.ts`. I also counted the stored rows, because the spec counts only the list beside the pictures:

```
2.9 days old, 3 kept:  dropped 0, pictures stored 1
4 days old, 3 kept:    dropped 1, pictures stored 0, waiting 0, newest 0
```

Code put back: all of `extension/test`, 5 files, 72 passed. Type check: all 11 projects ok. The clone matches the base (`diff -rq`, leaving out node_modules and dist). I did not run the full `browser.ts`.

I did not keep the throwaway test: it repeats the one above.

## What is left (by reading, not run)

- **While the laptop is off or Chrome is shut, nothing can be deleted.** Old pictures stay on its disk until Chrome next starts, then go within about a minute. If the child opens My pictures inside that minute, an old one could still show. Not worth more code.
- **A shorter `keptDays` reaches a laptop only at its next heartbeat.** Until then it uses the old number, or 7 if its saved one cannot be read.
- **`keptDays` over 7:** the laptop still drops unsent pictures at 7. That is shorter than promised, never longer.
- **If the laptop's own record of having joined is lost,** the clear-out does not run until it joins again. Joining then clears whatever is not its own.
- **No kept test counts the stored pictures themselves.** Every check reads the list beside them. If `#swapForGap` stopped deleting from `minutes`, nothing would notice. My count above proves it once, and does not guard it. One more check in `browser.ts` would.
- The loss the queue warns of is real: with `keptDays` 3, a week away offline loses the first days. That is what was promised.

## May clash with

Nothing to merge here. On 22 December no saved patch removed either line of the cure. These change the same files, so whoever merges them must keep the `await dropOld(worker)` line and the `Math.min`: E2, E10, E12, M1, RT16, RT17, RT18, RT20 and S1. RT18 raises the number and size of pictures kept but leaves `days: 7`. The kept test fails if either half goes.
