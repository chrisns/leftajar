# P15. No test keeps a picture open across a refresh

**Built.** Patch: `one-P15.patch`. Apply in `leftajar/` with `patch -p1`. One file: `parent/test/browser.ts`, 22 lines added. Tests only: nothing to release. No row in `TUNE-QUEUE.md` closes this item.

## What was wrong

The base still had it. The page asks home for news every minute, even with a picture open. The product code keeps the picture as it was, but nothing checked that. PROVEN: with the viewer changed to jump to the newest picture each minute, all 30 old checks said ok and the run ended "All passed".

## The new check

It runs twice, on the parent's page and the child's, because each has its own refresh code. Open 16:12, choose the poster window, make it bigger, scroll. Let 61 seconds pass on the page's clock while two minutes arrive: 16:42, and a late one from 15:50. When the page behind shows 16:42, the time, window, size and scroll must be exactly as before.

The late 15:50 is beyond the queue's wording. It moves 16:12 along by one, so it also catches a viewer that remembers "picture number 40" instead of the minute.

## Proof (PROVEN, headless Chromium)

`viewer.ts` was broken six ways, one at a time, then put back. Both halves of the check failed each time.

| Break | What the check saw instead (parent and child alike) |
| --- | --- |
| Jumps to the newest | `time: '16:42'`, no window, `wide: 1366`, scroll 0, 0 |
| Keeps the number, not the minute | `time: '16:11'`, no window, `wide: 1366`, scroll 0, 0 |
| Forgets the window | `time: '16:12'`, `wide: 195`, scroll 0, 0 |
| Forgets the zoom | `time: '16:12'`, `wide: 390`, scroll 0, 0 |
| Scrolls to the start | time and size right, scroll 0, 0 |
| Draws the picture afresh | time and size right, scroll 0, 0 |

Expected each time: `16:12`, `Volcano poster - Google Docs`, `wide: 683`, scroll 120, 90.

The code as it is:

```
ok    a minute later: new pictures, same place
ok    a minute later: an open picture stays as it was: parent
ok    a minute later: an open picture stays as it was: child
...
All passed

parent/tsconfig.json: ok
parent/tsconfig.tools.json: ok
pages.test.ts: Tests  19 passed (19)
```

The whole of `browser.ts` was run: 32 checks. The patch applies to a fresh clone and gives the same file as mine. `viewer.ts` in the clone matches the base again.

## Risks

- None to anyone using it: no product code changes.
- `browser.ts` is still run by hand, not by `npm test`. The check only helps when someone runs it.
- Not covered: the picture that is open being deleted at home while it is on screen.

## Clashes

- The patch applies on top of each of the other 19 `one-` patches that touch `browser.ts` or `viewer.ts` and had been saved (one at a time, dry run). I did not run the merged tests.
- **P3 and P5** change how the page refreshes an open picture. Run `browser.ts` after merging either: this check guards what they touch.
- **0.2:** `leftajar-next/trial/parent/src/viewer.ts` is the same as the base, and its `browser.ts` has no such check (READ, not run). Carry this one across. I did not change it.
