# Time running out without a row

23 December 2026. For the 0.2 limits in `leftajar-next/trial/`. Nothing was changed there.

Marks: **PROVEN** (run or read in our code, as said), **DOCUMENTED** (linked page), **GUESS** (needs the test named).

## The answer

**Do not hand out more minutes. Make the end something the child hears, can watch coming, and can come back from.**

| | Change | State today |
|---|---|---|
| 1 | Say each warning aloud, as well as writing it | Not built |
| 2 | A small bar with no numbers for the last 3 minutes, full screen included | Not built |
| 3 | At the stop, cover a listed game and keep it for 10 minutes, then leave it | Not built. It is left at once, unless the child typed in it or clicked into a frame in it |
| 4 | Show the true time left, say what to do, repeat a warning no page heard | Patches written in `docs/swarm/tune/16.md`, not applied |

Item 4 is earlier work and I rely on it. Items 1 to 3 are what this adds. Fun stops at the same second as now and the daily number does not change. A parent's yes is still needed for more.

## Exactly what happens

Fun time only, except where the laptop is closing. Homework and help are never touched by fun running out. The spoken words carry no numbers, so they stay true when a child starts with less than 10 minutes. The 10 and 3 are the usual `warnAt` settings.

| When | The child gets | State |
|---|---|---|
| All the time | The corner strip counts down to whatever ends first: minutes, closing time or a parent's stop | Written (16.md patch 1). Today it can say "1 hr of fun left" with 5 minutes to go |
| 10 minutes | A note above the page: "About 10 min of fun left today. Find a place to stop." Spoken once: "Nearly time. Finish this go." | Note built, words written (16.md), voice new |
| 3 minutes | Note: "Save now." Spoken once: "Save now. Time is nearly up." A bar appears bottom left and shrinks to nothing. It takes no clicks and shows over full screen | Note built, words written, voice and bar new |
| 0 | The cover: page paused and muted, typed words kept and shown. Spoken: "Fun time is finished." For a listed game the card adds "Your game waits for ten minutes" | Cover built. Waiting game, voice and line new |
| 0 to 10 minutes | A parent says yes: the cover lifts and the game is where it was. Time under the cover is not charged | Lifting built. Waiting game new |
| After 10 minutes | A listed game is left, as today. Typed words or a clicked frame still hold the page | Built rule, moved later |
| A surprise from elsewhere (other laptop, changed rules) | 2 minutes to finish, not charged, never after "Stop now" | Built |
| Laptop closing | Same notes, voice and bar, with "The laptop closes soon" | Cover and note built |

One set of words for every child, short enough to hear once. No new setting, so no contract change. Turning the laptop's volume down should quieten the voice (GUESS).

### How to build the three new pieces

- **Voice.** `Corner.say()` in `extension/src/enforce/page/corner.ts` already shows every warning once, whether the worker sends it or the page's own clock does. For ids starting `warn-` it sends the id to the worker, and `Curtain.draw()` does the same for a new time cover. The worker picks fixed words from the id, speaks them with `chrome.tts.speak(words, {lang: 'en-GB', enqueue: true})`, and ignores the same id again within a minute, so two tabs do not both speak and a later warning after extra time still does. Do not speak from `warnings()` in the worker: its alarms are set for deadlines, not for the 10 and 3 minute points, so it can be up to about 30 seconds late (PROVEN by reading `comeBack()`). The page never chooses the words.
- **Bar.** A popover like the note's, with `pointer-events: none`. Its length is time left over 3 minutes. The page already counts this itself (`timeLeft()` in `page/main.ts`).
- **Waiting game.** In `shut()`, `page/main.ts` line 57, today: `if (leaving || typed.holdsWords() || (wasOpen && !game)) return;`. An open game should instead start a 10 minute timer, cleared if the cover lifts. A game opened after the stop is still refused at once.

## Evidence

To repeat: bundle the real `page/main.ts` with esbuild, load it into a made-up page in headless Chromium with a stand-in for `chrome.runtime`, and hand it a cover order with `game: true`. I did this on a desktop computer. The "game" was a timer counting up, standing for progress nobody has saved.

| Result | Mark |
|---|---|
| As built, a cover order for a listed game (nothing typed, no frame) sends the tab to the "not open" page. Going back starts the count again (20 before, 2 after) | PROVEN |
| With the one condition changed to `wasOpen`, the page stays covered, keys do not reach it, and lifting the cover returns it with its count and keys working | PROVEN. The 10 minute timer was not written or run |
| The count went on rising under the cover (20 to 36). The game is hidden, not frozen | PROVEN. This is the price |
| The network rules redirect top-page loads only (`network.ts` line 49), so a covered game's own requests are not cut. A stream goes on running | PROVEN by reading |
| A covered page is not counted as use (`count()` in `worker.ts` line 148 takes only pages that are not shut) | PROVEN by reading |
| The built note shows over a full-screen element and over a full-screen frame from another site | PROVEN |
| A yellow test popover with `pointer-events: none` also shows over both, and the element under it is still the page's | PROVEN. It is not the finished bar |
| The built strip is removed in full screen, so a game that has made itself full screen gets only the 10 and 3 minute notes, 12 seconds each (`corner.ts` lines 4 and 41) | PROVEN |
| Nothing in `extension/src` or `static` makes a sound: no `chrome.tts`, speech or audio call | PROVEN by search |
| A child who cannot yet read 22px sentences gets no warning they can use. `topics/child-ux.md` asks for the 10 minute message to be spoken to a young child. It was not built | GUESS |

Platform, all opened 23 December 2026:

- `chrome.tts` uses the system's speech on ChromeOS. DOCUMENTED: https://developer.chrome.com/docs/extensions/reference/api/tts
- The `tts` permission shows no warning. DOCUMENTED: https://developer.chrome.com/docs/extensions/reference/permissions-list
- Force-installed extensions are granted permissions without asking. DOCUMENTED: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
- `chrome.tts.speak` called from a Manifest V3 service worker, in a throwaway extension with only the `tts` permission, gave the events start, word, end. PROVEN in Chromium on a desktop computer, at volume 0, so nothing was heard. That it is heard on a Chromebook over a loud game is a GUESS until test 3.
- A University of Washington study (diaries, 28 families, children aged 1 to 5) found a parent's two-minute warning went with more upset. Natural stopping points, and endings the technology was to blame for, went better. DOCUMENTED: https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/ . So the laptop says it, not a parent, and it says "finish this go". It does **not** show that a spoken warning helps a child of school age. That is a GUESS.

## What it costs

| | |
|---|---|
| Parents' time limit | No extra minutes |
| Code (estimates) | Voice about 40 lines and the `tts` permission. Bar about 30. Waiting game about 10 |
| Tests to change | Browser checks expect the game to be left: `enforce-browser.ts` from line 210 and `proof/scripts/evening.ts` ("it shuts by itself"). They must expect a cover first. So must the comment above `shut()` and 16.md's words to parents about a listed game |
| Child | A voice in the room, which anyone else there hears |
| Laptop | A hidden game keeps running for up to 10 more minutes |

## How to prove it

In this order. Tests 1 and 2 should fail before their change.

1. **Unit, voice:** 12 minutes left, two game tabs. Run to zero. With a pretend `chrome.tts`, expect exactly one spoken line at 10, one at 3, one at the end. A help page and a homework page with no closing time: none.
2. **Browser, waiting game:** game open, stop now. Expect a cover, sound muted, count kept after a yes at 5 minutes. With no yes, expect "not open" after 10 minutes. A new game tab during the stop: refused at once.
3. **Real Chromebook, a streamed game full screen with a controller, three evenings:** was each line heard over the game? Was the bar seen? Does a yes within 10 minutes return to the same spot? Pass: heard and seen 3 of 3. If the streaming service has dropped the session by itself, say so and keep change 3 only for other games.
4. **A child, with a parent beside them who says nothing:** afterwards ask "What did the laptop say? What did you do?" Pass: they can say it on two of three days.
5. **The number that matters:** a parent counts the stops that ended in a quarrel, for two weeks without this and then two weeks with it.

## What it gives up, and what it cannot do

- **Android apps:** a child may use some. Leftajar cannot warn or stop them.
- **A controller still reaches a covered game** (GUESS: it reads the pad directly, and only keys and touch are blocked). The child sees and hears nothing, but an online character may be attacked while idle, and others in that game will see it standing there.
- **A streaming service** may close an idle or covered stream itself. I found no page from a service either way. GUESS.
- **A game's unsaved progress is still lost** after 10 minutes, or if the tab closes or the laptop turns off.
- **No warning** for "Stop now", for a stop heard late, or after a lid shut across closing time.
- **Volume at zero** should mean no voice (GUESS). The note and bar remain.
- Nothing here stops a child minding that it ended.

## Not worth doing now

- **A "Finish my go" button.** It is in the design and not built. Used daily it is up to 35 minutes a week, and may only move the quarrel five minutes later (GUESS). Judge it after test 5.
- Guessing when a match has ended. A page gives us no sign of it.
- Counting seconds on screen, points for stopping, or a second set of words.
- An "ask" button on the strip at the moment a note says stop.

## For a parent

1. May a game wait 10 minutes under the cover, even though it keeps running unseen? I suggest yes.
2. May the laptop speak? I suggest yes.
3. For stopping a game yourself, use "In 5 min", not "Now".
