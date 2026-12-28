# Joining 0.2 and 0.3 onto the newest 0.1: order, behaviour and proof

Written 23 December 2026. Marks: PROVEN means I ran it here. DOCUMENTED means I read it in this repository's code or notes. GUESS is a guess.

## The answer

1. Stop changing 0.1, commit it, and only then join. Join once, straight to 0.3 (it contains 0.2).
2. Do not settle the extension's minute loop by merging. Take the newest 0.1 files whole and put the 0.2 and 0.3 features back by a short list (below). The fixes that the 0.3 tree made to the same loop are dropped, and their tests are used to show what still differs.
3. Merge the other files in the ordinary way, with the rulings below.
4. Do not call it done on a green suite alone. Some faults here show up in no test on either side.

I built this join on a copy. On a copy of 0.1 taken that day: all 14 type check projects pass, and 696 of 707 tests pass. All 11 failures are listed and ruled on below. No browser or VM proof was run.

## The target moves (PROVEN)

Files that clash when the 0.3 merge is made again:

| Newest 0.1 taken from | 0.3 (holds 0.2) | 0.2 alone |
|---|---|---|
| An earlier copy of 0.1 (at its verdict) | 19 | 6 |
| `leftajar/`, first copy | 27 | 12 |
| `leftajar/`, later copy | 35 | 17 |

So "19 files" is out of date. Anyone who plans against the earlier copy plans against a tree that is about to be replaced. To see today's figure, in `leftajar-next/`: `node merge/repeat.ts --from ../leftajar --to <new directory> --step 0.3`. (My counts used the same three-way merge in a script of my own.)

Doing 0.2 first and 0.3 afterwards is worse: of the files 0.1 also changed, 18 are touched by both steps, so they would be settled twice (PROVEN, counted on the first copy).

## Why the minute loop should not be merged (DOCUMENTED, from the diffs with the first copy)

The newest 0.1 and the 0.3 tree each fixed the same faults, differently:

| Fault | Newest 0.1 | 0.3 tree |
|---|---|---|
| Clock put back, alarms stop | `watch` timer, then `mend()` restarts the extension | `nudge()`, `steady` and `pulse` keep the minute going |
| Worker stopped mid-minute | session value `minute` | `unfinished` checked with `shelf.has` |
| Sleep or a clock jump | `slept` spans, `explain()` | `unsure` spans, `settleGaps()` |
| Old pictures on the shelf | `dropOld()` by the laptop's clock | `settle()` once home gives the time |

A line merge settled hunk by hunk can keep both halves of a row: two watchdogs, two accounts of one gap. That is a risk I infer, not one I ran (GUESS).

## Exact join for the extension core

Take these from newest 0.1, whole: `worker.ts`, `minute.ts`, `send.ts`, `shelf.ts`, `shelf-database.ts`, `state.ts`, and their test helpers. Then add only this:

| File | Add |
|---|---|
| `shelf.ts` | the four word methods, `KeptWords`, `mostWords`, `wordsOrder` |
| `shelf-database.ts` | a second upgrade making the `words` store; the four methods; words go when their minute goes; `forgetOthers` drops them; **`refile` moves them** (new, neither side has it) |
| `minute.ts` | `copyWords` after the picture, using newest `lookAt(..., ours)`; return `words` |
| `send.ts` | `sendWords` after the minutes; the minute loop must `break`, not `return`, when empty, or words never go |
| `worker.ts` | `quiet` and `becomes` in `Deps`; store words after `addMinute`; `becomes` on join; pass `quiet` to `applyUpdate` |
| `state.ts` | nothing |

`settle`, `has`, `movedBack`, `gapBack`, `unsure`, `nudge`, `steady` and `pulse` are not brought over.

On the first copy this came to 108 added and 14 removed lines across those six files (PROVEN).

## Rulings for the other clashes

| File | Ruling |
|---|---|
| `contract/src/private.ts` | Both. See fault 1 |
| `contract/test/wire.test.ts`, `package.json`, `http.ts`, `child-page.ts`, `day.ts` | Both sides' lines |
| `server/src/day-view.ts` | Both conditions in one query: a silent laptop's day and a search-only day both show |
| `server/src/family.ts` | 0.3's block, plus 0.1's `looks: new Map()` |
| `server/src/handlers.ts` | 0.3's types, but **not** its `createPairing` line, which 0.1 removed |
| `server/src/minutes.ts` | 0.1's rule (a minute from the future is refused and waits). Also remove 0.3's later use of `ahead` |
| `parent/src/parent-page.ts` | 0.1's page and clock (`Date.now`), plus `control` and `settled`, both optional with `settled = true`, so 0.1's page tests run unchanged |
| `parent/src/index.ts` | 0.1's two exports plus the `ChildNow, MyControls` types |
| `proof/scripts/prove.ts` | 0.1's steps, 0.3's version variables. Not run |
| Test helpers | `updates: null` becomes a folder name (0.1 now refuses null); `onActivated` needs `windowId`; the stand-in laptop's small picture must start `/9j/` or a real server refuses every minute |

That last one is a trap for whoever does this: with 0.1's stand-in value, the 0.3 tests against a real server fail and look like product faults (PROVEN, I was fooled by it for a while).

The `minutes.ts` row shows another: keeping 0.1's side of the marked hunk left an unmarked 0.3 line further down that no longer compiled.

## Faults no conflict marker shows

1. **A Google link to a help site can be pictured by 0.1 (PROVEN on both copies).** `mayPicture('https://www.google.com/url?q=https%3A%2F%2Fwww.childline.org.uk%2F')` is true in 0.1 and false in 0.3. The other way round, 0.3 allows Childline through Google Translate and the Internet Archive, which 0.1 refuses. Keeping one side leaks one family. Fix: in 0.1's `inner()`, first return `destination(url)` when it differs. All cases, including an archive copy behind a Google link, then read as help.
2. **Copied words are lost when a laptop joins again for the same child (PROVEN on the stand-in shelf: the words kept go to 0).** 0.1 moves waiting minutes to the new place (`refile`), 0.3 drops words that are not of the new place (`forgetOthers`). Neither side has both, so neither side's tests can cover it. Fix in the table above, with a shelf test.
3. **The limits do not treat a search for help as help (PROVEN for the two functions, DOCUMENTED for the effect).** In the joined tree `mayPicture` is false for a Google search for "childline" but `isHelpSite` is also false, and 0.2's `judge.ts` asks only `isHelpSite`. So a page that is never pictured could still be counted or shut. 0.1 needs to export its help-search test and `judge.of` must use it, with a test, before limits are switched on.
4. **Joining again for the same child empties the limits' notes (DOCUMENTED).** `becomes()` calls `forget()` on any new place, so unsent minutes, claims and asks go. 0.1 now keeps pictures across this; limits should be given the same child rule, or the loss accepted.
5. **One way door on the server (DOCUMENTED).** `openDatabase` refuses a database newer than itself, and 0.3 takes it from 1 to 3. After a 0.3 server has started once, 0.1 will not start on that data. Copy the data folder and check the copy first. Laptops can go back: 0.1 opens a newer IndexedDB as it is.
6. **Old proof fixtures.** The stored 0.1 server used by the migration test must be rebuilt from the newest 0.1 (`repeat.ts` does this). With the stale one, 1 of 6 migration tests fails; rebuilt, all 6 pass (PROVEN).

## Order, with a gate at each step

| Step | Do | Go on only when |
|---|---|---|
| 1 | Finish the 0.1 join, prove it, commit it, make it `leftajar/`. No 0.1 writer after this | `git status` is clean |
| 2 | A parent answers the two questions below | answered |
| 3 | `repeat.ts --step 0.3` into a new folder | it lists the clashes |
| 4 | Replace the core files and add by the table | `npm run typecheck` passes |
| 5 | Settle the rest, apply faults 1 to 4, add their tests | each new test fails with its fix removed |
| 6 | `npm run check` | only the expected failures, then none |
| 7 | `extension/scripts/browser.ts`, parent browser tests, `proof/scripts/prove.ts` | all pass. This is the only check on the real IndexedDB code |
| 8 | VM: start on 0.1 with pictures waiting, move server then laptop to 0.3, rejoin, go back on the laptop | no minute lost, no rules means nothing stopped or counted |
| 9 | Back up the data, then server first, then laptops | 0.1 laptops still send pictures |

## The 11 failures, and what to do

| Tests | Cause | Do |
|---|---|---|
| 3 in `wire.test.ts` | samples for 0.2.0 and 0.3.0 have no `.schemas.ts`; the current shape is not recorded | Neither was released (GUESS: no release history found in the repository). Delete them; record one sample at release |
| 2 in `update.test.ts` | 0.2 stored samples have an empty queue, which 0.1 now rejects | move them out of that folder; keep the limits one for its own test |
| 1 in the server's `mended.test.ts` | a fast-clock minute is refused, not filed at once | follows question 1 |
| 3 in the extension's `mended.test.ts` (fast clock away; 8 days fast; week old) | 0.1 and 0.3 chose differently | questions 1 and 2 |
| 1 there: clock put back 3 hours | 0.1 restarts the extension; the stand-in does not start a new worker, so this test cannot judge it | prove in the VM |
| 1 there: worker stopped just after saving | 0.1 records a "failed" gap for a minute it also pictured (PROVEN on both copies) | small 0.1 fix |

## Two questions for a parent

1. A laptop away from home has its clock fast. 0.1 keeps its minutes back until real time catches up; 0.3 files them at once at the time they arrived. Which? I kept 0.1's.
2. One wrong minute of clock, eight days fast, made 0.1 drop 60 waiting minutes down to 1, leaving gaps (PROVEN on both copies). 0.3 waits for home to give the time first. Keeping pictures until home is reached costs keeping them longer than the child was told in the rare case. Which? GUESS: a supervised child cannot set the Chromebook's clock, which would make this rare; check on the VM.

## Cost, and what this gives up

- The hand work after `repeat.ts` is about a dozen files of real judgement; the rest are one-line rulings. The full suite takes about 4 minutes at low priority (256 s measured).
- It drops 0.3's clock handling in the laptop, including cases it handled better (questions 1 and 2).
- The new word code in `shelf-database.ts` has **no test run**: Vitest uses the stand-in shelf. Step 7 covers it.
- It was built on the first copy of 0.1. On the later copy, 105 of my 121 saved hunks still apply; 16 in 12 files do not (`minute.ts`, `parent-page.ts`, server files, documents). Applying is not proof.
- `README.md` and `extension/README.md` still hold conflict markers in my copy and patch. Settle their words by hand.
- I did not check: the server Docker image with the text reader, deploy files, install steps, or anything on a Chromebook.

## To check my work

The first copy of 0.1, a rebuild script and the rulings as a patch of 1,713 lines were kept in scratch space and are not published. Rebuilding from them, then rebuilding the stored server with `merge/keep-old-server.ts`, reproduced my joined tree byte for byte, apart from that server file (PROVEN). Tests and type checks ran with one worker.
