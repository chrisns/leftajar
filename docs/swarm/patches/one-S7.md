# S7. The log now tells a damaged, locked or full database apart

Status: built. Patch: `one-S7.patch`.
Not in the base before this, and no row in the tuning queue covers it.

## What was wrong

1. `logError` printed only `ERR_SQLITE_ERROR`, which is the same for every SQLite fault. PROVEN.
2. The queue called the ROLLBACK part a guess. It is now PROVEN, and it matters. When the database is full, SQLite undoes the transaction itself. Our own `ROLLBACK` then fails with "cannot rollback - no transaction is active", and that error replaced the real one. Printing the number alone would have logged a full disk as `1 SQL logic error`.

## The change

- `server/src/serve.ts`: when the error carries a SQLite number, also print its number and SQLite's fixed words. Never the message.
- `server/src/db.ts`: a failed ROLLBACK no longer hides the first error.
- `server/test/process.test.ts`: one new test with real faults: a full database, a locked one and a file that is not a database.

The log line now reads, for example, `Internal error: Error ERR_SQLITE_ERROR 13 database or disk is full`. Locked is 5. Not a database is 26.

## Proof (Node 26.8.2)

Before any change, the new test fails:

    Expected: "Internal error: Error ERR_SQLITE_ERROR 13 database or disk is full"
    Received: "Internal error: Error ERR_SQLITE_ERROR"

With only the `serve.ts` half, it still fails, because of the ROLLBACK:

    Expected: "Internal error: Error ERR_SQLITE_ERROR 13 database or disk is full"
    Received: "Internal error: Error ERR_SQLITE_ERROR 1 SQL logic error"

With both halves: `Tests 5 passed (5)` in this file. The type check is ok for every package.
All server tests passed (`5 files, 41 tests`). That full run came before one last line was added to the new test (no word of the message anywhere in the output). After it, one small guard was added too (print nothing extra when there is no number). This file and the server type check were run again after both, and passed.

Broken on purpose, by printing the message as well, the test fails: `expected ... not to contain 'castles'`. Put back afterwards.

The patch passes `git apply --check` on a fresh clone, and the result is the same as this one.

## Risks and limits

- "Full" is made with SQLite's page limit, not a truly full disk. A full disk may still show first as ENOSPC from the picture file, which was already logged.
- "Damaged" is tested as a file that is not a database (26). Damage inside a real database should show as 11. That number was not produced here.
- Not run on Node 22, which the server image uses. DOCUMENTED: Node 22's source sets `errcode` and `errstr` the same way (https://github.com/nodejs/node/blob/v22.x/src/node_sqlite.cc, read 22 December 2026). It can also raise a SQLite error with no number; then only the old line is printed.
- The number is SQLite's extended one, so one fault can have several: a locked database may show as 5, 261 or 517. The last byte is the main number (https://www.sqlite.org/rescode.html). Read the words first. A truly full disk may also show as a disk I/O error (10 and its family).
- If a ROLLBACK ever failed with the transaction still open, that second error would not be logged. The first one still is, and the next transaction would fail at BEGIN.
- An error that stops the server at start is printed by Node itself, message included. This patch does not change that.

## May clash with

- S21 (the check that logs name no page) edits the same test file. Keep both.
- Any patch that changes `logError`, or the `catch` in `transaction`. No other patch saved so far touches these three files.
