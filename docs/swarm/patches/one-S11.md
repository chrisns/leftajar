# S11. Both body-size checks pass with every limit removed

**Status:** built, tests only. The base did not have it. No row in the tuning queue closes the same item, so the cure is the one in FIX-QUEUE.md, with one correction (below).

## What was wrong

The old test in `server/test/pictures.test.ts` sent `{ padding: 'AAA...' }` and a run of zero bytes. Both are refused for not being a minute, or not being JSON, with the same 400 whether or not there is a limit.

## The change

The two weak checks are gone. A new test sends good JSON padded with spaces, so only its size can be wrong. For each of `sendMinute` (17,000,000 bytes), `sendGaps` (200,000) and `heartbeat` (20,000, the limit for everything not listed), with and without a stated size, over real sockets: exactly the most is taken (200), and one byte more is refused (400).

**A correction to the queue.** It asks for "Too big" both ways. Without a stated size the server says "Body is not JSON", as the comment on `cutOff` in `family.ts` says. The test expects that. The pair, one byte apart, is what proves the limit.

## Proof

Run on Node 26.8.2.

Old test, both limits taken out of `family.ts` (the fault):

    Tests  1 passed | 10 skipped (11)

New test, same code broken in three ways, then put back:

    length check removed      3 failed (the three "said")       - "Too big"  + "Body is not JSON"
    stream limit removed      3 failed (the three "not said")   - 400        + 200
    both removed              6 failed                          - 400        + 200
    code put back             7 passed, three times running
    all server tests          Test Files  5 passed (5)   Tests  46 passed (46)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

After those runs the heartbeat body was swapped for the released one in `wire/0.1.0.json`, to avoid a clash with S5. The "both removed" run (6 failed), all server tests (46 passed) and the type check were then run again. The two single breaks and the three repeats were not.

The patch applies to a fresh clone of the base and gives the tested file. `server/src` is the same as the base.

## Found on the way: a real fault, NOT fixed here

A refused body of about 300 kB is left unread, and its connection sticks. The next call on that connection waits about 6 seconds and is then cut off. PROVEN on a raw socket, product code unchanged:

    stranger 1000 bytes, then a good heartbeat on the same connection:   401, 200         109 ms
    stranger 300000 bytes, then a good heartbeat on the same connection: 401, ECONNRESET  6006 ms
    laptop 300000 bytes, then a good heartbeat on the same connection:   400, ECONNRESET  6004 ms

- **Where:** `server/src/http.ts`, `answer()`. It replies without reading or dropping what is left of the body.
- **Why it could matter:** a stranger needs no sign-in. If Traefik or cloudflared shares connections to the server between callers, that stranger could make somebody else's call fail. That sharing is a GUESS here: not tested with either.
- **How bad:** probably Low to Medium. The laptop should try again, and no picture is known to be lost.
- **Likely cure, not tried:** after replying, read and throw away the rest up to a limit, then close. Only sending `connection: close` may cut off the reply itself. Test it with the raw socket sequence above, on Node 22 as well.
- FIX-QUEUE.md, the tuning queue and must-fix.md had no match for it in a word search. `tune/5a.md` and `tune/5b.md` cover quiet connections closing after 5 seconds, which is a different cause.

The new test sends its refused body last for this reason, and says so.

## Risks

None to the product. The test pins two error messages, so changing those words will fail it. The 200,000 and 20,000 are written out again in the test, because `family.ts` does not export them: changing a limit means changing the test.

## May clash with

- one-S5 and one-C2 edit the same test file. Each was tried alone on top of this patch (dry run) and no piece was refused. The tests were not run on the joined result.
- Any patch that changes `bodyLimits` or the words in `handler.ts` (`tune/5a.md` suggests a different answer for a body cut off on the way: if taken, check that the "not said" rows still get 400).
- NC14 is the same trick in `notes.test.ts` and can copy `padded`. The same correction applies.
