# T9.3: a child's "Someone was horrible to me" reaches the top of the parents' page

23 December 2026. Patch: `two-T9_3.patch` (`patch -p1` on `factory/two/base`; applies to a fresh clone and gives the same files).

## What was wrong (the base had none of it)

| Before | After |
|---|---|
| The server sent `unseenFlags` and no parent code read it | A card above the asks and every child, however old the flag is |
| One parent's look cleared it for both | It waits for each parent. The second is told "Sam has seen it" |
| A flag older than 7 days, once opened, was cleared away at the next clean-up | The other parent has 7 days from the first look |

The card says "Juniper has something to tell you", when, and "Go and find them. Listen first." It does not say what they chose: a phone may be lying on a table. One button, "I am going to talk to Juniper". A tap that does not get through leaves the card, with "Try again".

Server: new table `flag_sees` as a new migration step. A parent's own flag on a picture waits for neither parent. Words and code for the card follow `tune/9b.md` section 5 and `redteam/24.md` fix 5.

## Proof

Server test before:

```
× a child's flag waits for each parent: one opening it does not take it off the other's page
  expected [] to match object [ { id: 'flag-1', seen: { by: 'Alex' } } ]
Tests  1 failed | 7 passed (8)
```

Browser checks before (server part in, no card):

```
FAIL  told: at the top, however old, above what was asked, until a parent taps
FAIL  told: a tap that did not get through leaves it there, to try again
FAIL  told: the second parent is told the first has seen it
3 failed.
```

The 7 day rule, with the old clean-up line put back:

```
× a child's old flag opened by one parent is kept the kept days more for the other, then goes
  expected [] to have a length of 1 but got +0
```

After:

```
typecheck: ok
vitest server parent contract: Test Files 22 passed (22), Tests 195 passed (195)
control-browser.ts: Every job done (the 3 "told" checks among them)
browser.ts and mended-browser.ts: All passed
after the last fix (below), server type check and server/test/control: Tests 66 passed (66)
```

The last fix was found in review: the first version named the first parent in the household file as having seen a flag the other parent raised. It has its own test (`expected by "Sam", received "Alex"` before). The browser checks and the parent and contract tests were run before that one server line.

## Joining with two-TU11 (do this, do not apply both whole)

TU11 has already built the server half (`flag_sees`). This patch uses the same names and code, so the two differ only in what TU11 lacks. Take it once:

1. Apply `two-TU11.patch` whole.
2. From this patch add: `contract/src/control-views.ts`, the four `parent/` files, `server/src/control/clean-up.ts` and `server/test/control/notes.test.ts`.
3. In `server/src/control/flags.ts`, in `flagPicture`, add `for (const { name } of core.household.parents) see(core, name, id);` on the line **after** `see(core, by, id);`. Without it the new clean-up rule would keep a parent's own flag up to 7 days longer than its picture.

Tried exactly so on a clone, with the last fix: server type check ok, `server/test/control` 71 passed and 1 todo. Before the last fix the same join also passed the parent and contract tests and `control-browser.ts`.

## Risks

- Not tried on a real phone. PROVEN only in a headless browser at 390 wide. The new card was not audited at 320 wide or with double size text.
- One card for each flag. A child who presses five times makes five cards, and the asks move down.
- A child's flag older than 7 days can now stay up to 7 days more, after the first parent looks.
- Both parents must sign in under their own names, or one look counts for both.
- A name taken out of the household file still counts towards "all parents have seen it".
- An older server will not open the database after this step.

## Clashes

Dry run of every `two-*.patch` that touches one of these files, on top of this patch (23 December). Tests not run together.

| Patch | Refused hunks in | What to do |
|---|---|---|
| `two-TU11` | `control.ts`, `flags.ts`, `db.ts`, `migration.test.ts` | The recipe above |
| `two-RT3`, `two-RT21` | `db.ts`, `migration.test.ts` (RT3 also `parent-page.ts`) | Keep both migration steps, in the order joined, and move the version numbers up by one |
| `two-T9_2` | `parent-page.ts` | `${control?.flags()}` goes on the line before `${control?.asks()}` |
| `two-T15_1`, `two-NP4`, `two-TS3`, `two-RT10` | `control.ts` | Join by hand |
| `two-NP19`, `two-RT10`, `two-T11_3` | `control-household.ts` | Keep the `flags` field and the `sawFlag` handler |
| `two-NP23`, `two-TS3` | `control-browser.ts` | Both append at the end: keep both |

The rest applied: NC2, NC4, NC14, NC17, NE5, NF27, NP2, NP3, NP6, NP9, NP11, NP16, NP17, NP18, NP20, NP21, NP22, NR1, RT4, RT5, RT6, RT8, RT9, RT12, RT13, RT15, RT16, RT18, RT20, RT24, T12_6, T13_2, T14_2, T16_1, T17_4.

`two-T17_4` (the ring) is already built. Its own count of waiting flags asks for `seen_at IS NULL`, so it stops after the first parent's look, while the card stays for the other. To ring until both have looked, it must use `flag_sees`.
