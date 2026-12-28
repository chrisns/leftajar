# NF11: where name and time share a line, the last line of a message was dropped

**Built.** The base did not have it. Patch: `two-NF11.patch` (`find/src/messages.ts`, `find/test/find.test.ts`).

## What was wrong

In a picture, the line just above a time was taken to be the next sender's name and removed from the message above. Where a heading reads "Ada 16:41" the name is already on the time's line, so the line removed was the last line of the previous message.

## Fix

The line above is removed only when the time stands alone on its line, with at most a day or date either side ("16:41 Today", "Yesterday 4:04 PM").

## Proof

Before (new test, old code):

```
 FAIL  find/test/find.test.ts > messages > a time that shares its line with a name takes nothing from the message above
AssertionError: expected [ 'stop it' ] to deeply equal [ 'nobody likes you', 'stop it' ]
      Tests  1 failed | 37 passed (38)
```

After:

```
npx vitest run find/test/find.test.ts:  Tests 38 passed (38)
npm run typecheck -- find:              find/tsconfig.json: ok, find/tsconfig.tools.json: ok
npx vitest run find:                    Test Files 4 passed (4), Tests 49 passed (49)
```

The `find:` and type check figures come from one run of about three minutes on this code; its full-suite log was later overwritten by a second run that never started. The patch applies to a fresh clone of the base and gives the same tree. The new test also holds the other side: a bare time (with a day before or after it) still removes the name above.

## Risks

- Layouts of real sites are untried.
- A time line with anything else on it (an icon read as a mark or letter) is no longer "alone", so a name above it would be joined to the previous message. That adds a word; it loses nothing.
- A heading with a weekday ("Mon 16:41") is not counted as alone, so the name above it joins the previous message.
- A line inside a message that itself ends in a time still ends that message there, as before.

## May clash with

- `two-NF6.patch` changes the same function. It applies cleanly on top of this patch (checked). The joined tree was **not** tested or type-checked. NF6 adds a parameter also called `alone`; the constant here shadows it inside one block, which is legal but worth renaming to `bare` when joining.
- **A fault in NF6's pattern, for whoever joins them:** its `onlyTime` has no word boundary before the clock, so "Ada 16:41" and "Milo 16:40" count as a bare time (day "Ada 1", time "6:41"; tried in plain JavaScript with the same expression). Do not replace this patch's pattern with it unless `\b` is added before `${clock}`.
- Put this and NF6 in before `tune/11.md` patch 3, and place patch 3 by hand. None of `tune/11.md`, `11a.md` or `11b.md` cures this item. Its `isName` (`tune/11b.md`) also treats the line above any time as a name, so it should use the same "time stands alone" test (by reading, not run).
