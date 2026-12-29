# The pages

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../../leftajar/README.md) has, against requests from other websites and against guessing passphrases.

Two pages, the same day on both. The parent's is for a phone, and the server sends it. The child's opens from the sign on the laptop, and is part of the extension.

```sh
node parent/scripts/build.ts        # writes parent/dist
node parent/scripts/practice.ts     # both pages with a pretend household, on this machine only
node parent/test/browser.ts         # looking at pictures, in a real browser. Shots in parent/shots
node parent/test/control-browser.ts # time, asking and saying. Add part of a name to run only those
node parent/test/mended-browser.ts  # what people who tried to break it found. Add a letter to run only that one
node parent/test/with-server.ts     # the built pages against the real server
```

## For the server

`parent/dist/pages.json` lists what to serve: `[{ path, file, headers }]`. Each file is whole, with its script and style inside. Send every header as written: the script is refused without its own. The pages call `/api` on the address they came from.

| Path | Page | Who may open it |
|---|---|---|
| `/` | Parent | Anyone. It holds nothing until `signIn` sets the cookie |

## The child's day

The extension shows it: `extension/src/day.ts` calls `startChildPage()` with the laptop's token, and the extension's build puts `src/style.css` in the package. So a change here reaches a child with the next release of the extension, and a parent with the next release of the server.

When home does not answer it shows `whenAway()` instead, which is what the laptop has not sent yet. `notice()` in `src/words.ts` is what the child is told, on this page and when the laptop joins.

## Time, asking and saying

`control.ts` adds a parent's jobs to the page, and `child-now.ts` the child's. The laptop hands over what it holds through `MyControls`: `extension/src/my-controls.ts` has the real one. It works with home out of reach.

- Nothing is called done before the laptop says so. Too old is never "waiting".
- After a lost reply nothing can be changed, only sent again under the same id.
- What was typed lives in the sheet, not only in the box: the page redraws each minute.
- Half-typed words of a child are kept for that child alone.
- What may be given or opened is asked of `rules/`, as the laptop does, so a button never offers what a laptop would refuse.
- A change to the limits is kept as a change, so it goes on top of what the other parent has just saved.
- The minutes come from `pot()` and what may be given back from `whatIsWrongWithCorrection()`. No second sum.
- No answer is filled in for a parent. A guess sits under the pictures.

`test/control-household.ts` answers like a server, with the contract's sums. It is not the server, and passing there says nothing about it.

## What to look at

`look.ts` draws the rows, every message and who searched, the same for a parent and a child. It always says how many pictures nobody has read. `sheets/words.ts` and `sheets/search.ts` are the two sheets. A child's own flag has no button yet: `raiseFlag` works on the server and nothing calls it.

## Rules

- Both pages take their words for a gap from `src/words.ts`. Every page left out gets the same ones, in a strip, in a break and inside a minute.
- Pictures are joined by page address and title, never because they look alike. Every one can be reached.
- **Keep this** and **Lock this away** are only on the parent's page. What is kept is shown to the child in the same words (`src/kept.ts`). For what is locked away the child gets one quiet line, and the parents the address, a line for as long as it is not pictured, and the steps in `src/care.ts`.
- Times are the household's, and "now" is the server's. The phone's clock is used only to count how long ago that was.
