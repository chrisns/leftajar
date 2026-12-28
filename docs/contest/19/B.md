# Joining 0.2 and 0.3 onto the newest 0.1

23 December 2026.

**PROVEN**: run or counted for this answer. **DOCUMENTED**: seen in this project's code, files or logs, but not run. **GUESS**: reasoned, and nobody has checked. What code *will do* is a GUESS until a test shows it, even when the code is quoted.

**No test or type check ran for this answer.** The queue never gave a slot. Section 8 says what was done.

"0.1" below means `leftajar/` as copied on 23 December. "0.3" means the packed 0.3 archive (22 December). A line number is from 0.1 unless it says 0.3.

## 1. The answer

1. **Freeze 0.1 first.** Commit the joined 0.1 once its own proof has passed, run `npm ci` in it, and join from that. No 0.1 change goes in while the join runs.
2. **Join once, at step 0.3, with the tool that is already there:**
   `node leftajar-next/merge/repeat.ts --from <frozen 0.1> --to <new folder> --step 0.3`
   It does a three-way merge per file and lists what clashes. Never ship 0.2 alone: it was packed before the attack fixes.
3. **The join takes away nothing 0.1 does to take, keep, send or update pictures.** Where the two disagree, 0.1 wins (rows 2 and 8 below add a guard to it). Any other change is its own commit afterwards.
4. **Tests cross before code.** Bring 0.3's tests, see which are red, and bring code only for those.
5. **A clean merge proves little here.** Section 3 lists joins git does not mark, or marks without saying which side is right.
6. **Server first, laptops a day later, a trial child before any others.**

## 2. How big it is

PROVEN: `git merge-file` for every file, with the options `repeat.ts` uses, against that copy of 0.1. The lock file is left out.

| | 0.2 step | 0.3 step |
|---|---|---|
| Files the step changes | 158 | 511 |
| Changed on both sides | 31 | 46 |
| Of those, join with no mark | 19 | 19 |
| **Clash** | **12** | **27** |
| Marked places | 27 | 56 |

"19 files clash" is not what I get. 19 is the number that join **without** a mark. 0.1 is still moving, so count again after the freeze.

The 27 at step 0.3 (number of marks where more than one):

- **Extension:** `worker.ts` 9, `minute.ts` 3, `shelf.ts` 3, `send.ts` 2, `shelf-database.ts`, `state.ts`
- **Parent page:** `parent-page.ts` 10, `child-page.ts`, `day.ts`, `index.ts`
- **Server and contract:** `day-view.ts` 2, `handlers.ts` 2, `family.ts`, `http.ts`, `minutes.ts`, `private.ts`
- **Tests, build and words:** `prove.ts` 3, `fake-chrome.ts` 3, `extension/README.md` 2, `README.md`, `laptop.ts`, `memory-shelf.ts`, `parts.test.ts`, `shelf-spec.ts`, `update.test.ts`, `wire.test.ts`, `package.json`

The 0.2 step does not clash in `minute.ts`, `send.ts` or either shelf file. That tempts one to ship 0.2 alone. It would leave the attack fixes behind.

**A catch in the tool (DOCUMENTED, `repeat.ts`).** It writes clash marks into `package.json` and then makes the lock file from it. Expect "package-lock.json was not made again". Settle `package.json`, then run `npm install --package-lock-only` yourself. npm may reach its registry, which is a download: ask first.

## 3. Decide these once, by hand

Every row is DOCUMENTED, read in the two copies, unless it says otherwise.

| # | Where | What goes wrong | Decision |
|---|---|---|---|
| 1 | `worker.ts`: clock put back | 0.1 has `watch` and `mend()` (lines 52, 99). 0.3 has `pulse` and `nudge()`. Two cures for one fault | Keep 0.1's only (TUNE-QUEUE section 6, row 1: one cure). Drop `pulse`, `nudge`, `alone`. 0.3's `unsure` list cures a different fault (a clock put *forward* shown as "not in use"): bring it only if 0.3 `mended.test.ts:93` is red without it |
| 2 | The same `mend()` | Line 104 restarts the extension without asking whether work is half typed or a game is running | Ask 0.3's `quiet()` first. Wait ten minutes more at most, then restart: pictures have stopped |
| 3 | Age of waiting pictures | The two sides have tests that demand opposite things | Section 4 |
| 4 | `shelf.ts`: room | 0.1 holds 600 million characters, 0.3 300 million | Keep 600. The other halves the days a laptop can be away |
| 5 | `shelf-database.ts` | 0.3's `#swapForGap` must wait for the words to go. 0.1's `dropOld` calls it without waiting | `await` at every call |
| 6 | `minute.ts` | 0.1's `lookAt` takes a third argument, `ours`, so our own pages are never pictured. 0.3 calls it with two | Pass `ours` everywhere. The type check catches this one |
| 7 | `send.ts` | 0.1's loop returns when no minute waits (line 70). Words sent below it would never go | `sendMinutes()`, then `sendWords()`, inside one `try` |
| 8 | `private.ts`, help sites | 0.1 sees through translators, archives and AMP. 0.3 sees through Google's link page. **Either side taken whole loses a guard** | Keep 0.1's file. Each of its lists holds every name in 0.3's matching list, 56 in all, and it has 8 more help names (PROVEN, list by list). In `inner()`, after the kind check: `const next = destination(url); if (next !== url) return next;` and import `destination` |
| 9 | `minutes.ts`, a minute from the future | 0.1 refuses it until its time (line 20). 0.3 takes it, dated when it came | 0.1's rule on the server. 0.3's `server/test/control/mended.test.ts:75` expects the other rule: rewrite it. On the laptop, 0.1 already keeps such a minute until the server takes it, under the wrong time. Take the date-moving part of 0.3's `settle` only if 0.3 `extension/test/mended.test.ts:24` is red without it (GUESS: it will be), in its own commit. Take 0.3's cap of 4,500 minutes a day (0.1 has 2,880) |
| 10 | Browser runs | git marks the `browser`, `prove` and `evening` lines of `package.json`, and **says nothing about the lists behind them**. 0.1 added `proof/scripts/all.ts`, which names four scripts (line 7). A release runs `npm run browser`, three scripts. So these would run by themselves in neither: `extension/scripts/enforce-browser.ts` (the limits), `extension/scripts/mended-browser.ts`, `parent/test/mended-browser.ts`, `find/scripts/browser.ts` and `proof/scripts/evening.ts` | Add all five to `all.ts`, the first three to `browser`. Add `rules` to `mustBeTested` (`release/src/workspace.ts:12`) |
| 11 | `contract/test/wire/` | 0.1 wants a `shape` and a `.schemas.ts` with the newest sample. 0.3's samples for 0.2.0 and 0.3.0 have neither | Those versions never shipped. Delete both. Make one sample for the joined version |
| 12 | `extension/test/stored/0.2.0*` | Made on the old 0.1, never shipped | Make again from the joined code. Keep every 0.1.0 one |
| 13 | `family.ts`, `day-view.ts` | 0.1 adds `looks` on a line 0.3 rewrites. 0.3's extra line in "days held" needs three more values | Both, in one `ControlCore`. Add the values in order, or days go missing |
| 14 | `words.ts`, the notice | 0.3 tells the child about copying comments, reading words and limits, always | Show each line only while that thing is on. `words.ts` joins with no mark |
| 15 | Database | 0.3 uses steps 2 and 3. 0.1 has step 1 | If 0.1 gains a step before the join, stop and renumber 0.3's. `db.ts` joins with no mark, so read it |

**Unlisted sites.** The default stays where it is (0.3 `rules/src/case.ts:31`, set by 0.3 `parent/src/saving.ts:37`). The join does not touch it.

**Copying needs a switch.** 0.3 copies comments with no way to turn it off (0.3 `minute.ts:103`). Until "messages off" exists for each child, do not call `copyWords`.

## 4. The one that needs a parent

Both of these are tests of a laptop that sleeps eight days while it cannot reach home:

- 0.1, `extension/test/minutes.test.ts:208`, "keeps nothing longer than the household does": **nothing** is left waiting when it wakes.
- 0.3 `extension/test/mended.test.ts:53`: **everything** is still waiting, plus one, until home answers.

No join passes both as written (DOCUMENTED: read them side by side). Git will not say so: they are in different files.

The reason 0.3 changed it: 0.1 drops by the laptop's own clock every minute (`worker.ts:113`, `shelf.ts:42`). The child is told pictures are kept so many days, "Then they go". Away from home, one wrong minute eight days ahead should empty the shelf. 0.3 `mended.test.ts:39` tests exactly that. **I expect it to fail on 0.1 today (GUESS: not run).**

**During the join:** keep 0.1's behaviour (`tooOld`, `dropOld`, `overflow`). Carry 0.3 `mended.test.ts` lines 39 and 53 as `it.fails`, so that the fault is written down and the mark turns red when it is mended. Both need `extension/test/enforce/home.ts`, and porting to 0.1's pretend laptop.

**The question for a parent:** may a laptop that is away from home keep pictures past the household's days, until it next reaches home, so that a wrong clock cannot wipe them? I would say yes. They sit only on the child's own laptop, and the server still deletes on time.

**If yes, one commit after the join:**

- Drop by age only just after home has answered, never every minute.
- Use the household's days. **0.3's `isOld` ignores them and always uses 7** (0.3 `shelf.ts:54`), so do not take it whole.
- `overflow`: by number and size only.
- `minutes.test.ts:208`: look after the laptop is back online. Change the age cases in `shelf-spec.ts`.
- Change what the child is told: "A laptop away from home deletes old pictures when it next reaches home."

**If no:** delete lines 39 and 53 and write the risk in ACCEPTED-GAPS.

**What yes gives up:** the promise "gone after 7 days" is no longer true of a laptop left away from home.

## 5. The order

**Before the freeze**

1. When I counted there were 60 `two-*.patch` files. **41 touch only files 0.1 does not have. 19 touch 0.1's own** (PROVEN, by the paths inside them). Put only the 41 on the trial, prove them there, then run `node merge/pack.ts <trial> 0.3`. **`repeat.ts` reads the packed copy, so a patch not packed is silently lost** (DOCUMENTED).
2. Leave the 19 until after the join: NE11, NE22, NP2, NP3, RT1, RT3, RT4, RT5, RT6, RT8, RT9, RT10, RT12, RT13, RT14, RT15, RT16, RT17, RT18. The RT ones have `one-RT*` twins: where 0.1 has taken the twin, skip the `two`. RT3 goes last: it adds a database table.

**The join.** One commit and one gate for each row. A red gate goes back to the last commit, not forward.

| | Layer | Gate |
|---|---|---|
| 1 | `contract/`, `rules/` | Both help lists whole. One wire sample. 0.1.0's sample still read |
| 2 | `server/`, search and reader off | A real 0.1 database made by 0.1's own server moves up with every picture. 0.1 laptop code still sends to it |
| 3 | Laptop, limits absent (`quiet` says yes, `becomes` does nothing) | **All of 0.1's tests, with none of their expectations changed** |
| 4 | `enforce/` | Its own tests, the `mended` ones (two marked `it.fails`), the limits browser run |
| 5 | `parent/` | Its browser runs, both widths |
| 6 | `find/`, copying off | With it off: no words on the shelf, on the line or in the notice |
| 7 | Whole | `prove` with row 10's list, then `evening` twice running |

Layer 3 is the point of the order. It shows the pictures survive before a limit exists to blame.

**Release**

- Name it 0.2.0, by its exact number. In `release/`, `npm run release` with no word means "patch" (`release/src/cli.ts:38`), and FIX-QUEUE R1 says it can lower a number you set.
- Server first. Wait a day. Then a trial child's laptop. Then any others, one at a time.

## 6. The way back

- **A laptop:** `npm run undo` sends older code under a higher number. 0.1 opens a newer shelf as it stands, and 0.3 only adds a store (DOCUMENTED, `shelf-database.ts`).
- **The server:** 0.1 refuses a database at step 3 (`db.ts:46`). Old code alone is no way back. Use `go-back.yaml`, `docs/swarm/tune/24.md` section 3. It keeps pictures and loses limits, extra time, flags and copied words.
- **Rehearse it before release:** 0.1 database, up, a day of made-up use, `go-back`, 0.1 server again. The picture counts must match.
- **If a family has turned Family Link's limits off, going back to 0.1 means no limits.** Turn them on again first.

## 7. The proof, with what must fail first

| Test | Must be seen to fail on | Then |
|---|---|---|
| 0.3 `mended.test.ts:39`, clock eight days fast | 0.1 today | `it.fails` until section 4 is settled |
| Every help name, straight, by Google's link page, by a translator | 0.3 (translator), 0.1 (Google's page) | Never pictured, logged or shut |
| Clock put back an hour under half-typed work | Row 2 left out | Restart waits, but not past ten minutes more |
| Words after the last minute has gone | `sendWords` spliced below 0.1's `return` | Sent |
| Make the limits browser run fail on purpose, then `npm run prove` | `all.ts` as it is (it passes) | `prove` says NOT READY |
| 0.1 laptop with joined server, and joined laptop with 0.1 server | | Pictures arrive both ways. Words and limits fail quietly |
| There and back, laptop and server | | Same number of pictures |
| **In the ChromeOS machine:** update by policy, clock put back, bedtime, undo | | Only this shows Chrome doing its own part |

**The old joined package has not been shown to pass.** The logs in `leftajar-next/merge/` show 513 tests and two `evening` runs passing (the last on 22 December), and first tries that failed 2 tests and then 1. `0.3.tgz` was packed again later that day, after all of them (PROVEN, by file times). Run it as it is before joining it.

## 8. What I ran

- **PROVEN:** the merge counts in section 2, the help-name counts, the patch counts, the file times.
- **Not run:** any test or type check. A probe of the clock fault waited in the test queue for most of an hour and never got a turn.
- **Not run:** any browser, `prove`, `evening`, the undo rehearsal, anything in ChromeOS. Nothing here is a new claim about Chrome.
- A join by hand was started and not finished. It was never compiled, so nothing rests on it.

## 9. What it costs

- **Time:** seven gates. The project's READMEs allow about 20 minutes for 0.1's `prove`, 6 for the limits run, 3 for a `mended-browser` run and 14 for each of two `evening` runs. That is about an hour of real time for one clean pass, plus the queue, plus a day before laptops follow. ChromeOS is on top.
- **Freeze:** 0.1 cannot take fixes during the join. An urgent one stops it and starts it again from the new commit. `repeat.ts` makes that cheap for clean files, not for the 27.
- **Work thrown away:** 0.3's clock cure in `worker.ts`, its two wire samples and its stored samples.
- **Nothing visible from 0.3** on the first day. Search, reading and copied words are in the package but off.

## 10. Weak points

- Nothing was compiled or tested. Section 3 comes from reading, and there will be joins it missed.
- One big join is harder to pick apart than two. The commits by layer help, but do not cure that.
- The known clock fault stays until a parent answers. That is chosen: a join is the wrong place to change what is kept.
- Row 2's ten minutes is my choice. Nobody has measured it.
- The counts are for one copy of 0.1 only.
