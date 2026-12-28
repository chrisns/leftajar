# Enforce

> **Warning: unfinished. Do not use this with a real child, and do not put it on the internet.** It lacks protections that [0.1](../../leftajar/README.md) has, against requests from other websites and against guessing passphrases. Some tests of these parts fail: see [the README one level up](../README.md).

The extension's second worker. It counts, warns, shuts and asks. `rules/` decides, `control/` is home, and this makes Chrome do it. Start at `review()` in `src/worker.ts`: every event ends there, and it can run at any moment.

| | |
|---|---|
| `npx vitest run enforce` | Against a hand-written Chrome, with the real rules and the real server |
| `node scripts/browser.ts --keep shots` | Six minutes in Playwright's Chromium, with a WebRTC stream standing in for a streamed game |
| `node scripts/build.ts` | 0.1's extension with this beside it, in `dist/`. To try by hand, never for release |

## What still holds when a part has died

| Dead | Then |
|---|---|
| Home, or the way to it | Everything works from saved rules and counts. Nothing new arrives |
| Our worker, mid-game | The page has its own deadline. It asks once more, hears nothing, and shuts |
| Our worker, and a new fun page | `mark.js`, put there by Chrome, says "not homework". No answer in ten seconds: it shuts |
| Our worker, after a restart | Chrome's own saved list (the floor) shuts all fun. Homework, search, sign-in and help open |
| The rules engine, or saved rules that cannot be read | Homework and help open, by the lists alone. Fun shuts by the deadline it had |
| Rules never received | Nothing is stopped, counted or said |

## How a page is shut

1. **The list in Chrome** (`src/network.ts`) sends a new page to `not-open.html`. A saved floor shuts fun, and session rules over it say what is open now.
2. **The check of every tab** catches what the list cannot see: moves inside a page, odd spellings, `data:` and blank tabs.
3. **The page's own script** (`src/page/`) draws the cover. The page underneath is not changed.

A page is left only if it was never open, or if the parents listed it as `just-play` and nobody has typed in it. Everything else is covered and kept. **So a game that is not on the parents' list is covered, not left, and may still be playable.** Put games on the list.

## Odd addresses

`/bitesize/..%2Fgames` may be `/games` to a server. Both readings are judged and the stricter wins. It works the other way too: `/%73horts` is `/shorts`.

## Privacy

- No script of ours is put in a help page, and it is never counted, saved or sent.
- "Is there half-typed work?" is answered inside the page. The words are never saved or sent.
- The `?` part of an address stays on the laptop. Two videos differ only there.

## Joining this to 0.1

`src/joined.ts` shows it working beside 0.1's worker with no change to 0.1. When merged:

- `extension/src/index.ts`: add the lines of `joined.ts`. `static/manifest-additions.json` and `scripts/build.ts` hold what the manifest needs.
- `worker.ts`, `join()`: call `becomes(deviceId)` before saving. Without it the last child's rules stay for up to half a minute.
- `update.ts`, `applyUpdate()`: return unless `await quiet()`. **Until then an update can restart us under a game.** Give up waiting after a day, not an hour.
- `day.ts`: link to `not-open.html`, which with no address is "My time". Nothing leads there yet.
- `minute.ts`: share `lookInside()` with `page.ts`, so the clock and the pictures agree.
- Our saved keys all begin `enforce.` in `chrome.storage.local`, not in 0.1's database as SEAMS.md guessed: one write saves the clock and the count together. They need no schema step.

## Not built

- "Still playing?" after a long time, "still for school?" after twenty minutes, and a search that turns to fun.
- Quietening framed media on a covered page while our worker is dead. The cover hides it and does not silence it.
- YouTube inside a Google document. It counts as homework, and the pictures show it.
- A page that Chrome's list misses shows for a moment before the check.
- Private windows, guest and other accounts. Google Admin settings must shut those.

## Never tried

A Chromebook, a real controller, a real streamed game, a managed account. The controller test is a pretend one: we ask Chrome when a button last changed.
