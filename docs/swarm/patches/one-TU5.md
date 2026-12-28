# TU5. Rows U13, U14 and U15 as permanent tests

22 December 2026. Base: `factory/one/base`, which had none of the three. Patch: `one-TU5.patch` (from the top of the 0.1 tree, `patch -p1`). PROVEN means run here, with a stand-in for Chrome. U15 also uses the real server and its real database. **No real Chrome, laptop or VM was used.**

**In short:** all three rows failed on the base. Two mends were already written in other patches and are copied line for line. Only U15 is new.

**Put T23.1 in before this, or with it.** Without it, a server that refuses every picture shows the parent only a growing "Still to arrive".

## What was wrong

| Row | On the base | Now | Whose mend |
|---|---|---|---|
| **U13** A heavy week waiting | **Real fault.** 594 of 1,680 minutes dropped (two pictures each) | None. Room for 4,000 pictures and 600 million characters | `one-RT18`, copied |
| **U14** Server says `bad-request` for ten minutes | **Real fault.** Pictures three days old were deleted for good | Kept, tried behind the others, and all arrive | `one-RT16`, copied |
| **U15** Rebuilt empty server: the laptop's id | **Differs from the plan.** The same child got a new id. The pictures still arrived, because the base moves them (E9) | The same id for the same child and laptop. A different one for another child or laptop | New: `redteam/17.md` fix 1, a few lines in `server/src/laptops.ts` |
| **U15** The set-up page | **Real fault.** It named nobody, and did not say that another child's code deletes what waits | "Join it again with a new code for Robin. Pictures not yet sent are then kept. A code for another child deletes them." | New: `redteam/17.md`, missed A |

## Why both cures for a rebuilt server

TEST-PLAN.md chose fix 1. `one-E9.md` found the base already had the other cure, and suggested changing U15's words. I followed the plan:

- In 0.2 a new id also clears the limits. Moving the pictures does not help with that. The same id does (by reading, not run: GUESS until V86).
- **If whoever merges prefers `one-E9.md`,** leave out the `laptops.ts` piece and `server/test/rebuilt.test.ts`, and take `samePlace` out of the other test.
- **The base's cure stays.** A laptop that joined before this change has a random id and still needs it. Two tests in the base guard it.

## Where the tests are

- `extension/test/parts.test.ts`: U13.
- `extension/test/worker.test.ts`: U14. It replaces the old test that expected the picture to be dropped.
- `extension/test/rebuilt.test.ts`, new: joins, 20 minutes offline, a new empty server, joins as the same child or the other. Then the words on the page.
- `server/test/rebuilt.test.ts`, new: the id alone.

The extension's rebuilt test uses the server's `test/helpers.ts`, so a change there can break it.

## Proof before (new tests, old code)

```
× has room for a week away: ...           expected { small: 180, usual: 594 } to deeply equal { small: +0, usual: +0 }
× keeps what the server refuses, ...      expected [ Array(1) ] to deeply equal [ …(2) ]
× loses nothing to a bad server, ...      expected [ …(2) ] to deeply equal ArrayContaining{…}
× joins a rebuilt server as the same child   expected { samePlace: false, juniper: 20, …(1) } to deeply equal { samePlace: true, juniper: 20, …(1) }
× warns, before the code is typed, ...    expected '...' to contain 'Join it again with a new code for Rob…'
× a rebuilt server gives a laptop its old place, ...   expected '3983b435-...' to be 'f9929678-...'
Tests  6 failed | 34 passed (40)
```

"Joins as the other child" passed at once: none of the waiting pictures reach either child. So I broke the code to see it fail.

| Broken, then put back | What fails |
|---|---|
| The id made without the child | "As the other child", and the server's id test |
| The base's move of waiting pictures taken out | The base's own test in `minutes.test.ts`. The rebuilt tests still pass, so fix 1 is enough alone for a laptop that joins from now on |

## Proof after

```
npx vitest run extension server contract --maxWorkers=1    Test Files  14 passed (14)   Tests  139 passed (139)
npm run typecheck                                          all 11 projects ok
```

The patch goes on a fresh clone and gives the same files. Parent, release and browser tests were not run: nothing they load was changed except the words on the set-up page, and no script looks for the old ones.

## Risks

- **It helps only laptops that join after it is on the server.** Put it in before the first laptop joins. A laptop already joined keeps its old id.
- It rests on the same `childId` in `household.json` after a rebuild. A changed one deletes, as for another child. Keep a second copy of that file.
- The id can be worked out by anybody who knows the laptop's install id. It opens nothing: the token does.
- A refused picture is tried for up to 7 days. A laptop may hold about 600 MB waiting for each child. Both are argued in `one-RT16.md` and `one-RT18.md`.
- **0.2 is not touched.** `leftajar-next/trial/server/src/laptops.ts` still makes a random id. It needs the same lines, and then NE5 and NC1 with them (`17.md`, missed C). The other three mends are needed there too.
- V60 is still the real proof, in the VM.

## May clash with

Each patch in the folder was dry-run on top of this one. The rest go on.

| Patch | Result | Do |
|---|---|---|
| `one-RT16`, `one-RT18` | The copied pieces are "previously applied", the rest go on | Still apply both, but leave out these files, or `git apply` refuses the whole patch. RT16: `extension/src/send.ts`, `extension/test/worker.test.ts`. RT18: `extension/README.md`, `extension/src/shelf.ts`, `extension/test/parts.test.ts`. They carry the INSTALL.md steps, the other words and more tests. Until RT16 is in, notes in `README.md`, `server/README.md`, `minutes.ts` and `family.ts` wrongly say a refused minute is dropped |
| `one-T1_1` | Refused | Leave it out. Its room alone still loses 180 minutes of a heavy week |
| `one-RT9` | One import line in `laptops.ts` | Add `type Who` to the `core.ts` import. Do not bring back `randomUUID` |
| `one-M1`, `one-TU4` | One piece of `extension/README.md` | Keep both, with 4,000 pictures and 600 MB |
| T12.4, when built | It changes the same sentence on the set-up page | Keep the child's name and the warning |

RT16, RT18, E12, E15, E10 and RT9 together on top of this one: all extension tests, the rebuilt and the access tests pass (103), and the type check is clean.

M1, E6, E17, C8, S22 and TU4 together on top of this one: all tests of this patch pass and the type check is clean. One of TU4's own tests (U10) fails there, because M1 and TU4 both change the same lines of `worker.ts`. That is between those two: with TU4 alone on top of this one, every extension test passes.
