# T22.1. One `npm run prove`, and the written way to release

**Built (the last piece), then corrected by a second agent.** Patch: `late-T22_1.patch`. In `leftajar/`: `patch -p1 < late-T22_1.patch`. Four files. No product code changes.

## Already in the base

| Part of the row | State | Where |
|---|---|---|
| One `npm run prove` for everything | Done, by P14 | `proof/scripts/all.ts`, and the test "npm run prove leaves out nothing that opens a browser" |
| Wire record only when the contract changed | Done, a better cure (C12) | `contract/test/wire.test.ts` fails by itself if a call changed |

**Do not apply the patch in `tune/22.md`.**

## What was wrong

INSTALL.md said only `npm run release`, which does **not** run `proof/scripts/prove.ts`. Following the guide, a child could be given a version nobody had seen work end to end. And `npm run prove && npm run release` could not be typed anywhere: the top had no `release`, and `release/` had no `prove`.

## The change

- `release/package.json`: `"prove": "cd .. && npm run prove"`. So every release command is typed in one place, `release/`.
- `INSTALL.md`: the first release, the practice update, "Send a new version" and the new key after a theft all give the whole line. "A quarter of an hour" is now "about half an hour".
- `README.md`: one sentence.
- New `release/test/install-release.test.ts` (2 tests). It fails if any line of INSTALL.md says to release without proving first.

## What the first version of this patch got wrong

- It put a `release` script at the top and moved the parent there. The same step then says "run `npm run restage`", which exists only in `release/`: `npm error Missing script: "restage"` at the top. PROVEN. A parent would have met that just after a release had half failed.
- It missed the fourth place, the new key after a theft, though its test was named "every place".

## Proof (PROVEN on a desktop computer)

- **Before** (new tests on a fresh base): `2 failed (2)`.
- **After** (fresh clone with the patch): all release tests `109 passed (109)`. Type check `release`: both settings files ok. The patched clone is the same as my copy.
- **The line itself**, typed in `release/` in a terminal, with stand-ins for the checks and the release:
  - passing: prove runs at the top, three commands deep, then release runs in `release/` with the keyboard still attached and `0.2.0` handed on.
  - failing: release never starts.

## Not proven

- The real `release` command was never run: it looks at the signing key.
- `npm run prove` was not run whole. That is M2.2 (`tune/22.md`, Measure rows 1 to 3).
- "About half an hour" is a GUESS: about 17 minutes of proof and about 15 of release.

## Risks

- **A missing or unlocked key is now refused after the proof, not at once.** Release looks at the key before its own tests, but the proof comes first. It costs a wait of about 17 minutes, no harm.
- The line runs the browser scripts twice, about ten minutes more (GUESS). Release's own run stays: it covers anybody who types `release` alone, and only the words stop that.
- `caffeinate` covers `prove`, not release's own tests. A computer left on battery may sleep in the second half.
- `&&` does not tie the two to one version of the code: a file changed between them is not proved end to end.

## Left out

`--two-at-once` (T22.3), the midnight guard (R9) and the sending script (T22.4).

## May clash with

Anything that edits INSTALL.md "Before you start" 4, step 9, the "Afterwards" table or "If the signing key may be stolen" 4, the README paragraph on `npm run prove`, or the scripts in `release/package.json`.
