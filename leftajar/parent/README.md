# The pages

Two pages, the same day on both. The parent's is for a phone, and the server sends it. The child's opens from the sign on the laptop, and is part of the extension.

```sh
node parent/scripts/build.ts        # writes parent/dist
node parent/scripts/practice.ts     # both pages with a pretend household, on this machine only
node parent/test/browser.ts         # every job in a real browser, pictures of it in parent/shots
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

## Rules

- Both pages take their words for a gap from `src/words.ts`. Every page left out gets the same ones, in a strip, in a break and inside a minute.
- Pictures are joined by page address and title, never because they look alike. Every one can be reached.
- **Keep this** and **Lock this away** are only on the parent's page. What is kept is shown to the child in the same words (`src/kept.ts`). For what is locked away the child gets one quiet line, and the parents the address, a line for as long as it is not pictured, and the steps in `src/care.ts`.
- Times are the household's, and "now" is the server's. The phone's clock is used only to count how long ago that was.
