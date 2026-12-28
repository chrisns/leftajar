# RT19. Clock, time zone and daylight-saving tricks: what 0.1 needed

22 December 2026. Source: `redteam/19.md`, the judge's section. Base: the frozen 0.1 tree. Patch: `one-RT19.patch` (from the top of the 0.1 tree, `patch -p1`). Everything here is PROVEN with the fake Chrome only. No real browser, no Chromebook.

## One thing to decide: Fix 3 is left out

Clock put forward 8 days with no internet: the pictures waiting on the laptop are deleted (A4). I saw it happen: 11 waiting, 1 left. **This patch does not cure that.**

- `19.md` says: while home is out of reach, drop nothing for its age.
- Since that was written, the base mended FIX-QUEUE E13 the other way: nothing outlives the days the child was told, offline too. RT18's guide words say the same.
- With no internet, a laptop shut for 8 days and a clock put on 8 days look the same. We cannot have both.

I tried Fix 3. It cures A4 and breaks exactly the three tests of that promise:

~~~
× keeps nothing longer than the household does (1 days)
× keeps nothing longer than the household does (7 days)
× keeps nothing longer than the household does (30 days)
AssertionError: expected 3 to be +0
Tests  3 failed | 79 passed (82)
~~~

**My view: leave it out.** The promise to the child matters more than a rare trick. If a parent chooses the other way, it is two lines in `worker.ts`: give `dropOld` and `addMinute` the time only if `homeAnswered`, and otherwise `NaN`. Not `-Infinity` as `19.md` has it: `tooOld` now measures both ways, so that would drop everything. Then change those three tests, RT18's fortnight test and its "A week or longer?" words.

## What was wrong, and what is in the patch

| From `19.md` | In the base | Now |
|---|---|---|
| **J1.** Clock put forward offline | "Not in use" for hours the laptop was in use | Says nothing unless home answered just before. The page shows "No word" |
| **J2.** Pictures from a time that has not come | Held, then filed hours late, as if a child played after bedtime | Dropped once both home's clock and the laptop's say it has not come. **Gaps too:** `19.md` named only pictures, but a gap at a false time says "Not in use" just as falsely |
| **J3.** Clock put back offline | A late night filed as the afternoon. Put back over 7 days, everything waiting was also deleted | Asks home the time. If home is away, carries on from the last minute |
| Words for the parent | None | A paragraph in INSTALL.md, end of step 8. There is no separate guide in the base |

J1 and J2 had to be fitted by hand, because the base now works out sleep in `gaps.ts`. Nothing new is saved on the laptop's disk, so there is no migration.

**Not here:** Fix 2 is 0.2 (NE1). Fixes 1, 4 and 5 were struck out. `chrome://set-time`, Crosh and guest are already in `one-RT2`, `one-RT3` and `one-RT6`: put them in once. Time zones and daylight saving need nothing.

## Proof before (new tests, old code)

~~~
× never says "not in use" because the clock was put forward while away
    expected [ 'not-in-use 17:03:01-19:02:03' ] to deeply equal []
× says nothing about a shut lid when home had not answered, and still says locked
× files nothing from a time that has not come, once the clock is right again
    expected 3 to be +0
× carries on from the time it had when the clock is put back 5 hours while away
× carries on from the time it had when the clock is put back 30 days while away
    expected 2 to be greater than or equal to 5      (the waiting ones were deleted)
× asks home the time, and does not guess, when the clock went back and home answers
    expected 28919000 to be less than 180000         (8 hours out)
Tests  6 failed | 2 passed (8)
~~~

The two that passed hold what must not change. "Allows for the change once" was written later, and is seen failing below.

## Proof after

~~~
npx vitest run extension/test      Test Files  6 passed (6)   Tests  81 passed (81)
typecheck extension                tsconfig.json: ok   tsconfig.tools.json: ok
~~~

Each part was then broken in turn, in a copy:

| Broken | Tests of the 9 that fail |
|---|---|
| J1: believe every jump | 2 |
| J1: flag never cleared | 2 |
| J1: flag never set | 2 |
| J2: hold pictures | 2 |
| J2: hold gaps | 1 |
| J2: go by home's clock alone | 1 |
| J3: do not look | 4 |
| J3: look after clearing out old pictures | 1 |
| J3: do not ask home | 1 |
| J3: count the change twice | 1 |

The patch applies to a fresh clone and gives the same files.

## Costs and risks

- **On a trip, a shut lid reads "No word"** and not "Not in use". True, but less helpful. The same goes for a night when the server was down as the lid shut. INSTALL.md says so for trips.
- **Pictures taken while the clock was fast are lost,** if the laptop meets home before the false time comes. After that they are filed late. Accepted in `19.md`.
- **A clock put forward and then put right, all offline,** stays ahead until home answers, and J2 may drop those pictures.
- The first minute after coming back online can be dropped too. E10 mends that when home answers within 5 seconds.
- A clock set from the sign-in screen, as a guest or in another account, before Leftajar has run that evening, still works. The laptop cannot know (G20, G31).
- If the laptop's clock is slow and the server's then goes slow as well, a good picture could be dropped. It needs both at once.

## May clash with

**M1, E10, E11 and S1: tried together by hand, all pass** (95 tests with M1, E10 and E11, type check ok; then the 21 in `minutes.test.ts` with S1's added). `redteam/19.md` itself wants M1 in as well: without it, Chrome's alarms stop when the clock goes back.

How to join `worker.ts`:

1. **With M1 alone,** one piece fails. Keep M1's `silent = 0` line and put these two lines after it: `const homeAnswered = ...` and `await ifClockWentBack(worker);`.
2. **With E10,** leave out `ifClockWentBack`. Keep `wentBack` and `carryOn`, and in E10's `checkClock` change the end of the heartbeat line to `.catch(() => carryOn(worker.state))`. The start of `everyMinute` is then:

~~~ts
    if (!state.data.joined) { silent = 0; return restartIfQuiet(worker); }
    const homeAnswered = await recall('homeAnswered') === true; // as it was before the time since the last minute
    await checkClock(worker);
~~~

`homeAnswered` must be read **before** `checkClock`. Read after it, a laptop that slept at home and woke away says "No word".

3. **README, "Missed time":** E10 and this both rewrite that line. Keep both reasons.
4. **fake-chrome.ts:** M1 and E10 hold the same line. If `patch` asks to reverse it, say no.

**E11:** this cures its two commoner cases, as `one-E11.md` found. **RT18:** no clash, and its words stay true while Fix 3 is out. Dry runs also go on cleanly after RT2, RT3, RT5, RT9, RT11, RT14, RT15, RT17 and E6.

**0.2 (`leftajar-next/trial`) is not changed** and needs the same.

## Still to prove

`19.md` tests 2, 3 and 6b, on the ChromeOS test machine with M1 in. Expect test 3 to go on losing the waiting pictures while Fix 3 is out.
