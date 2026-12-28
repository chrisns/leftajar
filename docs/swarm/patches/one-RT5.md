# RT5: a child who wants to hide one conversation

22 December 2026. Patch: `one-RT5.patch`, against the frozen 0.1 base. Applies to a fresh clone with `patch -p1` and gives the same files. PROVEN means run here. DOCUMENTED means a maker's file. GUESS means nobody has checked.

## Read this first: RT2 builds nearly the same thing

`one-RT2.patch` was written at the same time and covers sections A, B and C of `redteam/5.md` too, with a longer list of settings. **The two do not go on together.** Suggested: apply RT2, then take only one paragraph from here, by hand: "If the parent page says 'No word' for an evening when you know the laptop was used". RT2 does not have it.

The one difference in the parent page: under a small picture, a split window beside another says "half seen" in RT2 and "2 windows, half seen" here. `redteam/5.md` asks for the second, and it is a real clue. To have it, use this patch for `day.ts`, `strips.ts`, `style.css`, `viewer.ts` and the two tests, in place of RT2's.

## What was wrong

| From `redteam/5.md` | In the base | Here |
|---|---|---|
| **C.** The unused half of a split window | Called "1 other window: not pictured", and "2 windows" under the small picture. Two refused halves of one window counted as two windows | "A window was split in two. Only the half last clicked was pictured." and "half seen". Windows are counted, not halves |
| **A.** Another extension's own page is never pictured, and developer tools or a bookmark can make any page so | INSTALL.md did not stop any of them | Steps to block every other extension, the value to look for, and two rows: `DeveloperToolsAvailability` `2`, `URLBlocklist` `javascript://*` |
| **B.** The old account has no pictures | INSTALL.md said only to keep it | "Decide what the old account is for", and what to do about a "No word" evening |

The split window words are the same whatever the other half holds, so they do not give a visit to a help site away. The other half's title is still not recorded or shown.

## Left out, on purpose

- **D, naming every pictured window in a strip.** The judge says after the trial. `FIX-QUEUE.md` P2 changes the same line in `strip()` the other way, and T10.1 removes the site buttons D would mend.
- **E, the message list.** 0.3, not 0.1.
- **Words about floating windows and sound.** The tuning queue gives that line to `redteam/23.md` E.
- **PIN, guest and owner checks.** `redteam/5.md` leaves these to `redteam/1.md`. RT2 has them.
- **Sound note, other half's title, random second.** The judge says no, or not now.
- **`leftajar-next/trial`.** Not touched. It needs the same change when 0.1 is brought across.

## Proof

**Before**, new tests, old code (`minuteView` exported so that it can be tested, nothing else changed). `npx vitest run parent/test/pages.test.ts`:

~~~
× the half of a split window that was not pictured is said to be half, not another window
× a split window with both halves left out counts once, as an unsplit one does
× a split window beside another says both things
    <p>1 other window: not pictured.</p>      (the split window)
    <p>2 other windows: not pictured.</p>     (one split window, both halves refused)
Tests  3 failed | 21 passed (24)
~~~

The other two new tests pass before and after. They hold what must not change.

`node parent/test/browser.ts`, new job on the untouched base:

~~~
FAIL  half of a split window is said to be half, and fits under a small picture
      + '16:413 windows'
      - '16:412 windows, half seen'
~~~

**After:**

~~~
parent/test/pages.test.ts     Tests  24 passed (24)
typecheck -- parent           parent/tsconfig.json: ok   parent/tsconfig.tools.json: ok
parent/test/browser.ts        All passed (31 jobs)
parent/test/with-server.ts    All passed
~~~

`with-server.ts` ran before a last tidy, which moved one line in `viewer.ts` and rewrote a measurement in a test. The other three ran after it. The whole suite, `prove` and the extension's browser tests were not run.

**Looked at** on a 320 pixel phone. "2 windows, half seen" wraps to two lines, and the first try ran into the time ("16:332 windows"). So `style.css` has a 6 pixel gap and right-aligned words, and the browser job measures both.

**The settings are not proven.** No test can show that Google's policies do this without a managed laptop. Chromium 160.0.8195.16's own files, read 22 December 2026 through a page reader that summarises, agree on the values. DOCUMENTED:
[DeveloperToolsAvailability](https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/policy/resources/templates/policy_definitions/Miscellaneous/DeveloperToolsAvailability.yaml),
[URLBlocklist](https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml),
[ExtensionInstallBlocklist](https://raw.githubusercontent.com/chromium/chromium/160.0.8195.16/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallBlocklist.yaml).
The console's names for them come from `redteam/1.md` and `2.md`. I could not confirm the two in the settings table on Google's page. GUESS.

## Risks

- Blocking all extensions could stop Leftajar if its own entry does not win. Chromium's source says it does (`redteam/5.md`). Tests V11 and V12 in `TEST-PLAN.md` settle it.
- Google Docs Offline may be blocked too. INSTALL.md says to allow it and try a document with the Wi-Fi off.
- "Half last clicked" is close, not exact: Chrome pictures the half in use, which a keyboard can also change.
- The whole-screen drawing still hides the grey half under the picture. The sentence below now says so. `redteam/23.md` patch C draws each half in its place.

## What it may clash with

Tried with `patch --dry-run` on a copy that already had this patch.

| Patch | Result |
|---|---|
| `one-RT2` | Clashes in INSTALL.md, `day.ts`, `viewer.ts`, `pages.test.ts`. See the top |
| `one-RT3` | One piece of INSTALL.md. It has the same extension block and the same two rows: keep one set |
| T10.1 and T10.2 (`tune/10.md`) | One piece each, `style.css` and `viewer.ts`. Clean without this one. Join by hand |
| `tune/8.md`, `tune/20.md` A and C | Go on cleanly |
| `one-RT1`, and the other 35 or so patches saved by then | Go on cleanly |
| T18.2 (`tune/18.md`) | Three pieces fail with or without this patch. When it moves the shared settings to `Leftajar`, the two new rows and the extension block go there too |

`TEST-PLAN.md` U17 expects "Half the screen was not seen". The words here follow `redteam/5.md`, because it may be half of a small window. Change U17 to match.
