# TU6: tests U55, U56 and U57

23 December 2026, checked and corrected the same day by a second agent. Patch: `two-TU6.patch`, for 0.2, `patch -p1` on `factory/two/base`. PROVEN means run here, on stand-ins for Chrome with the real server in one process. Nothing was tried on ChromeOS.

## Read this first: how to put it in

U55 and U56 showed two real faults that RT13 and RT18 already mend. Their lines are used unchanged, so there is no second cure.

- **After RT13 or RT18, or both: use `patch -N`.** It skips the lines already there (`limits.ts` after RT13, `link.ts` after RT18), ends with code 1 and leaves a `.rej` for each. Delete those. Nothing is dropped by hand. PROVEN with both in.

## What was wrong

| Row | On the base | Change |
|---|---|---|
| U55 | **Fault.** The limits sheet had "If it was not for school, may you take minutes?" | Two lines removed from `parent/src/sheets/limits.ts`. The server still takes by direct call, on purpose |
| U56 | **Fault.** A network that never answers gave "For a grown-up: Talking to home: signal timed out" | `extension/src/enforce/link.ts` treats a `TimeoutError` as being away |
| U57 | **Passes** | Test only |

## The tests

- `parent/test/no-taking.test.ts` (U55): no page's source names the setting, except the first limits, which say no. The limits sheet shows no switch, even where taking is on.
- `server/test/control/minutes.test.ts` (U55, second half): switched on from tomorrow by direct call, tomorrow's minutes are taken for today's time, and the server accepts it.
- `extension/test/enforce/home-stumbles.test.ts` (U56 and U57). U56 reads what the child's page is given, both awake and after a sleep. U57 checks that the check-in with the stop comes in the same talk as the bad items.

`mended.test.ts` already covered part of U57: one bad address, and one bad question. New here: a good claim beside a bad one, and "in the same talk".

## What the check changed

- The U56 test was RT18's, less its sleep step, and would have been in `home.test.ts` twice after RT18. It now has its own file, sees what the child sees, and has the sleep step. `home.ts` and `home.test.ts` are no longer touched.
- U57's set-up is shorter, and the time of each call is now checked too.
- U55's search of the source missed some ways of writing the setting. It now looks for the name anywhere.

## Proof 

New tests on base code: **3 failed, 10 passed**. The two U55 page tests and U56 failed. U57 and the server test passed.

```
expected [ 'saving.ts', 'sheets/limits.ts' ] to deeply equal [ 'saving.ts' ]
expected '...' not to match /take minutes/i
expected 'Talking to home: signal timed out' to be null
```

With the patch: 13 passed. Then the code was broken on purpose. Each time only the test meant for it failed:

| Broken | Result |
|---|---|
| A bad question ends the talk | U57: no check-in reached |
| Claims are not tried one by one | U57: the good claim never goes alone |
| A bad claim ends the talk | U57: no check-in reached |
| The server reads today's rules, not that day's | U55: "You chose never to take minutes" |

Fresh clone from the saved patch: `extension/test/enforce`, `parent/test` and `minutes.test.ts`, 137 passed. Types ok for extension, parent and server. `node parent/test/control-browser.ts limits` (run on the clone before, same files): every job done.
With RT13 and RT18 in first: 29 passed in the five files nearest, types ok.
In Node, a real call to a server that never answers ends in a `TimeoutError` that is not a `TypeError`. Not tried in Chrome here.

## Risks

- Any new line in `parent/src` with `mayTakeMinutes` in it fails U55, even one that only reads it. That is meant.
- If taking was already on for a child, no page can turn it off. Nobody should be in that state: 0.2 is not yet released.
- A home server that is up but hangs also puts no line on the child's page.
- U57's bad items are spoilt on the way out, then refused by the real contract check. A bad item already in saved storage is not tested.

## May clash with

- **T14_2:** one hunk in `limits.ts`. It rewords the switch that this removes. Drop its line.
- Dry run after each of NC1, NC7, NC8, NC18, NE10, NE15, NE17, NP11, NR1, NR12, NR18, RT4, RT21, RT24, T13_2, T15_1, T17_2, T19_1 and TU8, on the three existing files this touches: clean. Not run together.
