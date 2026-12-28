# capture

The laptop side: a Chrome extension that takes one picture a minute while the laptop is in use, waits offline, and sends. **It has not run on a Chromebook.** In Chromium on a desktop computer it sends a whole invented evening to `../store` (see `../app`).

```
npm run check -- capture                 types and tests, with a stand-in for Chrome (seconds)
node capture/test/browser.ts [folder]     the built extension in real Chromium, with a local server (about 8 minutes)
node capture/build.ts                    builds capture/dist
```

## What happens each minute

1. Chrome's alarm fires once a minute, between 15 and 45 seconds in. The second is drawn by lot and changes every hour (`time.ts`). `worker.ts` runs one tick.
2. Not in use, or locked? Stop. In use means input in two minutes, sound, or a video on show, silent or popped out (`minute.ts`).
3. Each window on show is checked, pictured, then checked again (`check.ts`, `shoot.ts`). If anything moved, the picture is thrown away and tried once more.
4. The minute goes into the database (`shelf-db.ts`), then waiting minutes are sent, oldest first (`send.ts`). A copy goes only when `mayForget` allows it.

Chrome may stop the code at any moment. At worst that loses the minute in hand.

## Decisions worth knowing

- **Gaps.** A minute with no picture is not written down anywhere, on the laptop or off it. The reason exists only until that minute's work ends. A run of real failures is counted, never timed.
- **Near-identical pictures are marked, not dropped.** The mark is `nothingNew` in `shelf.ts`. It stays on the laptop, because the contract has no place for it, and every picture is sent.
- **When full** (3,000 pictures or 300 MB) the first to go are marked pictures, oldest first, then the oldest real ones. An earlier picture shows the same thing, and at least one an hour of an unchanged page is never marked. A dropped minute reads as "No picture this minute", like any other. Anything over 7 days old goes first.
- **Password boxes** count when on screen or within 200 pixels, in any visible frame, even when showing their letters. A box named or labelled "pass", "card number" and the like counts too, and so does one in a very small frame. So a site with a sign-in box always at the top is never pictured.
- **Frames.** A help site in any frame stops the picture. That has a cost, noted in `../SPEC.md`, and is on purpose. A bank stops it only if its frame may be visible. If a hidden bank frame sits beside a visible frame we cannot always tell which is which, so there is no picture.
- **When something fails.** If the check itself keeps failing, or Chrome refuses the picture, ten minutes in a row are reported once for that day, as "pictures were not working". Up to 14 such days wait to be sent.
- **When home is slow or away** the laptop waits longer each time before it asks again. One bad minute does not hold up the others.
- **The toolbar sign** asks the same check as the pictures. When unsure it says "on".
- **The toolbar page** shows the child the pictures still waiting.

## Page text: off by default

`page-text.ts` copies posted comments, replies and suggestions from Google Docs, Sheets and Slides. Set `copyPageText` to turn it on. The names it looks for were found in the code Google sends with a public Doc. **It has never read a real comment.** Tests use invented pages. An open chat always comes back as "unreadable", because how Google marks up a chat message was not found. Classroom, Gmail and other chat pages are not read.

## Not real, or not done

| Thing | State |
|---|---|
| Joined to the store | Tested by `npm run evening`, 61 minutes in Chromium. Calls are `POST {server}/api/{route}` with a bearer key |
| Setting up a laptop | None. `server` and `laptopKey` come from Chrome policy (`managed-schema.json`). With no settings, no pictures, and the sign says "not working" |
| Bank list | 37 UK sites in `private.ts`, written from memory. A parent should read it |
| Toolbar picture | None yet, only a word and a badge. The design wants an eye with a page |
| True whole-screen pictures | Not built |
| "In use" shared with the time clock | `inUse` is ready to share. The main prototype does not use it |
| Reading from a covered window, split view, desks, Android apps, sleep, lid, real lock screen | Not tried on ChromeOS |

A silent game played with a controller, with no video element, may count as not in use.

## Earlier experiments

`measure.mjs`, `pages.mjs`, `simulate.mjs`, `timing.mjs` and `probe/` are the studies behind `docs/topics/screens-capture.md`. They are not the capture code. The browser test borrows its drawn pages from `pages.mjs`.
