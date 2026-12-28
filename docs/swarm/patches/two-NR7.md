# NR7. A shorter "fun until" ends and the longer one comes back

The base did not have a fix.

## What was wrong
`ordersNow()` in `server/src/control/orders.ts` sent a laptop only the orders that had not ended. The rules (`rules/src/case.ts`, `hoursAt`) go by the newest "fun until" begun today. Press 21:00, then 19:30: after 19:30 the shorter one left the list, the 21:00 one became the newest, and games opened again.

## Cure
Server only, one function. A "fun until" that is over is still sent while an older one, pressed the same day, is still running. Otherwise it goes when it ends, as before. This is narrower than the queue's "send every fun-until until 04:00", with the same effect on what is shut.

## Second look (another agent)
The cure was right. Two things changed:
- **Simpler.** It no longer works out when the day began. The older one must still be running, and it cannot run past 04:00, so looking back 24 hours is enough, as the parent's list already does.
- **Stronger second test.** It pressed one "fun until" alone. It now presses 19:30 and then 21:00, so with the test above it both orders are covered, as the queue asked. At 19:40 only the 21:00 one is sent, and nothing comes back the next day.

## Proof (PROVEN by running)
Old code, new tests:

    x a shorter "fun until" that is over still stands in the place of the longer one
    AssertionError: expected null to be 'fun-closed'
    Tests  1 failed | 17 passed (18)

New code broken on purpose, to send every ended "fun until": both new tests fail (2 failed, 16 passed).

New code:

    server/test/           Test Files 13 passed (13)   Tests 100 passed (100)
    npm run typecheck      every package ok
    fresh clone + patch    applies; orders.test.ts 18 passed (18)

## Risks
Read from the code, not run.
- A laptop that was away while the shorter one ran gets it afterwards. It answers "done", and the child is told "fun can stay open until 19:30" when that has passed. It is in force (it shuts fun), but reads oddly. Only when two such presses overlap.
- Taking back the shorter one, even after it ended, brings the longer one back. That is what take back means. If it had already ended, the parent is not told that a laptop has yet to hear of it.
- On the one 25-hour day in October, a shorter one that ended before 05:00 could drop out in the last hour before 04:00. Not worth code.
- A laptop that is offline is unaffected: it keeps the list it has, with both in it.

## May clash with
- NR6 changes what "fun until" moves, in `rules/src/case.ts` and `parent/src/fun.ts`. This patch touches neither and should suit either meaning.
- Other patches add tests to `server/test/control/orders.test.ts` (NC9, NC12, NC13, NC15, NC16, RT9, RT21): expect context conflicts in that file only. The new import of `decide` there may be added twice.
