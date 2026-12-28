# T20.2: our boxes keep their size on other people's pages (0.2)

23 December 2026. From `tune/20.md`, patch B (changes 3 and 4), on the `two` base. It was not in the base. Closes no FIX-QUEUE item. PROVEN means run here, in Playwright's Chromium 151 with made-up sites. Nothing was tried on YouTube itself, a Chromebook or the VM.

## What was wrong

A rem in a box of ours is the **site's** rem. Where that is 10 pixels (YouTube says 62.5%, DOCUMENTED in 20.md, read there 22 December 2026, https://www.youtube.com/), the Childline line on the cover was 9 pixel letters and the buttons shrank.

## The change

| File | Change |
|---|---|
| `page/box.ts` | Our rem is said as 16 pixels, in one place. Buttons a little taller (44 in the strip) |
| `page/curtain.ts` | The Childline line is as big as the other words (18) |
| `page/corner.ts` | The strip's time shows a ring when reached by keyboard |
| `our-page.ts` | The tab says what the heading says, never the site |
| `static/style.css` | The hint in a box is darker |
| `made-up.ts`, `enforce-browser.ts`, `own-sizes.test.ts` | Tests |

One difference from the judged patch: the 62.5% style is put on `enforce-browser.ts`'s own made-up sites, not in `openSites`, so no other script's pages change.

## Proof 

Before (tests on the old code):

~~~
FAIL  our strip keeps its size on a site with small sizes of its own: Error: the button is 34 high
FAIL  and Childline on the cover is as big as the rest: Error: the line is 13.5 high
own-sizes.test.ts  expected '...margin:19.2px 0 0...' received '...margin:1.2rem 0 0!important;font-size:.9rem!important'   1 failed
~~~

After:

~~~
PASS  our strip keeps its size on a site with small sizes of its own: 44 high
PASS  and Childline on the cover is as big as the rest: 27 high
enforce-browser.ts                        All passed
own-sizes.test.ts                         1 passed
npm run typecheck                         all ok
vitest run extension --maxWorkers=1       12 files, 146 passed
~~~

The patch goes on a fresh copy of the base with `patch -p1` and gives the same files.

## Not proven

- **The tab title and hint colour checks were added after the failing run**, so they have only been seen to pass. By reading: the old page's title is always "My time", and Chrome's own hint colour is #757575 (DOCUMENTED in 20.md, read there 22 December 2026, https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/core/html/resources/html.css), so both would fail before.
- **The focus ring has no test.** Look once: press Tab to the strip's time.
- Other packages' tests, `browser.ts`, `mended-browser.ts`, `control-browser.ts` and `npm run evening` were not run. A search of `parent`, `proof`, `server` and `find` found no test that reads the extension's tab title.
- The Childline colour and words are unchanged. Real YouTube, signed out, with limits on, is still to be looked at by eye.

## Risks

- **A small loss:** these boxes follow page zoom but no longer the browser's chosen text size. Before, they did on sites that set no size of their own. 20.md accepts this.
- A new size written in `em` or `%` would still follow the site. Write rem or px.
- On ordinary sites the strip grows by about 4 pixels a row.

## What it may clash with

Each other saved `two` patch touching the same files (20 of them, listed 23 December) was put on a copy of the base, then this one tried with `--dry-run`. Two leave a piece of **this** patch that does not go on.

| Patch | Join by hand |
|---|---|
| two-T17_2 | `box.ts`: it adds `ourNotes` next to the lines changed here. Keep both: `px()` above `hardened`, and `ourNotes` |
| two-T13_2 | `our-page.ts`: put the heading words in `title`, set `document.title` from it, and keep all their new sentences. `curtain.ts`: take theirs, which already has no `.9rem` |

**A trap with T13_2:** its Childline line starts "Leftajar never shuts Childline". The new browser check looks for a line that **starts** "Childline", so change that word in `enforce-browser.ts` to `'Leftajar never shuts Childline'`.

No sibling adds a rem outside `el()`, `box()` or `hardened()` that the search found. The patch queue says `redteam/7.md` patch F turns the Childline line into a link: leave out its `font-size:.9rem`.

**T20.1 is not in this base** (`parent/src/style.css` has no size on `body`). This patch does not need it, but the join must have it (`one-P13.patch`).
