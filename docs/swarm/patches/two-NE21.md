# NE21: the two recoveries from a clock put back are now proven

Tests only. No product code changed. The base did not have it. (T3.1 is about pictures, a different clock fault.)

## What was wrong

`counting.test.ts` drove each look by hand (`laptop.look()`), so it passed with the alarm repair removed, or with the page never sending its 20 second "here".

## The change

- `extension/test/enforce/counting.test.ts`: the clock is put back an hour, then no alarm fires and only "here" from the page in use arrives. After one "here" the `enforce` alarm must be due within a minute. After ten minutes the count and the corrected time must be right.
- `extension/test/enforce/page-here.test.ts` (new): runs the real `page/main.ts` with a stubbed page. A page that uses time sends "here" every 20 seconds, before and after the clock is moved. A page that uses no time sends only "hello".

The second agent changed one line: each page test now starts as a new page. Before, the second test took over the page left by the first (`leftajarPage` stays on the global object), so it was not testing a fresh page.

## Proof

Each recovery was broken in turn and the code then put back. "Old" is the base `counting.test.ts` plus `mended.test.ts`.

| Break | New tests | Old tests |
|---|---|---|
| none | 16 passed | |
| alarm repair removed | 1 failed: `expected 3610000 to be less than or equal to 60000` | **47 passed** |
| worker does nothing on "here" | 1 failed: same, and `{ fun: 600 }` for `{ fun: 1200 }` | 5 failed |
| "here": only `lookSoon` removed | 1 failed: same | 3 failed |
| alarm repair forgets the clock offset | 1 failed: same as the first | **47 passed** |
| page paces the 20 s by the wall clock | 1 failed: `expected [] to deeply equal [ 'here', 'here', 'here' ]` | **47 passed** |
| a page that uses no time speaks too | 1 failed: 7 messages for 1 | **47 passed** |
| page never sends the 20 s message | 1 failed: `expected [ 'hello' ]` | **47 passed** |
| 20 s became 60 s | 1 failed: `expected [ 'hello', 'here' ]` | **47 passed** |

With the code as it is:

```
 Test Files  12 passed (12)
      Tests  147 passed (147)      (all extension tests)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
```

The patch applies to a fresh clone of the base and gives the same tree as the work clone. All breaks but "only `lookSoon` removed" were run again by the second agent on a fresh clone.

Joined one at a time, on top of each of the 32 other patches that touched the page script, the limits worker, its messages, or these tests and their fakes on 23 December: applies cleanly and both files pass every time (NE2, 3, 5, 7 to 13, 26, 27; NP13; RT2, 3, 6, 7, 11, 20, 21, 23; T2_1, 13_2, 15_1, 16_1, 16_2, 17_2, 17_3, 20_2; TU1, 2, 3). Not tried all together.

## Risks and limits

- A fake Chrome. It does not prove what real Chrome does with alarms after the clock moves (must-fix 1; TEST-PLAN M5.1 is the measure).
- `page-here.test.ts` stubs only what `page/main.ts` touches while loading. If that file starts to touch more of the page, add to the stub.

## May clash with

Any patch that edits the test "the clock put back an hour gains nothing" (now renamed) or adds a file called `page-here.test.ts`. None of the 32 above does.
