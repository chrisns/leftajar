# Plan: Android apps on a child's Chromebook

Written 22 December 2026. Nothing here has been run on a Chromebook.

**PROVEN** = read in our own code, not run. **DOCUMENTED** = the maker's page or source says so, read 22 December 2026, not reopened here. **GUESS** = needs a test.

## Verdict: wait

Leave Android off on the Leftajar accounts. Do not turn it on until **all four** are true:

1. The parents have named the Android games, and how often each is played.
2. At least one named game matters, has no version that works in a Chrome tab, and cannot sensibly stay on a Family Link account, if the child has one.
3. Queued fix **P2** (the parent page ignores the "other app" mark) is fixed and live.
4. 0.2 is proven, and the parents accept that this game sits outside the fun budget.

If 1 finds nothing, close this topic. That is a good result.

**Never:**

- Never use the Android on/off switch, or blocking an app, as a timer or a punishment. It deletes the games' saved progress.
- Never build our own Android app to time or stop games. It means a second app, language and update route, for a need nobody has shown.
- Never enrol the laptop for this. It needs a wipe and a paid licence, and still gives no pictures of a game or limit on one.

## Background

- Leftajar is a Chrome extension, forced on by a free managed Google account (Cloud Identity Free), plus a home server and a parent page. The laptop is not enrolled.
- For a child who plays Android games, Android off is a real loss. A game that runs in a Chrome tab is not part of this plan.
- Such games may live in a Family Link account the child had before, with their saves and purchases.

| What a parent wants | On the managed account |
|---|---|
| Allow only named apps | Very likely, no wipe. DOCUMENTED ([Google][1]), but no page found covers Cloud Identity Free on a Chromebook, so test it |
| A picture | No. We picture Chrome windows only |
| Time | One lump, "Outside Chrome", shared with Files, Settings and the launcher. Wrong until P2 is fixed |
| A limit | No. 0.2 never uses the "other app" mark. PROVEN |
| A stop | No. We may be able to interrupt once. GUESS |

**Traps in our code** (all PROVEN)

- `takeMinute()` in `leftajar/extension/src/minute.ts` sends the gap `other-app` only if it took **no** picture. With a Doc visible beside the game, it sends an ordinary minute with `otherAppInFront: true`.
- `strip()` in `leftajar/parent/src/strips.ts` ignores that mark. So 30 minutes of a game reads as 30 minutes of Docs. This is P2.
- `isUsed()` in 0.2's `enforce/src/look.ts` counts any page on show while somebody is active. So a game beside a **fun page** should spend fun time on that page, a game beside a Doc is counted as homework, and a full-screen game spends none.
- The "What was it?" button sits only under a strip of pictures (`under` in 0.2's `parent/src/control.ts`). A full-screen game of 5 minutes or more is a break, not a strip, so a parent has **no button** to correct it.

## Smallest useful version: no code, no Android

1. **Ask the parents** the first three questions under "Parent decisions".
2. **Look for a browser version** of each named game. It should give pictures, time and, from 0.2, a stop.
3. **Otherwise, if there is an old Family Link account, leave the game there,** with a small fixed Family Link limit taken off Leftajar's allowance. This is an accepted gap. How to set it safely is covered in [the Family Link exit plan](../family-link-exit/PLAN.md). Family Link can limit single apps on Chromebooks ([Google][3]). DOCUMENTED.

The cost is a second account for games only, with no pictures of it. Homework stays on the new one. Say this plainly to parents and child. Go on only if that second account causes a real problem most weeks.

## If the four conditions are met

### Step 1. Fix P2 first

P2 is worth doing now, even if Android stays off: Files or a left-out page in front has the same fault. **Follow the queue item; do not design a second fix.** First check it is not already done: `grep -rn otherAppInFront leftajar/parent/src`, and the same in 0.2's code.

Things the queue item does not say:

- 0.2's `parent/src/strips.ts` only re-exports 0.1's file, but `day.ts` there is a separate copy. The drawing change goes in **both** `day.ts` files, unless they have been merged.
- Start a new `Group` when what is in front changes, or labelled and plain frames share one page heading.
- The latest picture in `parent-page.ts` is titled with the page behind. Label it too.
- Another planned change edits the same `strip()`. Do one, then the other.
- Use the short words from `gapWords()`. Never say why a page was not pictured: that can point to a help site.
- No new field, database change or change to the picture code is needed. The server already stores and returns `otherAppInFront`. The child's "My pictures" page uses the same drawing code, so ship that too.

### Step 2. Test on a pretend child

Needs a parent's yes, a spare Chromebook that supports Android, and a **new** made-up managed account in its own unit in Google Admin. Not a trial unit used for anything else, not a real child. The test VM and ChromeOS Flex cannot run this.

1. In Google Admin, on that unit only, set Android backup **first**. It is off by default for managed accounts and does not change during a session ([policy][4]). DOCUMENTED. It sends game data to Google.
2. Follow Google's set-up ([Google][1]): Play terms, then the "Android Enterprise" subscription. **A parent accepts the terms. Stop if anything costs money or asks for a card.** The £0 price is a GUESS.
3. Choose "Block all apps, admin manages allowlist". Allow one free offline game with nothing to buy.
4. Turn Android on for that unit. Leave screenshots allowed: blocking them blocks our pictures too.
5. Set up Leftajar there as `leftajar/INSTALL.md` says. Run the device tests below, in order. Write the results down.

### Step 3. One child, one game

1. Read the laptop's update notice. On some models released before 2021, taking "extended updates" removes Android for good ([Google][5]). DOCUMENTED.
2. Change `leftajar/INSTALL.md`, the paragraph starting "**Android apps are off for a managed account**". Add: "Once they are on, do not turn them off to end a session. That deletes the games and their saved progress."
3. Tell the child, in words a parent agrees: "Leftajar cannot take pictures of this game, but it can tell you were outside Chrome. We have agreed when you play it. Your old progress may not come with you."
4. Put the child in a unit with backup set and that one game allowed. Never allow YouTube, another browser or a chat app. They get round the web rules.
5. Look again after two weeks.

Do **not** add a daily total, a per-game timer, or a charge to fun time. "Outside Chrome" includes Files and Settings, so charging it would make homework cost fun time.

## Tests

**Fails today** (by reading, not run). This is P2's own test, in `leftajar/parent/test/pages.test.ts`:

- Ten minutes with `otherAppInFront: true` and a Doc on show, then ten with an unpictured window in front and a Doc beside it. Expect no site minutes for either, all 20 pictures still there, and frames labelled "Outside Chrome" and "Not pictured". Today `strip()` gives the Doc all 20.
- `sideBySide(time, true)` in `household.ts` already makes the first kind: export it. `withPrivateWindow()` has the *pictured* window in front, so the second kind needs its own. Run `npm run check`, then `npm run browser`, in `leftajar`.

**By hand on the spare Chromebook.** None has been tried. Tests 5 and 6 need 0.2.

| # | Do | Pass |
|---|---|---|
| 1 | Open Play. Try a game not on the list. Install the allowed one. Check Billing now and the next day | Only the allowed game, £0. **Fail: stop here** |
| 2 | Minimise Chrome. Game 10 minutes, Files 5, hands off 10 | 16 to 18 minutes "Outside Chrome", then "Not in use". The extra 2 are the idle wait |
| 3 | Doc on show beside the game, play 10 minutes | At most 1 minute credited to the Doc |
| 4 | Game full screen over an open Doc, 10 minutes | An "Outside Chrome" gap and no picture of the Doc |
| 5 | Use up fun time in a tab, then play 5 minutes full screen | Nothing stops it, nothing is charged. Record as the known limit |
| 6 | Play beside a fun page, with fun time left | Record whether that page is charged. I expect yes |
| 7 | Play 10 minutes with only a game controller, if the game takes one | Record "Outside Chrome" or "Not in use" |
| 8 | Last: reach level 2, wait a day, turn Android off and on, reinstall | Record level 1 or 2. This decides how strong the warning must be |

Bringing our window to the front, to interrupt play, is optional. Even if it works it interrupts, it does not stop. Do not build it unless the parents ask.

## Parent decisions

1. Which Android games, by name, how often, and which would be missed?
2. For each: browser version, an old account with a small limit if there is one, or end it?
3. What model and year is each Chromebook, and who owns it (the first account added)?
4. Is a game with **no picture and no limit** acceptable, by spoken agreement? If not, stop: nothing here can fix that.
5. May Google Admin be changed for a pretend child, and may Android backup send game data to Google?
6. If anything was bought on an old account, would a parent pay a second time for it? Purchases stay there, and a managed account may not be able to buy at all. GUESS. Pay nothing until the button has been seen on the test account. Never put a card on a child's account.

## Running cost and privacy

- **Cost:** £0 for the smallest version. £0 expected with Android on (GUESS, test 1). No new server work, storage or AI. Try each game again after a big ChromeOS update. Buying anything a second time is extra.
- **Leftajar** learns nothing new: only "Outside Chrome", never which app. A help **app** would show the same. Add nothing that names it.
- **Google and the games' makers** learn more. Choose games with no chat, adverts or purchases where possible.

## How to undo it

- **P2:** put back the old parent page and extension code, as a new version number. No data changes.
- **Pretend child:** turn Android off for that unit. The saves go, which is fine there.
- **Real child: there is no clean undo.** Turning Android off, or blocking the game, removes its data ([source][6], [Google][1]). DOCUMENTED. Backup may save some games. GUESS. So agree it with the child, check for an online save, then turn it off. Any old account and its games are untouched: never delete it.

## When to stop

- No named game matters, or every one works in a tab or can stay on an old account.
- Google asks for money or a card, or the allow list lets other apps in.
- Test 3 or 4 still credits play to homework after P2.
- The agreement about play time does not hold in the first two weeks. Go back to an old account's limit, if there is one.
- A Googlebook replaces the laptop. Managed Google Play is not available there ([Google][7]). DOCUMENTED. Start again from the question, not from this plan.

[1]: https://support.google.com/chrome/a/answer/7131624?hl=en
[3]: https://support.google.com/chromebook/answer/9891921?hl=en-GB
[4]: https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/Arc/ArcBackupRestoreServiceEnabled.yaml
[5]: https://support.google.com/chromebook/answer/14514725?hl=en
[6]: https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/session/arc_play_store_enabled_preference_handler.cc#L94
[7]: https://support.google.com/chrome/a/answer/18359124?hl=en
