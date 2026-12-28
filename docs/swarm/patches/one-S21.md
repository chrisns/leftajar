# S21. The check that logs name no page runs only when nothing goes wrong

**Status:** built, tests only. The base did not have it, and no row in the tuning queue closes it. The product code is unchanged. It is not quite right, though: see "One small leak found".

## What was wrong

`logError` in `server/src/serve.ts` leaves out an error's words, because a parser can quote the page it choked on. The only check was in `process.test.ts`: a run in which nothing fails prints no page name. `logError` never ran there, so printing the words would have passed.

## The change

One new file, `server/test/log.test.ts`, with one test. It calls `logError` with:

- an error whose message holds a made-up address, twice, over two lines
- the bare address, thrown as text and not as an Error

It is a new file, not part of `process.test.ts`, because S7 and S12 both change that one.

Each time it expects no part of the address, then the error's name and a stack line.

## Proof

PROVEN by running. `serve.ts` was broken six ways, one at a time, then put back (checked identical to the base).

| `serve.ts` | New test | What failed |
| --- | --- | --- |
| Unchanged | passed | |
| Message printed | failed | Address in the log (line 15) |
| Whole stack printed, message line included | failed | Address in the log (line 15) |
| Whole error printed | failed | Address in the log (line 15) |
| Thrown text printed | failed | Address in the log (line 19) |
| Stack left out | failed | No stack (line 16) |
| Name left out | failed | No name (line 16) |

With the message printed, the old check still passed: `process.test.ts`, 4 passed (4). That is the gap. The other old server test files were not run against the broken code.

Real output with the message printed:

    AssertionError: expected 'Internal error: TypeError Could not r...' not to match /castles|drawbridge/
    server/test/log.test.ts:15:20
    Tests  1 failed (1)

With the code put back:

    all server tests            Test Files  6 passed (6)   Tests  41 passed (41)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

After that full run, two pairs of lines in the new test were swapped, so that a leak is what gets reported. The new test, all six breaks and the server type check were then run again, with the results above. The other server tests were not run again.

The patch applies to a fresh clone of the base with `patch -p1`, and the result matches the tested copy.

## One small leak found, not fixed

PROVEN: in an unlikely case, part of an error's message can still get into the log.

A likely cure is known (GUESS, not built or tested). This job was tests only and S7 already changes the same function, so it is best done on top of S7.

## Risks

None to the running system. The test checks `logError` itself, not that every part of the server uses it.

## May clash with

- No saved patch has a `log.test.ts`, so there is no clash in the text.
- `one-S7.patch` changes `logError` to add SQLite's own fixed words. The new test passes on S7's `serve.ts`. S7's test also checks for a leaked word, so the two overlap a little. S21 adds the web address, the stack and thrown text.
- The patch applies on top of S7 and on top of S12, one at a time.
