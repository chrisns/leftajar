# T17.2: a note can be read on a covered page; one decision, one note, none about fun over homework

Built from `tune/17.md` section 4, parts A and B, by hand against `factory/two/base`. **Part C (a note stays until somebody moves) is row T17.3 and is not in this patch.** No FIX-QUEUE item closed.

## What was wrong
- **A.** Our note is a popover. Showing it fires `toggle`; the curtain took that for the page climbing over it and put the cover back on top. A "no" on a covered page was drawn and never seen.
- **B.** A yes was said twice (the order and the answer), "stop in 5" came with a second warning, news about fun popped up over homework, and yesterday's answer about time popped up today.

## Proof before
Browser, unchanged source, new check only (Chromium 151). This fault had not been seen before; it is real:

    FAIL  a note can be read on a covered page: Error: It is there, but under the cover
    1 FAILED

`home.test.ts`, unchanged source: 2 failed, 8 passed.

    "Alex gave you 15 more minutes of fun.",  + "Alex said yes."
    + "Alex said not this time."   (answered the day before)

The unit test stops at its first failed line, so the other two halves of B were broken on purpose in a copy of the fixed tree, one at a time:

    homework filter removed:  line 98, expected []  + "Alex will stop fun at 17:06. Save before then."
    warning guard removed:    line 101 received "About 4 min until fun closes." as well as the named stop

## Proof after
- `vitest run extension/test`: 11 files, 147 tests passed.
- `npm run typecheck`: all ok.
- With `correct: false` taken out of `overHomework`: `words.ts(42,7): error TS2741: Property 'correct' is missing`.
- `enforce-browser.ts`: **All passed**, including `a note can be read on a covered page: Alex gave you 5 more minutes of fun.` and the same check for a warning, that Alex will stop fun.
- That was the third browser run after the change. The first two were on a busy computer: one could not start the extension's worker, one had 10 timing failures (load average 26 to 44; 31 s counted for 12, covers late).

## Changes
- `box.ts`, `corner.ts`, `curtain.ts`: only our own note elements may lie on the cover.
- `link.ts`: no second "yes" line; yesterday's answer about time is not said.
- `words.ts`, `worker.ts`: "homework" is an open page with no deadline (one small function, `calm`, from the judge's answer; no default for unlisted sites is written in). Held news is worded when it is said. A warning gives way to the named "stop" note. "Stop fun at" now ends "Save before then."
- `enforce-browser.ts`: the new check, and the changed words in one old check.

## Risks
- A cover and its note that arrive together are safe (the cover is drawn first). A cover **redrawn later**, within the note's 12 seconds (new words, or a page tampering with it), still goes over the note. GUESS from reading; not seen, not checked.
- The browser check used minutes given on a "stop" cover. A "no" to a question asked from the cover was not run (`tune/17.md` test 4).
- PROVEN in headless Chromium 151 on 23 December 2026, not ChromeOS: showing our popover put the cover over it. Popover events: https://html.spec.whatwg.org/multipage/popover.html (read by the author of `tune/17.md`, 22 December 2026).
- GUESS: over a modal cover the note may not be read out by a screen reader. Not tested.
- Not tried on a ChromeOS VM or a Chromebook.
- News held back for homework waits for a page with a deadline or a cover, and is dropped if the order ends first. The child's own page still has it.
- The 10 and 3 minute warnings still come over any page that is showing, as before.

## May clash with
- **T15.1** carries the same "yesterday's answer" check in `link.ts`. Keep this one (it also stops the double line) and apply it once.
- **T13.2** and **T16.1** (`16a.md`) touch `words.ts`, `worker.ts`, `corner.ts`: joins are listed in `tune/17.md`.
- Other wave patches that touch `worker.ts`, `words.ts` or the page scripts (NE3, NE5, NE8, NE12, NE13, NP13, RT2, RT3, RT6, RT7, RT11, RT21, RT23, TU1, TU3): not tried together.
