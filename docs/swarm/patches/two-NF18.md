# NF18: comments in the side panel are now tried

## What was wrong
The base still had it. `find/src/in-docs.ts` knows nine class names for the side panel, and no invented page used any of
them. Each of the nine was taken out in turn and `find/scripts/browser.ts` still said `0 failed` every time.
Tests only: `in-docs.ts` is unchanged.

## What was added
- `find/test/docs-pages.ts`: three invented pages, added at the end of the file. `panel-open`, `panel-no-name` and
  `margin-and-panel`. Panel elements carry only panel class names, so a margin name cannot cover for a lost one.
- `find/scripts/browser.ts`: three checks, each comparing the whole `comments` answer (kind, name, time, words, cut short).

## Proof (Chromium 151)
One run per name removed from `in-docs.ts`, with the base tests and then the new ones.

| Name removed (`.docos-`) | Base tests | New checks that fail |
|---|---|---|
| streamdocoview | 0 failed | 3 |
| streamreplyview | 0 failed | 3 |
| streamrootreplyview | 0 failed | 1 (no-name) |
| streamreplyview-body | 0 failed | 3 |
| streamdocoview-body | 0 failed | 1 (panel-open) |
| streamreplyview-author | 0 failed | 3 |
| streamdocoview-author | 0 failed | 1 (panel-open) |
| streamreplyview-timestamp | 0 failed | 3 |
| streamdocoview-timestamp | 0 failed | 1 (panel-open) |

For example, without `.docos-streamrootreplyview`, a post with no name was given the next person's:

    FAIL  a panel post with no name is not given the next one's: {"state":"read","messages":[{"kind":"comment","author":"Kit Example",...

Code put back:

    PASS  comments and replies in the side panel, with names and times
    PASS  a panel post with no name is not given the next one's
    PASS  a thread in the margin and the side panel is listed once
    Chromium 151.0.7922.34, 0 failed

Type check: `find/tsconfig.json: ok`, `find/tsconfig.tools.json: ok`. `vitest run find/test`: 4 files, 48 tests passed.
The patch applies to a fresh clone and gives the same `find/` as the work copy.

## Risks and limits
- NOT TRIED on a real signed-in document. The panel markup is invented: where each name sits in a real panel is a GUESS.
  These tests hold our reading of the names still. They do not show Google uses them that way.
- `.docos-streamrootreplyview` only matters when the first post lacks a name or time (or something named sits above it).
  Otherwise the fall back to the whole thread finds the same words, name and time.
- Removing the whole `threads` or `body` margin names was not part of this item and was not tried.

## Clashes
NF5: none found. Base, then NF5, then NF18 applies with `patch -p1`, and the browser script said `0 failed`. NF18's
margin-and-panel check passes with and without NF5. NF19 and others that edit `find/scripts/browser.ts` or append to
`docs-pages.ts` may need their hunks placed by hand.
