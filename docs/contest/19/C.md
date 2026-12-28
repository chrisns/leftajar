# Joining 0.2 and 0.3 onto the newest 0.1

23 December 2026. PROVEN means run or counted here, DOCUMENTED means a source says so, GUESS is neither. All work was on cloned copies, with a first copy of 0.1 taken that day. Nothing outside this file was changed.

## Answer

1. Finish 0.1, then freeze it. Include anything that adds a database step, and the undo guard below.
2. Do not join the saved 0.2 archive (the packed archive). It shuts homework front doors and help links.
3. Join once: leftajar-next/trial (the same tree as 0.3.tgz) onto the frozen 0.1.
4. Then port the two-*.patch fixes, one at a time.
5. Ship twice from that one tree: 0.2 with message copying cut out, 0.3 with it back.

So do not run merge/repeat.ts --step 0.2 for the release.

## Why not 0.2 first from the archives

trial is not just 0.2.tgz plus message search. It also holds later repairs to 0.2.

| Child opens, with rules saved | 0.2.tgz | trial |
|---|---|---|
| google.com, docs.google.com, slides.google.com, docs.google.com/a/school.example/document/d/... | not on the list: uses fun time, or must ask and is shut | search or homework, free |
| google.com/url?q=(Childline or Samaritans) | the same: uses fun time, or shut | help, left alone |

PROVEN by running each tree's judgeAt() with its example rules. Not run in Chrome. trial's code comment says links in a Google document pass through google.com/url (DOCUMENTED there, not checked here).

This breaks two settled rules: listed homework never uses fun time, and help sites are never blocked.

## The counts

Three-way merge, base = 0.1 as copied. A place is one block of conflict markers. PROVEN.

| Route | Files | Places |
|---|---|---|
| An earlier copy of 0.1 + 0.2.tgz | 6 | 12 |
| That earlier copy + trial | 19 | 35 |
| `leftajar/`, first copy + 0.2.tgz | 12 | 28 |
| First copy + trial | 27 | 56 |
| First copy + 0.2.tgz, settled, then 0.3 | 12 then 20 | 28 then 37 |
| 39 patches stacked on trial first, then join | 33 | 72 |
| **Later copy + 0.2.tgz** | 17 | 35 |
| **Later copy + trial** | 35 | 71 |

The "19 files" is the count against the earlier copy, no longer the newest. 95 files of `leftajar/` changed between the first copy and the later one. Freeze it, then count again.

Patches (the 71 two-*.patch files present when counted; more were still being added):

| Test | Count |
|---|---|
| Apply to trial, their own base, each alone | 65 |
| Apply to the settled join (first copy) as they stand | 44 |
| Of the 65, port to the settled join by three-way merge, no conflict | 48 |
| Apply to 0.1 + 0.2.tgz as they stand | 22 |
| Of the 65, port to 0.1 + 0.2.tgz by three-way merge, no conflict | 27 |

So join first, then patch. By hand: NE11 NP3 NP9 RT3 RT4 RT8 RT9 RT10 RT11 RT12 RT13 RT15 RT16 RT17 RT18 RT20 RT21, and the 6 that do not apply to trial either (NC5 NE4 NE5 NE12 NP2 RT5). A clean merge is not a passing test: each patch brings its test, seen failing first.

## How to settle it

One rule: **for anything about pictures, the newest 0.1 wins. 0.2 and 0.3 only add to it.**

trial carries its own, older answers to faults that 0.1 has since mended. Delete them:

| trial's second answer | Where | Keep instead |
|---|---|---|
| nudge(), alone, pulse, steady | worker.ts, index.ts | 0.1's watch and mend() |
| unsure, settleGaps(), unfinished | worker.ts, state.ts | 0.1's checkClock() and gaps.ts |
| shelf.settle(), movedBack, gapBack, isOld | shelf.ts, shelf-database.ts, send.ts | 0.1's dropOld() |
| a future minute is kept at its arrival time | server/src/minutes.ts | 0.1 answers "conflict" and the laptop keeps it |

**Git merges much of this without a conflict mark.** PROVEN, all of these came through silently:

- addMinute() lost its "now" argument, which undoes 0.1's rule for ageing pictures out.
- The worker kept trial's unfinished lines, alone = false, the settle and settleGaps calls, and steady and pulse.
- The server kept trial's "ahead" line.
- The new copy check called lookAt() without the list of our own pages.

So type check after each step, and search for every name in the table. The type check also caught two slips of my own (a lost function line and a spare brace).

Places where taking one side whole does harm:

| Place | Wrong way | Cost | Right way |
|---|---|---|---|
| contract/src/private.ts isHelpSite | take 0.1 | orders, asks and warnings no longer know a help link through google.com/url (the page judge still does) | layers(url).some((u) => isOnSite(destination(u), helpSites)) |
| same | take trial | that block also holds 0.1's translate, archive and search-for-help cover, which goes with it | as above |
| worker.ts restartIfQuiet | take 0.1 | an update restarts over half-typed work | if (!busy()) await applyUpdate(state, deps.now(), deps.quiet) |
| worker.ts join() | take 0.1 | the last child's limits stay until the next fetch | 0.1's order, then deps.becomes(reply.deviceId) |
| shelf-database.ts and memory-shelf.ts refile() | leave as 0.1 has it | a child who joins again loses waiting words | move the words store too |

The rest: handlers.ts keeps 0.1's lines with trial's Omit<Handlers, keyof AddedHandlers>. family.ts needs looks: new Map() beside trial's new fields. day-view.ts keeps 0.1's silent-day rule and adds the searches table. parent-page.ts keeps 0.1's page and slots in control's asks, orders, look, under, rules and time. send.ts splits 0.1's loop into sendMinutes, then calls sendWords.

One choice to write down: 0.1's mend() restarts without asking quiet(). Keep it, since it fires only when the clock has moved. Whether a restart harms half-typed work on a Chromebook is a GUESS.

## Fix before 0.1.0 ships: the server cannot be put back

PROVEN: once trial's or the joined 0.2 server has opened the database, the 0.1 server throws "The database is version 3 (or 2); this server only knows 1" and will not start. A family would have no parent page, and laptops would queue until 7 days, 3,000 pictures or 600 MB.

Fix in 0.1's server/src/db.ts: refuse only when version > migrations.length + 2. The two later steps only create tables and indexes, and 0.1 never deletes a laptop row, so their links stay good (PROVEN by searching). Not built or tested.

What it gives up: a put-back 0.1 does not clean the new tables, so asks and claims can outlive 7 days. Empty them by hand if the stay is long.

If 0.1 adds a database step of its own first, number 0.2's steps after it and change the guard. The laptop's IndexedDB list is the same: 'words' must stay the last step.

## 0.2 without copying

LEFTAJAR_SEARCH does not stop copying. It only refuses the parent's search. trial's extension calls copyWords() on pictured pages whatever the switch says (PROVEN by reading minute.ts and family-main.ts).

For 0.2, so that limits arrive without message copying arriving too:

- minute.ts: do not call copyWords().
- family-main.ts: pass findInDay: null and reader: null. A day then says nobody has looked.
- parent/src/words.ts: take out the line that says comments are copied.
- One test: a Google document is pictured and the shelf holds no words.

0.3 puts them back, and the child's page says so first. Not built. About ten lines. The unused find/ code and empty tables ride along in 0.2.

## What was run on the settled join

I settled all of it in a copy (the first copy of 0.1 plus trial).

- Type check: all shipped source is clean. 6 errors remain in two test files: mended.test.ts (the merged pretend Chrome wants a windowId) and shelf-spec.ts (trial's checks, and one I added, still call the old two-argument addMinute).
- Test names: 0.1 has 250, trial 445, the join 552. One is gone on purpose: trial's "drops by number and by size", replaced by 0.1's "by number, by size and by age".
- worker, update, parts, undo, control/migration, access and parent pages tests: 133 pass, 2 fail. Both failures are "starts from what 0.2.0... left behind": 0.1's newer test wants a queued picture and a gap, and trial's saved 0.2.0 samples lack one. Make the samples again.
- contract/test/wire.test.ts: 3 fail. 0.1 now wants wire/0.2.0.schemas.ts and 0.3.0.schemas.ts, and the newest sample's shape number is out of date. Neither version has been released, so bring them up to date.
- Test set-up in trial is stale: households with updates: null (server/test/control/helpers.ts, extension/test/enforce/home.ts, parent/test/mended-browser.ts), and pages.test.ts needs control and settled.
- Not run: the rest of the suite, any real browser, any VM.

## Proof wanted before it counts

1. No conflict markers, and no name from the "second answer" table left.
2. Every test name in the frozen 0.1 and in trial is in the join, or is listed by name in the commit. 0.1's picture tests are never edited to pass.
3. npm run typecheck and npx vitest run, both clean. keep-old-server.ts rebuilt from the frozen 0.1.
4. Keep the two probes as tests: homework front doors, and help links.
5. A test that the 0.1 server opens a database the joined server has used.
6. One ChromeOS VM: pictures each minute with rules saved, clock put back, clock put forward offline, an update while typing, and 0.1.0 to 0.2.0 and back.

## What this gives up

- One join is a bigger single step than two. The halfway point is a release switch, not a smaller merge.
- 0.3's code must be read and settled now, though it ships later.
- It trusts 0.1's clock and ageing code over trial's. The tests run here pass with that, but they do not show every case trial worried about.
- Every count moves with 0.1 and the patches.
