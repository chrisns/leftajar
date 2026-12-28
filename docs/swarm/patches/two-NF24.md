# NF24: "Not read is said" was tried for Classroom only

Tests only. No product code changed.

## What was wrong
`find/test/find.test.ts` checked one host, Classroom. Google Chat or Gmail could be dropped from `mayHoldMessages` (find/src/day.ts) with every test passing (by reading; not run against the old test). A picture that failed to read was never tried.

Not already in the base.

## Change
The single Classroom line became its own test: the three hosts, each with no picture words and with a picture that could not be read. Each expects one page, no messages, `notRead: 1`.

## Proof: the code broken on purpose, one break at a time, then put back
`npx vitest run find/test/find.test.ts --maxWorkers=1`

    === BROKEN: classroom dropped
    AssertionError: classroom.google.com: expected [] to match object [ { messages: [], notRead: 1 } ]
          Tests  1 failed | 37 passed (38)
    === BROKEN: chat dropped
    AssertionError: chat.google.com: expected [] to match object [ { messages: [], notRead: 1 } ]
          Tests  1 failed | 37 passed (38)
    === BROKEN: mail dropped
    AssertionError: mail.google.com: expected [] to match object [ { messages: [], notRead: 1 } ]
          Tests  1 failed | 37 passed (38)
    === BROKEN: failed picture dropped   (failed() returns false for 'could-not-read')
    AssertionError: classroom.google.com: expected [] to match object [ { messages: [], notRead: 1 } ]
          Tests  1 failed | 37 passed (38)
    === FIXED (product code as base)
          Tests  38 passed (38)

Package tests (`npx vitest run find`): 4 files, 49 passed.
Type check (`node scripts/typecheck.mjs find`): find/tsconfig.json ok, find/tsconfig.tools.json ok.
The patch passes `git apply --check` on a fresh clone and gives the same file.

## Risks
None: tests only.

## May clash with
Any other patch editing the `messages` block of find/test/find.test.ts near line 60.
