# S18. Sign-in expiry is checked only as cookie text

**Status:** built, tests only. The base did not have it. No row in the tuning queue closes the same item, so the cure is the one in FIX-QUEUE.md. The product code was right and is unchanged.

## What was wrong

A parent's sign-in lasts 30 days. The only check was that the cookie's text says so (`Max-Age=2592000`), which is a request to the browser. What really ends a sign-in is the date the server stores and compares (`server/src/sign-in.ts` lines 55 and 75). No test covered either.

## The change

One new test in `server/test/access.test.ts`: "a sign-in ends thirty days after it began, whatever the browser still sends". It uses one cookie twice:

- One millisecond before 30 days: 200.
- At exactly 30 days: 401. The visit a moment before also shows that using the page does not make a sign-in last longer.

## Proof

PROVEN by running. The code is already right, so the test passes as the code stands. `sign-in.ts` was then broken five ways, one at a time, and put back each time (checked identical to the base). All of `access.test.ts` was run each time:

| `sign-in.ts` | Result | What failed |
| --- | --- | --- |
| Unchanged | 12 passed (12) | |
| Expiry not checked | 1 failed, 11 passed | Still 200 at 30 days (line 28) |
| 29 days stored | 1 failed, 11 passed | 401 too early (line 26) |
| 31 days stored | 1 failed, 11 passed | Still 200 at 30 days (line 28) |
| Seconds added, not milliseconds | 1 failed, 11 passed | 401 too early (line 26) |
| `>` changed to `>=` | 1 failed, 11 passed | Still 200 at 30 days (line 28) |

In every broken run the other 11 tests in the file still passed, so nothing in that file would have caught it before. The other server test files were not run against the broken code.

Real output with the expiry not checked:

    x a sign-in ends thirty days after it began, whatever the browser still sends 231ms
    AssertionError: expected 200 to be 401 // Object.is equality
    server/test/access.test.ts:28:59
    Tests  1 failed | 11 passed (12)

With the code put back:

    all server tests            Test Files  5 passed (5)   Tests  41 passed (41)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

The type check for every other package also said ok. The patch applies to a fresh clone of the base with `patch -p1`, and the result is the same as the tested copy.

## Risks

None to the running system: tests only. The test adds about a quarter of a second. If the parent decides on another length, or on sign-ins that renew with use, this test must change with it, on purpose.

## May clash with

- The import line from `./helpers.ts` in `access.test.ts` gains `day`. A patch that changes the same line needs the two lists joined.
- `one-S6.patch` was the only other saved patch touching this file when checked. A dry run of this patch on top of it applies cleanly.
