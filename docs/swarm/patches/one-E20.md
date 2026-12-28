# E20. "Inside the limit of two a second" now proves it

**Built. Tests only.** One line of proof added to an old test, and one new test. No line of the extension or of the stand-in Chrome changes. The base did not have this, and no row in TUNE-QUEUE.md names it.

## What was wrong

Chrome refuses a third picture in the same second. `extension/src/minute.ts` leaves 550 ms between pictures, and if it is refused anyway it waits 1.1 seconds and tries once more. That second try hid the fault: with the spacing deleted, all 29 old tests in `worker.test.ts` still passed (PROVEN, run before any change).

## What was added, in `extension/test/worker.test.ts`

1. The old test now compares how often Chrome was asked for a picture with how many it took. They must match, so none was refused.
2. A new test, "waits and tries again when Chrome says pictures are coming too fast". Both pictures for that second are already used. It expects two requests, the picture sent, and no trouble note.

FIX-QUEUE.md suggested a count inside the stand-in Chrome. I built that first and it worked, but it would not go on after `one-M1`, `one-E6` or `one-E10`, which edit the same lines. Counting from the test proves the same thing and avoids that.

## Proof (PROVEN by running, in the clone)

| `minute.ts` | `worker.test.ts` |
|---|---|
| Spacing deleted, old tests | 29 passed: the fault |
| As it is, new tests | 30 passed |
| Spacing deleted | **1 failed**: the old test |
| Spacing cut to 400 ms | **1 failed**: the old test |
| No second try | **1 failed**: the new test |
| Second try without the 1.1 second wait | **1 failed**: the new test |
| Put back, all of `extension/test` | 73 passed (5 files) |

Spacing deleted:

```
AssertionError: expected "captureVisibleTab" to be called 10 times, but got 13 times
> 169|   expect(asked).toHaveBeenCalledTimes(l.chrome.captures.length);
```

No second try:

```
AssertionError: expected "captureVisibleTab" to be called 2 times, but got 1 times
```

Type check: `extension/tsconfig.json: ok`, `extension/tsconfig.tools.json: ok`. The patch applies to a fresh clone of the base and gives the same files. `minute.ts` is the same as the base again.

## Risks

- None to the product: tests only.
- The stand-in counts pictures over any 1 second. How a real Chrome counts them was not checked here.
- Not covered: a second refusal in a row. The code gives up on that window for the minute.

## May clash with

- Goes on cleanly, with `worker.test.ts` and the type check passing, after `one-E6` + `one-E10` + `one-E17` (40 passed), and after `one-M1` + `one-E17` (37 passed).
- Seen on the way, not caused by this: `one-M1` and `one-E10` both change the same line of `fake-chrome.ts` in the same way. Whichever goes second needs that piece dropped.
