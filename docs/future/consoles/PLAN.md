# Plan: games consoles and one shared time budget

Written 22 December 2026 from a research note and a challenge to it. Where they disagreed, the challenge wins. No console or account was touched.

**PROVEN** = read in this project's code (a frozen copy of the 0.2 trial copy, taken part way through a merge, so check again). **DOCUMENTED** = a page says so, a user's report where named. **GUESS** = needs a test. No claim about a console is PROVEN. Links were opened on 22 December 2026, for this plan unless marked *(challenge)* or *(research)*. Pages carry no date of their own unless one is given.

## Verdict: wait, and write no code
**Ask first: "What else does your child play games on, televisions and phones included?"**

- **No console:** stop here. Send televisions to `docs/future/tv-streaming/` and phones to `docs/future/android-phone/`.
- **A console:** use its maker's free app and a fixed split of the day's minutes. One evening, no code.
- **If the split annoys people:** hold some minutes back and give them with the button 0.2 already has. Still no code.

**Never:**
- **Setting console limits from our server.** No maker offers a home project a way in that we could find. The unofficial ways act as the maker's own app and hold a parent's sign-in.
- **An automatic Switch feed.** Nintendo changed things twice in a month. A home automation system's version still failed to start on 22 December. Nintendo's UK terms (12.2026, section 6) forbid intercepting or reverse engineering its service [1] *(challenge)*. That this covers the library is a GUESS, but the parent's account is what is at risk.
- **Pictures from a console.** Leftajar is a Chrome extension. Do not promise them.
- **Changing a console's software, or using the router as the limit.** An offline game carries on.

## Background
- Leftajar pictures a child's Chromebook once a minute. Version 0.2 adds a daily fun limit. Homework never uses it. Software may suggest, but never takes time away by itself.
- Two steps were planned before: count by hand (take laptop minutes off after console play) and an automatic Switch feed. **This plan replaces both:** the first becomes the last resort below, the second is dropped.

| | Switch, Switch 2 | Xbox | PlayStation |
|---|---|---|---|
| App | Nintendo Switch Parental Controls | Xbox Family Settings, **not** Microsoft Family Safety: one user's console ignored limits set there. Thin evidence, so do test 5 *(research)* | PlayStation Family |
| Limit belongs to | **The console**, shared by everyone [2] | The child [3] | The child, across PS4 and PS5 [4] |
| At the end choose | **Suspend**, not notice only [2] | No choice seen. Test 1 | **Log Out**, not Notify Only [4] |
| Main hole | The PIN lifts everything until the console sleeps [5] | Signing in as somebody else (GUESS) | A guest or new user [6] |

The rows are DOCUMENTED unless marked.

## Smallest useful version: the maker's app and a fixed split
A parent does this. Keep one note: date, console, app version, settings, test results. No names, account names or PINs.

1. **Agree the split.** Example: 60 minutes a day is 30 on the laptop and 30 on the console. Each side enforces its own half.
2. **Leftajar half:** once 0.2 is live, the Limits sheet. Before that, Family Link, if the child still uses it. **Choose 15, 30, 45 or 60.** The sheet moves in quarter hours (PROVEN, `parent/src/sheets/limits.ts`), so 20 cannot be set.
3. **Console half.** Tell the child what is changing and why first: Nintendo warns that Suspend can close some games without saving [7].
   - **Switch.** Set the limit in multiples of 15: one user's 35 broke Nintendo's own page *(research)*. Never zero (see "Yesterday's minutes"). Turn on Suspend and a bedtime. Children who share a console share the pot, so set the sum of their shares and let a kitchen timer divide it. Choose a new PIN. Turn on "PIN Entry" notices, so a parent hears whenever it is used [8]. A parent who plays should enter the PIN, or they use up the child's minutes. They should put the console to sleep after, or the limits stay off [5].
   - **Xbox.** One account per child, limits set in the Xbox app. Put a sign-in lock on each parent's profile if the console offers one (GUESS). Teach the child to sign out: time runs while signed in, even if idle [9] *(research)*.
   - **PlayStation.** Limits per child. Change the passcode from its default of 0000. Set "User Creation and Guest Login" to Not Allowed [6]. Put a passcode on each parent's account. Sony accounts start at age 7 [10] *(research)*. A younger child can only use a local profile, which has no limit of its own (GUESS): treat it as a play-with-a-parent screen.
4. **Mind the holidays.** Leftajar has separate limits for school days, weekends and holidays, from the school calendar (PROVEN, `contract/src/rules.ts`). The makers' pages describe days of the week, not school terms. **Use the same number every day on the console**, or change it by hand each holiday.
5. **Run tests 1 to 5** below.
6. **Two weeks later, count** how often anyone asked to move minutes. Fewer than two a week: finished. Close this topic.

## Next, only if people keep asking: hold some back
Needs 0.2 live and steady for two full school weeks. No code.

1. Set low limits on both and keep the rest. Example from 60: laptop 15, console 15, held back 30.
2. The child says where they want it. A parent gives it **in one place only**:
   - **Laptop:** "More fun" on the parent page. It lasts for that day only. "Take back" is under "Changed today" (PROVEN, `parent/src/sheets/give.ts`, `parent/src/cards.ts`).
   - **Xbox or PlayStation:** extra time in the maker's app. Sony calls it "Change Playtime for Today" [4]. A third-party guide shows "Add Time Now" on Xbox [11] *(challenge)*. Look for it before relying on it.
   - **Switch:** do not give extra time until test 6 passes. Until then, give spare minutes on the laptop only.
3. A request on the laptop that ends in console time is answered **No, with a note**: "Your 30 is on the console." A yes would add the minutes to the laptop as well.
4. Tell the child the total and how much is held back. Nothing is ever taken from them.
5. Stop if a parent is tired of pressing after two weeks. Put the held-back minutes into the two fixed limits.

**Yesterday's minutes.** Two users found that a Switch added yesterday's extra time again: 30 and then 30 gave 60 *(challenge)*. Both had a daily limit of zero. Whether Nintendo's own app does this is unknown. One developer also found that a day can only be made more generous, apart from cancelling extra time *(challenge)*. So a mistake is hard to put right that evening.

## What must be proven, on the real console
Use a parent-made test child where the maker allows it. Write down what you see. "Today" means before the settings above. Run each once before and once after, or a pass proves little.

| # | Test | Pass | Today |
|---|---|---|---|
| 1 | Limit 15 minutes. Start a saved game and a stopwatch. Three times | A warning, then play stops within 2 minutes of the limit. Note any lost progress | Fails: no limit |
| 2 | When the day's time has run out, try a guest, a new user, a parent's profile, signing out, and another console | Each is refused, or written down as a known gap | Expect fail |
| 3 | Set 15 while online. Turn off Wi-Fi at the console, then play | Stops anyway | Unknown |
| 4 | Switch: enter the PIN, play 5 minutes, sleep, wake | Limit is back and the parent's phone was told | Fails: notice is off |
| 5 | Xbox: set different limits in the Xbox app and Family Safety | The console obeys the Xbox app | Unknown |
| 6 | Switch, in Nintendo's app, base 15. Day one: add 30, play it all. Day two: add 15 and play until it stops. Then add 15 again | Day two stops at 30, not about 60. The second 15 then plays | Unknown |
| 7 | Xbox, PlayStation: when the day's time has run out, add 15. Five times over two days | Play works within 5 minutes, and each day starts at the base limit | Unknown |

- **Test 1 fails:** check Suspend or Log Out is on, then update the console. If it still fails, the console lives in a parent's cupboard between turns.
- **Test 3 fails:** the console stays online, or play is with a parent nearby.
- **Test 6 or 7 fails:** use the fixed split. Never give extra time on that console.
- Repeat tests 1 and 2 after a big console update.

## Last resort: a "moved to the console" button
**I do not expect this to be built.** Build only if all are true: the fixed split and holding back were each tried for two weeks and failed; a paper note on the fridge was used on most days for one week; test 6 or 7 passed. It moves minutes one way, laptop to console, before play.

Files are in the 0.2 trial copy, or wherever 0.2 then lives. Do the steps in order.

1. `contract/src/orders.ts`: a new order, kept out of `give` and `correct`:
   `{ kind: 'moved', day: LocalDate, minutes, screen: 'switch' | 'xbox' | 'playstation' }`. Allow only amounts the maker's app offers: Nintendo's UK page lists 5, 15 and 30 [2]. **Do not call the field `to`:** other orders use `to` for their end time. Add it to `Press`. In `contract/src/routes.ts`, `PressInput` gets the same without `day`, which the server fills in. The "must end after it starts" check must skip it, as it does `give`.
2. `contract/src/pot.ts`: subtract it in the one sum, `pot()`. Do not put console minutes through `addUp()` in `rules/src/minutes.ts`: it would hide play that overlaps. Do not loosen `correct`: that is for disputes and lands tomorrow.
3. `server/src/control/orders.ts`: `add()` must give it the end of its day, as it does `give`, or it gets no valid end and never reaches a laptop. Add it to `asOrder()` and `describe()` too. Inside the same transaction, refuse with `conflict` if fewer than `minutes + 10` are left, so no game stops in the middle. Two presses at once must not both pass.
4. `parent/src/sheets/moved.ts`: the page first says "Waiting for the laptop". **Only when every laptop has answered `done`** does it say "Now add 30 minutes in the Nintendo app." It never claims to have done that. An old laptop answers `cannot` (PROVEN by reading): say "This laptop has not taken the minutes off. Do not add them."
5. Taking it back asks first: "Take it back in the Nintendo app. Has it gone?"
6. `extension/src/enforce/words.ts`: "Sam moved 30 of your minutes to the console." Add the parent's words in `parent/src/say.ts`.

Automatic tests, all failing today because the order does not exist:
- `contract/test`: 60 allowed, 10 used, 30 moved leaves 20. The same order twice still leaves 20. Yesterday's changes nothing.
- `rules/test`: homework is `open` with the pot emptied by a move.
- `server/test/control`: with 35 left, moving 30 is refused. With 40 left, two moves of 30 at once give one success. A pressed move is among the orders sent to the laptop until 04:00, then gone. A laptop's sign-in cannot press it.
- `parent/test`: the "Now add" words are absent while any laptop is waiting or answers `cannot`.

## What needs a parent decision
| Question | Suggested |
|---|---|
| What else does the child play games on? Is a console coming soon? | If none, close this |
| Who uses it? Is any child under 7? | Decides the shared pot, and the PlayStation route |
| Should console play come out of the same daily total? | Yes, as a fixed split |
| Who holds the PIN? | The parents, no child. Never written near the console |

## Cost, privacy and undo
- **Running cost: £0**, no server load or storage. The Nintendo and PlayStation apps are free; no charge was seen for Xbox's. About one evening of a parent's time, then a few presses a day if minutes are held back (GUESS). The last resort adds a few rows a day, and upkeep for ever.
- **Privacy:** Leftajar learns nothing about the console. Do not add a console line to the parent page: a blank would look like a fault. The maker's app shows parents which games were played and for how long. Tell the child: "The console does not send pictures. Its app shows us what you play and for how long." The last resort would keep the minutes moved and the console's name, visible to the child.
- **Undo:** remove the limits in the maker's app and set the laptop's back. Keep every account. For the last resort, hide the button first, wait until 04:00 so no order is live, then remove the code.

## When to stop
- No console: now. Fewer than two requests a week to move minutes: for good.
- A console that fails test 1 or 2 twice: stop trusting its limit and use a house rule.
- Any idea that needs a parent's maker password, a copied app key or a third-party server: refuse.
- Look again only if a console arrives, Nintendo adds limits per child, or a maker publishes an official way in.

[1]: https://accounts.nintendo.com/term/eula/GB?lang=en-GB
[2]: https://www.nintendo.com/en-gb/Support/Parental-Controls/Parental-Controls-for-Nintendo-Switch-2-and-Nintendo-Switch-Overview-FAQ-1494768.html
[3]: https://www.xbox.com/en-GB/apps/family-settings-app
[4]: https://www.playstation.com/en-gb/support/account/play-time-controls-playstation/
[5]: https://www.nintendo.com/my/support/switch/parentalcontrols/app/index.html
[6]: https://www.playstation.com/en-gb/support/account/prevent-parental-control-change/
[7]: https://www.nintendo.com/sg/parents/switch/time/settings.html
[8]: https://en-americas-support.nintendo.com/app/answers/detail/a_id/22385/
[9]: https://support.microsoft.com/en-us/family-safety/set-screen-time-limits-across-devices
[10]: https://www.playstation.com/en-gb/legal/psn-terms-of-service/
[11]: https://www.windowscentral.com/how-set-time-limits-your-child-xbox-family-settings
