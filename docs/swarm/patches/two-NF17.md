# NF17: the 41-document result is printed and not checked (two)

Tests only. No product code changed. The base did not have it.

## What was wrong
`find/scripts/browser.ts` printed "23 exactly right, 17 open but empty" and checked neither. A copier that had got worse could still exit 0 and overwrite `find/test/fixtures/copied.json`, which `find.test.ts` and `measure.ts` trust. Nothing held the two message totals in the README.

## The change
- `browser.ts`: checks 23 and 17, and saves `copied.json` only when every check passed. Otherwise it prints "copied.json was NOT saved." and exits 1.
- `find.test.ts`: one new test holds listed / warned / silent for the 98 messages. Copied from the page: 76 / 5 / 17. Copying failed: 66 / 15 / 17. These match find/README.md.

## Proof, before
Deliberate break in `comments()` (temporary): any page with a `.docos-thread` says "shut". The old script:
```
Comments in 41 drawn documents: 1 exactly right, and 17 open but empty, which we call shut. Wrong: [...]
PASS  no panel was said to be read with messages missing
Chromium 151.0.7922.34, 0 failed
EXIT 0
copied.json CHANGED
```
Totals test, with one panel in `copied.json` turned to "shut": 1 failed, 37 passed (expected listed 76, warned 5; got 75, 6).

## Proof, after
Same break, new script:
```
FAIL  as many right as before: 23, and 17 open but empty: {"right":1,"empty":17}
copied.json was NOT saved.
Chromium 151.0.7922.34, 1 failed
EXIT 1
copied.json SAME as base
```
Break removed:
```
Comments in 41 drawn documents: 23 exactly right, and 17 open but empty, which we call shut. Wrong: ["doc-code-changed-30s: said shut, should be unreadable"]
PASS  as many right as before: 23, and 17 open but empty
Chromium 151.0.7922.34, 0 failed
EXIT 0
copied.json SAME as base
typecheck find: find/tsconfig.json ok, find/tsconfig.tools.json ok
vitest run find: 4 files, 49 passed
```

## Risks
- A copier that gets better also fails the check and saves nothing, until someone edits 23, 17 (and perhaps the totals) by hand. That is intended.
- The counts depend on the Chromium used (151 here).
- `browser.ts` is not part of `npm test`, so the 23/17 check only works when someone runs it.

## May clash with
- Items that edit `find.test.ts` (NF1, 2, 4, 7, 8, 9, 11, 16, 20, 22, 23, 24): the new test sits in the "measured" block and one import line changed.
- NF1 and NF11 change `messages.ts` and may move the pinned totals. Look at why before changing the numbers.
- No clash with `in-docs.ts`: it is not in this patch.
