# RT3. The older friend: what 0.1 needed

22 December 2026. Source: `redteam/3.md`. Patch: `one-RT3.patch`, made from the frozen base. Apply in the package root with `patch -p1`.
It changes `INSTALL.md` and adds `release/test/install.test.ts`. **No product code changes.**

## What was wrong

INSTALL.md left open the ways round Leftajar that need no skill, though our own research already listed the settings.

| From `3.md` | In the base? | Now |
|---|---|---|
| Fix 2: block other extensions | No | Step 4, item 5 |
| Fix 2: developer tools, crosh, PIN, blocked addresses | No | Four rows in step 4 |
| Fix 2: guest off, sign-in limited | Only half: step 5 mentioned the list | "First shut the other ways in", step 5 |
| Fix 2: close the old account's time, and what it costs | No | "On the day they move" |
| Judge: parent keeps the password, child has a PIN | Only for the pretend child | Same place |
| Steps 10 and 11: no parent page on a child's laptop, a sticker | No | Step 7, and "On the day they move" |
| Check that homework still opens (its test 7) | No | A "try the ways round" table in step 6 |

**Not built here, on purpose**

- `mustJoin` and `hello` (Fix 1): `3.md` places both with 0.2. Neither is an item in FIX-QUEUE.md or the tuning queue, only a test row (U40), so **they still need an owner.**
- Fix 3 is NR3. The blank tab is NE3. The clock is NE1, NE2 and S1. All queued.
- "Just finding out, then Finished" is 0.2 and belongs to `redteam/6.md`, Fix 1.
- Fixes 4 and 5 were struck out by the judge.

## One thing `3.md` and `bypass.md` did not say

Google now suggests one switch, "Block sensitive internal Chrome URLs", in place of typing `chrome://` lines. **It also blocks `chrome://policy`,** which step 6 needs. So INSTALL.md keeps the typed lines our VM tested and says not to turn the switch on. DOCUMENTED: https://support.google.com/chrome/a/answer/15497328 (opened 22 December 2026, no date on the page).

Console names were read the same day. DOCUMENTED:

- Developer tools, Disabled system features, Quick unlock, URL blocking: https://support.google.com/chrome/a/answer/2657289
- Allow/block mode: https://support.google.com/chrome/a/answer/6177431
- Guest and sign-in limits: https://support.google.com/chromebook/answer/1059242
- Quick unlock is off for managed accounts unless set: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/QuickUnlock/QuickUnlockModeAllowlist.yaml

A new limit on the PIN answer: Google says a PIN works at sign-in only on Chromebooks with the H1 security chip. On others a parent may be asked after each restart. INSTALL.md says so. A parent may not know which kind a child's laptop is.

## Proof

The test reads the settings tables in INSTALL.md. It checks the values, and that nothing blocked is a page the parent is told to open or a site on the web.

**Before,** with the old INSTALL.md:

```
× the ways round Leftajar that need no skill are shut by a setting
-   "DeveloperToolsAvailability": "2",
-   "ExtensionInstallBlocklist": "[\"*\"]",
-   "QuickUnlockModeAllowlist": "[\"PIN\"]",
-   "SystemFeaturesDisableList": "[\"crosh\"]",
× no page the parent is told to open is blocked, and nothing on the web is
AssertionError: expected [] to not have a length of +0
Tests  2 failed (2)
```

**After:** `Tests  2 passed (2)`. **Broken on purpose** by adding `chrome://policy` to the list, then put back:

```
AssertionError: expected [ 'javascript://*', 'file://*', …(9) ] to not include 'chrome://policy'
```

`release/tsconfig.json: ok`, `release/tsconfig.tools.json: ok`. All of `release/test`: `Tests  46 passed (46)`. The patch applies cleanly to a fresh clone, matches this one, and the new test passes there.

**The test proves the words, not the laptop.** Nothing was tried in the Admin console or on a Chromebook.

## Risks

- **Homework.** `file://*` may stop a saved worksheet opening, `data:*` may leave an empty box on a site, and the extension block may stop Google Docs Offline. Step 6 tests the saved files and the offline document, and says what to take out for each. If `file://*` comes out for good, the test must change too.
- **Leftajar beside the extension block** is DOCUMENTED, not seen. TEST-PLAN V11 covers it, and it should pass before a real child.
- Two presses remove an account and nothing free stops that. The password is the only lock, and that is a GUESS until V21 and RC3.

## May clash with

- **Any other patch to INSTALL.md.** `redteam/1.md`, `2.md`, `5.md`, `6.md`, `10.md` and `4.md` ask for some of the same rows. Keep each row once. `10.md` adds `chrome://net-export` to the list, and the test allows it.
- **T18.2** moves the shared settings from `Trial` to `Leftajar`. The four new rows go with them. The extension block should too, and "with `Trial` still chosen" then needs changing. T18.2 was written against an older INSTALL.md, so expect a hand join. Its card should point to "On the day they move".
- **NR3 and NR4** ask for `file:` and `data:` to be blocked by policy. This does that part.
