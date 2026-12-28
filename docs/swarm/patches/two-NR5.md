# NR5: putting a wrong clock right while offline leaves home time ahead

23 December 2026. Base: `factory/two/base`. Patch: `two-NR5.patch`, from the top of the tree with `patch -p1`. Built by one agent, then attacked, simplified and proved again by a second on a fresh clone. TU4 notes the same fault, but its cure is for picture dates, not this clock.

PROVEN means run here with stand-ins for Chrome and home. Nothing was run in a browser, the VM or on a laptop.

## What was wrong

`look()` in `rules/src/clock.ts` only ever added to the offset. Putting a clock right looks like sleep, so what had been added for the put-back stayed, and home time ran ahead. The same happened to an offset that home itself gave a slow clock.

## The change

Within one worker run, a forward jump that the steady clock did not see now comes off a positive offset first, not below 0. A negative offset is left alone. Differences under the 2 second slack are ignored.

One existing test changed. `mended.test.ts`, "a slow clock put right while in use", expected the game to be shut when home was away. That is this fault. It now uses a clock that jumps 3 hours forward, which keeps its purpose (ask home before shutting). A new test covers the slow clock put right with home away.

## What the second look changed

- The separate "same run" check did nothing: across runs the wall clock is all there is, so no forward jump is ever seen. Removed, and the sum is written once.
- One test line repeated the line above it while claiming to test "too far". It is now a real overshoot, and there is a correction in two steps.
- Nothing tested the 2 second slack on the forward side. Now something does.

## Proof before (new tests, old code)

```
× put right again after being put back      expected '20:00' to be '19:00'
× started in 1970, then given the right time   expected '2083-11-15T14:20' to be '2026-12-08T19:25'
× an unseen jump takes off no more than itself   expected '22:56' to be '21:56'
× a slow clock put right while in use, home away   expected { title: 'Fun is closed now' } to be null
```

In that same old-code run "one page showing an alert does not hold up the rest" also failed. It waits on real seconds and passed in both runs with the patch. Its cause was not looked into; a busy computer is a GUESS.

## Proof after (fresh clone)

```
vitest run rules/test extension/test/enforce    Test Files 9 passed (9), Tests 234 passed (234)
typecheck -- rules extension                    all four settings files ok
```

Each part was broken on purpose, and a test went red each time:

| Broken | Red |
|---|---|
| Not below 0 | the "ran ahead" case |
| No more than the offset | four tests |
| No more than the jump | the "three hours slow" case and the 300 made-up clocks |
| The 2 second slack, forwards | the "nudge" case |
| Asking home first, in `enforce/worker.ts` | both rewritten `mended.test.ts` cases |

The other extension tests (pictures, updates) do not use this code and were not run.

## Risks

- **A new, small cheat. Worth a parent knowing.** Offline: set the clock back 3 hours (nothing gained yet), then shut the lid for 3 hours. Home time wakes 3 hours behind, so fun closes 3 hours late. Before this patch it did not. It works only if the worker lives through the sleep and home does not answer. Minutes used are still counted, and a check-in mends it. The sum is PROVEN in the rules tests only: the stand-in laptop's steady clock counts sleep, so the whole path was not run. That a child can set the clock on a managed Chromebook is a GUESS. Blocking the clock setting by policy would close it (`topics/time-policy.md`). FIX-QUEUE already names this risk.
- Honest sleep on a slow clock, where home gave the offset, now also runs slow by up to the offset until home answers.
- **Not mended: a correction that arrives after the worker has restarted.** Home time stays ahead until a check-in, as before. So a 1970 start is mended only if the right time comes in the same worker life. How often the worker restarts on a real laptop is not measured. It could be covered later by dropping the offset when, across runs, the laptop's own clock has reached the time at home. That was not built or tried: it would let the cheat above work across a shutdown too.
- This relies on the steady clock standing still in sleep. `topics/time-policy.md` says Chromium's source does so, but it is not checked on a real laptop. If it counts sleep, sleep never touches the offset.

## Clashes

No other patch touches `clock.ts`. These edit one of the two test files, and each applied in a dry run on top of this one, one at a time: `two-NC21`, `two-NE1`, `two-NE4`, `two-NE6`, `two-NR3`, `two-NR9`, `two-NR11`, `two-NR12`, `two-NR17`, `two-NR18`, `two-RT6`, `two-RT15`, `two-RT18`, `two-T13_2`, `two-T15_1`. `one-RT15` does not apply, but nor does it apply to the bare base. Their tests were not run together.
