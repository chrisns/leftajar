# P1. A server that hangs never shows "Cannot reach home"

**Built.** Patch: `one-P1.patch`. Apply in `leftajar/` with `patch -p1`. Five files, all in `parent/`: `README.md` (one line), `src/entry-parent.ts`, `src/parent-page.ts`, `src/style.css`, `test/browser.ts`. No server, contract or laptop change.

## What was wrong

The base still had it. The parent page's calls had no time limit, and each minute's refresh threw away the one before, failures included. A server that took calls and never answered left "Last heard from just now" on show with no alarm. The first load stayed on "One moment", and the sign-in button stayed grey.

## The change

It is **T9.1** (`tune/9.md` section 3), whole and as written, because `TUNE-QUEUE.md` names it as this item's cure. So it does more than P1 alone needs:

- **P1 itself:** every call ends after 20 seconds, and the page's own "stop" still works.
- True ages the moment a phone wakes. "Checking" if a refresh has been missed.
- "Pictures not loaded yet", not "No pictures yet today", before a day has arrived.
- On each child's card: faults above the picture, "Taken 15:45", pictures still to arrive, and a line for two silent days.
- The strips keep their place when the alarm comes and goes.

**One thing added to T9.1: pictures end after 60 seconds.** T9.1 alone fails a new test. A browser opens six connections to a plain HTTP/1.1 address. Six stuck pictures hold all of them, so every later call waits its 20 seconds and fails, and the page goes on saying "Cannot reach home" after home is back. A picture that ran out of time is asked for again at the next redraw.

## Proof (PROVEN, headless Chromium)

Eight new checks in `parent/test/browser.ts`: five from T9.1, three new. The three new ones use a server that takes the call and never answers. Playwright's page clock drives `AbortSignal.timeout()` too, so they test the real 20 and 60 seconds without waiting. The "phone slept" check does wait 20 real seconds.

Before, base code with the new checks (30 old ones ok):

```
FAIL  the phone slept, and now home never answers            3 !== 0  ("just now" on show)
FAIL  home never answers an open page, then does             waiting for "Cannot reach home. This is how things were at 16:42"
FAIL  home never answers from the start, nor a sign in       waiting for heading "Cannot reach home"
FAIL  pictures that never come do not keep the page from home
FAIL  a day still on its way is not a day with no pictures
FAIL  the card says what is wrong, above the picture
FAIL  a long silence, and a failing laptop since replaced
FAIL  awake with no new picture gets no remark: a help site looks the same
8 FAILED
```

After, run twice:

```
All passed      (38 checks)
```

Broken on purpose:

| Break | Result |
|---|---|
| T9.1 without the 60 second limit on pictures | "pictures that never come" fails, the other 37 pass |
| 20 seconds made 61 | The three "never answers" checks fail |

Also: type check, all 11 parts ok. `vitest run parent`: 19 passed. `with-server.ts` (real server): all passed. The patch goes on to a fresh clone and gives the same files as mine. The whole suite and `npm run prove` were not run.

**Not proven:** no real phone was used. That a phone away from home hangs, rather than failing at once, is a GUESS. `tune/9.md` section 6, test 1, settles it.

## Risks

- A day that takes over 20 seconds on a very slow phone now raises the alarm. Two heavy days are about 530 KB (`tune/9.md`), so that needs a line under about 0.2 Mbit/s.
- The alarm can take 40 seconds: the list may answer late and the days then hang. Going back to the page, or changing the day, starts the wait again.
- A sign in, or a joining code, that ran out of time may still have worked at home. Trying again is harmless.
- The phone's clock now counts how long ago things were. Changing it with the page open makes ages wrong until the next good refresh.
- `parent/test/practice-parent.ts` starts the page by itself and has no limits. It is only for practice.
- `proof/scripts/prove.ts` waits 70 seconds for "Cannot reach home". That is enough while its server is stopped (refused at once), but not for one that hangs: allow 90.

## What it may clash with

Dry runs on a copy with this patch already in, 22 December 2026:

| Patch | Result |
|---|---|
| **`one-P5.patch`** | **Overlaps.** It carries T9.1's clock, waking and README lines too. Put this in first, then take from P5 only what is new: turning "Today" into "Yesterday" after midnight, and the day on the card ("Taken 16:41 (Yesterday)"). Use one helper for the day in the alarm |
| **`one-P3.patch`** | 4 of 5 pieces of `parent-page.ts` refused, and its test. Same words, "Pictures not loaded yet". Keep its separate reading of each child's day, with `Date.now()`, `checking` and the `finally` from here |
| `one-RT20.patch` | 3 of 3 pieces of `parent-page.ts` refused. Join by hand |
| `one-S2.patch` | 2 of 4 pieces of `parent-page.ts` refused. Join by hand |
| `one-M2.patch` | 1 of 2 pieces of `parent-page.ts` refused. Join by hand |
| `one-P4`, `P9`, `P10`, `RT2`, `RT4`, `RT5`, `RT9`, `RT16`, `RT18` | Go on. Not run together |

- **P7** on the parent's page: the scroll position is cured here, by the same keys T9.1 gives. The child's page is still to do.
- **Do not put T9.1 in again** from `tune/9.md`.
- `leftajar-next/trial` needs the same change: `tune/9.md` section 4, **plus the 60 seconds for pictures**.
