# two-NR18: three sums of time used (FIX-QUEUE.md NR18, Low)

Base: `factory/two/base`. Patch: `two-NR18.patch` (`git apply`, applies to a fresh clone and gives the same files as my copy). The base did not have it. A second agent tried to break it on 23 December, simplified it and saved it again.

## What was wrong

| Copy | Cap on free ("trust") time in one minute |
|---|---|
| `rules/src/minutes.ts` `addUp` (laptop) | 60 s less the fun in that minute |
| `server/src/control/used.ts` `addUp` (server) | the same |
| `parent/src/judge.ts` `trustSeconds` (preview of "for school") | 60 s, fun ignored |

With one laptop playing and another on free time in the same minute, the preview offered back free time the server had never charged. The server's total stood, so only the words on screen were wrong.

## What changed

- One `addUp(minutes, timeZone, answers)` in `contract/src/pot.ts`, beside `pot()`. It is the laptop's version.
- The server's `usedOn` and the parent's `trustSeconds` each pick their day out of it. Their own sums are gone. `@leftajar/rules` no longer exports `addUp` (only its tests used it).
- Server and rules tests expect the same numbers. Only imports, the call and the result's shape changed.

**Changed in the second check:**

- `addUp` no longer takes the child's claims. They could never alter the sum: only a parent's "school" takes time out. The server had to pass an empty list and explain it.
- The parent tests' pretend household had a fourth sum, with no 60 second cap at all. It now uses `addUp` too.
- `rules/README.md` still said `addUp` was in rules. Mended.

## Proof

New file `parent/test/sums.test.ts`: four cases, each through a real server (send, check in, answer), the parent's preview, and the laptop's `usedNow` where one laptop is involved.

Before (base code):

```
× one laptop playing and another on free …: the server, the preview and the laptop agree
AssertionError: expected { funLeft: 3560, trustLeft: 1760 } to deeply equal { funLeft: 3560, trustLeft: 1740 }
      Tests  1 failed | 3 passed (4)
```

After, on a fresh clone, `contract/test rules/test server/test parent/test extension/test`:

```
 Test Files  37 passed (37)
      Tests  494 passed (494)
```

Type check of contract, rules, server, parent and extension: all `ok`. `parent/test/control-browser.ts` (built pages, real browser, pretend household): "Every job done."

With only `parent/src/judge.ts` put back to the old one, the same one test fails with the same numbers. Four faults put into `addUp` on purpose, over 63 tests in four files:

| Fault | Tests that failed |
|---|---|
| Free time ignores fun in the same minute | 3 |
| A parent's answers ignored | 7 |
| Fun not capped at 60 s | 2 |
| Day turns at midnight | 3 |

No laptop or VM run.

## Risks

- Small. The server now also drops a repeated laptop, minute and kind, which its database already did.
- The server now works out the day of play for each minute on every check-in and every `sendCounted`, where it used a database range alone. Small for one family, not measured.
- The contract is in every build, so the laptop's extension changes too, with the same sum as before.

## Clashes (every `two-*.patch` touching the same files, checked against the final copy, 23 December)

| Patch | On top of NR18, by hand |
|---|---|
| `two-NC7` | Imports at the top of `server/test/control/minutes.test.ts`: take NC7's, drop `import { addUp } from '../../src/control/used.ts'`, add `addUp` to the `@leftajar/contract` import |
| `two-NP25` | First import line of `parent/src/judge.ts` becomes `addDays, addUp, pot, whatIsWrongWithCorrection, within, whatIsWrongWith,`. NP25 also drops the `coversHelp` line in `problemWith` |
| `two-RT10` | Its `countedInGap` goes in just above `trustSeconds` in `parent/src/judge.ts`. **It uses `playDay`, which NR18 drops from that import: put it back** |
| `two-T9_3` | `parent/test/control-household.ts`, imports only: keep both (`addUp` in, `standing` out, `type Flag` in) |
| `two-CX-clock-trial.diff` | Holds its own copy of the first NR18. With this one, its call becomes `addUp(counted, rules.timeZone, answers.filter(...))` |
| `two-NC18`, `two-NR6` | `git apply` calls both corrupt, on the base too (lines 28 and 45). A dry run of `patch -p1` takes both on top of NR18 |
| `NC8`, `NP6`, `NR5`, `NR8`, `NR9`, `NR17`, `RT6`, `RT13`, `RT15`, `T11_3`, `T14_2`, `T15_1`, `TU6`, `TU8` | Apply (`git apply --check`) |

Each was tried alone, not all together. Any other patch that imports `addUp` from `used.ts` or `@leftajar/rules` needs the same import change.
