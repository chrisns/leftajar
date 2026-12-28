# NE19. "No Leave site? prompt" could not see a prompt on the game tab

**Built. Test only: no product code changed.** Patch: `two-NE19.patch` (from `factory/two/base`, apply with `patch -p1`). The base did not have it.

## What was wrong

`enforce-browser.ts` counted "Leave site?" prompts only on tabs that opened after the browser started. The game plays in the tab that was there from the start. On a tab nobody listens to, Playwright 1.62.1 says yes to the prompt by itself (PROVEN: `playwright-core/lib/coreBundle.js` lines 61863 to 61872, read 23 December 2026, and the run below). So the check passed even with the cure taken out. A child could have pressed Cancel and kept the game.

## Change

- The counter is now one small function, `saysNo`. It says no to the prompt, as a child could, and counts it.
- It is put on the game's tab just before "Stop fun now". Not at the start: earlier on, the script itself leaves the game for another site, and a "no" there could stop the script.
- The check now fails as soon as Chrome asks, with "Chrome asked 1 times", rather than "Never happened: it goes".

## Proof

Playwright's Chromium 151.0.7922.34 on a desktop computer. "Silencer" is the `beforeunload` line in `src/enforce/page/main.ts`, deleted in a throwaway copy. The first two runs were cut short after this check.

```
== OLD CHECK, silencer deleted
PASS  Stop fun now: the game is left within seconds, with no "Leave site?" to say no to: 0.2 s

== NEW CHECK, silencer deleted
FAIL  Stop fun now: the game is left within seconds, with no "Leave site?" to say no to: Error: Chrome asked 1 times

== NEW CHECK, code as in the base (whole script)
PASS  Stop fun now: the game is left within seconds, with no "Leave site?" to say no to: 0.2 s
...
All passed
```

**Second check, by another agent, 23 December, on fresh clones.** The patch was right and is unchanged. Whole script each time, with each prompt logged:

| Script | Silencer | "Stop fun now" | "The game keeps its own deadline" |
|---|---|---|---|
| old | deleted | PASS, 0.3 s (blind) | failed: the page was left, but its words took over 10 s |
| new | deleted | FAIL, "Chrome asked 1 times" | FAIL, Chrome asked and the game stayed |
| new | as it is | PASS, 1.2 s | PASS. All passed, and Chrome asked nothing in the whole run |

The old script's slow page was seen once, on a very busy computer. Cause not looked into, and this patch does not touch it.

Type check for `extension` run again on a third fresh clone: both ok.

From the first agent: type check for `extension`: both ok. `vitest run extension/test`: 11 files, 145 tests, all passed. The patch applies to a fresh clone and gives the same files.

## Risks and what is left

- None to any laptop: only a check script changed.
- The later check with our worker dead ("the game keeps its own deadline") now fails too if the game asks there, because the "no" keeps the game open. But after a good "Stop fun now" the game's page is a new one that nobody has pressed, so Chrome does not ask and that check proves little about prompts. Both ways of leaving use the same one-line silencer, so the first check covers it.
- One unrelated wobble: in the first run, with the old check, "floating above homework (picture-in-picture)" failed once with 22 s, wanted about 10. It ran before the lines changed here, and passed in the other two runs. Cause not looked into.
- Chrome asks only once a page has had a press or key from the person. The run above fits that: the same game, reloaded by the script while unpressed, asked nothing. Playwright's `page.evaluate` with a returned value counts as a press (PROVEN: `coreBundle.js` line 35394, `userGesture: true`), and the script does that on the game's tab just before. So the check is not blind today. If those steps are ever moved, delete the silencer once and see it fail.
- From `saysNo(page)` on, if the script itself sends the game's tab elsewhere and the game asks, it stays put, and `go()` hides the error. Worth knowing for NE20.
- If Playwright is moved to 1.66 (tune/22b), delete the silencer once more and see this check fail.

## May clash with

- RT7 changes the same script in other places. Tried as a dry run: it goes on cleanly after this patch.
- NE20 changes the same script too. Tried as a dry run on 23 December: its patch goes on cleanly after this one. The two were not run together.
- Any item that edits the "Stop fun now" check or the `context.on('page'` line.
