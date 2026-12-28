# NF19: "It opens no panel" is now proven (tests only)

## What was wrong

find/README.md says copying "opens no panel, unfolds no reply". The buttons on the made-up pages (find/test/docs-pages.ts) did nothing
when clicked, so a copier that pressed them still passed find/scripts/browser.ts. The product code (find/src/in-docs.ts) is right
today and is not changed.

## Change

- docs-pages.ts: the Comments button and "Show 3 replies" mark the page on pointerdown, mousedown or click.
- browser.ts: reads the mark straight after every copy and fails if any button was pressed. It then presses each button itself, so
  the check cannot pass just because the handlers are dead.

## Proof

The copier was broken on purpose two ways (one line at the end of readDocs: click the Comments button, or click "Show 3 replies").
Old and new tests were each run against both, then the unbroken copier. Real output, filtered to the relevant lines:

```
== new-comments
PASS  a shut panel is shut
PASS  folded replies are cut short, and left folded
FAIL  no button was pressed, so no panel opened and no reply unfolded: ["Comments","Comments","Comments","Comments","Comments","Comments","Comments"]
PASS  a press on .docos-commentsbutton would have shown
PASS  a press on .docos-showrepliesbutton-container would have shown
Chromium 151.0.7922.34, 1 failed
EXIT 1
== new-replies
PASS  a shut panel is shut
PASS  folded replies are cut short, and left folded
FAIL  no button was pressed, so no panel opened and no reply unfolded: ["Show 3 replies"]
PASS  a press on .docos-commentsbutton would have shown
PASS  a press on .docos-showrepliesbutton-container would have shown
Chromium 151.0.7922.34, 1 failed
EXIT 1
== old-comments
PASS  a shut panel is shut
PASS  folded replies are cut short, and left folded
Chromium 151.0.7922.34, 0 failed
EXIT 0
== old-replies
PASS  a shut panel is shut
PASS  folded replies are cut short, and left folded
Chromium 151.0.7922.34, 0 failed
EXIT 0
== after
PASS  a shut panel is shut
PASS  folded replies are cut short, and left folded
PASS  no button was pressed, so no panel opened and no reply unfolded
PASS  a press on .docos-commentsbutton would have shown
PASS  a press on .docos-showrepliesbutton-container would have shown
Chromium 151.0.7922.34, 0 failed
EXIT 0
```

So the old test passed both broken copiers (0 failed), the new one fails each for the right reason, and passes the real one.
After the last run, find/src and find/test/fixtures are the same as the base.

Also on the final files, run here: `npm run typecheck -- find` (both configs ok) and
`npx vitest run find --maxWorkers=1` (4 files, 48 tests passed). The patch applies to a fresh clone.

## Limits and risks

- Proves no press by pointerdown, mousedown or click on those two buttons only. It would not catch a keyboard shortcut, mouseup
  alone, or a press on something else.
- The drawn documents (test/fixtures/document.html) still have an inert button. Left alone: it feeds copied.json and the measures.
- There is no chat button on the made-up pages, so "opens no chat" rests on the same code reading as before.
- browser.ts is not part of `npm test`: it runs only when somebody runs it.

## May clash with

two-NF5, two-NF17 and two-NF18 also touch these files. This patch dry-ran cleanly on top of each of them singly
(`patch -p1`). Not tried with all three together, and the combined tests were not run.
