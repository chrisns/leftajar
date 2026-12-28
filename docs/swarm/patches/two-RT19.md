# RT19. Clock, time zone and daylight-saving tricks

23 December 2026. Source: `redteam/19.md`, the judge's section. Base: `factory/two/base`. Patch: `two-RT19.patch`. The code is PROVEN against the fake Chrome, and the shelf also against real IndexedDB in headless Chromium. No Chromebook.

## What was wrong and what is in the patch

None of these is an item in FIX-QUEUE.md or the patch queue.

| From `19.md` | In the base | Now |
|---|---|---|
| J1. Clock put forward away from the internet | "Not in use" for hours the laptop was in use | Says nothing unless home had just answered. The page shows "No word" |
| J2. Pictures and gaps from a time that has not come | Kept, then filed hours late, as if a child played after bedtime | Dropped once both home's clock and the laptop's say that time has not come |
| J3. Clock put back away from the internet | A late night filed as the afternoon | Asks home the time. If home is away, carries on from the last minute, until the clock jumps past that again |
| Words for the parent | None | A paragraph at the end of INSTALL.md step 8 |
| Fix 6, the two policies | Not in INSTALL.md | `URLBlocklist` `chrome://set-time` and `SystemFeaturesDisableList` `["crosh"]` in the step 4 table |
| B4, guest and other accounts | Not in INSTALL.md | Check for each real child's laptop: no guest button, limit who can sign in |

Not built: Fix 2 is NE1 in the queue. Fix 3 is already cured in the base (the shelf drops for age only once home has said the time). Fixes 1, 4 and 5 were struck out. Time zones and daylight saving need nothing. Nothing in `19.md` asks for a 0.3 change.

## Checked by a second reader, 23 December 2026

One real fault found and mended. **The first version made honest pictures wrong for the rest of a trip.** Away from home the internet often works while home cannot be reached, and ChromeOS then mends the clock by itself. The first version kept its own allowance until home answered. After a clock put forward 2 hours, every later picture that was over 2 hours old on coming home was filed 2 hours late. After one put back 5 hours, 5 hours late. The base got those later pictures right. `19.md` had accepted the first of these as a cost of J3. It did not mention the second.

The cure goes beyond what `19.md` asked, and is small. Now the laptop saves how much it carried on by (`carriedMs` in `state.ts`, 0 when missing, so no migration). It drops that once the clock has jumped forward past it, unless its own steady count says the time really passed.

Also added: tests for that, for a minute cut short as the clock went back, and for when the allowance must be kept.

## Proof

Before (the new `clock.test.ts` on unmended code):

```
× never says "not in use" because the clock was put forward while away    expected [ 'not-in-use 119' ] to deeply equal []
× files nothing at a time that has not come ... (signed out and in)
× files nothing at a time that has not come ... (left on)
× carries on from the time it had when the clock is put back 5 hours while away
× carries on from the time it had when the clock is put back 30 days while away
× asks home the time, and does not guess ...                              expected 28919000 to be less than 180000
× does not turn a shut lid into hours of "not in use" ...                 expected [ 'not-in-use 344' ] to deeply equal []
× keeps to the time it carried on from ... when our own count agrees ...  expected 3660000 to be less than 300000
× says nothing of a minute that was cut short just before the clock went back
Tests  9 failed | 5 passed (14)
```

The five that passed hold what must not change, the two trip tests among them.

The new trip test, on the first version of this patch:

```
× goes by the clock again once the internet has mended it ... (put back)     expected 18058000 to be less than 300000
× goes by the clock again once the internet has mended it ... (put forward)  expected 7201000 to be less than 300000
```

After, on a fresh clone with the saved patch:

```
vitest extension/test               Test Files 12 passed (12)   Tests 159 passed (159)
clock.test.ts alone                 Tests 14 passed (14)
typecheck extension                 tsconfig.json: ok   tsconfig.tools.json: ok
real IndexedDB, shelf-spec.ts       18 checks passed
```

17 parts were broken one at a time. 16 made a test fail. The other is the line that moves `lastMinute` in `ifClockWentBack`: it only matters if the storage fails or the worker stops in the middle, when the allowance would be added twice. Kept, untested.

The patch applies with `git apply` and `patch`. The long browser run (`extension/scripts/browser.ts`) was not run: only its shelf check was, on its own.

## The settings

- DOCUMENTED, opened 23 December 2026: `SystemFeaturesDisableList` takes `crosh` from ChromeOS 99. https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SystemFeaturesDisableList.yaml
- DOCUMENTED, same day: Google warns that blocking internal `chrome://` addresses can cause errors or be got round. https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml
- PROVEN in the VM lab, per `19.md`: the address is blocked in a tab. The box that Settings opens was **not** tested.
- GUESS: the console's names for the two rows, and that both act on a managed account on a laptop that is not enrolled. Check at `chrome://policy`.

## Costs and risks

- On a trip, a shut lid reads "No word" and not "Not in use". The same if home was down as the lid shut.
- Pictures taken while the clock was fast are lost if the laptop meets home before that false time comes. After that they are filed late. `19.md` accepts both.
- A clock put forward and then right again while away: pictures taken before a long sleep are put right only if home is reached before the false time comes. Otherwise they are filed late.
- A clock put back and left wrong, then a lid shut for longer than the change: later pictures are filed early by the change until home answers, as in the base. The laptop cannot tell this from a mended clock.
- If the storage fails just as home corrects a fast clock, pictures still ahead are dropped at the next try. The base gave them all one time, also wrong.
- A clock set from the sign-in screen, as guest or in another account, before Leftajar has run that evening, still works (G31).
- Limiting who can sign in can shut out an account somebody forgot. The guide says to list all in use.

## May clash with

Dry runs of this patch on top of each other `two-*` patch that touches the same files:

| On top of | Result |
|---|---|
| RT4, NR4 | One INSTALL.md piece fails. Keep both texts |
| RT18, RT21 | The "Missed time" area of `extension/README.md` fails. Keep both reasons |
| T3_3 | Two pieces of `shelf-database.ts` and the count in `parts.test.ts` fail. Join by hand |
| The rest | No failures |

Applying is not the same as tested together. RT3, RT16 and RT21 also touch `worker.ts` or what it saves. Run `extension/test` after joining.

**NR5** mends the same fault in the clock the limits use (`rules/src/clock.ts`). No shared lines, and both take a mended clock off the allowance. They are not the same rule: NR5 can take part of it off, and only while the worker lives. This one takes all or nothing, and works after a restart too. So picture times and fun time can differ until home answers.

**`URLBlocklist` and Crosh** are also asked for in `redteam/2.md`, `3.md` and `6.md`, with more addresses. The two values here match `6.md`'s. Put each policy in the table once, with every address in it.

**M1** (and E10, if built) touch the start of the minute. `homeAnswered` must be read before anything that asks home the time, or a laptop that slept at home says "No word". `19.md` also wants M1 in with J3, because Chrome's alarms stall when the clock goes back.

## Still to prove

`19.md` tests 1, 2 and 6b on the ChromeOS test machine. The trip case too: whether the steady count stands still in sleep there is DOCUMENTED (`topics/time-policy.md`), not seen. The fake one never stops.

Both clones are deleted.
