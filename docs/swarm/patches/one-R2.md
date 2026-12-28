# R2. REFUSED can appear after the release was recorded: built

**Short answer.** The base already cured most of this. Three cases were left where the tool still said `REFUSED` after something had changed. They are closed, with a test for each. No row in the tuning queue closes this item.

## Already in the base

A staging failure gives `NOT FINISHED`, the version stands, and the next undo or promote finishes it. INSTALL.md says so. Tests: "an undo that could not be put out for one channel" and "so are a release and a promotion".

**One part of the queue's item I did not build:** "another channel's package is missing, so refuse". The base chose the opposite on purpose: another channel's lost package gives a warning and does not hold up an undo for a child. A kept test guards that. Refusing would make a bad version harder to take back.

## What was still wrong

1. **The last number could not be noted beside the key** (`publish` in `release.ts`). That write came after the history was saved and before staging. If it failed: `REFUSED`, the version in the source put back, nothing staged, and the bad version still offered.
2. **An undo could not write the version into `extension/package.json`.** That came last, so the undo was recorded and staged, and then said `REFUSED`.
3. **`npm run restage` that wrote only some channels** said `REFUSED`, though it had changed the others.

Also, the message and INSTALL.md said to give the same command again. After a release that makes another version. Both now say `npm run restage`, which finishes all of them.

## The change

- A new `note()` writes the number, never a lower one, and reports a failure beside the staging failures. The release still goes out. `restage` writes the note again, so its advice is true.
- An undo sets the source version first and puts it back if refused, as a release already did.
- A partly failed `restage` says `NOT FINISHED`.

## Proof (PROVEN by running, in the clone)

Before, with the new tests and the old code:

```
release/test/release.test.ts (48 tests | 4 failed)
  x after a release is recorded, no failure is a plain refusal: the last number could not be noted beside the key
  x after a undo is recorded, no failure is a plain refusal: the last number could not be noted beside the key
      expected error to be instance of NotStaged. Received: EISDIR ... test.last-version.tmp
  x an undo that cannot set the version in the source is refused before anything is recorded
      the files had changed: staged/child-1/leftajar-0.1.2.crx was there
  x a restage that did only some of it does not say REFUSED
```

After:

```
Test Files  1 passed (1)
     Tests  48 passed (48)
```

Type check: all 11 projects ok. The patch applies to a fresh clone of the base, and the result is the same as my copy. The restage test runs the real `cli.ts` against a made-up folder. I did not run the whole suite or a real release.

## Risks

- An undo now needs `extension/package.json` to be writable before it starts. Before, it went out and then said `REFUSED`.
- If the process is killed part way through an undo, the source can be left one number ahead. A release has always had this.
- If putting the source version back also fails after a true refusal, that file stays changed. Not new, and not cured here.

## May clash with

Each tried on top of this patch. All other saved patches that touch these files apply, except:

- **R1**, one hunk in `undo`. Keep both ideas: set the version first, but only if `isNewer(version, before)`, and put `before` back on a plain refusal.
- **RT12** (`release.ts`, the test file, INSTALL.md) and **RT21** (`release.ts`, INSTALL.md). In `publish`, `noteLastVersion` must stay out: `stage` does it now.
- **RT20**, one hunk in INSTALL.md.
- R3 and R4 had no saved patch when I looked. If R3 makes other channels' packages a reason to refuse, it goes against the choice described above.
