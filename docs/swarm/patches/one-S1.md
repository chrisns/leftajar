# S1: a slow server clock and queued pictures

**Already mended in the base.** The patch adds one missing test and changes no working code.

## What was wrong

FIX-QUEUE S1: a server started 30 minutes slow called a queued minute `bad-request`, so the laptop deleted it, and the gap left in its place was skipped too. The tuning queue has no other cure for this item.

## What the base has now

- `server/src/minutes.ts` 20: a minute over 10 minutes ahead is a `conflict`, not a `bad-request`.
- `extension/src/send.ts` 81 to 92: only `bad-request` drops a minute. A `conflict` puts it back behind the others and ends the round quietly after two.
- `extension/src/send.ts` 64: a gap that starts in the future stays on the laptop. The heartbeat goes first, so the laptop knows the server's time before it sends.
- Tests already there: "a minute from the future is refused for now, and taken when its time comes" (server) and "keeps pictures dated a little ahead by a wrong clock..." (laptop).

## What was missing

Nothing tested the gap rule, or the case S1 describes, where the server is the slow one. New test in `extension/test/minutes.test.ts`: "loses nothing when the server starts again with a slow clock". It queues five minutes and a gap offline, makes the server 30 minutes slow, checks that they stay and that new minutes still get through, then puts the clock right and checks that everything arrives.

## Proof (all PROVEN by running, against the test server, not a real laptop)

I broke the code four ways in turn, and put it back each time.

| Break | Result |
|---|---|
| Server says `bad-request` again (the old fault) | `pictures.test.ts`: 1 failed, 10 passed. `"code": "bad-request"` where `conflict` was expected |
| Laptop drops on `conflict` | 2 failed, 48 passed: the old laptop test and the new one. All five queued minutes gone |
| Laptop sends gaps from the future | 1 failed, 49 passed. **Only the new test notices**: `expected true to be false` |
| A refused minute is not put behind the others | 1 failed, 49 passed: the existing "is not held up by one that keeps failing". The new test does not notice |

With the code as it is: `Test Files 10 passed (10), Tests 113 passed (113)` for extension and server. Type check: ok for both. The patch applies to a fresh clone with `patch -p1`, and the result matches.

The first draft of the new test failed because it was too strict: the first minute after reconnecting is stamped before the heartbeat, so it rightly waits too.

## Still open, not mended here (by reading, not run)

1. **Server slow by more than 7 days.** `tooOld` in `shelf.ts` counts a time far ahead as too old, so the laptop does delete the queue, at the next minute after a heartbeat. It is deliberate, for a laptop whose own clock is far wrong. It needs a server that comes back over a week slow and answers before its time is set. A cheap cure is to have the server wait for time sync before it starts, not to change the laptop.
2. **A gap that starts before the slow server's time and ends over 10 minutes after it** is trimmed, and the laptop then forgets the rest. The parent sees "no word" for that part. No picture is lost.
3. **Pictures taken while the server is slow** carry its slow time for good. FIX-QUEUE E10 says not to build restamping.

## Risks and clashes

No risk to running code. It adds to the end of `extension/test/minutes.test.ts`, so another patch that adds there will clash in the text only: keep both.
