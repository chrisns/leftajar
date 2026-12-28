# T12.6. No insult at the top of the child's own page

Built 23 December 2026 against `factory/two/base` (which has 0.3 in it). Patch: `two-T12_6.patch`, applies to a fresh clone with `patch -p1` (checked). Closes no FIX-QUEUE item.

## What was wrong

"To look at" and "Every message" sat above the child's pictures, always open. A child opening their day met "your part is rubbish, go away" first.

## What changed

- `parent/src/child-page.ts`: the list is under the pictures and "What the gaps mean", shut, as "Messages, and what your grown-ups look at first". Above it: "This list can have unkind words in it. You can open it with a grown-up." Both appear only when there is a list. Nothing is left out of it.
- `parent/src/html.ts`: a refresh no longer shuts an opened panel. Without this the list closed every minute. It is the same line as `tune/12.md` Change 1 and `two-RT10`, and it also stops "What the gaps mean" closing (half of P8).
- `parent/src/look.ts`: not in the row. "They are in the pictures below" became false for the child, so their page now says "above". Parents still read "below".
- `parent/src/style.css`: the list keeps its old text size inside the panel.
- Tests: `parent/test/control-browser.ts`, new `parent/test/look.test.ts`, and one click in `proof/scripts/evening.ts`.

## Proof (PROVEN in Playwright Chromium on a desktop computer, not on a Chromebook)

Before, new browser check on the old page:

```
ok    messages come first, whole and with who wrote them, and what was not read is said
FAIL  the child is shown the same messages and rows
      locator.waitFor: Timeout 6000ms exceeded.
        - waiting for getByText('Messages, and what your grown-ups look at first') to be visible
1 failed.
```

Before, new "above" test with the old words:

```
AssertionError: expected '<section class="look" ...' to contain 'They are in the pictures above.'
Tests  1 failed (1)
```

After:

```
vitest run parent/test find/test:  Test Files 9 passed (9), Tests 95 passed (95)
npm run typecheck:                 all 15 ok
node parent/test/control-browser.ts: Every job done.
node parent/test/browser.ts:         All passed
```

Screenshot `parent/shots/child-messages.png` in the clone (list opened) was looked at.

Broken on purpose, one at a time, then restored:

```
html.ts line taken out:   FAIL  the child is shown the same messages and rows / it shut while being read
panel drawn already open: FAIL  the child is shown the same messages and rows / an insult is showing before it was asked for
restored:                 ok    the child is shown the same messages and rows
```

The "list is above the pictures" assertion has not been seen to fail. A comment in `look.ts` was reworded after these runs.

## Not run

`proof/scripts/evening.ts` (the whole evening with a real extension) and `extension/scripts/browser.ts`. The added click in evening.ts is untested.

## Risks

- A child who never opens the panel does not see the list, including "searched for" lines. They are one press away, under a plain title.
- A child who opens the picture of the document still sees the comment. Hiding that would be dishonest.
- T12.2 is named as coming first. It is not in this base and this patch does not need it.
- "You can open it with a grown-up" is advice, not a lock.

## Clashes (dry run, each patch on top of this one)

- `late-T12_2`: one hunk of `child-page.ts` (both add a line at the top of `drawPage`). Keep both. Its other refusals are because it was built on another base.
- `two-RT10`: its `html.ts` hunk is already here, skip it. One hunk of `look.ts`: keep its `drawRows` line and the "above or below" line.
- `two-RT13`: one hunk of `child-page.ts`. Keep both: `time?.looked()` after `drawDay`, the list under `drawKey()`.
- The other `two-` patches touching these files showed no refused hunk. Not tested together.
