# T9.2: the parent's first screen stops saying "just now" when home is gone (0.2 tree)

23 December 2026. Patch: `two-T9_2.patch`, against `factory/two/base`. It is `tune/9.md` section 3 plus section 4's four hunks. The base had none of it. `parent/dist` is not in the patch. This base has no `merge/pack.ts`.

## What was wrong

| Before | After |
|---|---|
| A server that never answered left the card saying "just now", with no alarm | Every parent call ends after 20 s. Alarm within 20 s, 40 at worst |
| Ages counted by `performance.now()` | Counted by `Date.now()`, redrawn on waking. "Checking" after 1 s once 90 s old |
| "No pictures yet today" before today had loaded | "Pictures not loaded yet" |
| "Pictures are not working" under the picture | Under the name. A replaced laptop stops raising it |
| Stuck pictures and long silence not on the card | One grey line each. The silence line ends "Its limits may not be working." |
| Picture time small and last | "Taken 15:45", bold, under the picture |
| Strips could lose their place when the alarm came | They keep it |

The alarm names the day after midnight. No server, contract or extension change.

Platform claims, both DOCUMENTED, taken from `tune/9.md` (dated 22 December 2026) and not reopened by me:
- `performance.now()` can stop during sleep on some systems: https://developer.mozilla.org/en-US/docs/Web/API/Performance/now
- `AbortSignal.any` needs Chrome 116 or Safari 17.4: https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/AbortSignal.json

## Proof (PROVEN in a headless browser with a pretend household only)

The new checks on the unfixed code. First `browser.ts` (0.1's pretend home), then `control-browser.ts` (the 0.2 page, with time left and asks):

```
FAIL  the phone slept, and now home never answers
      3 !== 0
FAIL  a day still on its way is not a day with no pictures
        - waiting for getByText('Pictures not loaded yet').first() to be visible
FAIL  the card says what is wrong, above the picture
        - waiting for getByRole('region', { name: 'Juniper now' }).getByText('212 minutes of pictures still to arrive') to be visible
FAIL  a long silence, and a failing laptop since replaced
        - waiting for getByRole('region', { name: 'Rowan now' }).getByText('If the laptop has been used at home since, something is wrong. Its limits may not be working.') to be visible
FAIL  awake with no new picture gets no remark: a help site looks the same
      -   'Taken 15:45',
5 FAILED

FAIL  the phone slept on the 0.2 page, and home never answers
      4 !== 0
1 failed.
```

With the fix: type check, `browser.ts`, `vitest run parent/test`, `control-browser.ts`, `mended-browser.ts`:

```
parent/tsconfig.json: ok
parent/tsconfig.tools.json: ok
All passed
 Test Files  4 passed (4)
      Tests  46 passed (46)
Every job done.
All passed
```

`control-browser.ts` again, with the sixth new check in it (source unchanged since the run above):

```
parent/tsconfig.json: ok
parent/tsconfig.tools.json: ok
ok    the phone slept on the 0.2 page, and home never answers
Every job done.
```

The patch applies to a fresh clone of the base and gives the same files.

## Risks

- Not tried on a real phone (`tune/9.md` section 6, hand test 1).
- After waking, the time-left cards are worked from the true time now, under a banner saying "This is how things were at 16:42". In the shot, three hours on, "Only 17 min of it fits" is right for 19:42, and "Counted up to 16:42" is said. Across midnight they were not tried (GUESS: they may mix yesterday's count with today's clock).
- A "Give 15 min" that hangs now ends after 20 s as not known to have got through. Trying again keeps the same id (`tune/9.md` section 4). Not tested with a hung call.
- A parent call that rightly takes over 20 s would now fail. I found none that asks the server to wait (`waitSeconds` is the laptop's `checkIn`).
- The child's page (`child-now.ts`) and `control.ts`'s hurry-up timer still use `performance.now()`. Left alone.
- Not built, as not in this row: one child's failed day not hiding the other's, the "Today" heading after midnight, a time limit on pictures.

## Clashes

Each other `two-*.patch` touching these files was dry-run on top of this one. Tests were not run together.

- **`two-RT20`: all 3 hunks in `parent-page.ts` refused.** Join by hand: keep this patch's `nowCard`, put RT20's words in the `failing` line and in `laptopLine`, and use them in the new check "the card says what is wrong, above the picture".
- **`two-T15_1`: 1 of 2 hunks in `parent-page.ts` refused.** Join by hand. Keep this patch's banner lines and `data-key="now"`.
- No refused hunk: NE5, NP2, NP3, NP4, NP6, NP9, NP11, NP16 to NP23, RT3, RT4, RT5, RT8, RT9, RT10, RT12, RT13, RT15, RT16, RT17, RT18, RT21, RT24, T13_2, T14_2, T16_1, TU12. A patch that did not touch the files listed above was not tried.

No other patch there touches `entry-parent.ts`. T14.2 was waiting on this row.
