# NC6. The answer keeps the site address after the ask is deleted

**Result: already done in the base. No code changed, so there is no patch file.**

## What was wrong
An answer to a child's question was sealed whole, with the address the parent opened. An answer is kept 7 days. The question can go sooner if pictures are kept for fewer days, so the address could outlast it.

## What the base does now
`server/src/control/asks.ts` lines 12 to 21 and 45. The answer is sealed with only yes or no, the note, and a SHA-256 print of what the parent sent. The address is never written, so nothing needs sealing again at clean-up. This is better than the cure in FIX-QUEUE.md. The print lets the same answer sent twice still count as the same.

## Proof (PROVEN, run 22 December)
The test was already there: `server/test/control/mended.test.ts`, "an answer keeps no address, and the same answer again is still no conflict". It opens the sealed row from the database file. It does not wait for the question to go, because the address must be missing from the start. That is stricter than the test the queue asked for.

Command, in the clone: `npx vitest run server/test/control/mended.test.ts server/test/control/asks.test.ts --maxWorkers=1`

1. Base as it is: `Test Files 2 passed (2), Tests 14 passed (14)`
2. Code broken on purpose, sealing the whole answer as before:

```
× an answer keeps no address, and the same answer again is still no conflict
AssertionError: expected '{"askId":"a1","says":"yes","note":"ok…' not to contain 'secret-worry'
Received: "{"askId":"a1","says":"yes","note":"ok","minutes":null,"open":{"site":{"domain":"secret-worry.example","path":null},"as":"either","until":"2026-12-08T20:00:00.000Z"}}"
Test Files 1 failed | 1 passed (2), Tests 1 failed | 13 passed (14)
```

3. Code put back: `Tests 14 passed (14)`. `diff -rq` finds no difference between the clone and the base.

The type check was not run, because nothing changed.

## What is left
- An answer saved by version 0.2, before this cure, still holds its address. Clean-up deletes it once it is 7 days old. By reading, not run. Not worth a migration.
- The parent's note is kept as typed. If they type an address there, it stays for the 7 days. The child is meant to read the note.
- The print has no salt, so someone holding the seal key could test a guessed address against it. Not worth changing: that key opens everything else too.
- A site the parent opened is also in the order or the rules, which have their own keeping times. That is needed for the site to open, and is not this item.

## Clashes
None from this item. NC4 changes when answers are deleted (`clean-up.ts`). Whoever builds it should leave the `KeptAnswer` shape alone.
