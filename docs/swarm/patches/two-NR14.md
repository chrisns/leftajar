# NR14: "No laptop call can say whose it is" checks nothing for asks or lists

## What was wrong
`contract/test/wire.test.ts` only read the top-level `shape` of each call's input. `ask` is a union, so its list of fields was empty. Lists and nested objects were never opened. The base did not have a fix. The product code is right today.

## Change (tests only)
A small `fieldNames` walker opens objects, unions, arrays, optional, nullable and default. It throws on any other kind of schema, and on a loose object, so nothing passes unread. One new test covers the walker itself. The existing rule now uses it.

Added on review: `pair` is a laptop's call too, but its caller is 'anyone', so it was only checked for `by`. A `childId` there would have passed. It is now held to the laptop's list by name, not every 'anyone' call, because two-RT3 adds a `hello` that carries `childId` on purpose.

## Proof
Run on a fresh clone of the base, one break at a time.

| Break | Old test | New test |
|---|---|---|
| None | not run on its own | 9 passed |
| `childId` in `pair` | passed (the fault) | failed, names `pair` |
| `childId` in the site branch of `ask` (union) | passed (the fault) | failed, names `ask` |
| `deviceId` in `Claim` (list) | passed (the fault) | failed, names `sendClaims` |
| `by` in the give branch of a parent's `press` (nested union) | passed (the fault) | failed, names `press` |
| `childId` at the top of `raiseFlag` | failed | failed |

`npm run typecheck`: ok. `vitest run contract`: 5 files, 50 tests passed.

## Risks
- A future call using a new kind of schema (record, tuple, lazy, pipe, intersection) fails this test until the walker learns it. That is intended.
- It checks names at any depth, so a harmless nested field called `by`, `childId` or `deviceId` would also fail.

## May clash with
Three patches touch the same test file. Each was applied after this one and its wire test run.

- two-RT3: applies, 9 of 9 pass.
- one-C9 and one-C12: both also add a `z` import from zod. The patches apply without complaint, but the file then has it twice and will not load. **When joining, keep one `import * as z from 'zod'`** (`leftajar` already has it). With one import, both of this item's tests pass. The two other failures seen with each come from those 0.1 patches meeting this base's 0.2 and 0.3 samples, not from this item.
