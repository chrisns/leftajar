# T21.1: "Homework sites never use fun time"

## What was wrong
The screens promised that homework never uses fun time and still works. With "For school" set to **Uses fun time**, work on a site on no list that the child has marked "For school" does use fun time, and is shut when it runs out. The cover then said the opposite. The parent page's "Homework and other sites" line was already right.

The base did not have the fix. No FIX-QUEUE row is closed by this one.

## Change
Ten lines of words in six files, plus one new test file (`parent/test/homework-sites.test.ts`). No behaviour changes.

| File | Lines |
|---|---|
| `extension/src/enforce/cover-words.ts` | 4 (used up, fun closed, stopped, fault) |
| `parent/src/child-now.ts`, `sheets/give.ts`, `words.ts` | 1 each |
| `extension/src/enforce/our-page.ts` | 2, **beyond the judge's seven**: the "not answering" and "page is broken" lines made the same promise |
| `parent/src/sheets/stop.ts` | 1, **beyond the seven**: "Homework and help stay open" is now "Homework sites and help stay open" |

In `words.ts` only the homework sentence changed. The judge's table also rewrites "It does not count or note help pages"; that is left for T21.2.

## Proof before
`vitest run parent/test/homework-sites.test.ts` on the unchanged source: the wording test failed, listing 10 lines, for example

```
+ "extension/src/enforce/cover-words.ts: 'no-time-left': [..., 'Homework still works, and never uses fun time.', 'time'],",
+ "parent/src/sheets/give.ts: <p class=\"soft\">Only for today. Homework never uses it.</p>",
+ "parent/src/sheets/stop.ts: <p class=\"soft\">Homework and help stay open. ...",
```

(The other test in the file also failed then, because I had called `decide` wrongly. That was a fault in the test, fixed afterwards. It shows present rule behaviour, so it passes with or without the word changes.)

## Proof after
```
Test Files  1 passed (1)
     Tests  2 passed (2)
```
`npm run typecheck`: every project "ok".

`vitest run extension parent contract server`: 339 passed, 1 failed, 34 files. The one failure was my mistaken `decide` call above; it was fixed and that file and the type check were run again. The whole set was not run a second time.

The patch applies to a fresh clone of the base and gives the same tree.

## Not done, and risks
- The browser scripts were not run. A search of the test and script folders found none quoting the changed sentences.
- Longer sentences on the cover and strip have not been looked at on screen.
- No child or parent has read the new words.
- The wording test catches only these phrasings. A new way of over-promising would pass it.
- "Homework at any time" and similar lines about laptop hours were left alone.

## May clash with
These patches touch the same files, so expect hand joins. Apply this one late, or redo it by hand (add "sites" wherever the new test points):
- `cover-words.ts`: two-RT3, RT13, RT20, RT24, T13_2
- `our-page.ts`: two-NE8, NP13, RT3, RT7, RT20, T13_2, T20_2
- `child-now.ts`: two-NE5, NP2, RT13, T13_2, TU3
- `give.ts`: two-NP4, NP12, T14_2, T15_1
- `stop.ts`: two-RT6, RT24, T16_1
- `words.ts`: late-KEEP, T13_1, T14_1, ZOOM, one-RT23, two-NP15, RT20, T13_2

T21.2 should build on this: its guard test can take over from this one.
