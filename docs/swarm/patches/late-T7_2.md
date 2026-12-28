# T7.2: at start, spare unknown files under two minutes old

**Built, then checked and corrected by a second agent.** The base did not have it: `openFamily` called `cleanUp(core, 0)`.

## What was wrong
An old server still finishing (Kubernetes allows 30 s, `deploy/family.yaml`) may have written a picture file but not yet its row. A new server's start deleted every file with no row, so it could delete that one, and the laptop was then told it was safe.

## Change
- `server/src/family.ts`: start now uses `strayAgeAtStartMs = 120_000`. The hourly hour is unchanged.
- `server/test/days.test.ts`: in the restored-backup test, a 3 minute old unknown file goes and a 1 minute old one stays.
- `server/README.md`: one sentence under "Deleted".

## What the check changed
- **The first test was too weak.** Its new file was only milliseconds old, so a far too short grace (a few seconds) would have passed. It is now a minute old, longer than the 30 seconds the old server gets.
- The README part has one line of context, so that it also goes into `leftajar/`, where the line above has changed. The first version failed there.

## Proof
**The fault is real, and this cures it. PROVEN** with a throwaway test, not kept: one server is sent a minute while a second opens the same folder a few milliseconds later, 150 times.

| Grace at start | Minutes accepted | Rows whose picture was gone |
|---|---|---|
| 0 (old) | 150 | **120** |
| 120 s (new) | 150 | **0** |

The timing was chosen to hit the gap, so 120 is not how often it would happen at home.

**The kept test fails without the right value** (`npx vitest run server/test/days.test.ts --maxWorkers=1`):

| Grace | Result |
|---|---|
| 0 | fails, `expected [] to deeply equal [ 'a-minute-old' ]` |
| 5 s | fails, the same |
| 1 hour | fails, `left-behind` is still there |
| 120 s | passes |

Fresh clone of the base with this patch: all server tests, 12 files and 87 tests, pass. `npm run typecheck`: every tsconfig ok, exit 0.

Not tried: two real servers overlapping on a cluster. The trial above had both in one program.

## Risks
- A leftover file with no row now survives a restart, for up to about two hours. It is sealed and nothing can show it. Known pictures past their days still go before anyone is answered.
- Age is the file's time on disk. If the clock jumps forward by two minutes or more just then, a new file looks old. If it jumps back, removal is only later.

## May clash with
- T4.1: a dry run of its patch on top of this one is clean.
- Anything else editing the same test in `days.test.ts`, the "Deleted" line of the server README, or the top of `family.ts`.
- 0.2 and 0.3 still have the fault: `leftajar-next/trial/server/src/family.ts`, `await cleanAll(0);`. It becomes `await cleanAll(strayAgeAtStartMs);`. Not done here.
- FIX-QUEUE S17 (test for the hourly grace) is a different item. An existing test in the base already covers it.
