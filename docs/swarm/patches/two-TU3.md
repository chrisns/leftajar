# two-TU3. TEST-PLAN.md rows U46, U47 and U48

23 December 2026, checked by a second reader the same day. 0.2 only. **One new test file and no source.**
**Apply `two-NE5.patch`, then `two-RT20.patch`, then `two-TU3.patch`**, each with `patch -p1`, on `factory/two/base`. Without the first two, four of its eight tests fail, as they should.
PROVEN means run here with the stand-in for Chrome against the real server code. Nothing was tried on a laptop, a full disk or a changed real clock.

| Row | On the base | Mended by |
|---|---|---|
| U46 clock put forward | Passes. The base already has `redteam/19.md` fix 2, but no test for this row | Nothing needed |
| U47 questions nobody answers | **Real fault.** Nobody is told that a question went unanswered, and five site asks block "more time". The 04:00 turn and eight days offline already pass | `two-NE5` |
| U48 disk refuses writes | **Real fault.** A page on no list gets an error | `two-RT20` |

## What the second reader changed

- **The copied cures are gone** (seven files). The first version carried NE5's and RT20's code. RT20 has since changed, so the copy was already out of date and would have clashed. If only one of the two goes in, the other's row stays red: that is the fault showing.
- **U48 is stronger.** The unlisted page must now get the same answer as before the fault, not only "no error". Room comes back while home is away, so what is written can only be what was kept in memory. Before, home sent it all again and hid a break.
- A wrong comment about the 30 seconds below was put right.

## Proof (on fresh copies)

Base with only the new test:

~~~
× U47: no answer, so the next day ...        expected [ null ] to deeply equal [ …(2) ]
× U47: five sites asked, ...                 "more time" refused
× U47: a yes that comes after ...            expected [] to deeply equal [ Array(1) ]
× U48: with nothing saving, ...              'Error: IO error: No space left on device'
Tests  4 failed | 4 passed (8)
~~~

Base, NE5, RT20, then this patch: `plan`, `home` and `full-disk` tests, **26 passed**. `npm run typecheck -- extension`: ok. The whole suite was not run.

Each broken on purpose, one at a time. The rows marked * were run on the finished file, the others just before the last U48 change, which does not touch them.

| Broken | Fails |
|---|---|
| Minutes sent before home has said the time * | both U46 (63 minutes, not 120) |
| A time ask waits for ever | 4 of U47 |
| It lapses at midnight, not 04:00 | the 04:00 test |
| A site ask waits for ever, or only five days | the five sites test |
| The limit of five counts "more time" too | the five sites test |
| A late yes is dropped | the late yes test |
| What is held in memory is not read back * | U48 |
| It is taken as already on the disk * | U48 (it passed before the change above) |
| It is not cleared afterwards * | U48 |

## Limits

- **NE2's line is not guarded here.** The real server is never sent a later day, so this row cannot reach it. `two-NE2` has a test with a stand-in server.
- **Each clock jump can lose up to 30 seconds of fun time in this test** (7,510 counted, then 7,480). A jump cuts a minute in two, and the server keeps the longer half (`addUp` and `counted.ts`; that this is the cause is by reading). Under a minute a jump, in the child's favour. Not worth mending. The test allows one minute, and "never wiped" holds.
- U46 therefore expects 118 to 126 minutes, not exactly 120. "0 for the next day" is read from the server a day later.
- Whether real Chrome writes again once a full disk has room is a GUESS: see `two-RT20.md`.
- U47 does not check the words on the child's own page of pictures. NE5's browser check does.

## Clashes

None in files: `extension/test/enforce/plan.test.ts` is new. T15.1 changes when a late yes pops up: the late yes here comes the next day and must still show, so run this file after joining it.
