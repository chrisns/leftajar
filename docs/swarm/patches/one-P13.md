# P13. Text size set in the browser had no effect

**Status: built. This is row T20.1 (`tune/20.md`, patch A), which replaces P13's own cure. It closes both.** The base had neither. Built 22 December 2026.

## What was wrong

1. **The browser's text size was ignored.** `parent/src/style.css` fixed the page at 16 pixels, and `extension/static/style.css` fixed the setup page at 18. The old big-text check put in its own size, so it passed. PROVEN below.
2. **The child's page was too small.** Chrome gives the body of an extension's own page 75%. So the greeting, the notice and Childline's number were 12 pixels on My pictures, not 16. The parent's page is a website and was not affected. PROVEN below.

## What changed

| File | Change |
|---|---|
| `parent/src/style.css` | No size on `:root`. `font-size: 1rem` on `body` |
| `extension/static/style.css` | `18px` is now `1.125rem`: still 18 unless the browser says otherwise |
| `parent/test/browser.ts` | New check: start a browser with text at 24, inject nothing, expect 24 |
| `extension/scripts/browser.ts` | New check: the real My pictures has 16 in four places |

P13's `font-size: 100%` on `:root` alone would have left the child's page at 12.

## Proof

Chromium 151, with a pretend household.

**Before** (new checks, old styles). Every older check passed:

```
FAIL  a larger size chosen in the browser is heard
      '16px' !== '24px'
1 FAILED

FAIL  the words are the size we meant, not the one Chrome gives an extension: Error: found ["16px","12px","12px","12px"], wanted ["16px","16px","16px","16px"]
1 FAILED
```

**After:**

```
node parent/test/browser.ts        31 ok, All passed
node extension/scripts/browser.ts  22 PASS, All passed
npm run typecheck                  all 11 settings files ok
pages.test.ts                      Tests  19 passed (19)
node parent/test/with-server.ts    All passed
```

**One extra measurement** of the extension's two pages, by a script that is not in the patch:

| Browser's text size | Page | Before | After |
|---|---|---|---|
| 16 | Setup | 18 | 18 |
| 16 | My pictures | 12 | **16** |
| 24 | Setup | 18 | **27** |
| 24 | My pictures | 12 | **24** |

No page scrolled sideways.

**Seen by eye:** My pictures before and after, and at 24. Nothing is cut off.

**The parent's page looks the same at the usual size:** all 23 pictures the parent run takes are the same byte for byte, before and after.

**The patch** passes `git apply --check` on a fresh clone of the base, and `patch -p1` there gives the same four files as my clone.

## Risks

- **My pictures is taller.** The notice grew from 366 to 473 pixels in a window 1100 wide. T12.2 adds friends' words and a Childline button to the same first screen, so look at it once with both in, at 1366 by 768.
- Somebody who already has large text set in Chrome will now get it. That is the point, but it will look like a change.
- At 24, My pictures was seen with no pictures in it. The strips were checked at 32 on the parent's page only (the old big-text check).
- Not tried on a Chromebook. `tune/20.md` cites the 75% for ChromeOS from Chrome's source (DOCUMENTED).
- Not tried on a real phone. A phone's own text size may still be ignored by Chrome there: `tune/20.md` leaves the `text-scale` tag for later.
- **Neither new check runs by itself.** Both are browser runs, and P14 and T22.1 are about that.

## May clash with

- **T20.1**, if somebody builds it again: it is this patch. Do not add it twice.
- **A note not published Fix 2:** replaced by this.
- 25 other patches in this folder touch the same files. This one went on after each with no refused piece. Only `parent/` and `extension/` were in that trial, each pair alone, and no tests were run on the pairs.
- It also fits `leftajar/` and `leftajar-next/trial` in a dry run. Neither was changed, and no test was run there.
- Later work: any new size on a page of ours must be in `rem`, never `px`.
