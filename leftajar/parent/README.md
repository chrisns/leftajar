# The pages

Two pages, the same day on both. The parents' is a panel inside Home Assistant, in its colours, for a phone and for a desk. The child's opens from the sign on the laptop, and is part of the extension.

```sh
node parent/scripts/practice.ts     # both pages with a pretend household, on this machine only
node parent/test/browser.ts         # looking at pictures, in a real browser. Shots in parent/shots
node parent/test/control-browser.ts # time, asking and saying. Add part of a name to run only those
node parent/test/mended-browser.ts  # what people who tried to break it found. Add a letter to run only that one
node parent/test/with-server.ts     # the parents' page against the real server
```

## The parents' page

`src/element.ts` is `<leftajar-page>`, a custom element that Home Assistant opens at `/leftajar`. It gives it `hass`, `narrow` and `route`. It is not in a frame, so there is one address bar, one Back button and one login.

- **It has no login and no name of its own.** Every call goes down Home Assistant's own connection, as `leftajar/call`, and `home-assistant/leftajar/page.py` says which parent asks. The page never says who it is.
- **It hears of news,** from `leftajar/subscribe`, and then asks again. It also asks once a minute, for what only time changes.
- Everything goes when the login stops being a parent's, open sheets too.
- Colours, corners and the top bar come from Home Assistant's own names for them, in `src/panel.css`, so it follows any theme. `src/style.css` is shared with the child's page, and has only what is the same on both.
- Four tabs: **Now**, **Pictures**, **Limits**, **Laptops**. What cannot wait is at the top of all of them. `src/views.ts` draws them.
- All words from outside go through `html` in `src/html.ts`, which makes them safe.

The tests put it in a pretend Home Assistant, `test/pretend-home-assistant.ts`. The real one is in `home-assistant/test/`.

## The child's day

The extension shows it: `extension/src/day.ts` calls `startChildPage()` with the laptop's token, and the extension's build puts `src/style.css` in the package. So a change here reaches a child with the next release of the extension, and a parent when Home Assistant is given the new integration.

When home does not answer it shows `whenAway()` instead, which is what the laptop has not sent yet. `notice()` in `src/words.ts` is what the child is told, on this page and when the laptop joins.

## Time, asking and saying

`control.ts` adds a parent's jobs to the page, and `child-now.ts` the child's. The laptop hands over what it holds through `MyControls`: `extension/src/my-controls.ts` has the real one. It works with home out of reach.

- Nothing is called done before the laptop says so. Too old is never "waiting".
- After a lost reply nothing can be changed, only sent again under the same id.
- What was typed lives in the sheet, not only in the box: the page redraws each minute.
- Nothing a child half types is stored. A reason for more time outlives a closed sheet, not the page. All that is typed in "Ask for a site" goes when it shuts.
- What may be given or opened is asked of `rules/`, as the laptop does, so a button never offers what a laptop would refuse.
- A change to the limits is kept as a change, so it goes on top of what the other parent has just saved.
- The minutes come from `pot()` and what may be given back from `whatIsWrongWithCorrection()`. No second sum.
- No answer is filled in for a parent, and no page says what a computer makes of a stretch.

`test/control-household.ts` answers like a server, with the contract's sums. It is not the server, and passing there says nothing about it.

## What to look at

`look.ts` draws the rows, the same for a parent and a child. Nothing in this version reads the words in a picture or searches them, and the page says so.

## Rules

- Both pages take their words for a gap from `src/words.ts`. Every page left out gets the same ones, in a strip, in a break and inside a minute.
- Pictures are joined by page address and title, never because they look alike. Every one can be reached.
- **Keep this** and **Lock this away** are only on the parent's page. What is kept is shown to the child in the same words (`src/kept.ts`). For what is locked away the child gets one quiet line, and the parents the address, a line for as long as it is not pictured, and the steps in `src/care.ts`.
- Times are the household's, and "now" is the server's. The phone's clock is used only to count how long ago that was.
