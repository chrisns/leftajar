# NF6: a child's own story with a time in it is listed as a message

**Built.** The base did not have it. Patch: `two-NF6.patch` (`find/src/messages.ts`, `find/test/find.test.ts`).

## What was wrong

A line counted as a message heading if it merely **ended** in a time. In a document with its comments shut, "The train left at 4:15" made the line under it a "message" that could not be copied, listed near the top.

## Fix

Where the copier says the comments are shut, the whole line must be a time, with at most a day or date either side ("4:04 PM Today", "Yesterday 4:04 PM"). Everywhere else (copy failed, unreadable, sites we never copy) the rule is as before.

## Proof

Before (new test, old code). The row received was `from: 'picture', line: 'and nobody was on it'`:

```
RUN  v5.1.2

 ❯ find/test/find.test.ts (38 tests | 1 failed) 396ms
   ❯ messages (11)
     × a story with a time in it, in a document whose comments are shut, is not a message 5ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  find/test/find.test.ts > messages > a story with a time in it, in a document whose comments are shut, is not a message
AssertionError: expected [ { page: { …(2) }, …(2) } ] to deeply equal []

 Test Files  1 failed (1)
      Tests  1 failed | 37 passed (38)
```

After:

```
npx vitest run find:        Test Files 4 passed (4), Tests 49 passed (49)
npm run typecheck -- find:  find/tsconfig.json: ok, find/tsconfig.tools.json: ok
```

The renamed-comments test (`doc-code-changed-30s`) passes unchanged. In the stored readings of the drawn Google documents, all 67 lines the old rule took as times also pass the strict one (counted with the same two expressions). `measure.ts` was not re-run. The patch applies to a fresh clone of the base and gives the same tree.

## Risks

- In a document with comments shut, a message is now missed from the list if the reader puts anything else on the time's line (a name, an icon read as a letter), or if a chat is drawn that way. The picture is still there. Tried only on invented pages.
- The rule follows the comments alone. An open chat in such a document is already marked "not read", but its lines need a bare time to be listed.
- A story in a document where copying failed, or on another site, is still listed as before. Outside this item.
- A story line that is only a time ("4:15" on its own) is still taken as a heading.

## May clash with

- `two-RT7.patch` edits `find.test.ts` (other places).
- FIX-QUEUE items that name `find.test.ts` or `find/src/messages.ts`: NF1, NF2, NF4, NF7, NF8, NF9, NF11, NF16, NF17, NF20, NF22, NF23, NF24. Of these, NF1 and NF11 also change `messages.ts` (NF11 the same function, `linesUnderATime`), so join those by hand if the hunks fail.
