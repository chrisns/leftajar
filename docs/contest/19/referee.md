# Referee: joining 0.2 and 0.3 onto the newest 0.1

23 December 2026. 35 hits, each checked against the entry and the code. PROVEN means I ran it here.

## The tally of faults held

| Entry | Serious | Small | Not proven | False |
|---|---|---|---|---|
| A | 0 | 9 | 0 | 0 |
| B | 0 | 6 | 1 | 0 |
| C | 5 | 4 | 0 | 0 |
| D | 8 | 2 | 0 | 0 |

Several hits are the same fault found by more than one rival. As separate faults, the serious ones are:

- **D, three:** no step for the finished 0.2 patches; no run of the limits in a browser or VM; comment copying starts at install with no switch, and the question is not put to a parent.
- **C, two:** its line for help links still lets Childline behind a Google link be pictured; no browser run at all in its proof, so neither the limits nor the real shelf is tried.
- **A and B:** none serious.

## What I ran

| Check | Result |
|---|---|
| Google link to Childline or Samaritans, 0.1 as first committed plus C's line | `isHelpSite` true, `mayPicture` **true**, page described (PROVEN) |
| The same, 0.3 alone and today's 0.1 | not pictured (PROVEN) |
| `go-back.yaml`'s script, then 0.1 opens the database | opens on that commit; **"duplicate column name: chrome"** on a later commit and on HEAD (PROVEN) |
| A later commit's database opened with 0.3's `db.ts`, the line D's patch writes | version 3, and no rules, claims or flags tables (PROVEN) |
| Clashes, `git merge-file`, lock file left out | The earlier copy of 0.1: 19 clash and 13 clean; 0.1 as first committed 24 and 16; HEAD 37 and 13 (PROVEN) |
| Today's 169 `two-*.patch` against the 0.3 package | 0 already in, 147 apply, 22 neither (PROVEN) |
| B's "41" stacked in name order at the commit then current | the eight C names fail, and RT3, which my looser filter let in (44 patches) (PROVEN) |
| A's `names.mjs` with the multi-line tables cut out | none of the 8 tables is named as lost (PROVEN). My cut also took five one-line tests, and it did name those |

Everything else was read in the code. No browser, VM or whole suite was run.

## Rulings

| # | By | On | Fault | Ruling | Why |
|---|---|---|---|---|---|
| 1 | A | B | go-back.yaml sets user_version 1, so today's 0.1 repeats its second step and will not start | **small** | True: I ran the script on databases from a later commit and HEAD: 'duplicate column name: chrome'. On the 0.1 B wrote against it opens. B orders a rehearsal before release that would catch it. 'For good' is too strong: one number mends it. |
| 2 | A | C | C's help-site line still lets a Google link to Childline or Samaritans be pictured | **serious** | True. On 0.1 as first committed plus C's line: isHelpSite true, mayPicture true, describePage returns a page. 0.3 alone gives false, null. It breaks a settled rule and C calls it the 'right way'. Today's 0.1 has since closed it by itself. |
| 3 | A | C | C says mend() fires only when the clock has moved; it fires after any 200 silent seconds | **small** | True. worker.ts counts ticks with no clock test, and its own tests restart on hung pictures and a hung start. So C's reason for skipping quiet() is wrong. The harm to typed work is not shown by anyone. |
| 4 | A | C | C's 0.2 without copying leaves 'A computer at home reads the words in the pictures' in the notice | **small** | True. words.ts has two separate lines and C removes only the copying one, while passing reader: null. The child is told something untrue, but it overstates the watching and is a one-line fix. |
| 5 | A | C | With findInDay null the parent page still says only messages copied from Google documents are listed | **small** | True by reading notes.ts notLookedAt() and look.ts: every pictured page becomes a row, reading.on is false, and that sentence is drawn. C's 0.2 copies none. Wrong wording, easily mended. |
| 6 | A | C | C ships the limits with no proof of a limit working in a browser | **serious** | True. Proof items 1 to 6 hold no browser run, and the VM item checks pictures, clock, update and undo with rules saved, never a page shutting or a minute counting. Limits are the whole point of C's 0.2. |
| 7 | A | D | D's order has no step for the finished two-*.patch fixes | **serious** | True. D.md never mentions them. 60 existed before D. None of today's 169 is already in the 0.3 package and 147 apply to it. Following D ships limits with known faults such as RT11. |
| 8 | A | D | D never runs the limits in a real browser or VM before release | **serious** | True. Step 7 leaves out enforce-browser.ts, prove.ts saves no rules, and step 8 checks only that no rules means nothing stopped. Blocking could be broken and every D gate would pass. |
| 9 | A | D | D turns on comment copying at install, with no switch, and does not raise it | **serious** | True. D's patch calls copyWords with no condition. The plan of 22 December wants 'messages off' before merged code reaches a real child. The child's notice does say it, but D gives no switch and never puts it to a parent. |
| 10 | A | D | D's fault 3 says a search for help could be counted under the joined limits; it cannot | **small** | True for counting: usesOf() returns null when mayPicture is false, and count() goes by uses. D wrote 'counted or shut'. A does not dispute the 'shut' half, and I did not test it, so D's fault is only partly wrong. |
| 11 | A | B | B promises reading is off on day one but names no way to turn it off | **small** | True. family-main.ts opens the reader with no condition and the image installs tesseract. B's layer 2 gate does say 'search and reader off', so the aim is written down, but the change needed is not. |
| 12 | A | B | B wrongly explains the job's '19 files' as the number that join without a mark | **small** | True. My recount against the earlier copy: 19 clash, 13 join clean. B's own count may be right, but its explanation of the job's figure is wrong. It changes nothing in B's order. |
| 13 | B | C | C's line for help links leaves mayPicture letting Childline behind a Google link through | **serious** | True, the same fault A found. I ran it: isHelpSite true, mayPicture true, page described. 0.3 alone refuses it. Closed since in today's 0.1, as B says. |
| 14 | B | D | D never places the finished two-*.patch fixes, so they would not ship | **serious** | True, the same fault A found. No mention in D.md, and none of the 169 is already in the 0.3 package. two-RT3.md confirms the example: no rules after a child is put back, and nobody told. |
| 15 | B | D | D gives no ruling for db.ts, and its line skips the limits tables on today's 0.1 database | **small** | True. I opened a database from that later commit with 0.3's db.ts: version 3, no rules, claims or flags tables, no error. The step came before D was saved. But git now marks db.ts. |
| 16 | B | D | No D gate runs the limits in a real browser before release | **serious** | True, the same fault A found. browser:limits is a separate command that no other script calls, and D never names it or evening.ts. The VM step covers only the case with no rules. |
| 17 | B | A | A's gate 3 never runs the limits or comment copying browser tests | **small** | True. Neither root command calls enforce-browser.ts, the mended-browser files, find's browser.ts or evening.ts. Small because A's VM gate does set limits, with a help page and an undo. |
| 18 | B | C | C's proof has no browser script, so the real IndexedDB shelf is never exercised | **serious** | True. Items 1 to 6 name none. Vitest uses memory-shelf.ts because Node has no IndexedDB, and only browser.ts runs checkShelf on DatabaseShelf. C changes that very file, and its VM list checks no block. |
| 19 | B | A | A says going back means restoring a copy; a reviewed way that keeps pictures existed | **small** | True. tune/24.md section 3 (22 December) keeps pictures and laptops, and it worked when I ran it on the 0.1 of A's day. A never mentions it. On today's 0.1 it needs a new number, so A's copy is still the safe way. |
| 20 | B | A | Keeping the upgrade copy 7 days lets pictures live up to 14 days | **small** | True by arithmetic: a 6 day old picture is 13 days old when the copy goes. A gives the 7 days as what keeps the promise. A short fix, and it matters only once a real child has joined. |
| 21 | B | A | A's gate 1 sees only it() and test() in *.test.ts, not browser or shelf checks | **small** | True. The filter is /\.test\.ts$/. A deleted file would still fail elsewhere, as B admits. Only a single dropped check could slip through. |
| 22 | C | A | A's gate 1 misses tests written as multi-line each tables | **small** | True. I cut them from a copy of today's 0.1 and none of the tables, the clock-jump one included, was named as lost. It misses 8 declarations out of over 400, and a one-line change to the pattern mends it. |
| 23 | C | A | A's browser gate never runs the limits | **small** | True, the same fault B found. all.ts names four scripts and none is the limits run. C fairly notes that A's VM gate does touch limits, so it is a gap and not a hole. |
| 24 | C | B | B's 41 patches apply alone but collide when stacked, and B allows nothing for it | **small** | True. At the commit then current, in name order my run also failed on NC4 NC8 NC15 NE7 NE9 NE12 NE15 RT2 (and RT3, which my filter let in). B says 'prove them there', so the work would surface, but its size is hidden. |
| 25 | C | D | D has no step for the finished 0.2 patches | **serious** | True, the same fault A and B found. 60 two-*.patch files were committed over three hours before D was saved, and D.md names none of them. |
| 26 | C | D | D's release turns on comment copying the day it installs and never asks | **serious** | True, the same fault A found. The table adds copyWords, step 9 releases it, and both its questions for a parent are about clocks. |
| 27 | C | D | No D gate runs the limits with rules set before release | **serious** | True, the same fault A and B found. Step 7 omits enforce-browser.ts and step 8 passes with no rules saved. |
| 28 | D | B | B's go-back way stops today's 0.1 from starting | **small** | True, the same fault A found, and I ran it. D fairly says the step came after B wrote and that B's rehearsal would catch it. |
| 29 | D | B | B's layers 2, 3 and 5 import find/, which arrives only at layer 6 | **small** | True. family-main.ts, search.ts, minute.ts, send.ts and sheets/words.ts import it. Those layers cannot load as ordered without stubs or an earlier find/, and B mentions neither. It would show at once as a failed type check. |
| 30 | D | A | A's gate 1 misses multi-line each, skipIf().each and test.for | **small** | True, the same fault C found. My cut of today's 0.1 took the deploy.test.ts and pictures.test.ts cases too, and neither was named as lost. |
| 31 | D | A | A joins the limits without running them in a real browser before the VM | **small** | True, the same fault B and C found. It comes before a VM gate that does set limits, so breakage would probably be found late, not missed. |
| 32 | D | C | C's proof has no browser script, so the real shelf and its own refile change go untested | **serious** | True, the same fault B found. No Vitest test loads shelf-database.ts, and the VM list has no join-again. C itself says no browser was run. |
| 33 | D | A | A's one constant at copyWords leaves reading and findInDay running | **small** | True. The reader starts with no condition and dayNotes passes its words to findInDay. A wanted message search to wait and this does only the laptop half. It is an optional suggestion in A. |
| 34 | D | C | C's reason for restarting without quiet() is false: no clock test on that path | **small** | True, the same fault A found. silent >= silentTicks calls mend(), whatever the clock says. The harm to typed work is not shown. |
| 35 | D | B | B never moves copied words when a laptop joins again for the same child, so they are lost | **not proven** | B.md does omit it. But the server returns the same place for the same laptop and child (ON CONFLICT, and placeOf), so refile is not called and forgetOthers keeps the words. No loss was shown on the server. |

## How I drew the line

- **Serious:** following the entry as written breaks a settled rule for a child, or ships limits with known faults or with nobody having seen them work.
- **Small:** true, but another step in the same entry would probably catch it, or a line or two mends it.
- The limits gap is small for A and serious for C and D, because of those three only A's VM gate tries a page with limits set.
- Each entry is judged on the 0.1 it was written for. So rows 2 and 13 stay serious, though today's 0.1 has closed that hole by itself. Row 1 and row 28 are small partly because the step came after B wrote.
- **Row 35 is the only one I could not uphold.** The server gives the same laptop and child the same place again, so the words are kept.

## For whoever does the join

1. `go-back.yaml` in `docs/swarm/tune/24.md` no longer works. Its number must be the newest 0.1's. Its list of tables to keep must gain `keeps`, `locks`, `locked_pictures` and `kept_days`, or it deletes what a parent kept (read in the code, not run).
2. Today's 0.1 has three database steps at HEAD and four on disk (`kept_days` is the fourth). The limits steps must be numbered after them. `db.ts` now clashes, so git will at least say so.
3. Put the limits browser run into `proof/scripts/all.ts`, as B already says.
