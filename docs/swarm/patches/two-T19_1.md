# T19.1. Cloudgame and YouTube are fun from the first save

## What was wrong

`firstRules()` (`parent/src/saving.ts`) started with `sites: []`. Every game was therefore an unlisted site, so "For school"
kept Cloudgame open from 15:30 to 04:00. It closes no FIX-QUEUE item.

## The change

- `saving.ts`: the first rules list Cloudgame (`cloudgame.example` and `play.cloudgame.example`) as fun, and `youtube.com` as fun-at-times-school.
- `sheets/limits.ts`: before the first save, the sheet names them.
- `first-sites.test.ts` (new): what each address counts as, shutting YouTube, and a minute-by-minute count with "For school" held.
- `control-browser.ts`: the sheet shows the names, passes the page checks, and the save holds Cloudgame.
- Unlisted sites behave exactly as before. Rules already saved are not touched.

## Put right in the second look, 23 December

- **`youtube-nocookie.com` is no longer listed. It was a fault.** Our rules already treat it as YouTube. With a line of its own as
  "Fun", a parent who later shut YouTube left that address open, and a set video there lost its "For school" button. PROVEN: with
  the line put back, the new test gets `closed, just-play` where it wants `closed, closed`. `tune/19.md` still
  prints this line: do not copy it from there.
- Nothing tested that the sheet names the sites, or that they are saved. The browser job now does.
- The tests moved to their own file, so NR8 and RT6 no longer clash with this patch.

## Proof (on a fresh clone of the base)

```
Old saving.ts, new tests:   Cloudgame: expected 750 to be 60.   Tests 2 failed | 1 passed (3)
npx vitest run parent/test                       Tests 49 passed (49)
node scripts/typecheck.mjs parent                both ok
node parent/test/control-browser.ts limits       4 ok, "Every job done."
With NP1 and NE9 joined: parent/test and counting.test.ts    65 passed (65)
```

I looked at the sheet's picture: the names wrap, "fun for" is still near the top, one press still saves. The picture is not in the patch.
After the joined and browser runs, one line of `judge.test.ts` changed (test only). Parent tests and type check were run again on a
fresh clone: 49 passed, both ok.
The third test passes on the old code. It guards against the `youtube-nocookie.com` fault, not the first one.

## Risks

- **No address of the streamed game is proven.** A wrong one does no harm, but then the game is still unlisted. On a real
  Chromebook: open it the way a child would and read the address.
- A single YouTube video can still be claimed with "For school", and stays open as long as homework does.
- YouTube loses its "Just finding out" button from the first save. That is what "Fun, at times school" means.
- **Build NE9 with this** (`two-NE9.patch`, extension only): with YouTube listed, that fault is live from the first save.
- When fun time is up, a "fun" page is left, not covered, so unsaved work in a game can be lost.
- A family with limits already saved gets nothing new: add the sites by hand.

## Differs from `tune/19.md`

No `youtube-nocookie.com` (above). Its sentence about adding school holidays is left out: that list is on the same sheet.
Its unlisted-game figure (750 minutes) is not asserted, so the unlisted-site decision can change without breaking a test.

## Clashes with NP1 (`two-NP1.patch`)

After this patch, one of NP1's two `saving.ts` hunks is rejected. By hand: change `knownUntil: day` to
`knownUntil: addDays(day, -1)` with its comment. The rest of NP1 applies by itself.
Tried against NR1, NR8, NP6, NP11, NP25, RT6, RT13, RT15, T14_2 and TU6, one at a time: no hunk is rejected.
