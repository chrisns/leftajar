# RT2: a determined child, the 0.1 parts

22 December 2026. Patch: `one-RT2.patch`, for 0.1 only (`leftajar/`, `patch -p1`). Source: `redteam/2.md`, with its "Judged" section winning over the rest.

## What was wrong

The base had none of these. One line was already queued: `file://*` in INSTALL.md is part of NR3. The rest were in neither queue.

| | Fault | Cure in this patch |
|---|---|---|
| 1 | INSTALL.md left the Web Store, developer tools, crosh, the clock page and saved game files open. Each gives time with no picture, or stops one | Block every other extension (its own section, where Google keeps it), and three new rows in the settings table |
| 2 | A managed account has no PIN unless it is allowed, so the child would need the password. With it, a removed account can come straight back, not joined | A PIN row, and "keep the password yourself" |
| 3 | Nobody was told to find out who owns the laptop. If a parent does, guest is offered | A check before step 5 |
| 4 | "Keep the old account", and nothing about it being a second way in | Close it, or leave it a small limit. A parent chooses |
| 5 | Nothing warned against signing in to the family page on a child's laptop, which lasts 30 days | One line in step 7 |
| 6 | A window split in two read "2 windows" and "1 other window: not pictured", and the picture covered the grey box. It should say that half the screen was not seen | "A window was split in two. Only the half last clicked was pictured", and "half seen" under the small picture |

Step 6 of INSTALL.md also gains a short "try it" table, so each new setting is checked, and so is that a saved worksheet still opens. Everything not seen is added to the "Unproven" list.

## Two things found on the way

- **"Block sensitive internal Chrome URLs" must not be ticked.** Google's own page recommends it, but its list includes `chrome://policy`, which INSTALL.md needs. `topics/bypass.md` recommends that box: do not follow it there. DOCUMENTED [1, 2].
- **"2 windows, half seen", the words in `redteam/5.md` section C, do not fit** under a small picture. In the browser they ran into the time and read "16:122 windows, half seen". So it says "half seen" alone. The opened picture still says how many other windows there were.

## Before and after

Tests in, code not yet (`minuteView` exported, nothing else):

```
× a window split in two is one window, half seen, and not another window
  Expected: "A window was split in two. Only the half last clicked was pictured."
  Received: "... 1 other window: not pictured. Tap a window to see it alone."
× a split window beside others is counted once
  Received: "... 10:00 3 windows"
Tests  2 failed | 20 passed (22)
```

After:

```
pages.test.ts        Tests  22 passed (22)
typecheck            parent, extension, server, proof: ok
parent/test/browser.ts
  ok    a split window says that half of it was not seen
  All passed
parent/test/with-server.ts
  ok    a help site an older laptop pictured is only "Not pictured", alone or beside another window
  All passed
```

- The patch goes on a fresh clone of the base and gives the same files. No long dashes were added.
- **INSTALL.md has no test.** Nothing reads it. I checked only that each new value is valid JSON. The settings themselves have been tried on no real Chromebook.
- **Privacy.** The unseen half carries no address or title and no reason, so a help site there and a game there send the same thing. The page cannot tell them apart.

## Sources, all opened 22 December 2026

Google's help pages carry no date. Chromium files are tag 160.0.8195.16.

| Claim | Mark | Link |
|---|---|---|
| 1. Console names: Developer tools, Disabled system features, Quick unlock, URL blocking. A PIN can sign in only on a laptop with the H1 chip | DOCUMENTED | https://support.google.com/chrome/a/answer/2657289?hl=en |
| 2. The list behind "Block sensitive internal Chrome URLs" | DOCUMENTED | https://support.google.com/chrome/a/answer/15497328?hl=en |
| 3. Allow/block mode, "Block all apps, admin manages allowlist" | DOCUMENTED | https://support.google.com/chrome/a/answer/6177431?hl=en |
| 4. Address patterns. `file`, `data` and `javascript` are schemes the list knows | DOCUMENTED | https://support.google.com/chrome/a/answer/9942583?hl=en |
| 5. `javascript://*` covers the address bar and bookmarklets. `file://*` is Google's own example | DOCUMENTED | https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml |
| 6. Developer tools, value 2. "View source" needs `view-source:*` as well | DOCUMENTED | https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/components/policy/resources/templates/policy_definitions/Miscellaneous/DeveloperToolsAvailability.yaml |
| 7. crosh is a value of the disabled list | DOCUMENTED | https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/components/policy/resources/templates/policy_definitions/Miscellaneous/SystemFeaturesDisableList.yaml |
| 8. No PIN on a managed account unless set | DOCUMENTED | https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/components/policy/resources/templates/policy_definitions/QuickUnlock/QuickUnlockModeAllowlist.yaml |
| 9. With no blocklist a user can install any extension | DOCUMENTED | https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallBlocklist.yaml |
| 10. Developer tools, crosh and the `chrome://` pages shut by policy | PROVEN, without Leftajar | `docs/vm-platform-tests.md`, line 39 and test 11 |
| 11. Leftajar's own entry wins over the blocklist | DOCUMENTED by `redteam/5.md`, not opened again here | https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/extensions/extension_management.cc |
| 12. A person who is not the owner can be removed at the sign-in screen with no password | DOCUMENTED by `redteam/2.md`, not opened again here | https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/ash/login/ui/login_remove_account_dialog.cc |
| 13. The first account after a reset owns the laptop | DOCUMENTED by `redteam/2.md`, not opened again here | https://support.google.com/chromebook/answer/183084?hl=en |
| 14. Family Link as owner keeps guest off. Unsent pictures are lost with a removed account | GUESS, from `design-draft.md` and `redteam/2.md` | |

## Risks

- `file://*` may stop a saved worksheet, and `data:*` may leave holes in school pages. INSTALL.md says to look for both and take the entry out. Homework wins. TEST-PLAN V12.
- The extension block could stop Leftajar if the reading of Chrome's code is wrong. Steps 6 and 9 would show it, on the pretend child.
- With developer tools off, the remote-debugging view of a page goes blank or hangs (`docs/vm-platform-tests.md`, line 231). A VM test that watches that way must watch from Leftajar instead.
- "Half seen" cannot say what the other half was. That is on purpose (ACCEPTED-GAPS D2).
- If neither half can be pictured, it still says only "1 other window: not pictured".

## May clash with

| Item | How |
|---|---|
| `one-C5.patch` | None. Tried: goes on after this one |
| `one-RT1`, `one-RT3`, `one-RT4`, `one-RT10` patches | Tried on top of this one. Refused pieces, all in INSTALL.md: 2 of 5, 1 of 8, 2 of 4, 1 of 5. One person should join these by hand |
| T18.2 (`tune/18.md`) | **By hand.** 3 of its 8 pieces already fail on today's base, and 4 of 8 after this. It moves the settings table from `Trial` to `Leftajar`: the extension block then goes there too. Keep this patch's old account and password paragraphs under its card |
| NR3 | Its fix also asks for `file:` in INSTALL.md. Done here: do not add it twice. Its code half is still wanted |
| T17.1, `redteam/15.md`, T6.3, T23.3 | Same file, INSTALL.md. T17.1 adds a row to the same table |
| RT1, RT3, RT4, RT5, RT10 | **They ask for the same rows. Put them in once.** RT10 adds `chrome://net-export` to the blocked list. RT1 adds the lid lock, notifications, the adult-site filter and Chrome's AI |
| **`one-RT5.patch`** (read, not tried with this) | **It has the same split window words and some of the same INSTALL.md lines. Do not put both on whole.** Take `parent/` from RT5: it keeps the number of windows too, and mends the clash with the time in `style.css`. Take INSTALL.md from here: it holds RT5's settings and more. Then add RT5's paragraph "If the parent page says No word for an evening" by hand |
| RT23 patch C | Draws each half in its place. It can go on top of either |
| T14.1 | No clash in `words.ts`: this leaves it alone |
| T10.1, T8.1 | Same files, `day.ts` and `viewer.ts`, other lines |

## Left out, and why

- **"Look for the Leftajar sign" in the "No word" text.** T14.1 rewrites that sentence with more causes, and T23.3 already says to look for the sign.
- `uncover` (a cure for the blank tab). The judge says do not build it as written. A blank tab stays unpictured, accepted for 0.1.
- `mustJoin`, NE3 with fix A, the "For school" choice and NR3: 0.2.
- The family address in `URLBlocklist`: untested, and could stop pictures.
- The title of the unseen half: judged "not now".

**0.2 needs the same changes.** `leftajar-next/trial` was not touched.
