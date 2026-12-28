# T17.3: a note nobody was there to read stays until somebody moves

Built from `tune/17.md` section 4, part C, against `factory/two/base`. It applies to base on its own, **but put T17.2 in first**: without its part A the note sits under the cover. No FIX-QUEUE item closed.

## What was wrong
A child asks, goes to find a parent, and the answer shows for 12 seconds to an empty chair.

The judge's own code had a second fault, found while building: on a covered page the curtain calls `stopImmediatePropagation` for keys, taps and the wheel. A listener added later, when the note is shown, never hears them, so a waiting note would not start to go. PROVEN in a real browser, below.

## What it does
- When there is news not yet said, the worker asks `chrome.idle.queryState(15)`. Idle with nothing playing on a page on show, or locked, means nobody is there.
- Only what the child waits for is held: an answer, minutes given, a site opened.
- The page keeps such a note until the first real pointer, key, tap or wheel event, then gives it the usual 12 seconds.
- `watchForSomebody` is called in `main.ts` before the curtain is made.

15 seconds is Chrome's floor: DOCUMENTED, `const int kMinThreshold = 15;` in [idle_api.cc](https://raw.githubusercontent.com/chromium/chromium/main/extensions/browser/api/idle/idle_api.cc), read 23 December 2026. The [API page](https://developer.chrome.com/docs/extensions/reference/api/idle) (no date on it) does not state one.

## Proof before (new tests, unchanged source)

    Tests  4 failed | 8 passed (12)     home.test.ts and corner.test.ts
    expected [ undefined, undefined, undefined, undefined ] to deeply equal [ false, true, false, true ]
    expected [ undefined, undefined ] to deeply equal [ true, false ]

The two `corner.test.ts` failures were only `watchForSomebody is not a function`.

## Proof after
- `vitest run extension/test`: 12 files, 149 tests passed. `npm run typecheck`: all ok. Then one line was added to the mock in `corner.test.ts` (for T17.2) and that file and the type check were run again: passed.
- Headless Chromium, the real curtain and corner, a real key press (throwaway script, not kept):

      listening AFTER  the curtain, covered page: notes after 13 s untouched = 1, 13 s after a real key = 1
      listening BEFORE the curtain, covered page: notes after 13 s untouched = 1, 13 s after a real key = 0

- With T17.2 and this joined as below: `extension/test/enforce` 82 passed and the 2 corner tests failed for want of that mock line; with it, those 2 passed. Type check ok.

**Not run:** `enforce-browser.ts` (it sets the idle state itself, "active" except for one counting section, so notes should not wait there); a ChromeOS VM or Chromebook. That the worker's "idle" and the page's movement behave so on a real laptop is not seen (`tune/17.md` test 4 is still owed).

## Joining to T17.2
One of three hunks in `worker.ts` is refused, the `const fresh` line. By hand:

    for (const [tab, some] of news) if (some.length > 0) say.set(tab, [...(say.get(tab) ?? []), ...some.map(({ id, text, overHomework }) => ({ id, text, wait: overHomework && nobody }))]);

and delete `waitedFor` (T17.2's `overHomework` says the same thing). Everything else applies.

## Risks
- **Typing only, inside a frame.** Keys typed into a frame (a quiz in a frame; Google Docs' typing frame, GUESS) do not reach us, so the note stays until the pointer moves over the page itself. It takes no clicks or keys, so it only covers a strip at the top.
- A child reading or thinking for 15 seconds counts as nobody, so their note stays until they stir. Harmless.
- A page that is closed, reloaded or sent to "not open" loses its note. The child's own page still lists it.
- Several answers during a long absence stack down the page.
- Without T17.2, a yes can show as two notes, and both wait.

## May clash with
- **T17.2**: `worker.ts`, above.
- **T13.2**: changes the 12 second line in `corner.ts`. Its `noteMs(text)` goes inside `go`.
- Other patches touching the same files (the source above, `fake-chrome.ts` or `home.test.ts`), not tried together: NC1, NE3, NE5, NE7, NE8, NE10, NE11, NE12, NE15, NE17, NE26, NE27, NP13, RT2, RT3, RT6, RT11, RT13, RT17, RT18, RT20, RT21, RT23, RT24, T15.1, T16.2, T20.2, TU1, TU2, TU3, TU6.
