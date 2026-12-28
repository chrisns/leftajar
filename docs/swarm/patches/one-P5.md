# P5. After the phone sleeps, last night is shown as "Today"

**Built.** Patch: `one-P5.patch`. Apply in `leftajar/` with `patch -p1`. Three files: `parent/src/parent-page.ts`, `parent/test/browser.ts`, one line of `parent/README.md`. It goes out with the next server release. No laptop, server or contract change.

## What was wrong

The base still had it. With home out of reach the page kept what it was last told, and that includes which day is "today". It also counted time with `performance.now()`, which can stop while a phone sleeps (DOCUMENTED: MDN, Performance.now(), https://developer.mozilla.org/en-US/docs/Web/API/Performance/now, as read on 22 December 2026 for `FIX-QUEUE.md` and `tune/9.md`; I did not read it again). So at 07:30 it could say "just now" and "Today" over last night's pictures, with no day in the alarm.

## The change

T9.1 (`tune/9.md`) cures the alarm and the clock, and says the "Today" heading is still to do. I used its cure and wording for the first three, and added the rest.

- Time is counted by `Date.now()`, from the server's own time.
- The page is redrawn the moment it is woken, before home answers or fails to.
- The alarm names the day: "This is how things were at 21:00 (Yesterday)."
- **New:** at each redraw, if midnight has passed at home, the days already on show are given the new date. The heading becomes "Yesterday", and so does the title of a picture left open.
- **New:** the time on each child's card names its day: "16:41 (Yesterday)".
- **New:** a card with no pictures said "No pictures yet today" about yesterday. Then it says "Pictures not loaded yet", the words T9.1 chose.
- "Day after" stays lit, so the way to today is there when home comes back.

## Proof (PROVEN, in headless Chromium)

Two new checks in `parent/test/browser.ts`. The first loads at 21:00, leaves a picture open, stops the server, moves only `Date.now()` on to 07:30 and wakes the page. The second does the same on a day with no pictures.

Before, base code with the new checks:

```
FAIL  the phone slept past midnight and home is out of reach: last night is not "Today"
      Expected values to be strictly deep-equal:
      + actual - expected
      + [
      +   'just now',
      +   'just now',
      +   'Today',
      +   'just now',
      +   'just now',
      +   '16:41 Today'
FAIL  the phone slept past midnight on a day with no pictures
      waiting for getByText('Cannot reach home. This is how things were at 16:42 (Yesterday).') to be visible
2 FAILED
```

After:

```
ok    the phone slept past midnight and home is out of reach: last night is not "Today"
ok    the phone slept past midnight on a day with no pictures
All passed
```

- All of `parent/test/browser.ts` passes, old checks unchanged.
- `npm run typecheck -- parent`: both ok. `pages.test.ts`: 19 passed. `with-server.ts` (real server): all passed.
- The patch applies to a fresh clone and gives the same files as mine.
- I looked at the picture of the page (`parent/shots/slept-phone.png` in the clone). It reads clearly on a phone.

**Not proven:** no real phone has been put to sleep. The check freezes one clock and moves the other. See "Measure later" in `FIX-QUEUE.md`.

## Risks

- **A phone clock changed while the page is open** gives wrong ages, and could turn the day early. Put forward, it lasts until home next answers. A clock that was wrong all along does no harm: only the time passed is used.
- **A hanging server** still never raises the alarm: that is P1. With this patch the labels are right meanwhile.
- **The child's page is not changed.** It has the same "Today" heading if a laptop wakes with home out of reach, though it does say it cannot get the pictures. It needs its own small mend: it is not given the server's time.

## Clashes

I tried a three-way merge with the P1 and P3 clones as they stood. Both need joining by hand in `parent-page.ts`. In `browser.ts`, keep both sets of checks.

- **P1 (it carries T9.1), 5 places.** Take P1's version of each, then:
  - keep `turnTheDay()` in `draw()`, and `nowOf`, `dateOf` and `clockAndDay`
  - replace P1's `asOf` sum with `clockAndDay(overview.serverTime, dateOf(now, zone), zone)`
  - on the card use `Taken ${taken}`, and `taken` in its label
  - the empty card: `day && day.localDate === day.today ? 'No pictures yet today' : 'Pictures not loaded yet'`
- **P3, 3 places.** Take P3's version, with `Date.now()` for both uses of `performance.now()`, and the same card lines as above.
- **After joining, run both new checks here.** A join that drops `turnTheDay()` still compiles and still looks right until midnight.
- The 0.2 copy (`leftajar-next/`) was not checked or changed.
