# TU11: TEST-PLAN U80, U81, U82

Patch: `two-TU11.patch` (`patch -p1` on `factory/two/base`; applies cleanly to a fresh clone and gives the same files). Checked and corrected by a second agent on 23 December 2026. Both clones deleted.

## What was wrong (base had none of the three tests)

| Row | Fault | Mend |
|---|---|---|
| U80 | The list never said that words typed into a document are not listed | `parent/src/look.ts`, the sentences from redteam/5 E. Same hunk as `two-RT5` |
| U81 | The first parent to open a child's flag cleared it for both (redteam/24 Fix 5) | New table `flag_sees`; `control` leaves out only what that parent has seen. A parent's own flag waits for neither. `flags.seen_by` still names the first |
| U81 | An old flag (both parents away, or a laptop long offline) went at the next clean-up once one parent opened it, so the other never saw it. **Found by the second agent: the first patch left this in** | `clean-up.ts`: a child's flag stays `keptDays` after the first look. What a parent wrote about a picture still goes with the picture. `server/src/control/README.md` says both |
| U82 | Our starting list marked "don't tell my mum" | "dont tell *" is now "dont tell your *". Same hunks as `two-RT7` (word list, README, find.test) |

The other half of U82 (no button until the word list loads) already worked. It now has a test.

## Proof before (base source, new tests)

```
× with reading on or off ... words typed in a document are not listed
    Received: "... Chat in games is not listed. 6 pictures not read yet."
× ... "your" mum is marked ... "my" mum is not     expected [ 'dont tell *' ] to deeply equal [ 'dont tell your *' ]
× one parent opens a flag, and it still waits for the other     Sam: expected [] to match [ flag-1 ]
× the first look of each parent is written down once     [ Alex ] instead of [ Alex, Sam ]
× a flag opened before this change still counts for the parent who opened it     Sam: [] 
× an old flag that one parent opens is there for the other for the kept days, then goes     Sam: []
Tests  6 failed | 4 passed | 1 todo (11)
```

For those that passed on base, the code was broken on purpose and then restored. The first two are the first agent's word, not repeated. The last three were seen failing by the second agent:

```
words sheet always has a button      × no button until the list has loaded   expected { words: 'Add' } to be null
unseen flags cut at LIMIT 100        × 500 flags ... none is dropped         [100,100,0] not [501,500,1]
parent flags not filtered out        × a flag one parent raises ... waits for neither
old clean-up put back             × an old flag that one parent opens ...
clean-up by first look only        × what a parent wrote about a picture goes with the picture ...
```

## Proof after, on a fresh clone with the patch applied

```
new files:            Tests  10 passed | 1 todo (11)
server, parent, find: Test Files 23 passed, Tests 203 passed | 1 todo
typecheck, every project: all ok
```

Extension and release tests, and browser tests, were not run. Nothing they cover is touched.

## Not built, so not proved

U81 also asks for "Alex has seen it" on a card, and a flag list with five kinds, each counted, where the real one is found within 10 seconds. There is no card, no list and no child's button. The server now sends what the card needs (`seen.by`). The list is a `test.todo`. Today "To look at" shows 501 separate rows: none is lost, but nobody would find the real one quickly. Build the list in the same release as the button (redteam/24 Fix 5).

## Risks

- Fourth database step. An older server will not open the file afterwards, as with every step.
- The Judge in redteam/24 wanted Fix 5 released with the card and button, not in 0.2. If 0.2 ships without them, this table sits unused until then.
- A child's flag, once opened, is now kept up to `keptDays` longer than the pictures of its day. The page shows it only to the parent who has not opened it.
- A family that already saved the starting list keeps "dont tell *". Nothing is migrated.

## May clash with

- `two-RT5`: its `look.ts` hunk is identical, so drop that hunk from one of them.
- `two-RT7`: the same for `find/README.md`, `word-list.ts`, `find.test.ts`.
- `two-RT3`, `two-RT21`: each also adds a database step. `db.ts` and `migration.test.ts` (version numbers 3/4 become 4/5 here) need merging by hand; whoever goes later takes the next number.
- `two-RT10`, `two-RT13`, `two-NC17`, `two-NF1`: apply on top of this in a dry run.
