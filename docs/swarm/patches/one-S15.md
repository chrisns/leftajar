# S15. Opening a small picture is never seen in the record

22 December 2026. **Status: built, tests only.** Base: the frozen 0.1 tree. Patch: `one-S15.patch`, put in with `patch -p1`. The base did not have it, and no row in the tuning queue closes it (B4 there asks how looks at a strip should be worded, which is a parent's choice). Everything below is PROVEN by running unless marked.

## What was wrong

The server writes down who opened each picture before it hands the picture over. For a small picture nothing tested that: the only small request in the record test was a 404. Nothing tested either size when the line cannot be written.

The product code is right today. It has not been changed.

## What changed

One new test in `server/test/access.test.ts`:

1. A parent and the child each open a real small picture, get the right bytes, and the record holds exactly one "opened-small" line for each.
2. The database is then made to refuse new lines in the record. Both people ask for the small and the full picture. All four get a plain 500 error and no picture, and the server reports the fault each time.

## Proof

Three breaks in `openPicture`, `server/src/handlers.ts`, one at a time. Each time the 11 older tests still passed, which is the fault, and only the new test failed (`1 failed | 11 passed (12)`).

| Break | What the new test said |
|---|---|
| Small written as "opened-full" | `- "opened-small"` `+ "opened-full"` |
| Small not written at all | `expected [] to deeply equal [ ...(2) ]` |
| A failed write is swallowed and the picture goes anyway | `small: expected 200 to be 500` |

Code put back, checked the same as the base with `cmp`:

    all of server/test     Test Files  5 passed (5), Tests  41 passed (41)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

The patch goes on to a fresh clone and gives the same file.

## Risks

- None to the product: tests only. The new test takes about half a second.
- It proves "no line, no picture". It does not prove the exact order of the line and the bytes when both succeed: a change that wrote the line a moment late, but still failed the request when the write failed, would pass.

## What it may clash with

- `one-S6.patch` (same test file, and the record code), `one-S2.patch` (same `handlers.ts`) and `one-S5.patch` (picture files): each was put in first, then this one. It went on cleanly and `access.test.ts` passed each time (14, 12 and 12 tests).
- S6 has a like test for opening a day. This one is for pictures, so both are wanted.
- If B4 is decided as "looked at Tuesday's strip", the "opened-small" lines here must change with it.
