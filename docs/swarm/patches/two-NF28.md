# NF28: readPictures had no user

**Status:** built. The base still had it.

## What was wrong

`find/src/ocr.ts` exported `readPictures`. Only its own test called it. The server has its own loop (`keepReading` in `server/src/control/reading.ts`), which copes with a missing picture. `readPictures` did not: one picture that would not load ended the whole run.

## What changed

- Deleted the function and its doc comment.
- README: removed "and `readPictures`" from the `.../ocr` row.
- Test: the bad picture check now calls `reader.read()` directly, then reads a good picture with the same reader. Removed the import that became unused.

`core.readPictures` in `server/` shares the name but is a different thing. Not touched.

## Proof

Before, a throwaway probe (stand-in reader, first picture throws on load):

```
rejected: no such picture
marked or read: []
```

Before the change, `find/test/ocr.test.ts`: `Tests  4 passed (4)`.

A deletion has no honest failing test first. So I broke the reader (`read` always returns `state: 'read'`), ran the rewritten test with the real tesseract, then put the line back:

```
× a broken picture is marked, and the reader still reads the next
AssertionError: expected { state: 'read', lines: [] } to deeply equal { state: 'could-not-read' }
Tests  1 failed | 3 passed (4)
```

After:

```
find/tsconfig.json: ok
find/tsconfig.tools.json: ok
Test Files  4 passed (4)
     Tests  48 passed (48)
```

`grep -rn readPictures find` finds nothing. The patch applies to a fresh clone of the base and gives the same tree.

## Risks

None found. Nothing that runs imported it. All PROVEN on a desktop computer only.

## Clashes

- **two-NF9.patch:** applied first, this patch's one hunk in `find/src/ocr.ts` fails (the neighbouring lines move). Fix by hand: delete `readPictures` and its comment. The other files patch.
- two-NF15 and two-TS1 also change `find/src/ocr.ts`: this patch still applies after either one (dry run).
- NF30 (`find/` is a second copy): whichever copy is kept should not bring the function back.
