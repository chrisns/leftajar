# P2: time with something else in front is not time on the page behind it

22 December 2026. Patch: `one-P2.patch`, against the 0.1 base. Goes on a fresh clone with `patch -p1` and gives the same files. PROVEN means run here. GUESS means nobody has checked.

## What was wrong

`strip()` in `parent/src/strips.ts` gave every pictured minute to a site. If nothing pictured was in front, it used the first pictured window behind. So ten minutes of an Android game over a document read "docs.google.com 10 min", with no mark. A page we leave out did the same. The base did not have a cure, and no row in `TUNE-QUEUE.md` closes P2.

## What it does now

- A minute counts towards a site only if a pictured window was in front and no other app was.
- The picture stays, and still opens. Under it is "In front: Outside Chrome" or "In front: Not pictured". A screen reader says the same after the title.
- The words are the ones already used for gaps. They say nothing more about what was in front.
- The child's own page is the same code, so it says the same.
- Two lines of style. One keeps the pictures level when only some have the extra line.

"In front:" was added to the queue's wording, because "Not pictured" alone under a picture makes no sense.

## Proof

All PROVEN.

**Before**, new tests, old code. `npx vitest run parent/test/pages.test.ts --maxWorkers=1`:

~~~
× time with something else in front is not time on the page behind it: other-app
× time with something else in front is not time on the page behind it: not-pictured
  - []
  + [ { "minutes": 10, "site": "docs.google.com" } ]
× only the minutes with the page itself in front count towards its site
  -     "minutes": 10,
  +     "minutes": 20,
        "site": "docs.google.com",
Tests  3 failed | 19 passed (22)
~~~

**After:**

~~~
parent/test/pages.test.ts          Tests  22 passed (22)
typecheck -- parent extension      all four ok
parent/test/browser.ts             All passed (31 jobs, one new)
parent/test/with-server.ts         All passed
~~~

The new browser job runs on a 320 pixel phone. With the `align-items` line taken out it fails, as it should: "pictures in a strip are not level: 11.8125,3.421875,11.8125...". Put back, it passes. The shot was looked at: both labels fit on one line there.

All of these ran on the final code. Not run: the whole suite, `prove`, the extension's browser tests.

## Risks

- **Site times fall and no longer add up to the day.** A strip with nothing counted shows no site line, only its pictures.
- **It trusts Chrome to say which window is in use.** Opening the launcher or the view of all windows at the moment of the picture loses that minute from the site. GUESS: how often that happens on a real Chromebook. Look at the first day of real use.
- If the picture of the page in front failed, or Chrome's window in use was not on show, the frame says "In front: Not pictured". True, but it does not say why.
- **Not mended here:** the card at the top of the parent page still names the page behind as the latest (`nowCard`, `parent/src/parent-page.ts` 185). Same cause, and worth its own small item: `inFrontOf()` is ready for it.
- 0.2 must not take its limits from these totals. They are for reading only.

## What it may clash with

Tried with `patch --dry-run` on a copy that already had this patch, against every saved patch that touches `parent/`.

| Patch | Result |
|---|---|
| `one-RT2` | `day.ts`, the same lines of `drawFrame`. Join by hand: keep its `windows` and `half` lines and its `<time>` row, then add our `front` after the title and after `</time>` |
| `one-RT5` | The same in `day.ts`, and the import line. In `style.css`, `.frame time small` sits beside our `.front`: keep both |
| T10.1 (`tune/10.md`) | `style.css` only. Add `align-items: flex-start` to its `.frames`, and our `.front` line. `strips.ts` and `day.ts` go on cleanly. Pictures there are narrower, so the label will take two lines: look at it once |
| `redteam/5.md` D | Would count every pictured window, the opposite of this. It waits for the trial. Do not put both in |
| The others touching `parent/` | No new clash |
