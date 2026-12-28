# TU3. TEST-PLAN.md rows U7, U8 and U9

22 December 2026. **Built. Five tests, and three real faults mended.** Patch: `one-TU3.patch`, from `factory/one/base`. Apply in `leftajar/` with `patch -p1`.
PROVEN: run here, with the stand-in for Chrome against **the real server code**. Nothing was tried on a laptop or in the VM.

| Row | On the base | Now |
|---|---|---|
| **U7** Joining a full laptop | **Fault.** The server took the code, then the laptop could not save its place. A second try said "already joined" | It tries a small save first. If that fails it says to make room, and the same code still works |
| **U8** Clock put forward 2 hours while offline | **Fault.** The parent read "Not in use" for two hours that never happened | "No word" |
| **U8, the other side** Lid shut at home, Wi-Fi slow to return | Right already (by reading, not run) | Still "Not in use". Tested, because the U8 mend could spoil it |
| **U9a** Server half an hour slow | Right already (S1). Only the test was missing | Tested on the real server |
| **U9b** Laptop 2 hours fast, then put right | **Fault.** The picture, and a "locked" gap beside it, waited until the false time came, then were filed there | Both dropped, with one note for the picture |

## What changed

- `worker.ts`: the save before joining (`redteam/20.md` patch 1, the same words as `one-RT20`). A jump counts as sleep only if home answered just before it (`redteam/19.md` J1).
- `send.ts`: notes whether home answered. Drops what is over 10 minutes ahead of home's time **and** of the laptop's own clock (J2). I added gaps to J2, as RT19 does. The red team's patch had pictures only.
- `state.ts`: one session value, `homeAnswered`. Nothing new to migrate.
- `extension/README.md`: three lines.
- `extension/test/real-server.test.ts`: new. So `extension/package.json` and the lock file name `@leftajar/server` as a development dependency, as `parent/` does. It is our own package: nothing to download, and it is not in what ships.

## Proof

Before, on the old code:

~~~
× U7  "message": "This laptop has joined and is taking pictures, but Chrome could not save that..."
× U8  expected [ 'not-in-use' ] to deeply equal [ 'no-word' ]
× U9b expected [ 1, 1 ] to deeply equal [ +0, +0 ]      (pictures and gaps still waiting)
Tests  3 failed | 1 passed (4)
~~~

After: `vitest run extension server/test/pictures.test.ts`: 7 files, **87 tests passed**. Then I added the fifth test, and `vitest run extension` gave 77 passed. I did not run that one on the old code. `npm run typecheck`: all 11 ok. On a fresh clone the patch goes on and gives the same files. The rest of the server, `parent/`, `release/` and the browser scripts were not run.

Then broken eight ways, one at a time. Each time only the test named failed:

| Broken | Fails |
|---|---|
| No save before joining | U7 |
| Any jump counts as sleep | U8 |
| Never noted that home is out of reach | U8 |
| Compared with home's time only, not the laptop's own | U9a |
| Laptop drops a "not yet" | U9a |
| Server says "never" and not "not yet" | U9a |
| Early picture not dropped | U9b |
| Early gap not dropped | U9b |

## Risks and limits

- **Real pictures can be deleted.** What was taken while the clock was over ten minutes fast goes once the clock is right, and that time reads "No word". The other choice is to file it at a false time.
- The lock file was edited by hand, three lines like those for `parent/`. `npm ci` was not run.
- **A lid shut while away from the internet now reads "No word",** not "Not in use". Nobody can tell it from a changed clock there. At home nothing changes. A laptop left open and locked still says "Not in use".
- **The first jump after losing touch is still believed,** until one try to reach home has failed. That is under a minute of being awake.
- **If the false time has already passed when the laptop reaches home,** those pictures are filed late. Accepted in `redteam/19.md`. In U8 the one picture from the false time does this.
- **If the laptop reaches home while its clock is still fast,** early pictures wait and are filed at the false time, as today. ChromeOS normally puts the clock right first (GUESS).
- If the laptop's clock is far slow **and** the server is slow, a good waiting picture could be dropped (by reading). Two wrong clocks at once: accept.
- The code lasts minutes, so after making room a parent may need a new one. The check leaves one number, `roomCheck`, in the laptop's settings.

## What it may clash with

Dry run on top of each `one-*.patch` there. Joined with M1 (82) and RT18 (78), all the extension tests passed, before the fifth test was added. TU4 and RT20 were not run joined.

| Patch | Do |
|---|---|
| **E10: a real clash, though the pieces go on** | E10 asks home the time before the first minute after a jump. If home does not answer, that clears `homeAnswered`, and a lid shut at home reads "No word". The fifth test catches it: 1 failed, 83 passed. In E10's `checkClock`, put `const sure = await recall('homeAnswered') === true;` before its heartbeat and `await remember({ homeAnswered: sure });` after. **Those two lines have not been run:** they could not be run at the time. Run `vitest run extension` on the joined tree. **RT19 with E10 needs the same two lines** |
| **RT19** (not finished when I looked) | It has the same J1 and J2, in the same words. **Take RT19's code, and from this patch only the U7 lines, the test file and the two package files.** Never both |
| **RT20** | It has the same U7 lines. Skip that piece here |
| **TU4** | Three pieces side by side in `send.ts` and `state.ts`. Its `heardHome` (since the browser started) is not `homeAnswered` (just now). Keep both |
| T5.1 | None. It is about a minute that breaks the connection |
| **E10, RT21, TU1, and TU4 again by reading** | One piece in `extension/README.md`. Keep both sets of words |
| `leftajar-next/trial` | Has the same faults by reading of `19.md` and `20.md`. Not touched |
