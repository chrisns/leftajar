# RT18: a laptop offline for a fortnight, then back (0.2 and 0.3)

23 December 2026. Base: `factory/two/base`. Patch: `two-RT18.patch`, `patch -p1`.
PROVEN: run here, with stand-ins for Chrome. DOCUMENTED: vendor page. GUESS: needs a laptop.

## What was wrong

1. **A heavy week away did not fit.** Four hours a day with two windows is 3,360 pictures. The room was 3,000 pictures or 300 million characters. PROVEN.
2. **A network where home never answers was called a fault.** The child could read "For a grown-up: Talking to home: signal timed out" for the whole trip. PROVEN in the harness. How often real networks do this is a GUESS.
3. **The card did not say which laptop has old limits, or what to do.** The base already says "Not on the laptop yet" for limits in force today. It said nothing about limits that start tomorrow, which is what a parent sets the night before a trip. PROVEN.
4. **The server would then have refused a full shelf.** Its limit for a day, 4,500 minutes, was "all that a shelf can hold and then a whole day". With 4,000 pictures that is 5,439 minutes, and the last of them would wait a day. The first build of this patch missed it. PROVEN.
5. **The page did not say when the 7 days begin,** and INSTALL.md said nothing about trips or two Google sign-in settings.

A fortnight away breaks nothing by itself. That new test passed before any change.

## Each recommendation in `18.md`

| `18.md` | Here |
|---|---|
| Both `room` numbers | Built: 4,000 pictures, 600 million characters, and the server's day limit that goes with them, 5,500 (`minutes.ts`). **Takes in T1.1: do not apply that too.** T1.1 alone still loses 180 of these minutes |
| Missed 3, no answer is being away | Built, `enforce/link.ts`. The other calls home (asks, homework notes, the time after waking) already say nothing when they fail |
| Patch 2, the newest limits | Built, `cards.ts`. Names each laptop. Not shown for one that refused the limits or is too old: those have their own lines |
| Patch 1, the footer words left by the judge | Built |
| "Before a trip", and the two Google settings left empty | Built in INSTALL.md, with the 0.2 sentences |
| `14.md` patch A | Not here: NE5, in `two-NE5.patch` |
| `tune/5b.md` part A | Not here: T5.1 in the patch queue. Still wanted before a real trip |
| `19.md` Fix 3 | The base already keeps old pictures until home answers (`shelf.settle`), so the guide says so |
| "Quiet for 5 days" | Struck out by the judge. Not built |
| Tests 1, 3, 4, 7, 8, 9 | Built. Test 2 belongs to NE5. Tests 5, 6 and the hotspot half of 9 need a real Chromebook |

## Proof

**Before,** new tests on the base code:

```
× a network where home never answers is being away, and no trouble
    expected 'Talking to home: signal timed out' to be null
× has room for a week away: four hours a day, two windows, pictures up to 100 KB
    expected { small: 180, usual: 594 } to deeply equal { small: +0, usual: +0 }
× a laptop away from home is named while it has the old limits, ...
    expected [] to deeply equal [ 'Blue laptop' ]
× limits that start tomorrow are named too, ...
     Tests  4 failed | 45 passed (49)
parent/test/browser.ts         FAIL  every child on the first screen (waiting for 'Pictures are kept for 7 days from when ...')
parent/test/mended-browser.ts  FAIL  H limits changed today: nothing says which laptop has the old limits
```

The server's own test, with 4,000 in place of 3,000, on the old limit: `ApiError: Too many minutes today`.

The numbers are minutes lost out of 1,680, two pictures each.

**After,** on a fresh clone with this patch:

```
npx vitest run server/test/control/mended.test.ts  Tests 8 passed
npx vitest run extension parent --maxWorkers=1     Test Files 16 passed   Tests 198 passed
npm run typecheck                                  all: ok
browser.ts: All passed    control-browser.ts: Every job done.    mended-browser.ts: All passed
```

**Each number is needed.** Put back one at a time: 3,000 pictures loses { small: 180, usual: 180 }, and 300 million characters loses { small: 0, usual: 594 }.

**Three tests passed before the change too,** and only guard what works: the fortnight, the laptop's rules version behind and then level, and the third in `old-limits.test.ts`. A second agent broke the code under each, and each then failed: keeping 99 days (1,693 arrive, not under 860), keeping 5 days (604), newest first, a laptop that always says version 2, and the new line without its check for "too old" or for "refused". Looking only at today's limits fails the "tomorrow" test.

The patch goes on to a fresh clone with `patch` and with `git apply`, and gives the same files. The whole suite was not run: only `extension`, `parent` and the one server file.

**Not proven:** the real browser database with 600 million characters, a real Chromebook away from home, and the time to catch up. "About 20 minutes" is a sum. Nobody has followed the new INSTALL.md steps, and no test covers them. The new line was not looked at in a screenshot.

The two Google settings: left empty, nobody is made to sign in online regularly, or to unlock. A number of days does make them. DOCUMENTED, opened 23 December 2026 (the page shows no date): https://support.google.com/chrome/a/answer/2657289?hl=en-GB

## Found, not fixed here

**Clearing a week of old pictures can be slow on the first evening home.** `#swapForGap` in `shelf-database.ts` reads every waiting page's words again for each old picture. In a real Chromium on a desktop computer, dropping 1,007 old minutes took 0.3 seconds with no words waiting and 10 to 12 seconds with 1,000 (ten comments each). PROVEN here only. A Chromebook would be slower, and if Chrome stopped the worker half way it would begin again: GUESS. It is in the base already. Read the words once for the whole batch. `two-RT19.patch` rewrites the same lines, so do it after that one.

## Risks

- Up to about 600 MB of waiting pictures for each child, not 300. INSTALL.md asks for well over 2 GB free.
- Above roughly 180,000 characters a picture, a week this heavy still loses its oldest. Two heavy weeks away also lose the oldest, which would be too old anyway.
- If home hangs while the laptop is at home, the child's page no longer says so. The parent's card still shows "Counted up to" and an old time.
- The new line shows for a moment after each save, until the laptop checks in. That is true.
- For limits in force today it stands under "Not on the laptop yet". Two lines, both true.
- If the very first limits are set while the laptop is away, the line comes only once they start. The judge accepted this.

## What it may clash with

Dry runs on top of this patch of every other `two-*.patch` present that day, and again of eleven that touch the same files after the server change. Four have pieces refused that go on to the plain base:

- **two-RT4:** one piece of INSTALL.md, `cards.ts` (both), the footer in `parent-page.ts`, and its check in `browser.ts`. In `cards.ts` take RT4's `unheard` function and line, and keep `${oldLimits(child)}` **after** that line: RT4's test reads the first one. The footer should read: "Pictures are kept for 7 days from when they were taken, then deleted. After a trip, look at the oldest day first. The children can see the same ones. They show what was open on a child's account, not who was sitting there."
- **two-RT9:** the same footer line. Keep its new button and these words.
- **two-RT13:** one piece of INSTALL.md. Keep both.
- **two-RT19:** one piece of `extension/README.md`, refused only because the shelf line just below it changed. Keep both.
- **T1.1:** the same `room` line. Keep this one.
- **T18.2** moves the shared settings to `Leftajar`. The two sign-in settings go with them.
- `two-NE3.patch` could not be tried: its file names do not work with `patch`, on the plain base either.
