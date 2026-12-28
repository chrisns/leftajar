# two-RT1: the curious young child, on the 0.2 and 0.3 base

22 December 2026. From `redteam/1.md`. Patch: `two-RT1.patch`. Apply in the package root with `patch -p1`.
It changes `INSTALL.md` and adds `release/test/install-content.test.ts`. **No product code changes. Nothing was tried in Google Admin, the VM or on a laptop.**

## What was wrong

This tree has its own INSTALL.md, and it had none of what `1.md` asks for. A child on it would have had no adult-site filter, SafeSearch only as "also decide", Chrome's own AI on, and no warning about the two buttons that wipe things.

## Built

The same words as `one-RT1.patch` (0.1), so the two copies stay alike. Sources are in `one-RT1.md` and were not opened again.

| Change | Where |
|---|---|
| Adult-site filter on, SafeSearch on, YouTube at least Moderate, Chrome's AI off | Step 4 table |
| The first three are required before a real child joins. Check that help sites still open | Under that table |
| Everybody's files first. Powerwash and Remove this user | Step 5, item 1 |
| "Press the sign any time to see what we see" | Step 7 |
| A fast clicker is mostly missed | Step 8 |
| What nobody has seen yet | Unproven list |

**If this tree's INSTALL.md is replaced by 0.1's at the merge, drop this patch. `one-RT1` has it.**

## `mustJoin`: not built here, on purpose. Pick ONE of three

It is the only code change in `1.md` for 0.2 that no queue holds. RT2, RT3 and RT6 were all building it when I started, so I did not add a fourth. **They cannot all go on:** each changes `judge.ts`, `enforce/worker.ts`, `enforce/state.ts`, `our-page.ts`, `cover-words.ts`, `managed-schema.json` and the test helper `laptop.ts`.

Read in their folders, before any of them had saved a patch. I ran none of their tests.

| | RT2 | RT3 | RT6 |
|---|---|---|---|
| Tests for `1.md`'s three cases (on, off, joined with no limits) | Yes | Yes | Yes |
| Tells the parent page that a laptop is waiting (`hello`) | No | Yes | No |
| Chrome goes quiet after it has answered once | Opens fun for that look | Stays shut while our worker runs | Stays shut, and the answer is saved |
| The "not open" page with our worker dead and Chrome quiet | Fun opens | Fun opens | Stays shut |

**My advice: RT3's**, because `3.md` holds the agreed design and the others point to it. Then save the answer as RT6 does, which closes the last row. If RT3's is dropped, take RT6's. RT2 and RT6 also hold other fixes in the same files, so those must be kept when their `mustJoin` is taken out.

**D6 in ACCEPTED-GAPS.md must be decided first**: the school's own sites stay shut too until the laptop is joined.

## Left out

| From `1.md` | Why |
|---|---|
| "Asked" words | T15.1 and T13.2 have better ones |
| "Pages still opening" | T14.1 |
| Notifications off | T17.1 |
| Other extensions, PIN, guest, closing the old account | `one-RT3.patch`. **It was made for 0.1. It must reach this file too** |
| Lock on sleep or lid close | `one-RT4.patch`. The same |
| Another extension's page counted as fun | NR3. The base has a mend already (`madeElsewhere`) |
| First limits for a younger child | The judge says no code. The project has since decided that context decides, so no new default |
| `minute.ts` patch, removing one picture, limits on search games | The judge says not now |

## Proof

**Before,** the new test with the old INSTALL.md:

```
× what Google leaves open to a child outside schools is shut by a setting
-   "ForceGoogleSafeSearch": "true",
-   "ForceYouTubeRestrict": "1",
-   "GenAiDefaultSettings": "2",
    "IncognitoModeAvailability": "1",
-   "SafeSitesFilterBehavior": "1",
Tests  1 failed (1)
```

**After,** all of `release/test`, then the type check:

```
Test Files  2 passed (2)
     Tests  37 passed (37)
release/tsconfig.json: ok
release/tsconfig.tools.json: ok
```

On a fresh clone the patch applies and the result is identical to mine. The test proves the words, not what Chrome does.

## Risks

- **The filter sends each address visited to Google, help sites included.** Parents should know before saying yes. The table says it.
- The filter could wrongly shut a help site. Step 4 says to look, and what to do.
- That these settings work on a free managed account is a GUESS until the trial.

## Clashes, tried on copies of INSTALL.md

| With | Result |
|---|---|
| RT2, RT3 and RT6 of this round, as they stood | Clean, either order. Their `mustJoin` paragraphs say the same thing: keep the one that goes with the code you pick |
| `one-RT3.patch`, after this one | Clean |
| `one-RT4.patch`, after this one | Did not go on cleanly. I did not look further |
