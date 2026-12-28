# NC14. The body size check passes with no limit

**Status:** built. Tests only, in `server/test/control/notes.test.ts`. No product code is changed. The base did not have it. The cure is the one in FIX-QUEUE.md, with the correction that S11 found (below).

## What was wrong

One line sent `{ padding: 'AAA...' }` to `sendCounted` and expected a 400. That body has no minutes in it, so it gets a 400 with or without a size limit.

## The change

That line is gone. A new test sends one good counted minute padded with spaces, so only its size can be wrong. It runs with and without a stated size, over a real socket: exactly 200,000 bytes is taken (200), one byte more is refused (400).

**Correction to the queue.** It asks for "Too big" both ways. Without a stated size the server says "Body is not JSON", as the comment on `cutOff` in `family.ts` says. The test expects that, as S11 does. The two sizes one byte apart are what prove the limit.

## Proof (PROVEN, run 22 December 2026, Node 26.8.2)

This one file, with `server/src/family.ts` broken and then put back:

| Code | Result |
|---|---|
| Old test, both limits removed | `7 passed (7)`: the fault |
| New test, both limits removed | `2 failed, 7 passed (9)`: got 200, wanted 400, both ways |
| New test, stated length not checked | `1 failed, 8 passed (9)`: "Body is not JSON", wanted "Too big" |
| New test, stream not cut off | `1 failed, 8 passed (9)`: got 200, wanted 400 |
| New test, `addedBodyLimits` not joined in | `2 failed, 7 passed (9)`: 200,000 bytes refused |
| New test, code put back (same bytes as the base) | `9 passed (9)` |

Then:

    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok
    Test Files  13 passed (13)
         Tests  100 passed (100)        (all of server/test)

The patch applies to a fresh clone of the base with `patch -p1` and gives the tested file.

## Risks

None to the product. The test pins two error messages and writes out 200,000, so changing either means changing the test. It adds about 1.7 seconds.

Not covered: the other added limits (`checkIn`, `sendClaims`, `sendPageWords`, `saveRules`, `saveWords`). They use the same code and table, so a row for each did not seem worth it.

## May clash with

- Any patch that adds to the end of `notes.test.ts` or edits the "a laptop cannot do what a parent can" test. Keep both sides.
- Any patch that changes `bodyLimits`, `addedBodyLimits` or the words in `contract/src/handler.ts`.
- one-S11 is the same cure in `server/test/pictures.test.ts`, a different file. The small padding helper is written out in both, because the two sets of tests have separate helpers.
