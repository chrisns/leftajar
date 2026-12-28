# E14. Notes for a grown-up: easy to find, and not wiped

22 December 2026. **Half was already in the base, half is built.** Patch: `one-E14.patch`, 4 files, one line of shipped code.

**Merging with RT12 needs one more word, or releases are refused.** See "Clashes".

## What was wrong

- **Wiped notes: already cured in the base.** `problem()` in `worker.ts` drops an older note with the same words before adding the new one. That is T5.2 (`tune/5.md`, patch B), which is better than E14's own wording: two faults taking turns cannot fill the list either. An older test catches a repeated note, but none checked that the first cause survives or that the time is the newest. I added one.
- **Notes hard to find: real, and mended here.** Once joined, the sign opens My pictures, and nothing links to `setup.html`, where the notes are.

## What the patch does

- `extension/static/manifest.json`: `"options_ui": { "page": "setup.html", "open_in_tab": true }`. Right-click the sign, then **Options**.
- `INSTALL.md` step 8: one row telling the parent so, marked **Unproven** as that file does for anything not yet seen on a real Chromebook.
- Two tests: one new in `worker.test.ts`, three lines in `parts.test.ts`.

FIX-QUEUE says `options_page`. I used `options_ui` because the release check (`check-package.ts`, `filesNamedBy`) already refuses a package whose `options_ui` page is missing, and does not look at `options_page`. It also opens in a tab of its own.

## Proof

| Claim | Mark |
|---|---|
| Manifest test fails before the change, passes after | PROVEN, run |
| The new note test fails when the base's filter is taken out, passes when put back | PROVEN, run |
| In real Chromium 151, joined, the options page opens in a tab and shows the note | PROVEN, run |
| The Options item is on the sign's right-click menu | DOCUMENTED: https://developer.chrome.com/docs/extensions/develop/ui/options-page (read 22 December 2026, page gives no date) |
| The same on a Chromebook where policy installed and pinned it | GUESS. Nobody has looked. The new INSTALL row is the check |

Before, manifest:

```
× builds a package that says nothing about us
AssertionError: expected { manifest_version: 3, …(11) } to have property "options_ui"
Tests  1 failed | 34 passed (35)
```

The note code broken on purpose (all of `extension/test`):

```
× leaves one note, at its newest time, for a fault that goes on for half an hour, and keeps the first cause
-   StringContaining "could not take a picture",
+   "Sending: HTTP 502 from something that is not our server",   (20 times)
× keeps the true reason through twenty minutes of a broken database
Tests  2 failed | 71 passed (73)
```

Real Chromium, a throwaway script, not kept. The note was a made-up one put into storage:

```
before  openOptionsPage: Error: Could not create an options page.
after   openOptionsPage: opened
        setup page in its own tab: yes
        This laptop has joined. It belongs to Juniper.
        Notes for a grown-up
        <date and time>: A made-up fault
```

After: `extension/test` and `release/test` 117 passed (6 files). Type check of `extension` and `release`: ok. The patch applies to a fresh clone and gives the same files.

## Risks

- A child can open the page too. By design the notes never say which page, and a joined laptop shows no joining form.
- E15 is separate: if Chrome never answers about the managed settings, this page stays on "One moment" and hides the notes.

## Clashes

- **RT12.** Its text merges cleanly, but its list of agreed manifest parts lacks ours. Together, 7 of its tests fail with "manifest.json has options_ui, which nobody agreed", and a release would be refused. Add `'options_ui'` to `agreed.parts` in `release/src/check-package.ts`. With that word added, all 69 tests of `release/test` and `parts.test.ts` pass. PROVEN, run.
- Each other patch saved so far that touches these files or their tests still applies after this one, tried one at a time.
- **`leftajar-next/trial` has neither half**: line 64 of its `worker.ts` still has the old `problem()`, and its manifest names no options page. It needs both lines.
