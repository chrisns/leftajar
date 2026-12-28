# Joining 0.2 and 0.3 onto the newest 0.1

All times 23 December 2026. PROVEN means I ran it, DOCUMENTED means a source says it, GUESS means neither.

## Answer

1. **Wait for work on 0.1 to stop.** Then `npm run check` on 0.1 and commit it. That commit is "0.1".
2. **One three-way merge, once.** Base: the saved archive of 0.1 as first copied. Ours: that commit. Theirs: the joined 0.3.0 tree (the packed 0.3 archive, the same files as `leftajar-next/trial`). 0.2 is already inside it. Work in a new folder; replace nothing until the proof passes.
3. **Apply the finished 0.2 patches afterwards,** one at a time, each with its own test.
4. **Resolve by the rules below,** not by taking a side.
5. **Prove it through the gates below,** then copy the server's database, then move the server, then the laptops.

No new architecture, no second merge of 0.2 alone, no history rewriting, no unbuilt items.

## "19 files" is out of date (PROVEN)

Files that clash, and clash blocks in them, with `git merge-tree -X no-renames`:

| 0.1 taken as | 0.2 alone | 0.3.0 (holds 0.2) |
|---|---|---|
| An earlier copy of 0.1, as shipped | 6 files, 12 | **19 files, 35** |
| `leftajar/` as committed | 9 files, 17 | 24 files, 45 |
| `leftajar/` on disk, unfinished | 12 files, 28 | 27 files, 56 |

19 is the figure against the earlier copy. It grows while 0.1 is being written, which is why step 1 comes first. The script is at the end.

## Why this order

- **0.2 alone first costs more.** Against committed 0.1 it is 17 blocks, then 33 more for 0.3.0 on top of my own resolution of step one: 50 against 45 (PROVEN for my resolution; another would differ). The packed 0.2 archive is also older than the mends: only 25 of the 61 finished 0.2 patches apply to it, against 55 to 0.3.0 (PROVEN, each tried alone).
- **Patches first costs more too.** Tried one after another, 35 go onto 0.3.0 and 31 onto a joined tree. But patched 0.3.0 clashes with 0.1 in 33 files and 72 blocks, against 27 and 56 unpatched (PROVEN, on a later copy of 0.1). That is 16 more blocks to save 4 patches. Tried alone, 55 and 39 apply, so expect to hand-fit some either way.
- **If 0.1 moves after you have resolved, do not start again.** Merge with base = the 0.1 you resolved against, ours = the new 0.1, theirs = your joined tree. I did this from one copy of 0.1 to one taken 23 minutes later: 7 files and 17 blocks, against 27 and 56 from scratch (PROVEN; those 7 are not resolved). Ten of the 17 are in `parent/src/parent-page.ts`.

## Rules for resolving

1. **`contract/src/private.ts` needs both sides.** One clash block holds 0.1's "leave out a search that names a help service" and its handling of Google Translate and archive copies, against 0.3's one-line link handling. Taking 0.3's side of the block will not compile, because 0.1 calls what it removes. Do not "fix" that by removing the calls: help searches would be pictured. Use `layers(destination(url))`. Never copy 0.3's whole file in: it has no search rule and 18 help hosts against 0.1's 26. (PROVEN by reading both and the merge output.)
2. **0.1 owns the minute and the loading of pages.** Add 0.3's hooks to 0.1's `worker.ts` and 0.3's four control slots to 0.1's `parent-page.ts`. Never take 0.3's copy of either.
3. **The clock faults were mended twice, differently.** 0.1 restarts the extension when minutes stop. 0.3 takes the minute in place. 0.1's server refuses a minute from the future; 0.3's files it at arrival time. Git cannot choose. Keep the tests from both; one may go only with a written reason.
4. **Stored data.** Keep 0.1's fallback for opening a bigger browser database, and add 0.3's `words` store as the second upgrade. The server gains two database steps after 0.1's one. 0.1 must add no server step before the join.
5. **The child's notice** must keep both sides' sentences, including "it copies the comments that are showing".

## Proof

| Gate | Passes when |
|---|---|
| 1 | No test is lost: `names.mjs` (at the end) prints `lost 0` |
| 2 | The joined help list holds every host in 0.1's |
| 3 | Types clean; every test file green; `npm run browser`; `npm run prove` |
| 4 | A database made by the frozen 0.1 server opens in the joined server, and each stored laptop sample starts |
| 5 | VM: 0.1 to joined by policy with pictures waiting; clock put back; clock 8 days on while offline; sleep; a help page while limits are set; then an undo (0.1's code, higher number) with limits set |

Gate 1 is cheap and it works: run against a 0.1 23 minutes newer than my tree was built on it named 5 tests that 0.1 had added since. Against its own inputs my tree loses none (7 were renamed or removed on purpose by one side).

For gate 5: the new permission is granted silently to a policy-installed extension ([policy text](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml), DOCUMENTED). Stored blocking rules [survive updates](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest), but Chrome [does not load them](https://raw.githubusercontent.com/chromium/chromium/main/extensions/browser/api/declarative_net_request/rules_monitor_service.cc) for a version without that permission. So an undo to 0.1 should lift all blocking, which ACCEPTED-GAPS G41 expects (DOCUMENTED, not run).

## Rollout, and the one-way door

**The server cannot be put back.** I made a database with 0.1's code, opened it with the joined code, then with 0.1's again: `The database is version 3; this server only knows 1` (PROVEN).

1. Stop the server. Copy its whole data folder. Start the joined server.
2. Leave laptops on 0.1 for a day. Check pictures arrive and pages open.
3. Release the joined extension.

Going back after step 1 means restoring the copy and losing everything since. Delete the copy after 7 days, or "deleted after 7 days" stops being true.

## How far my own join got

Built by hand against the first of those copies (about an hour's work to clean types). It is **not ready**. PROVEN, run:

| Part | Result |
|---|---|
| Types | clean |
| rules, parent, release | 173 of 173, 49 of 49, 44 of 44 |
| server | 142 of 143 |
| contract | 47 of 47 tests; one file cannot load (I dropped the 0.2.0 wire sample it reads) |
| extension | 197 of 207 |
| find | not run: no test slot came free |
| browser, prove, VM | not run |

**The finding that matters:** the 8 extension and 8 server tests in 0.3's two `mended.test.ts` files all pass on 0.3 alone (16 of 16). After the join 6 of the extension ones and 1 server one fail. So the merge quietly undoes mends, and clean types say nothing about it. Some may be the test rig not understanding 0.1's restart; each needs a look before it is excused.

The other 4 extension failures: 0.1's newer rule wants a gap in every stored sample and two of 0.3's have none (2); both sides added a shelf case, so a count is one out (1); the built package test trips, probably on my linked `node_modules` (1, GUESS).

## A fault to settle with the join

On the newest 0.1 alone, one minute with the clock 8 days fast while offline dropped all 60 waiting pictures; only that minute's own was left (PROVEN, in a test of my own). It is already known (`redteam/19.md` A4; `one-RT19` and `one-TU4` discuss it) and is still there.

It matters here because **0.3 does not have this fault**: it clears old pictures only after home has answered, and its test for exactly this passes (PROVEN, 0.3 alone). My join kept 0.1's clear-out and lost the cure. The price of 0.3's way is that a laptop away from home can hold pictures past 7 days until it gets back. That is a parent's choice: `one-RT19` argues for the 7-day promise. Make it before resolving `worker.ts`.

## One thing for a parent

Joining 0.3.0 switches on comment copying in Google documents the day it installs. There is no setting: `minute.ts` always calls `copyWords` (PROVEN by reading). The child's notice says so. If message search should wait until limits are proven, add one constant at that call and drop the sentence.

## Left out, and what this gives up

- No 0.2-only release. It would halve today's merge (12 files, 28) but use the unmended 0.2, and 36 of 61 patches do not fit it.
- 0.3's code arrives before 0.2 is proven.
- 0.2 work waits for work on 0.1 to finish.
- The clash counts are a snapshot. Run the script again on the day.
- My tree was never run in a browser or a VM.

## Commands

The core of the commands:

```sh
D=$(mktemp -d); F=/path/to/leftajar; mkdir $D/base $D/one $D/new
tar xzf "$BASE_TGZ" -C $D/base      # the archive of 0.1 as first copied
tar xzf "$NEW_TGZ" -C $D/new        # the packed 0.3 archive
git -C $F archive HEAD:leftajar | tar xf - -C $D/one           # or the earlier copy, for "as shipped"
git init -q $D/g; cd $D/g
snap(){ t=$(GIT_INDEX_FILE=$D/i.$1 GIT_WORK_TREE=$D/$1 git add -A && GIT_INDEX_FILE=$D/i.$1 git write-tree); git commit-tree $t ${2:+-p} $2 -m $1; }
B=$(snap base); git merge-tree --write-tree --name-only -X no-renames $(snap one $B) $(snap new $B)
```

`names.mjs`, run as `node names.mjs <base> <0.1> <0.3> <joined>`:

```js
import { readdirSync, readFileSync } from 'node:fs'; import { join, relative } from 'node:path';
const names = (root) => { const out = new Set();
  for (const e of readdirSync(root, { recursive: true, withFileTypes: true })) {
    const path = relative(root, join(e.parentPath, e.name));
    if (!e.isFile() || !/\.test\.ts$/.test(path) || path.includes('node_modules') || path.includes('zz-')) continue;
    for (const m of readFileSync(join(root, path), 'utf8').matchAll(/\b(?:it|test)(?:\.each\([^\n]*?\)|\.skipIf\([^\n]*?\))?\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g)) out.add(path + ' :: ' + m[2]);
  } return out; };
const [base, one, three, joined] = process.argv.slice(2).map(names);
const gone = new Set([...base].filter((n) => !one.has(n) || !three.has(n)));
const lost = [...new Set([...one, ...three])].filter((n) => !gone.has(n) && !joined.has(n));
console.log('lost', lost.length); for (const n of lost) console.log('  ' + n);
process.exitCode = lost.length ? 1 : 0;
```
