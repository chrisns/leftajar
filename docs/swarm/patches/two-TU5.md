# TU5: TEST-PLAN.md rows U52, U53 and U54 as permanent tests

23 December 2026. **Apply `two-RT13.patch` first, then `two-TU5.patch`.** This patch is three new test files and no source.
PROVEN: run here, with a stand-in for Chrome. No real Chrome, laptop or VM.

## What was wrong

The base fails all three rows. Real faults:
- **U52:** homework could be saved, and obeyed, to shut at 04:00 or 16:00.
- **U53:** neither the child nor the other parent was told who changed the limits.
- **U54:** nobody was told that a parent had looked.

`two-RT13.patch` already mends all of these, with browser checks this item did not run. So its cure is used, once. I had first written my own mend; it was thrown away and only the tests kept.

## The tests

| Row | File | What it holds that is worth keeping |
|---|---|---|
| U52 | `server/test/control/told.test.ts`, `extension/test/enforce/told.test.ts` | 04:00, 08:00, 16:00, 18:59, 19:00 and never, through the real server and then from a false server to the laptop |
| U53 | the extension file, and `parent/test/told.test.ts` | The second parent's three saves, then a missed save ("A grown-up"), and the front page words |
| U54 | the server file, and the parent file | Three opens give one name; another day, another child and the child's own look add nothing |

These overlap some of RT13's own tests. If the merger wants fewer tests, this patch can be dropped without losing a mend.

## Proof before (new tests, base source)

The front page and looked tests were then written against my own function; the failures were:

```
× U52: a false server says homework shuts at 04:00, 08:00, 16:00, 18:59   expected 5 to be 1
× U52: homework cannot be saved to shut before 19:00 ...   promise resolved instead of rejecting
× U53: the child is told who changed the limits ...        expected [] to deeply equal [ Array(1) ]
× U53: the front page names who changed limits ...         expected '...' to contain 'Sam changed limits or sites at 12:05.'
× U54: a day says which grown-ups opened it ...            expected undefined to deeply equal []
× U54: each grown-up who looked is named ...               drawLooked is not a function
Tests  9 failed | 2 passed (11)
```

The two that passed are 19:00 and never, which must pass.

## Proof after (base, then RT13, then these)

```
vitest contract rules server extension parent release   Test Files 42 passed (42)   Tests 549 passed (549)
npm run typecheck                                       all packages ok
```

## Broken on purpose, then put back (RT13's code)

| Broken | Result |
|---|---|
| The looked list counts the child and repeats names | U54 server test fails |
| The child's note always names the last to save | U53 laptop test fails: "Alex" where "A grown-up" is due |
| Floor lowered to 16:00 | 5 U52 tests fail |

## Risks

- The extension test uses `extension/test/enforce/home.ts`, so a change there can break it.
- The parent test expects RT13's exact words and its `drawLooked` in `parent/src/look.ts`.
- The lines on the two pages are not checked here. RT13 reports checking them in `control-browser.ts`.
- RT13's own notes list its clashes (`link.ts` with NE10, and others).

## For the parents

19:00 is a suggestion. It is one line, `earliestHomeworkCloses` in `contract/src/rules.ts`.
