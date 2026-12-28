# M2. A throttled update check passed in silence

**Built. 22 December 2026.** Patch: `one-M2.patch`, for the 0.1 tree, `patch -p1` from its root. Six files, two of them product code. No contract, server or database change.

## What was wrong

- `extension/src/update.ts`: when Chrome answered "throttled", nothing was written. Only "no_update" left a note. PROVEN by the failing test below.
- `parent/src/parent-page.ts`: the page said "0.1.1 is on its way", which reads as minutes. It can be about 5 hours. The base did not already have a cure.

## What changed

1. **On the laptop,** "throttled" leaves one note under "Notes for a grown-up", one for each version however often Chrome says it: "The server has version 0.1.1 but Chrome looked not long ago and will not look again yet. That can take about 5 hours."
2. **On the parent page:** "0.1.0, not the newest (0.1.1). Once this laptop is offered it, Chrome can take about 5 hours to fetch it. Signing out and in can be quicker."

**These are not the queue's exact words, on purpose.** "0.1.1 is waiting. Chrome fetches it within about 5 hours" is false for a child whose version has not been promoted, until S2 is in. These words are true with or without S2. They begin with T14.1's words (`tune/14.md` row 4), so that row's version line is now done: do not do it twice.

## Platform claims

| Claim | Mark |
|---|---|
| Once Chrome has looked, it answers "throttled" for a long time, and an install clears it | PROVEN in the VM, `docs/vm-platform-tests.md` section 3. Watched for 3.5 minutes only |
| The wait is 5 hours, give or take 10%, for each browser session | DOCUMENTED, not opened again by me: [Chromium 160.0.8195.16, constants.h](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.16/extensions/common/constants.h) and [the runtime code](https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.16/chrome/browser/extensions/api/runtime/chrome_runtime_api_delegate.cc), as cited in `redteam/16.md`, 22 December 2026 |
| Signing out and in makes Chrome look and download at once | PROVEN in the VM, same section: within 0.5 s of the start. That test extension had no update listener, so the old version kept running. Ours has one |
| So signing out and in gets *our* new version running sooner | GUESS. Not timed end to end. Hence "can be quicker" |

## Proof

Before, tests added and the product unchanged:

```
 × leaves one note for each version while Chrome will not look yet
AssertionError: expected [] to deeply equal [ Array(1) ]
      Tests  1 failed | 12 passed (13)

 × a laptop that is behind says how long Chrome can take, and one that is not says nothing of it
Expected: "0.1.0, not the newest (0.1.1). Once this laptop is offered it, Chrome can take about 5 hours to fetch it. Signing out and in can be quicker."
Received: "0.1.0, 0.1.1 is on its way"
      Tests  1 failed | 19 passed (20)
```

After, all the extension's and parent page's unit tests, then types, then the parent page in a real browser:

```
 Test Files  6 passed (6)
      Tests  93 passed (93)

extension/tsconfig.json: ok        extension/tsconfig.tools.json: ok
parent/tsconfig.json: ok           parent/tsconfig.tools.json: ok
proof/tsconfig.tools.json: ok

node parent/test/browser.ts   30 ok, 0 FAIL, "All passed"
```

The browser run includes the check for words cut off, at 320 points and with very big text. I looked at the 320 point picture: the line wraps to six short rows and nothing is cut off.

The patch goes cleanly onto a fresh clone of the base with both `patch -p1` and `git apply --check`, and gives the same files as my copy.

## Not done, and risks

- **`npm run prove` was not run.** Its one line that looked for the old words is changed and type-checked only. Run it before release.
- **"Still behind after a day" is not built.** The page is not told when a version came out, so it would need a new field. "Last heard from" sits just above, and the wording no longer promises anything soon.
- The note is written again each hour with a new time, so its time is when Chrome last said it, not when the wait began.
- A laptop can hold a "found no update" note and a "will not look again yet" note for one version. Both are true and mean different things.

## May clash with

- **S2:** joins cleanly as a three-way merge (`git merge-file` with the base). Tried on S2's copy as it stood: no conflicts, 34 tests passed. **Do not use `patch -N`:** both add the same `export function home` line, so it skips `parent-page.ts` and `pages.test.ts` as "previously applied". With S2 in, "Once this laptop is offered it" is no longer needed but still true.
- **RT4:** adds a line straight after the one I changed in `parent/test/browser.ts`. Keep my words and its new line.
- **T14.1:** leave out its version line in `parent-page.ts`, and its matching lines in `browser.ts` and `prove.ts`.
- **`leftajar-next/trial`:** `parent-page.ts`, `browser.ts` and `prove.ts` still say "is on its way", so this must reach there too.
