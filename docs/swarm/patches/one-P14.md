# P14. No script or release step ran the parent browser tests

**Built.** Patch: `one-P14.patch`. Apply in `leftajar/` with `patch -p1` or `git apply`. Six files. No product code changes.

## What was wrong

Half of it was already done in the base. `npm run browser` exists and holds both parent scripts, `npm run release` runs it, and a test guards that. So a broken viewer no longer gets through a release. Still missing:

- `npm run prove` ran none of it: only the checks and `proof/scripts/prove.ts`.
- `parent` was not in `mustBeTested`, so a release would have gone out if its unit tests had vanished.

## The change

This is **T22.1**'s runner, fitted by hand, because its patch was cut before `npm run browser` existed.

- `proof/scripts/all.ts` (new, 17 lines): runs `prove.ts`, both parent scripts and the extension's, one at a time. It carries on after a failure and ends "Everything passed" or "NOT READY", with a matching exit code.
- `prove` is now the checks, then `all.ts`, with `caffeinate` so the computer should not sleep or lock.
- `parent` is in `mustBeTested`.
- One new test fails if a script is in `browser` but not in what `prove` runs.
- README says so.

**Left out of T22.1, on purpose**

| Part | Why |
|---|---|
| `--two-at-once` | Off by default and not measured. Add it with T22.3 if its measurement passes |
| The "start before 23:20" guard | `prove.ts` goes first and refuses after 23:40 by itself. R9 stays queued |
| "This ran the quick tests only", and "18 minutes, unattended" | No longer true: release runs the browser tests too |
| The wire record words | C12 has the better cure |

## Proof (PROVEN by running, unless marked)

**Before**, new tests, old settings:

```
AssertionError: expected [ 'contract', 'extension', 'server' ] to include 'parent'
AssertionError: expected 'npm run check && node proof/scripts/p...' to contain 'extension/scripts/browser.ts'
      Tests  2 failed | 43 passed (45)
```

**After:** release and parent unit tests `64 passed (64)`. Type check: all 11 parts ok.

**The fault described.** I took `dialog.showModal()` out of `viewer.ts`, so no picture opens:

```
npx vitest run parent          19 passed (19)      the unit tests see nothing
node parent/test/browser.ts    8 FAILED, exit 1    "open a picture, step, use the slider..." and seven more
```

Put back (the file is the same as the base): 30 ok, "All passed", exit 0. `with-server.ts`: "All passed", exit 0.

**The runner**, the real `all.ts` with stand-in scripts, the second one failing:

```
ok         0 s  proof/scripts/prove.ts
FAILED     0 s  parent/test/browser.ts
ok         0 s  parent/test/with-server.ts
ok         0 s  extension/scripts/browser.ts
NOT READY
```

`&& echo RELEASED` after it printed nothing. With all four passing it printed "Everything passed" and "RELEASED".

The patch goes on to a fresh clone with both tools and gives the same files as my copy.

## Not proven

- **`npm run prove` has not been run whole.** `prove.ts` and the extension's browser script were not run at all. Do it once (`tune/22.md`, Measure row 2).
- "Allow twenty minutes" is T22.1's sum of about 17, not a timing.
- That `caffeinate` keeps the screen unlocked for that long is a GUESS. If not, `prove.ts` says "Unlock this computer first".

## Risks

- `npm run prove && npm run release` runs the browser tests twice, about ten minutes more. I kept release's own run: it is the guard if somebody skips `prove`, and `stage-vm.ts` relies on it.
- `caffeinate` is only on a Mac. `node proof/scripts/all.ts` works anywhere.
- There are two lists of scripts, in `package.json` and `all.ts`. The new test covers a script added to `browser` only. One added to neither is still missed.

## May clash with

- **RT12, C12, RT16, M2:** each tried on top of this one. None was refused.
- **T22.1 (`tune/22.md`):** count it as done. Do not apply its `leftajar/` patch as well.
- **0.3:** add `evening.ts` first, then `find/scripts/browser.ts`, `control-browser.ts` and `enforce-browser.ts`, to `all.ts`, and `rules` and `find` to `mustBeTested`. See "The same for 0.3" in `tune/22.md`, including its start times.
