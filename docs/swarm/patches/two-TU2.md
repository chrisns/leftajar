# TU2. TEST-PLAN.md rows U43, U44 and U45

23 December 2026. Base: `factory/two/base`. Patch: `two-TU2.patch` (`patch -p1`). Everything is PROVEN with the stand-in for Chrome on a desktop computer. No real Chrome was used. Checked and corrected by a second agent the same day.

## In short

| Row | In the base? | What this patch does |
|---|---|---|
| U43, "For school" at 21:00 | Half. "Stays free" was already tested | One table row for "Uses fun time" |
| U44, "Just finding out" then "Finished" | Yes, mended and tested | Nothing added |
| U45, a Google Doc after "For school" | **No. A real fault** | Mended, with a test |

## U45: what was wrong

A "For school" press on a new site stays running. `claimOn()` finds it for every web page, and `count()` in `worker.ts` put its id on whatever was counted. So homework in a Google Doc afterwards was sent home as time the child had called school. So was fun on a video nobody had claimed. Now only a page the press speaks for carries the claim: a new site, or the one video that was claimed.

The changed lines are the same as in `two-RT6.patch` (red team 6, fix 4, first part), on purpose, so the merge is easy.

The test, in `counting.test.ts`: press "For school", one minute there, then five minutes elsewhere. Those must be exactly five whole minutes, of the right kind, with no claim, while the claim still runs. Three rows: a Google Doc with free minutes left, a Google Doc with them gone, and an unclaimed video.

**What the second agent changed.** The first test covered only the Google Doc. The other half of the mended line, about videos, could be broken either way with every test still passing. The video row is new, and one line in "the buttons" now says that a claimed video does keep its claim. No change to the mend.

| Broken on purpose | Fails |
|---|---|
| `worker.ts` as in the base | All three rows. 3 failed, 14 passed |
| The check for the video's own claim taken out | The video row |
| Claims never put on a video | "the buttons" |

## U43

The "Stays free" half is the row 'at any hour' in `rules/test/worked.test.ts` (21:00, free minutes gone, open and counted as school). That is the hole the plan names, and it is **present behaviour, not changed here**. New row: "the stricter choice keeps fun's hours once the free minutes are gone" (21:00, fun still left, `fun-closed`).

The new row earns its place. With fun's hours skipped for "For school" in `case.ts` (`hours !== 'open' && !forSchool`), it is the only one of 97 that fails: `expected [ 'open', 'fun' ] to deeply equal [ 'fun-closed', null ]`.

The patch queue assumes "free, with a night close" and says U43 must follow a parent's answer. The base has no night close (`laptopCloses: null`). If one is chosen, give 'at any hour' a twin with the night close on. No default for unlisted sites is set or asserted by this patch.

## U44

Already there: `mended.test.ts`, "%s and then Finished, over and over with no fun left, buys nothing", for both buttons. With `stopAt.clear()` on press and finish removed from `worker.ts`, both fail: `expected 3335 to be +0`.

## Checks, on a fresh clone with this patch as saved

- `extension/test/enforce` and `rules/test`: 234 passed.
- Type check, every package: ok.
- On top of `two-RT6.patch` and `two-NE9.patch`: `counting.test.ts` and `mended.test.ts`, 53 passed.

## Risks

- Minutes already saved or sent keep the old claim id. Only new ones are right.
- The minute in which the child moves to the Doc can still carry the claim, once the free minutes are gone, because both parts are "school" and a minute is one record. The test moves on the minute.
- The claim itself keeps running until ten minutes unused, as before.
- Not mended here: an unclaimed video still keeps an earlier claim alive. That is NE9, and `two-NE9.patch` mends it.
- Not taken from red team 6 fix 4: the "said to be for school" words on the parent page. They are in `two-RT6.patch`.

## Merging

- `two-RT6.patch` has the same lines in `worker.ts`. With RT6 on first, `patch -N` skips that one piece as "previously applied" and the rest goes on. That is right: ignore the `.rej` file.
- `two-NE9.patch` works in `judge.ts` and goes on cleanly. Not tried with other patches that touch these three files.
