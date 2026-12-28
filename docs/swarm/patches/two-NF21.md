# NF21: the "homework alongside" reason could be deleted unnoticed

Tests only. One file: `find/test/find.test.ts`. No product code changed.

## What was wrong

`find/src/suggest.ts` lines 129 to 131 add the one fact in a child's favour for working beside their homework. No test noticed if it went. The base did not have the fix.

## What is added

1. F6 (an invented evening: a penguin camera with the animal diary beside it) gives that reason, with its wording, and still says "cannot-tell".
2. Three differently named camera pages with the diary beside them: two kinds of fact, so it says "school".

## Proof

With lines 129 to 131 deleted (suggest.ts put back afterwards, byte for byte the same as base):

```
× a homework page alongside is given as a reason
× a homework page alongside and topic names are two kinds of fact, so it says school
Tests  2 failed | 37 passed (39)
  first:  expected reasons [returned-to-schoolwork ... 12 pictures], received []
  second: expected says "school", received "cannot-tell"
```

With the code as it is:

```
find/test/find.test.ts      Tests  39 passed (39)
find/test (all)             Test Files 4 passed (4), Tests 50 passed (50)
npm run typecheck           every package ok
```

The patch applies to a fresh clone of the base.

## Risks

The first test pins the reason's exact wording, so a change of wording must change the test too.

## May clash with

Other items that edit the "for school, or own interest" block of `find.test.ts` (NF22, NF23). The hunk goes just before "three pictures are too few". Any change to F6 in `fixtures/evenings.json` or to the reason text in `suggest.ts` would need the test updating.
