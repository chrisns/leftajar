# T4.3. The same look is written once an hour

23 December 2026. **Status: already done. No patch: the base has it.** It matches what `one-S6.md` describes: a reverse dry run of `one-S6.patch` fits `core.ts`, `family.ts`, `handlers.ts` and the README, and one of the two test hunks (the other test file lines have moved on since). Everything below is PROVEN by reading or running.

## What is in the base

- `server/src/core.ts`: `recordLook`, one line an hour for the same person, child and day.
- `server/src/handlers.ts`: `myDay` and `day` use it. Pictures still use `record`, one line each, which is "day lines only".
- `server/src/family.ts`: `looks: new Map()`, in memory, no database change.
- `server/README.md` "Written down": says so, and says neighbours of a full picture get lines too (T8.4).
- `server/test/access.test.ts`: "a page left open writes one line an hour, for each person and each day" (includes the clock put back), and "a day that cannot be written down is not shown, and the next try is still written".

## Proof

Run on a clone of `factory/late/base`, `npx vitest run server/test/access.test.ts --maxWorkers=1`.

As it stands:

```
Test Files  1 passed (1)
     Tests  19 passed (19)
```

With `recordLook` changed back to `record` in `day` and `myDay`:

```
access.test.ts:217  expect(lines()).toEqual([samToday]);
Tests  1 failed | 18 passed (19)
```

Code put back (`cmp` with the base: same), 19 passed again. `node scripts/typecheck.mjs server`:

```
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

Only that one test file was run, not the rest of `server/test`.

## Left open

- B4: no answer found. A parent still has to say how looks at a strip are written. Until then small pictures stay one line each. If they pick the day wording, `tune/4.md` C "second step" has the change, and the S15 test lines change with it.
- `docs/INDEX.md` already says T4.3 is built under another name.

## Risks and clashes

None from this item: nothing changed. The clone is at `factory/late/T4_3`, the same as the base.
