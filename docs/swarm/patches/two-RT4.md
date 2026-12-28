# RT4: a child on another child's laptop (0.2 and 0.3)

22 December 2026. Base: `factory/two/base`. Patch: `two-RT4.patch`, applied inside the package root with `patch -p1`.
PROVEN: run or read here. DOCUMENTED: vendor page, linked in `one-RT4.md`. GUESS: needs a laptop.

## What was wrong, and what is in the patch

| `4.md` | In the base? | Now |
|---|---|---|
| Row 11, text 6. With two laptops joined, "Not on the laptop yet" shows whenever the shut one has not answered | No | `cards.ts`: "On one laptop, not on every one yet" when each press has reached at least one. "Not on the laptop yet" only when something has reached none |
| Case G. A code for the wrong child files everything under that child | No | If the `childId` setting is there, the server refuses another child's code **and does not use it up** |
| Text 4. Whose hands were they? | No | Parent page footer, as in `one-RT4.patch` |
| Texts 1, 2, 5. Lock on sleep, no second managed account, join each child on each laptop, old accounts | No | INSTALL.md, as in `one-RT4.patch`, plus: no limits where a child has not joined |
| Text 3. A line in the list read to the child | No | Left out of the list, which T13.1 says is full. INSTALL.md gives the words to say |
| Rows 1 and 2. A laptop that has not joined must say so, and keep fun shut | No | **Not here.** `4.md` says to build the one in `3.md`. `two-RT3.patch` has `hello` and `mustJoin` |
| "Someone else was using it", sign-out across devices, a "two laptops at once" line | | Struck out by the judge |

The judge's three lines for row 11 covered presses only. The base also shows that warning for new limits and for a press taken back, so all three follow one rule now.

**One choice of mine:** a `childId` that is not in the household file is not checked. Refusing would let one slip in Google Admin keep a laptop out for ever.

## Proof

**Before,** with only the tests added:

```
× a press that one of two laptops has is not said to be on none, and one still to hear is not hidden
× the same for new limits, and for a press taken back
AssertionError: expected 'Not on the laptop yet' to be 'On one laptop, not on every one yet'

× a code for another child is refused where the family's settings say whose account it is, and is not used up
AssertionError: promise resolved "{ …(4) }" instead of rejecting
× will not join with another child's code where the settings say whose account this is
AssertionError: expected { ok: true } to deeply equal { ok: false, …(1) }

FAIL  every child on the first screen, then the whole day
      waiting for getByText('They show what was open on a child\'s account, not who was sitting there.') to be visible
```

**After:**

```
vitest run parent contract server extension/test release     Test Files 34 passed (34)   Tests 379 passed (379)
node parent/test/browser.ts                                  All passed
node parent/test/control-browser.ts                          Every job done.
node parent/test/mended-browser.ts                           WAITING
node scripts/typecheck.mjs                                   WAITING
```

"Still joins if whose account this is was typed as no id could be" passed before the change too: it guards the new code. The two browser runs of the parent page came before the joining change, which does not touch that page. The patch goes on to a fresh clone and gives the same files.

**Not tested:** INSTALL.md by anybody. The new sentence on the first screen in a browser with two laptops. Chrome handing over `childId` from a real policy (GUESS; `serverUrl` travels the same way).

## Risks

- "On one laptop" can be the wrong one: the laptop in use may be the one that has not heard. The line says so and never goes quiet. "Changed today" names each laptop.
- A laptop already joined under the wrong child stays so. The check is only at joining.
- `childId` does nothing until a parent sets it. Update the server before the laptops, as always. An older server ignores the field.
- The secondary account setting may do nothing, or may shut out a school account. INSTALL.md marks it unproven.

## What it may clash with

- **`two-RT3.patch`** adds the same `childId` setting. Tried after this one, it is refused in `extension/src/address.ts`, `managed-schema.json` and `extension/README.md`. In each, take RT3's lines, and keep this patch's `Id.optional().catch(undefined)` for `childId`: with a plain string there, an id with a space in it would stop a laptop joining. Then mend two sentences in INSTALL.md that RT3 makes untrue where its settings are on: "nothing on your phone tells you", and "there are no limits".
- **`two-RT6.patch`** goes on after this one. Where both write about an old Family Link account, keep RT6's words: they leave the parents the choice.
- **`two-RT1.patch`**: one piece of INSTALL.md is refused. Keep both sets of rows.
- **`one-RT4.patch`** has the same INSTALL.md and footer lines. Put them in once. "Jobs with no page yet" in `deploy/README.md` is copied from 0.1 word for word.
- **`redteam/18.md`, patch 2** names the laptop with old limits, just below this line. Both can stay. Its footer words change the same line as this.
