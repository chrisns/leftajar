# TU4: tests U10, U11 and U12, and the two faults they found

22 December 2026. Base: `factory/one/base`. Patch: `one-TU4.patch`, from the top of the 0.1 tree with `patch -p1`.
PROVEN means run here with the stand-ins for Chrome, the database and the server. Nothing was run in a browser, the VM or on a laptop.

## What was wrong

| Row | On the base | Now |
|---|---|---|
| **U10.** Three pictures, offline, clock back 5 hours, restart, two more | **Fault.** Pictures 4 and 5 were filed 5 hours early | All five in true order, a minute or so apart |
| **U11.** Ten waiting offline, restart, clock on 8 days, one more | **Fault.** One left. All ten deleted for good | Eleven wait. The ten arrive when home is back |
| **U12.** A fortnight away, two hours a day | Sound: about 840 arrived. Kept as a test, both with the lid only shut and with a restart each day | The same 840 arrive, though about 1,680 wait first after restarts, as the plan expects |

The cures are J3 and Fix 3 in `redteam/19.md`.

## The change

- **Clock put back (J3).** Home is asked the time. If home is away, the laptop carries on from the last minute. This is the same code as in the RT19 clone, on purpose.
- **Clock put forward (Fix 3).** After Chrome restarts, nothing is deleted for its age until home has answered once. The limits on number and size still hold.
- **When home answers,** old pictures are cleared before the rest are sent. Without this, the first week would be sent only for the server to throw it away.

**Two differences from `19.md`:**

1. Its Fix 3 cannot be pasted in. It passes minus infinity as the date. The base now measures age both ways, so that would delete every picture. I pass "not known" (`null`). It also came before the base's clear-out each minute, which needs the same rule.
2. The judge wanted age ignored **whenever** home is out of touch. I ignore it only **from a restart until home answers**. The judge's rule would break the E13 promise, that nothing waits longer than the household keeps pictures, on every long offline spell. **The cost:** after about four hours asleep offline, a child can set the clock with no restart (DOCUMENTED in `19.md`, not checked again here), and waiting pictures can still be deleted that way. To choose the judge's rule, use RT19's `homeAnswered` in the two places `heardHome` is read, and change the E13 test.

## Proof before (new tests, old code)

```
× keeps five pictures in true order when the clock is put back 5 hours between them (U10)
  AssertionError: picture 4, minutes since the first: -296.98: expected 299.98 to be less than 1.5
× deletes nothing that waits when the clock is put forward 8 days ... (U11)
  AssertionError: expected 1 to be 11
× sends the last week of a fortnight away ... when restarted each day (U12)
  AssertionError: 841 waiting: expected 839 to be less than 20
Tests  3 failed | 1 passed (4)
```

The third fails only on how many wait, which is what Fix 3 changes. It is not a fault in the base.

## Proof after

```
npx vitest run extension --maxWorkers=1
Test Files  6 passed (6)
     Tests  76 passed (76)
npm run typecheck: all 11 projects ok
```

Then each part was broken in turn, in a throwaway copy:

| Broken | Tests that fail |
|---|---|
| Clock put back not handled | U10 |
| Clear-out each minute ignores the rule | U11, U12 restarted |
| Saving a picture ignores the rule | U11, U12 restarted |
| No clear-out when home answers | U12 restarted: week-old pictures are sent |
| Home's answer never remembered | Both U12, and the three E13 tests |
| The shelf ages by a date it was told is not known | Nine, in five files |

The patch applies to a fresh clone and matches.

## Risks

- **For parents to know:** if a laptop is restarted on a trip longer than 7 days, pictures can wait on it for more than 7 days, until it is home. The child's page says 7 days. `redteam/18.md` accepts this and says to put it in the trip guide.
- **A clock put forward and then right again while away,** for example by hotel Wi-Fi, stays ahead until home answers. Later pictures from that trip are then filed late, and are lost if the clock was over 7 days ahead. The same happens if it is put back and then right again. The judge accepted this cost. 0.2 has the same fault as NR5, with a cure that could be copied.
- The one picture taken while the clock was 8 days ahead is lost when home answers. Its true time cannot be known.
- The real database takes the new "not known" date by type check only. `extension/scripts/browser.ts` was not run.
- **0.2** (`leftajar-next/trial`) needs both cures too. Not touched.

## May clash with

- **RT19** (no patch saved yet). Three files need joining by hand: `send.ts`, `state.ts` and one piece of `worker.ts`. Keep one `ifClockWentBack`, keep both `homeAnswered` and `heardHome`, and set `heardHome` after `answered(true)`. I joined them that way: 85 of 85 tests pass, and types are ok.
- **RT18:** only the shelf line in `extension/README.md`. Keep its numbers and my sentence. 78 of 78 pass together. Its guide left out one line to add back **if Fix 3 goes in, and now it does**: "Older ones may sit on the laptop until it is home."
- **E11:** none. 77 of 77 pass together.
- **E10 and M1:** one piece each in `everyMinute`, and M1's README line. Keep M1's `silent = 0`. For E10, call `ifClockWentBack`, then `checkClock`, then `dropOld`. Not tried together.
- **T1.1:** the README line only.
- **E13** asks everybody to keep `await dropOld(worker)` and the `Math.min`. Both are kept.
