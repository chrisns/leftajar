# T12.2. Friends' words and the Childline button on the first screen

23 December 2026. Built against `factory/late/base`, then checked and corrected by a second agent. Closes no FIX-QUEUE item (P8 was already in the base).

## What was wrong

- The top of My pictures did not say that the pictures show what friends type. That was only in the list at the foot.
- "Go to Childline" was at the foot: it ended 1,514 down in a window 680 high.
- The greeting said "These are the same ones", which is untrue while home is away.

## What changed (3 files)

- `parent/src/child-page.ts`: the greeting names friends' words. "Your grown-ups can see the pictures. So can you." has its own line, and the wording while home is away is unchanged. Childline, its button and the search and History line sit under that, once only, whether or not a day has loaded. "A gap does not mean you did anything wrong" moved from the list to under the strips. An empty today says "This page is never pictured. Open another page for two minutes, then come back."
- `parent/src/day.ts`: `data-key="gaps"` on the gaps panel, as the row asks.
- `parent/test/browser.ts`: checks for the above.

Where `spec/9.md` and `tune/12.md` differ, `spec/9.md` was used (rows F4, H1 and the line "beside it").

## What the second agent corrected

- **The button jumped.** While home is away the greeting was one line longer, so Childline moved 23 pixels as home went or came back, and a press at that moment was lost (PROVEN with a held mouse button). The changing sentence now has its own line, so on a laptop the button stays put. A new check fails without this. Cost: the button ends 29 pixels lower.
- **The "nothing yet" test was too weak.** Yesterday had pictures in it, so the test passed even without the "only today" condition. Yesterday now has gaps only, and the test fails without the condition.
- One pointless assertion taken out of "the day comes late".

## Proof (PROVEN in Playwright Chromium on a desktop computer, not on a Chromebook)

New checks, old code: "the child's page", "the child's page when home is out of reach" and "a day with nothing yet" all fail. Childline ends at 1514.

New code, fresh clone of the base, window 1366 by 680, including the 28 pixel practice banner:

| | Childline ends at | First picture ends at |
|---|---|---|
| Home there | 217 | 504 |
| Home away | 217 | 598 |

- `node parent/test/browser.ts`: all passed.
- `npm run typecheck`: all 11 ok. `vitest run parent/test extension/test/setup.test.ts`: 39 passed.
- `node parent/test/with-server.ts` and `node extension/scripts/browser.ts`: all passed. The second is the real extension.
- Windows the size a 1366 by 680 one becomes at 125% and 150% zoom: the button is in view in both. The first picture is in view at 125% (504 of 544) but not at 150% (504 of 453).

## Two older tests changed

- "The day comes late" put focus on the Childline link in the list. That has moved, so for the child it now checks that the list is the same element. It still fails if the list loses its `data-key`.
- "Home goes and comes back" scrolled to 300 so that the alarm was off the top. The header is taller, so it now scrolls to the strip. With the alarm on screen the same test also fails on the old page (PROVEN), so the lost tap there is an old fault, not a new one.

## Risks

- The `data-key` on the gaps panel changes nothing that any test can see: all pass without it. It follows the rule in `html.ts` and is harmless.
- On a phone-width window the away wording still wraps to one more line, so there the button moves 23 pixels. A child's laptop is not that narrow.
- On first opening, before home has answered, the greeting says the grown-ups can see the pictures, even if home is away. As before.
- Nothing tests that the "nothing yet" line stays away while home is out of reach. By reading, `!away` does that.
- The list still says "all of them" and "It does not look at you", which `spec/9.md` calls untrue. That is T13's.

## Clashes (dry run, each patch on top of this one)

- `late-KEEP.patch`: one hunk of `child-page.ts`. Both add something just before `drawKey()`; keep both.
- `late-T10_1.patch`: one hunk of `parent/test/browser.ts`.
- The other `late-` patches present at the time go on cleanly.
- A 0.2 or 0.3 tree (`leftajar-next/trial`) needs the same edit by hand, with the time card. Only the Childline button must then be on the first screen.
