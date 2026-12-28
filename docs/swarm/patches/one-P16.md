# P16. "Times are the household's" passes on a computer set to London time with the zone ignored

**Built.** Patch: `one-P16.patch`. Apply in `leftajar/` with `patch -p1`. One file, three lines: `parent/test/pages.test.ts`. The page's own code was right and is not changed. No row in `TUNE-QUEUE.md` closes this item.

## What was wrong

The base still had it. The test only used Europe/London, the same zone as the test computer. With the zone ignored, the page's clock fell back to the computer's own and gave the same answers.

## The change

One moment is now also said for two far-off households: Auckland, "Yesterday at 22:05", and Los Angeles, "at 01:05". No machine can be in both zones, so ignoring the zone fails wherever the test runs. It covers the day as well as the time.

## Proof (PROVEN, vitest, computer set to Europe/London)

In `times.ts`, `timeZone` was taken out of the formatter in `clock`.

Before, old test with the broken code:

```
 Test Files  1 passed (1)
      Tests  19 passed (19)
```

After, new test with the same broken code:

```
   × times are the household's, summer and winter 5ms
AssertionError: expected [ 'Yesterday at 09:05', 'at 09:05' ] to deeply equal [ 'Yesterday at 22:05', 'at 01:05' ]
      Tests  1 failed | 18 passed (19)
```

New test with the code put back: `19 passed (19)`.

Three other slips, each tried alone against the new test. All failed it:

| Slip | Got |
|---|---|
| `sayWhen` works out the day in the machine's zone | "at 22:05", no "Yesterday" |
| `localDate` in `contract/src/primitives.ts` ignores the zone | the same |
| `clock` reuses the first zone's formatter for every zone | "at 09:05" for both |

With `TZ` set to UTC, Auckland and Los Angeles, the right code passes and the broken `clock` fails each time.

`npm run typecheck -- parent`: both ok. The patch applies to a fresh clone and gives the same files as mine.

## Risks and limits

- None to the running system: only a test changes.
- It tests the time functions, not that each part of the page hands them the household's zone. That is still left to `parent/test/browser.ts`, which is run by hand. I did not run it, as no page code changed.
- The London test in `contract/test/contract.test.ts` has the same blind spot when run alone. The full suite now catches that slip through this test, so I left it.

## Clashes

None found. The patch goes on cleanly after each of the others then saved that touch this file, tried one at a time: M2, P2, P17, RT2, RT5, RT16, RT20 and S2.
