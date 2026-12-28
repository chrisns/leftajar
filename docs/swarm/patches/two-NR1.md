# two-NR1: homework could be shut all day by one mistyped closing time

**Status:** built. The base did not already have it. T19.2 builds on it. Patch: `two-NR1.patch`, from the `two` base, apply with `patch -p1`; it applies to a fresh clone and gives the same files.

## What was wrong
A time for homework to shut that was earlier than fun's closing time (08:00 for 20:00) was accepted. Every document then said "laptop closed" for the rest of the day.

## The change
- `contract/src/rules.ts`: `RulesDraft` refuses `laptopCloses` earlier than that night's `funCloses`: "Homework cannot shut before fun does". The server, the limits sheet and the laptop's reading of replies all use this shape, so no second check was added. Equal times and "never shuts" are allowed.
- `laptopOpens` is deleted, with the guard for it in `rules/src/case.ts` and its twin in `parent/src/fun.ts`. No screen could set it. Fun's card now takes its hours from fun alone, because homework can no longer shut first.
- `parent/src/say.ts` no longer words an opening time.
- `parent/src/sheets/limits.ts` (added by the second check): tapping "Shuts at a time" filled in 20:00 and 20:30 whatever fun's hours were. With fun shutting at 21:15 the new check met that tap at once with a red refusal and no Save. It now starts from fun's closing time if that is later.

## Proof (PROVEN)
Before, new test in `contract/test/rules.test.ts`, product code untouched:
```
× homework cannot shut before fun does, so a mistyped time is refused
AssertionError: expected [ [], [], [], [], [], [] ] to deeply equal [ …(6) ]
Tests  1 failed | 13 passed (14)
```
After, by a second agent on fresh clones:
- New test in `parent/test/judge.test.ts` works the real limits sheet: the first time it offers can be saved, and 08:00 is refused in words with Save off. It failed before the `limits.ts` change (`1 failed | 12 passed`).
- With only the new check in `rules.ts` switched off, both new tests fail (`2 failed | 25 passed`), so they do test it.
- Whole suite: `574 passed (574)`, 41 files.
- Browser scripts, all passed: `parent/test/mended-browser.ts`, `parent/test/control-browser.ts limits` (the four checks with "limits" in the name), `extension/scripts/mended-browser.ts`, `extension/scripts/enforce-browser.ts`.
- After that one test line changed for the type checker (`?.`). Final patch on a new clone: type check `ok` for every package, and `222 passed (222)` for contract, rules and `judge.test.ts`.
- `proof/scripts/evening.ts` on that same clone: the whole evening passed in 12 minutes.

## Existing tests that changed, and why
- `contract/test/wire/0.2.0.json`, `0.3.0.json`: `laptopOpens` removed. The folder's rule is "never edit after release"; on my reading of the queue neither has been released (0.1.0 is not out yet). **If either has been, this is wrong.** `0.1.0.json` is untouched.
- `rules/test/worked.test.ts`: rows with an opening time or homework shutting before fun now use valid times. The "hours that never open" row is gone with its guard.
- `parent/test/time.test.ts` and `parent/test/mended-browser.ts` (check C): each lost one test of the card when homework shut before fun or opened late. That state cannot be saved now.
- `rules/test/random.ts` no longer makes invalid rules. This reshuffled the seeds and showed a **fault in an old property test**, not in the product: "a play deadline is never further off than the minutes" is false when a parent has opened the site as homework or neutral for a while. Proof: the base code given the same question (seed 677) answers the same, `deadlineAfterMs 13008000`, `allowanceMs 1308000`, and `1248000` with that order taken out. The bound is now skipped only for such orders.
- `server/test/control/migration.test.ts`: 0.2's stored server still demands `laptopOpens`, and today's client drops it, so that one save goes as plain JSON.
- `extension/test/update.test.ts`: what 0.2 stored is still read, all but `laptopOpens`. The stored sample is unchanged.

## Risks
- **Skew:** a 0.2.0 server or laptop requires `laptopOpens`, so it refuses new rules (PROVEN for the server by the failing test; for the laptop by reading). Server, page and extension must go out together. 0.2 has not been released.
- Rules already saved with homework shutting before fun would fail to be read back by the parent page. None should exist outside tests.
- A parent who moves fun later than homework's closing time now gets the refusal and must move both. The refusal does not say which night.
- **Not done:** 16:00 for both is still allowed. The 19:00 floor in `redteam/13.md` would stop that, but the time is the parents' to choose.

## May clash with
- T14_2, T19_1, NP11, RT13 and TU6 (they also edit `parent/src/sheets/limits.ts`), T19.2 (same lines of `parent/src/saving.ts`), NR6 ("fun until"), NP1 and other calendar items in `rules.ts`, any patch that edits `wire/`, `worked.test.ts` or `random.ts`, and anything that writes rules with `laptopOpens`.
