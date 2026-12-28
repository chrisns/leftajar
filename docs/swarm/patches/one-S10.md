# S10. "Leaves no trace" of a help site could not fail

22 December 2026. **Status: built, tests only.** Base: the frozen 0.1 tree. Patch: `one-S10.patch`, put in with `patch -p1`. The base did not have it, and no row in the tuning queue covers it. Everything below is PROVEN by running unless marked.

## What was wrong

When a minute holds a help site and an ordinary page, the server must keep only "a window was here, not pictured". The test looked for the address in the disk's raw bytes and in the reply. The kept row is sealed (encrypted), so the disk search could never see inside it, and the reply drops extra fields. The server could have kept the address, title and picture, and the test would still have passed.

The product code is right today. It has not been changed.

## What changed

One existing test in `server/test/pictures.test.ts`. It now also opens every kept minute with the key and expects exactly one. That minute must be the ordinary page plus `{ pictured: false, source }` for the help site, and nothing else. By reading, not run, it should also catch a trace left elsewhere in the minute, or a kept row for the minute that was only a help site.

## Proof

The break, in `server/src/minutes.ts` line 23 (since put back, checked the same as the base):

    - ? { pictured: false as const, source: w.source } : w
    + ? { ...w, pictured: false as const } : w

Old test, code broken. It passes, which is the fault:

    Test Files  1 passed (1)
         Tests  11 passed (11)

New test, code broken. It fails for the right reason (long picture text cut here):

    × the server refuses private pages again, says all is well, and leaves no trace of them
    AssertionError: expected [ { …(4) } ] to deeply equal [ { …(4) } ]
    +         "page": {
    +           "title": "Someone to talk to",
    +           "url": "https://www.childline.org.uk/get-support",
    +         },
    +         "picture": {
    +           "full": "/9j/4EhFTFBTSVRF...
    Tests  1 failed | 10 passed (11)

New test, code put back:

    pictures.test.ts       Tests  11 passed (11)
    all of server/         Test Files  5 passed (5), Tests  40 passed (40)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

The patch goes on to a fresh clone and gives the same file.

## Risks

- None to the product: tests only.
- The test names every field of a kept minute. Anybody who adds a field must add it here too. That is meant: each new field should be looked at for traces of a help site.
- It checks what this server keeps. It does not check the laptop's own store.

## What it may clash with

- **`one-S5.patch`: one piece of three is refused, the imports.** S5 already adds the `all, openDatabase` line. Keep that line once and add these two under it:

      import { aboutMinute } from '../src/minutes.ts';
      import { createSeal } from '../src/seal.ts';

  Done that way with both in: 13 tests passed and the server type check is ok.
- `one-C2.patch` (same test file) and `one-S7.patch` (`db.ts`): with either put in first, this one still goes on. The tests were not run on those two mixes.
- S11 and any other item for `pictures.test.ts` may touch the same import lines.
- `leftajar-next/trial` has the same test with the same hole (READ, not changed or run). It needs the same lines.
