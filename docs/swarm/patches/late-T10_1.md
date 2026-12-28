# T10.1: pictures wrap three across, and two videos are not one page

Built, then checked and corrected by a second agent on 23 December. It was not in the base: `strips.ts` joined on the address alone and `.film` scrolled sideways.

## What was wrong

- On a phone, a busy day for the two pretend children took about 111 sideways swipes to see every picture.
- YouTube gives every video one address, because "?v=" is never sent. A funny video was shown under the homework title before it.

## What changed

- `strips.ts`: neighbours join when address **and** title match. A leading "(3) " notice count is ignored.
- `style.css`: strips wrap, at least three pictures across a phone, up to 8rem each. Site names wrap too. A browser too old for container widths (below Chrome 105 or Safari 16) gets 7rem pictures (not tried in one).
- `day.ts`: the "find this site" buttons and `findInStrip` are gone (they only slid a strip). `tabindex` went from `.film`.
- `parent-page.ts`, `child-page.ts`: the `find` case is gone. `html.ts`: the unused `data-at` exception is gone.
- `parent/README.md`: the joining rule now says address and title.
- The child's page takes the same change, because the extension copies this style sheet.

## Proof

Before (new tests, old code):

```
pages.test.ts  two videos at one address are two groups ...
  expected [ [ 'Volcanoes', 4 ] ] to deeply equal [ [ 'Volcanoes', 2 ], ['Funny otters', 2] ]
  Tests  1 failed | 36 passed (37)
browser.ts
  FAIL  every picture is on the page, three across   "something is off to the side"
        111 sideways swipes, 2.5 screens of 700
  FAIL  a busy day, both children   111 !== 0
  FAIL  a minute later: new pictures, same place   (the old strip never grew downwards)
  67 ok, 3 FAILED
```

After:

```
vitest parent       Test Files 2 passed, Tests 40 passed
vitest extension    Test Files 8 passed, Tests 134 passed
typecheck           parent and extension ok
parent/test/browser.ts       0 sideways swipes, 13.4 screens of 700 ... All passed (235 small pictures fetched and shown)
parent/test/with-server.ts   All passed
```

All of "After" was run again on a fresh clone of the base with the corrected patch.

Screenshots looked at: phone, small phone, very big text, desktop, child's laptop, the 300 minute day. The last changes since then do not alter them in a new browser.

## What the check changed

- **A weak test, now real.** Wrapping means the newest strip grows downwards, pushing everything below it. "A minute later: new pictures, same place" only looked at `scrollY` near the top, so it could not see that. It now sits on the other child's picture while the strip above grows a line, and expects the same picture at the same height. With scroll anchoring switched off it fails ("the page lost its place"), so it does bite.
- Site names are now checked for being off to the side too.
- The 7rem fallback was added, `samePage` is no longer exported (nothing else used it), and the patch headers are plain.

## Tests I had to change (read these)

- "find a site inside a strip" and "a site button goes on to the next place" are deleted: the buttons are gone.
- "Keeps its place" checks used the strip's sideways position. They now check that the same picture is the same element at the same height on screen, within 1 pixel of rounding.
- "Pictures stay level" now measures inside each frame, since a strip has several rows. Checked: removing `align-items: flex-start` still fails it.
- "Half seen": the words may now sit under the time as well as beside it.
- 300 minute day: pictures are counted before the full-page shot, which now rightly loads them all.
- The `browser.ts` busy-day household and tests are from `tune/10.md`.

## Risks

- A page that keeps changing its title makes many short groups. They share lines and no picture is lost.
- A long day is a long page. The second child starts several screens down.
- **Safari without scroll anchoring:** Chrome holds the page still when a strip above grows. A browser that lacks this lets the page slip down by a line, about 80 dots, every few minutes while a parent reads today. `tune/10.md` says all browsers have it since September 2026. Update the phone; nothing was built for older ones. Not tried in Safari.
- Nobody has tried it on a real phone, and the stopwatch test in `tune/10.md` has not been done.

## May clash with

- T12.2: one piece of its `browser.ts` change is refused after this one (PROVEN by dry run). Do it by hand. T20.3, T14.1 and T13.1 go on after this one in a dry run, each alone.
- T20.3 builds on this (`day.ts`; `tabindex` already removed).
- T9.1 (`parent-page.ts`), T20.1 (`style.css`), T14.1 or P8 (`html.ts`), and anything touching `strip()` in `strips.ts` or the changed browser tests.
- `leftajar-next` needs the same change by hand (`tune/10.md`), including `.film.reel` for the sheet.
