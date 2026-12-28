# T11.2: new messages first, old ones labelled

Built from `tune/11.md` change 1 only. Change 2 ("See it" on a search result, T11.3) and patch 3 (T11.4) are not in it.

## What was wrong

"Every message" sat under all the "To look at" rows, including the rows of pages nobody marked. It listed every message again each day, with nothing to say which were there before. In a shared document that carries eight old comments, the one new unkind one looked like all the others.

## What changed

- Flag and "Messages" rows come first, then "Every message", then the other rows. Nothing is removed and no row is reordered within its group.
- A copied message already on that page on an earlier day still held goes under "Also there on an earlier day". Parent and child see the same.
- The row says "none of them new" or "1 of them new".
- A second identical copy ("go away" twice) counts as new. Lines read from a picture are never called old.
- Contract: two optional fields (`FoundMessage.seenBefore`, `FindInput.before.messages`).

## Proof

Before (new tests, base source):

```
FAIL find/test/find.test.ts > new messages and old ones > the row says how many are new
  - "1 message on “Rivers project”, none of them new"
  + "1 message on “Rivers project”"
FAIL server/test/control/notes.test.ts > a message that was on the page on an earlier day is called old, and only that one
  "You can colour the lava":  - true  + false
Tests  4 failed | 44 passed (48)
FAIL  a parent is shown the words near the top, new ones first and old ones labelled
      not on the page: Also there on an earlier day
FAIL  the child is shown the words near the top, new ones first and old ones labelled
```

After:

```
vitest find/test server/test/control contract   163 passed, and one old exact-shape expectation of
  `before` to update (done in this patch: it gained the `messages` map)
vitest server/test/control/notes.test.ts        8 passed
vitest parent/test                              46 passed
typecheck -- contract find server parent        all eight ok
node parent/test/control-browser.ts             Every job done.
```

The week test gives the figures `11.md` predicts: 9, 11, 12, 13, 14 listed; 9, 2, 1, 1, 2 new; next Monday 15 and 1.

The order check was also seen red on its own: with "Every message" moved back to the bottom, both browser checks
fail with "the words are under the other rows".

The patch applies to a fresh clone of the base and gives the same files as the work copy.

## Risks

- "New" means new to the page, not new to that parent. Old ones stay on show.
- A message deleted and posted again word for word on a later day is called old.
- "Earlier day" reaches only as far as pictures are kept (7 days).
- Two documents at one address-and-title key are treated as one, as the list already does.
- The server's own `seenBefore` (`server/src/control/notes.ts`) now imports `mostAtOnce` from `find/`; the server already depends on that package.
- The contract changed, so `npm run prove` (T22.1) will want the wire record. Not run here.
- Nothing has met a real Google document.

## Clashes

NF1 is not in this patch and should go in first: without it a help search read as a message would now be nearer the top.

Dry run, on top of this patch, of all 54 other `two-*.patch` files that touch one of its files. Four did not apply:

- `two-NF3.patch` and `two-NF27.patch`: one hunk each in `find/src/marks.ts`.
- `two-RT10.patch`: one hunk in `parent/src/look.ts`.
- `two-NF10.patch`: fails on the base alone too, so not caused here.

The first three apply to the base alone, so each needs a hand join. The other 50 apply, including NF1, T11_3, T13_2 and T14_2. Dry runs only: no join was type checked or tested.

A silent clash no dry run shows: anything that rebuilds or caches the server's `before` (`4.md` floats this) must carry `messages`, or nothing is ever called old.
