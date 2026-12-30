# Enforce

> **Part of 0.2, which is not released.** Nobody has run it on a real Chromebook.

The extension's second worker. It counts, warns, shuts and asks. `rules/` decides, `server/src/control/` is home, and this makes Chrome do it. Start at `review()` in `worker.ts`: every event ends there, and it can run at any moment.

| | |
|---|---|
| `npx vitest run extension/test/enforce` | Against a hand-written Chrome, with the real rules and the real server |
| `node extension/scripts/enforce-browser.ts --keep <directory>` | Six minutes in Playwright's Chromium, with a WebRTC stream standing in for a streamed game |

`node extension/scripts/codes-browser.ts` is two minutes on codes, with home switched off. `node extension/scripts/mended-browser.ts` is three minutes more, on what people who tried to break it found: who hears what a child types to us, what holds back an update, and homework at odd addresses with our worker dead. `node extension/scripts/resist-browser.ts` is two more, on pages that tear our cover down, refuse to be left or flood us with made-up events. `node extension/scripts/messages-browser.ts` is under a minute on comments in Google documents: the child is told first, then one is copied, and a parent finds it.

## What still holds when a part has died

| Dead | Then |
|---|---|
| Home, or the way to it | Everything works from saved rules and counts. Nothing new arrives |
| Our worker, mid-game | The page has its own deadline. It asks once more, hears nothing, and shuts |
| Our worker, and a new fun page | `mark.js`, put there by Chrome, says "not homework". No answer in ten seconds: it shuts |
| Our worker, after a restart | Chrome's own saved list (the floor) shuts all fun. Homework, search, sign-in and help open |
| The rules engine, or saved rules that cannot be read | Homework and help open, by the lists alone. Fun shuts by the deadline it had |
| Rules never received | Nothing is stopped, counted or said |
| Never joined, or taken off the laptop and added again, with `mustJoin` set in Google Admin | Built-in homework, search, sign-in and help open. Fun is shut until a grown-up joins it. Nothing is counted |

## How a page is shut

1. **The list in Chrome** (`network.ts`) sends a new page to `not-open.html`. A saved floor shuts fun, and session rules over it say what is open now.
2. **The check of every tab** catches what the list cannot see: moves inside a page, odd spellings, `data:` and blank tabs.
3. **The page's own script** (`page/`) draws the cover. The page underneath is not changed.

A page is left only if it was never open, or if the parents listed it as `just-play` and nobody has typed in it. Everything else is covered and kept. **So a game that is not on the parents' list is covered, not left, and may still be playable.** Put games on the list.

## Odd addresses

`/bitesize/..%2Fgames` may be `/games` to a server. Both readings are judged and the stricter wins. It works the other way too: `/%73horts` is `/shorts`. On a site that is homework from end to end no spelling shuts it, so a folder with a `%2F` in its name still opens: `whole.js` says so to the page, even with our worker dead.

## Privacy

- No script of ours is put in a help page, and it is never counted, saved or sent.
- "Is there half-typed work?" is answered inside the page. The words are never saved or sent.
- What a child types into a box of ours is meant to be unheard by the page. There is one known exception, which loading the page again ends.
- The `?` part of an address stays on the laptop. Two videos differ only there.

## Codes for a plane

A parent reads out a one-time code (RFC 6238) and `codes.ts` checks it here, with nobody to ask. What it gives is an order of its own kind, laid beside home's until home has told it back.

- **It works once.** Only a code from after the newest one taken will do. Home time decides, and that does not go back with the laptop's clock. So an unused code that a child saw earlier fails too, unless the laptop was off or shut when they saw it.
- **It is saved before it is said.** With no room on the disk it is refused.
- **Guesses:** 25 codes in a million are right at any moment. After two wrong ones come waits of 1, 2, 5, 10 and then 15 minutes, by the steady clock. That is under one chance in 350 for a day and a night of trying.
- **The secret stays in the worker,** in `chrome.storage.local`, which no page or page script of ours may read. It is not sealed further. What keeps a child from it is Google Admin: developer tools off, and no developer mode. Anybody who gets past those can read it, and could also turn the limits off.
- **A clock put forward with home away stays forward,** so true codes fail until home is heard. The refusal says what time it takes it to be.
- **A stop pressed after a code ends it for good.** Home goes on sending that stop, also once it is over, for as long as it sends the code. The code and the stop are each timed by the clock where they were made. So with a laptop a few minutes fast or slow, a stop pressed within those minutes of a code can lose to it, or one pressed just before, and not yet heard, can end it. Pressing it again, or the next code, puts that right. A stop the laptop already held when the code was typed never wins, because its time at home does not go back.
- **Just before 04:00** at home, a page may warn that fun is about to close while a code still runs. It does not close.

## Beside the pictures

- `../index.ts` starts `../worker.ts` first, then this. If this fails to start, pictures and updates carry on.
- `becomes()` is called when a laptop joins, so the last child's rules go at once.
- `quiet()` holds back an update under half-typed work or a running game, for a day at most.
- `my-time.ts` answers the child's own page: what is left, asks, and what something was. The same id twice is one ask.
- Saved keys all begin `enforce.` in `chrome.storage.local`. One write saves the clock and the count together. They need no schema step.

## Not built

- "Still playing?" after a long time, "still for school?" after twenty minutes, and a search that turns to fun.
- Quietening framed media on a covered page while our worker is dead. The cover hides it and does not silence it.
- YouTube inside a Google document. It counts as homework, and the pictures show it.
- A page that Chrome's list misses shows for a moment before the check.
- Private windows, guest and other accounts. Google Admin settings must shut those.

## Never tried

A Chromebook, a real controller, a real streamed game, a managed account. The controller test is a pretend one: we ask Chrome when a button last changed.
