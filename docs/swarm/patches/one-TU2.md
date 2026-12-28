# TU2. Rows U4, U5 and U6 as permanent tests

22 December 2026. Base: `factory/one/base`. Patch: `one-TU2.patch` (from the top of the 0.1 tree, `patch -p1`). Everything below is PROVEN with the stand-in for Chrome, on a desktop computer. **No real disk was filled and no real Chrome was used.**

**In short:** ten tests in a new file, `extension/test/trouble.test.ts`. They found two real faults, both mended here with four changed places. One expectation in U5 is not followed, on purpose (below).

## What was wrong

| Row | Base | Now |
|---|---|---|
| **U4** Chrome refuses the sign | **Real fault.** No pictures arrive and no heartbeats go, so a mended version is never heard of. The same if Chrome never answers | A sign that cannot be drawn in 2 seconds is noted and left. Five pictures, five heartbeats |
| **U5**, last part: saved settings cannot be read at start | **Real fault.** The sign has "!" but still says "Pictures are on", from the manifest | It says the "not working" words |
| **U5**, the rest | Already right | Test only |
| **U6** | Already right. The plan's "today: neither" is about older code | Test only |

The mends are not mine. They are copied exactly, so each is built once:

- `src/sign.ts`: `redteam/21.md` change 9, as written for RT21, with the time limit. RT21 had no saved patch when I looked.
- `src/worker.ts`: two places from `one-RT20.patch`.

## Where the tests differ from the plan

- **U5, "No restart until saving works, then one".** The test expects **one restart at once**, and none later. The base chose this and `undo.test.ts` holds it; RT20 kept it. The update may be what mends the saving. Waiting would not hold anyway: ChromeOS puts a waiting update in whenever the worker stops (noted in `fake-chrome.ts` as seen). The laptop stays joined and says "trouble" throughout, whether or not the new version takes.
- **U5, pictures.** They have their own store, so all 12 still arrive. RT20's test covers both stores full.
- **U6, second part.** "Send it straight home" is not built, so gaps are expected, as the plan says. After 11 + 12 + 5 minutes the record is one gap, `no-room 28`, and pictures start again by themselves.

## Proof before (new tests, old code)

```
× ... drawing the sign is refused (worker stopped each time: false)   expected [ +0, +0 ] to deeply equal [ 5, 5 ]
× ... drawing the sign is refused (worker stopped each time: true)    Not allowed  (start, worker.ts:63)
× ... drawing the sign never ends (both)                              Test timed out in 15000ms
× does not say that pictures are on when what was saved cannot be read
-   "Pictures are not working. It is not your fault.",
+   "Pictures are on. Click to see them.",
Tests  5 failed | 5 passed (10)
```

(The sign tests were renamed slightly after this run.)

## Proof after

```
npx vitest run extension --maxWorkers=1    Test Files  6 passed (6)   Tests  82 passed (82)
npm run typecheck                          all 11 projects ok
```

The parts that passed at once were proved by breaking the code, one break at a time, then putting it back:

| Broken | What fails |
|---|---|
| No time limit on the sign | Both "never ends" tests |
| A failed save throws | U5: no heartbeat at all, and no restart |
| Missed time worked out from the disk and called "not in use" (the old way) | U5: 12 false gaps, "not-in-use 17:02:01-17:14:01" the longest |
| Never restarts for an update | U5, both |
| A picture taken but not kept counts as worked | U6: the sign says "Pictures are on", home is told nothing |
| A gap that cannot be kept ends the minute | U6: `no-room 12, failed 17`, not `no-room 28` |
| A gap that cannot be kept is forgotten | U6: `no-room 11` |

The patch goes on a fresh clone and gives the same files.

## Risks

- **A broken sign is quiet.** If only the sign fails, a child sees an old one and a parent is not told. There is only a line in the laptop's console. Pictures matter more.
- **An update that never takes, on a full disk,** can be tried again each time Chrome hands it over, because the first try could not be written down. Chrome spaces its looks by about five hours. V51 should watch for it.
- **"No room" depends on Chrome's error saying "quota".** That is still a GUESS (E5). If not, the gap reads `failed`, and the alarm is still right.

## May clash with

Each was applied first, then this one. The ten tests were then run.

| Patch | Result | Do |
|---|---|---|
| `one-E6` | **Applies cleanly but does not compile**: two imports from `small.ts` in `sign.ts` | Keep the one line `import { within, words } from './small.ts';` |
| `one-RT17` | One piece of `sign.ts` refused. The four sign tests then fail, as they should | Keep RT17's `const title` line, and put the `try` with `within` round the `Promise.all` |
| `one-RT20` | `worker.ts` refused, because it is already there. 10 passed | Skip that part |
| RT21, when saved | `sign.ts` should be identical, and refused for the same reason. Not tried | Skip that part. Its sign test in `worker.test.ts` repeats U4: keep either |
| `one-M1`, `one-RT24`, `one-E10`, `one-E12` | None. 10 passed with each | |
| `one-RT14` | Applies. Tests not run with it. They use `signs.bad`, not its words | |

`leftajar-next/trial` was not looked at. When it is merged with 0.1, run this file against it.
