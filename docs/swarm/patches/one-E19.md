# E19. Clicking the sign is never tested

22 December 2026. Base: the base. Patch: `one-E19.patch` (from the top of the 0.1 tree, `patch -p1`). Tests only. No row in TUNE-QUEUE closes this item, and the base did not have it.

## What was wrong

The sign is the button in Chrome's toolbar, and the child's way in. `fake-chrome.ts` had `onClicked`, but no test ever fired it. The whole click could be deleted and all tests passed. The product code is right, so it is not changed.

## The change

- **One new test** in `extension/test/worker.test.ts`. It looks at the page in front of the child, not only at which pages are open.

| Click | Opens |
|---|---|
| Before joining | `setup.html` |
| Again, from another window | The same tab, brought to the front |
| After joining | `day.html` |
| Again, from another window, the worker stopped | The same tab, brought to the front |
| Removed on the server (refused) | `setup.html` |

- **The fake Chrome is more honest.** `tabs.update` did nothing, and a new tab opened behind the others. Now both turn to the tab, as real Chrome does. `windows.update` brings a window forward only when asked to.

## Proof: `worker.ts` broken, one way at a time

Each time the new test failed, at the click it should. `worker.ts` was then put back and is the same as the base.

| Broken | Result, all of `worker.test.ts` |
|---|---|
| Click does nothing | 1 failed, 29 passed |
| Always `setup.html` | 1 failed, 29 passed |
| Always `day.html` | 2 failed, 28 passed (the install test sees it too) |
| Refused is ignored | 1 failed, 29 passed |
| Never reuses a tab | 1 failed, 29 passed |
| Finds the tab, does not turn to it | 1 failed, 29 passed |
| Does not bring the window forward | 1 failed, 29 passed |
| Listens only after start-up, so a click that wakes the worker is lost | 1 failed, 29 passed |

With the click deleted:

```
× opens the right page when the sign is clicked, and goes back to one already open
-   "front": "chrome-extension://fake/setup.html",
-   "ours": [ "chrome-extension://fake/setup.html" ],
+   "front": "https://docs.google.com/document/d/castles/edit",
+   "ours": [],
Tests  1 failed | 29 passed (30)
```

## Proof: put back, in a fresh clone with the patch

```
Test Files  5 passed (5)
     Tests  73 passed (73)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
```

## Real browser, once (not in the patch)

PROVEN in Chromium 151, headless, with the built extension. The click event was sent from inside the worker, because the toolbar cannot be reached there.

```
click, not joined   setup.html active, the same tab as at install
click, joined       day.html active, new tab
click again         day.html active, the same tab
click, refused      setup.html active, new tab
```

Not proven: a real finger on the real button on a Chromebook, or bringing a second window forward in a real browser. TEST-PLAN V24 clicks the sign on the VM, joined and removed.

## Risks

None to the product. A later test that expects a new tab to open behind the others would need changing. None does today.

## May clash with

- Applied after each of the 20 other patches that touch these two test files today, one at a time (E6, E10 to E12, E14, E17, E20, M1, RT11, RT14, RT16 to RT18, RT21 to RT24, T5_1, TU1, TU5): no rejects. The tests were not run in those mixes.
- E10 and M1 change the line just after `tabs.update` in `fake-chrome.ts`. `patch` copes; strict `git apply` may not. Keep both lines.
- An item that changes which page the sign opens must change this test too.
