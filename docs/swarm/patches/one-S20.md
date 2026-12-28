# S20. Waiting for work under way at stop was never tested

22 December 2026. **Built.** Base: the frozen 0.1 tree, which did not have it. Patch: `one-S20.patch`, applied inside `leftajar/` with `patch -p1`. Tests only: the program is not changed. No row in the tuning queue covers it.

## What was wrong

When the server is stopped, `server/src/family.ts` waits for work under way before it closes the database. PROVEN: with that one line taken out, all 40 existing server tests still pass.

Without the wait, each deployment could answer a laptop with a 500. The laptop sends that minute again, so nothing is lost, but the log shows an error each time.

## What was added

One new file, `server/test/stop.test.ts`, with two tests:

- **A minute half way in.** The test holds the first picture just before it is safely on the disk, asks the server to close, then lets go. The laptop is told it worked. After reopening, the minute and both its picture files are there. Holding it avoids luck: just waiting for a file to appear could miss the moment.
- **A clean-up under way.** Not in the queue, but it relies on the same wait, and it is three lines.

## Proof (real output, shortened)

The waiting line taken out of `close()`:

```
x a minute half way in when the server is stopped is still saved, and the laptop is told so
ApiError: Something went wrong
"message": "database is not open"
x a clean-up under way when the server is stopped is finished first
Error: database is not open
     Tests  2 failed (2)
```

Only requests left out of the wait: the first test fails, the second passes. Only clean-up left out: the second fails, the first passes.

Program put back (compared with the base: same), all server tests, then the types:

```
Test Files  6 passed (6)
     Tests  42 passed (42)
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

The patch goes on to a fresh clone and gives the same files as the working copy.

## Risks

- **The first test relies on `FileHandle.sync`.** If pictures are ever saved without it, the test fails at the file count. Hold another step instead.
- **Not covered: the signal and the network.** The test calls `close()` itself. Nothing tests that `serve.ts` leaves a busy connection open after SIGTERM. READ: it allows 5 seconds.
- **Not covered:** a request that starts after `close()` was called, on a connection already open. READ: `close()` waits only for work it knew about when called.
- Run on Node 26.8.2 only. The project allows 22.18 and later.

## What it may clash with

- Nothing by file: it is a new file.
- PROVEN: S5, S7, S12, S6 and C8 all go on after it, together, and both tests still pass. S5 rewrites how pictures are saved, and S6 changes `family.ts`.
- `leftajar-next/trial` has its own copy of the server and may need the same test (not checked).
