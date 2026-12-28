# P3. "No pictures yet today" when today has not been read

**Built.** Patch: `one-P3.patch`, two files: `parent/src/parent-page.ts` and `parent/test/browser.ts`. It goes out with the next server release. No laptop, server or contract change.

## What was wrong

The base still had it.

- The page is drawn before the days arrive, so every load said "No pictures yet today" for every child. Not known to be true.
- All the days were asked for as one lot. If one child's failed, the rest were thrown away too, and every card kept the false line.

## The change

T9.1 in `TUNE-QUEUE.md` cures the words only, and `tune/9.md` section 5 leaves the separate reading to do. I used its words, "Pictures not loaded yet", in place of the fix queue's "One moment".

| What is true | The page now says |
|---|---|
| Day not read yet | "Pictures not loaded yet" |
| One child's day failed, nothing to show | On their card: "Pictures could not be read." and "Try again". Under their name below: "Pictures not loaded yet". The other child is as normal |
| It failed on a later refresh | "Pictures could not be read. These may be old." The pictures and the place in the strip stay |
| It failed after moving to another day | "Pictures not loaded yet" under that day. Today's strips are never left under "Yesterday" |
| Every day asked for failed | "Cannot reach home", as before |
| Signed out part way | The sign-in page, as before |

The time zone and the date bar use a day that did arrive.

## Proof (PROVEN, headless Chromium, a pretend household)

Five new checks in `parent/test/browser.ts`. **Before**, base code:

```
FAIL  a day not read yet is not a day with no pictures
      says there are none
      2 !== 0
FAIL  one child's day cannot be read: says so, and shows the other's
      waiting for getByRole('region', { name: 'Rowan now' }).getByText('Kart Cup') to be visible
FAIL  a day that fails later keeps what was there, but never under another date
      waiting for getByRole('region', { name: 'Rowan now' }).getByText('Times tables practice') to be visible
FAIL  no day can be read at all
      0 !== 2
ok    signed out between two days
4 FAILED
```

**After:**

```
ok    a day not read yet is not a day with no pictures
ok    one child's day cannot be read: says so, and shows the other's
ok    a day that fails later keeps what was there, but never under another date
ok    no day can be read at all
ok    signed out between two days
All passed
```

- "Signed out" passed before as well. It guards the new code, which must not treat a sign-out as one failed day.
- With the "only under its own date" rule taken out, the third check failed. I put it back and ran everything again.
- All of `parent/test/browser.ts` passes, old checks unchanged. `with-server.ts` (real server): all passed. `pages.test.ts`: 19 passed. Type check of `parent`: both ok.
- The patch applies to a fresh clone and gives the same files as mine.
- I looked at the page picture, `parent/shots/one-day-unread-phone.png` in the clone. It is clear. The red box sits close to the line below it. P1's style change adds the space.

## Risks

- **The two days are still waited for together.** If one hangs rather than fails, the other waits too. Without P1 that is for as long as the browser waits, with P1 at most 20 seconds. Not worth more code unless it is seen.
- **A failed day leaves the date bar with only the other child's days** until it is read again.
- **On a past day, the red line does not say which day failed.** "These may be old" can then show over a fresh picture. It errs on the safe side.
- If home answers the overview but no day, the page says "Cannot reach home". Not quite right, but unchanged.

## Clashes

A three-way merge of the files with the others' as they stood:

| With | `parent-page.ts` | `browser.ts` |
|---|---|---|
| P4, P9, P10 | Clean | Clean |
| P1 (carries T9.1) | 6 places by hand | 1 place: keep both sets |
| P5 | 3 places by hand | 1 place: keep both sets |

Joining with P1 and P5:

- **`refresh()`:** take this version from `const unread` to the `viewer.refresh` line. Add P1's `checking: false` to the `Object.assign`, and use `Date.now()` for `fetched`.
- **`State`:** keep `unread` and `checking`.
- **The card:** this red line goes straight after the name, then P1's "Pictures are not working", then the rest of P1's card. Keep `unread` in what `nowCard` takes.
- **The empty card:** P5's rule and this one together are `day && day.localDate === day.today ? 'No pictures yet today' : notLoaded`.
- **Checks:** P1's "a day still on its way is not a day with no pictures" is the same as the first one here. Keep one.
- **Run the five checks here after joining.** A join that puts back `Promise.all` over all the days still compiles.

I did not build or run the joined page. The 0.2 copy (`leftajar-next/`) was not checked or changed.
