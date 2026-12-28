# NP24: parent/ is a second copy, with 5 MB of old screenshots

**Result: needs a decision. Nothing to change in the base, so there is no patch.** No code, test or type check was run.

## What I found (PROVEN by reading, 23 December 2026)

- The base (factory/two/base) has one `parent/` and no `round-*` folder. The duplicate is not in it.
- The second copy is `leftajar-next/parent/`, which agents must not edit. A patch against the base cannot reach it.
- `leftajar-next/parent/shots/round-1` is 2,532 KB and `round-2` 2,548 KB. So the "5 MB" is right. The whole `shots/` is 14,240 KB.
- The shots are ignored by git (`leftajar-next/.gitignore` line 7). Deleting them cannot be undone from git.
- The base's own `parent/shots` (16 MB, ignored) is what its browser tests write. It has no round folders. Not part of this item.
- Twins: `judge.test.ts` (12 test names) and `sender.test.ts` (3) match the base. `time.test.ts` has 11 old names against 13; the one name missing ("what fits is what is left, or the time until fun shuts or stops") appears to have been rewritten as "... or the hours of fun still to come today, on both sides of a stop". `laptop.ts` is `control-laptop.ts` in the merged copy (first lines compared). I compared names, not every assertion.

## For whoever deletes it

- `leftajar-next/package.json` lists `parent` under `workspaces`, and `node_modules/@leftajar-next/parent` links to it. Remove the entry too.
- I saw no other package in `leftajar-next` importing `@leftajar-next/parent` (only the lock file names it). Not proven by a build.
- `leftajar-next/trial/proof` uses `trial/parent`, not this copy.
- `tune/8a.md`, `12.md`, `12a.md` and `13.md` still mention the old copy. Those notes lapse once it goes.
- `SEAMS.md` section 3 and line 10 describe `parent/`.

## Decision

1. The `round-1` and `round-2` shots can go now (FIX-QUEUE says so), once that is agreed.
2. The whole `leftajar-next/parent/` goes after the merge is accepted.

It saves little space, so there is no hurry.

## Risks and clashes

None from this file. Any agent still reading `leftajar-next/parent` as a reference would lose it.
