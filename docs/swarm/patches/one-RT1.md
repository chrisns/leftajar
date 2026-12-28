# one-RT1: the curious young child, in INSTALL.md

22 December 2026. From `redteam/1.md`. Patch: `one-RT1.patch`, made from the frozen base. Apply in the package root with `patch -p1`.
It changes `INSTALL.md` and adds `release/test/install-content.test.ts`. **No product code changes. Nothing was tried in Google Admin, the VM or on a laptop.**

**On its own this patch is not the whole of `1.md`.** Patches for the same settings had already been saved, so those are left to them and named below.

## Built here

| From `1.md` | Where in INSTALL.md |
|---|---|
| Adult-site filter on | Step 4 table |
| Chrome's own AI off | Step 4 table |
| SafeSearch and YouTube limits required for a real child, not "also decide". YouTube's level stays a parent's choice | Step 4 table, and the paragraph under it |
| Copy everybody's files first. Tell each child about Powerwash and Remove this user. A parent signs in first after a powerwash | Step 5, item 1 |
| "Press the sign any time to see what we see" | Step 7 |
| A fast clicker is mostly missed | Step 8 |
| What is still not known about these | Unproven list |

Added by me: open childline.org.uk with the filter on, and how to let a help site through if the filter shuts it.

## Left out, because another patch has it

**If one of these patches is dropped, its part of `1.md` is lost and must be put back.**

| From `1.md` | Take it from |
|---|---|
| Block every other extension | one-RT3, or RT2, RT5, RT6. One copy |
| PIN allowed. The parent keeps the password | one-RT3, or RT2, RT6 |
| Guest off, sign-in limited | one-RT3, or RT2 |
| Close the old account's time | one-RT3, RT4, RT2 or RT6. How is question D5, still open |
| Lock on sleep or lid close | one-RT4. Google's page names the setting **Lock screen on sleep or lid close**, so RT4 can use that in place of "We have not seen this menu" |
| "Pages still opening" in the words for "Not pictured" | T14.1 already has it: "A page still opening is missed too." |
| Notifications off | T17.1 |

Not built: the `minute.ts` patch (only if test 5 asks), removing one picture (the judge accepts the gap), `mustJoin` and a young child's first limits (0.2). **`mustJoin` is an item in neither queue and needs an owner.**

## Proof

The test reads the step 4 table and expects each policy with its value.

**Before,** with the old INSTALL.md:

```
× what Google leaves open to a child outside schools is shut by a setting
-   "ForceGoogleSafeSearch": "true",
-   "ForceYouTubeRestrict": "1",
-   "GenAiDefaultSettings": "2",
    "IncognitoModeAvailability": "1",
-   "SafeSitesFilterBehavior": "1",
Tests  1 failed (1)
```

**After,** all of `release/test`:

```
Test Files  2 passed (2)
     Tests  45 passed (45)
release/tsconfig.json: ok
release/tsconfig.tools.json: ok
```

One sentence of step 5 was reworded after that run, and the new test was run again: `Tests  1 passed (1)`. On a fresh clone the patch applies and the result is identical to this one. `git apply --check` passes too.
The test proves the words, not what Chrome does.

## Sources

Opened 22 December 2026. None shows a date. DOCUMENTED, main branch or Google's help.

- Filter: `1` is on, `0` is the default, and `URLAllowlist` overrules it: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SafeSitesFilterBehavior.yaml
- The filter sends the page's address to Google: https://raw.githubusercontent.com/chromium/chromium/main/components/safe_search_api/safe_search/safe_search_url_checker_client.cc
- AI: `2` is "Do not allow". It sets the default for each AI feature: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/GenerativeAI/GenAiDefaultSettings.yaml
- Console names for all four rows, and the lock setting: https://support.google.com/chrome/a/answer/2657289?hl=en
- Remove this user, and the Powerwash button: links in `redteam/1.md`. Not opened again.

## Risks

- **The filter tells Google each address visited, help sites included.** Leftajar still keeps no trace. The table says so. Putting the help sites in `URLAllowlist` from the start may avoid it (GUESS: not checked in source). Parents should know before saying yes.
- The filter could wrongly shut a help site. Step 4 says to look, and what to do.
- Restricted Mode may hide a video a teacher set (GUESS). Moderate is the starting value for that reason.
- That these work for a free managed account is a GUESS until the trial.

## Clashes, tried on copies

| With | Result |
|---|---|
| C5, C6, RT6 | Clean, either order |
| RT3, RT4 | **Put RT1 on first.** Clean that way with each. After either, one piece is refused |
| RT2, RT5 | Clean with RT1 on first. The other order was not tried |
| RT8 | One piece refused: the line above step 7's item 2. Keep both |
| RT10 | One piece refused, either order: both add a last line to the Unproven list. Keep both |
| RT3 with RT4 | They refuse each other at the end of the step 4 table. Not caused by this patch |

With RT1 and RT3 both on, both INSTALL tests pass (3 of 3).
By reading only: T18.2 rewrites step 5, item 1 and moves the shared settings to `Leftajar`. The four rows here go with them.
The second copy, `leftajar-next/trial/INSTALL.md`, needs the same change and was not touched.
