# NF27: find's seenBefore was not the one the server used

## Was it there already?
No. The base still had both.

## What was wrong
`find/src/marks.ts` exported `seenBefore` and `find/test/find.test.ts` tested it, but nothing ran it. The server uses its own in `server/src/control/notes.ts`. So the tested copy was not the live one.

## The change
- Deleted `seenBefore` from `find`, its export, its name in `find/README.md`, and two unused type and value imports.
- The mark test now writes out "what was seen before" itself.
- One new server test: earlier pictures held but no page words means "nothing to compare". The old server test did not cover that branch.
- No running code changed.

## Proof
The new test with `words.length === 0 ||` taken out of the server:

```
× with earlier pictures but no page words held, find/ is told nothing was seen before, so that not everybody is "new"
AssertionError: expected [ { names: Set{}, …(1) } ] to deeply equal [ null ]
      Tests  1 failed | 7 passed (8)
```

With the line put back and the dead copy deleted (`vitest run find/test server/test/control/notes.test.ts`, then `npm run typecheck`):

```
 Test Files  5 passed (5)
      Tests  56 passed (56)
```

All 15 type check projects said ok. The patch applies to a fresh clone of the base and gives the same files. The rest of the server suite was not run: no server code differs.

## Risks
None to behaviour. Two ways the live copy differs from the deleted one, both left alone:
- It does not trim names. Names copied from a document are already trimmed (`find/src/in-docs.ts`).
- It counts every host, help sites too. Those are never compared, so it makes no difference for them.

## May clash with
- **two-NF3 (needs a hand merge).** NF3 also edits the deleted `seenBefore` and tests it ("a help search on an earlier day does not count as having seen the search site"). Keep NF3's change to `hostOf` and `findMarks`; drop its edit to `seenBefore` and that one test.
- **So half of NF3 is not released.** The server's copy still counts a help search on an earlier day as having seen that search site, so a later ordinary search there is not marked "new site". That was already so before this patch. It exposes nothing, and I would leave it.
- two-NF2 and two-NF9: one hunk each in the import lines of `find/test/find.test.ts`. Keep their imports, without `seenBefore`.
- two-NF10: adds an export beside the deleted line in `find/src/index.ts`. Keep its new line only. (Its patch also did not apply to the bare base here.)
- two-NF17, two-RT7, two-RT13 and two-TU11: apply either way round.
