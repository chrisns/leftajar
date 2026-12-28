# NP18: "look: sheets" now fails when a sheet has a fault

Base `factory/two/base`. Patch: `two-NP18.patch`, one test file, three lines. The base did not have it. Clones deleted.

## What was wrong
`parent/test/control-browser.ts` ran the audit (contrast, target size, cut-off words, sideways scrolling) on eight sheets, then caught each failure and only printed it. The check still said `ok` and the script exited 0.

## The change
Each sheet's faults are still printed as they are found. The sheet's name is now kept too, and the check fails at the end if any name was kept, so all eight are looked at first. This is also item 5 of change 6 in `tune/20.md` (T20.4). No product code changed. The unbroken sheets have no faults.

## What the second look changed
The first version kept the fault text and printed it only at the end. `check()` shows 14 lines of a failure, so it hid all but the first 10 faults, and a sheet that would not open would have lost the faults already found. Printing at once avoids both, and is shorter.

## Proof (PROVEN, fresh clone, patch applied, 23 December 2026)

| Test | Pages | Result |
|---|---|---|
| New | as they are | `ok`, exit 0 |
| Old | sheet footer buttons made 30 high | prints faults on 7 sheets, then `ok`, exit 0 |
| New | the same break | same 7 printed, `FAIL`, names the 7 (`sites` has no footer button), exit 1 |
| New | Close button 30 high, heading `#bbb` | `FAIL`, names all 8, all 16 faults printed, exit 1 |

Pages put back: parent type check ok (both configs), every job in `control-browser.ts` ok. The unit tests do not import this file and were not run again.

## Risks
- Tests only.
- No release step runs these browser tests (P14, noted in `tune/20.md`), so this only bites when someone runs them.

## May clash with
Applied to this one file after each other two-* patch that touches it, one at a time (first word: the other patch on plain base, NOBASE means it does not fit there by itself; second: NP18 on top, or on base for a NOBASE). Text only, tests not run together:

```
two-NE5 NOBASE ok
two-NP11 NOBASE ok
two-NP17 NOBASE ok
two-NP2 ok ok
two-NP20 ok ok
two-NP21 NOBASE ok
two-NP22 ok ok
two-NP23 ok ok
two-NP3 ok ok
two-NP4 ok ok
two-NP6 ok ok
two-NP9 ok ok
two-RT10 ok ok
two-RT13 ok ok
two-RT24 ok ok
two-T11_2 ok ok
two-T11_3 ok ok
two-T13_2 ok ok
two-T14_2 ok ok
two-T15_1 ok ok
two-T16_1 ok ok
two-T19_1 ok ok
two-T9_2 ok ok
two-T9_3 ok ok
two-TS3 ok ok
```

T20.4 moves `audit()` to `parent/test/audit.ts`. It should keep this change, and its item 5 is then done.
