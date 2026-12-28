# Challenge: Android apps on a Chromebook under a free managed account

22 December 2026. Challenges `research.md` in this folder. I opened its main sources again, read our code, and looked for what it missed. Nothing was run. Google's help pages carry no date unless given, so "read" means read today.

**PROVEN** = read directly in our own code (not run). **DOCUMENTED** = the maker says so. **GUESS** = needs a test.

## Verdict

**The advice stands: leave Android off for the trial, prefer browser versions, never use the Android switch as a timer.** I could not break the data-loss warning. The code does what it says.

**But option C ("allow one or two named games, count Outside Chrome") is not ready, and the research makes it sound ready.** Three reasons:

1. The "Outside Chrome" count is not a count. Play can be shown as homework.
2. The 0.2 free-time budget ignores Android completely. An Android game would be unlimited free time.
3. It may be possible to interrupt a game at the limit. The research says flatly "no".

**Changed advice:** do not turn Android on for a child until 1 is fixed and the parents have chosen an answer to 2.

## What is wrong

### 1. "No new code is needed for the lump": wrong

The extension sends an `other-app` gap only when it took **no** picture that minute (`extension/src/minute.ts`, last lines of `takeMinute`). If any pictured Chrome window still shows beside or behind the game, it sends an ordinary minute with a flag. The parent page then:

- adds that minute to the web page behind the game (`parent/src/strips.ts`, `strip()`);
- shows the flag only after a parent opens that one picture (`parent/src/viewer.ts`);
- gives no daily "Outside Chrome" total anywhere.

So 30 minutes of a game over a visible Doc reads as 30 minutes of Docs. PROVEN by reading. This is already item P2 in `docs/swarm/FIX-QUEUE.md`, so it is not a new fault. What is new: **P2 must be fixed before option C, not after.** The research missed it.

It works as claimed only when the game fills the screen or Chrome is minimised. That a full-screen Android game makes the page behind say "hidden" is a GUESS.

The lump also includes the app launcher (seen in `docs/screens-vm-run.md`), and up to two minutes after the child walks away, because "idle" means 120 seconds without input.

### 2. The biggest omission: Android play is free of charge

`docs/topics/time-policy.md` says it: "Android and Linux apps would be uncounted. These rules assume both are off." The 0.2 enforcement code never uses the "other app" flag. PROVEN by reading. A child whose fun time is spent could open the Android game and carry on, and tomorrow's budget would be untouched.

The only tool in 0.2 is a parent's correction. It takes from **tomorrow**, and never more than half of tomorrow (`rules/src/correct.ts`). That suits an odd day, not a daily game.

The parents need to choose. In order of preference:

- **a.** Android stays off, and games stay on Family Link. Nothing to build.
- **b.** The named game is a treat outside the budget, agreed aloud. Honest, nothing to build.
- **c.** Charge "Outside Chrome" to fun time. **Not recommended.** It would charge Files and Settings during homework, which breaks the rule that homework never uses up free time.

### 3. "Leftajar cannot stop it": too strong

An extension can bring a Chrome window to the front. Google's page says `focused: true` "brings the window to the front". DOCUMENTED: [chrome.windows](https://developer.chrome.com/docs/extensions/reference/api/windows) (read). In the code it calls `Activate()` on the window: [windows_api.cc, line 1205](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/extensions/api/tabs/windows_api.cc#L1205). Our worker already uses this call to show its own page.

So at the limit, Leftajar could probably put a "time is up" page over the game. GUESS for Android until tried. The child can switch straight back, and the game may keep running with sound. It is an interruption, not a lock.

Use it once per limit, not in a loop. A window that keeps grabbing the keyboard would be hostile, and could interrupt real work. Do not build it now. Test it (below), and say "can interrupt, cannot stop" if it works.

### 4. "Any game not saved online is lost": missing a safety net

ChromeOS has an Android backup setting. Google's admin help says it can back up Android app data to the Google Account and restore it on another ChromeOS device. The policy text says data is restored when compatible apps are reinstalled. **It is off by default for managed accounts.** DOCUMENTED: [ArcBackupRestoreServiceEnabled](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/Arc/ArcBackupRestoreServiceEnabled.yaml), [admin help, "Control Android backup and restore service"](https://support.google.com/chrome/a/answer/2657289?hl=en) (read).

If Android is ever turned on, choose this setting **first**: the policy does not refresh during a session. It sends game data to Google, so tell the child. Not every game will take part, and I found no promise that a backup survives Android being turned off by policy. GUESS. It softens an accident. It does not make the switch safe as a timer.

### 5. "No source covers Cloud Identity Free": there is better evidence

- Google's edition table gives Cloud Identity **Free** a tick for "Public and private app management (Android)", and for Chrome "User policies and reporting". DOCUMENTED: [editions](https://docs.cloud.google.com/identity/docs/editions) (read).
- Google's private apps page names Cloud Identity Free as supported. DOCUMENTED: [private apps](https://knowledge.workspace.google.com/admin/devices/manage-private-android-apps-in-google-play) (read).
- **Against:** a search extract describes a forum post from an admin on Cloud Identity Free, with checks dated 5 November 2026, who could not find the private app menu. I could not find the thread itself. Weak, but it hits option D directly.
- The same table keeps some app features for Premium, such as handing mobile apps to chosen users. That section is about mobile apps. Whether it affects the Chromebook app list is a GUESS, so check that the list can differ by organisational unit.

None of this says "Android on a Chromebook". The research is right that it must be tested first, but the odds are better than it implied.

### 6. Buying a game is less certain than stated

The research says a managed account "can have its own payment method and buy again". Its source, [Bayton](https://bayton.org/android/android-enterprise-faq/managed-play-paid-apps-no-longer-available/) (4 April 2026, edited 9 April), first says there is no supported way to buy paid apps through managed Google Play. It then says Cloud Identity users can add a payment method and buy directly, "if permitted". It does not mention Chromebooks or an allowed list. So **a paid game may not be obtainable at all.** GUESS. Pay for nothing until its button has been seen on the test account.

**Missed: in-app buying.** For an allowed app, Google says in-app purchases are the user's own responsibility, paid by their card. A password can be required, and an admin can turn Google Pay off. DOCUMENTED: [Play help](https://support.google.com/googleplay/work/answer/6190595?hl=en) (read). Put no card on a child's account, and prefer games with nothing to buy.

## Smaller corrections

| Research says | Better |
|---|---|
| Qustodio evidence is "weak" | Its public [features page](https://www.qustodio.com/en/features/) opens, and for Chromebook lists blocking games and apps by category, plus time limits. A sales claim: untested, and silent on managed accounts |
| A Googlebook lets a child use the open Play Store: GUESS | Mostly DOCUMENTED. [Google](https://support.google.com/chrome/a/answer/18359124?hl=en) (read) says Play is allowed by default for non-school accounts, managed Play is not available, and the Google Play service switch controls it. That switch is the answer if one ever arrives |
| ChromeOS updates end mid-2034 | True as Google's general promise. The laptop's own date matters more. [Google's list](https://support.google.com/chrome/a/answer/6220366?hl=en) (read) has models from long past to June 2035. An asterisk marks the ones that must give up Android for later updates |
| Changing the "unaffiliated" setting mid-session "may crash" | Agreed from the code. Still a GUESS, still do not use it |
| "Window pictures miss Android" | True of our method. Chrome's **share picker** lists desktop windows of any kind, not only Chrome's ([code](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/media/webrtc/desktop_media_list_ash.cc)). A child could probably share one Android window. It still needs a click, so nothing changes |
| Flex is no use for testing | Right. Google allows Android on Flex only for a few VPN apps, with a device setting ([Google](https://support.google.com/chromeosflex/answer/16402757?hl=en), search extract) |

## Claims I tried to break and could not

- Policy off removes Android data, both during a session and at the next sign-in. DOCUMENTED in [the handler](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/session/arc_play_store_enabled_preference_handler.cc#L94) and the session manager it calls.
- A managed account on an unenrolled laptop may run Android, for the first signed-in person only.
- Google's usage report stops for unenrolled laptops. Google's per-app limits are "only used for child users".
- The approved-app route to silent whole-screen pictures is closed to us (`docs/topics/screens-desktop-source.md`). The research should have linked this: it was the one route expected to show Android without a click.
- Roblox in a browser does not list Chromebooks (Chrome Geek, 2 December 2026, read). 9to5Google the same day says "laptops" and "Googlebooks" but does not name ChromeOS.
- Suspending an app while keeping its data exists in Google's phone management service (`disabled`, [reference](https://developers.google.com/android/management/reference/rest/v1/enterprises.policies)). The Chromebook admin steps offer only allow, force, pin or block. Not a route.

## Is any of this worth doing?

**Not now.** One question decides nearly everything and costs nothing: *which Android games, by name, and how often?* Until that is answered, more research here is waste.

- If the answer is a game with a good browser version, this topic closes.
- If it is one game a week, use 2b, once P2 is fixed.
- If it is a daily game, stay on Family Link for games. That means two accounts, so say so plainly rather than half-build a replacement.

Option D, our own Android app, stays a no.

## Tests to correct in the research

Same rules as there: on a spare Chromebook with a made-up managed account, with the parents' yes for the Admin change.

**Test 2 would fail a correct result.** It plays for 10 minutes, uses Files for 5, then waits, and passes at 14 to 16. With the 120-second idle wait, the right answer is about 17. Replace with:

1. **Full screen.** Minimise every Chrome window. Game 10 minutes, Files 5, then hands off for 10. Pass: 16 to 18 minutes of "Outside Chrome", then "Not in use".
2. **Over a page.** Leave a Doc showing beside the game. Play for 10 minutes. Pass, once P2 is fixed: no more than 1 minute credited to the Doc, and the rest marked "Outside Chrome". On today's code I expect about 10 minutes of Docs.
3. **Game covers the page.** Same, with the game full screen and Chrome open behind it, not minimised. Pass: an "Outside Chrome" gap and no picture of the Doc.

Add:

4. **Budget.** With 0.2, spend all fun time on a web game, then open the Android game for 5 minutes. Expected: nothing stops it and nothing is charged. Write it down as the known limit.
5. **Bring to front.** From a test extension, with the game full screen, run `chrome.windows.update(id, { focused: true })` once. Record whether the page appears on top, whether the game pauses, whether sound goes on, and how the child gets back. Five tries. Pass: on top within 2 seconds, five out of five.
6. **Backup.** Set backup on **before** first use. Reach level 2, wait a day, turn Android off and on, reinstall. Record level 1 or 2. Either result is useful.
7. **Buying.** Allow one paid game. Look at its button without pressing it. Record "Buy", "not available" or missing.

## Exact changes for others to make

1. `research.md`, table "The answer", row "Time all Android use as one lump". Replace "Yes, roughly, with what 0.1 already records" with "Only when no Chrome window shows. Otherwise it is credited to the page behind it until FIX-QUEUE P2 is done".
2. `research.md`, "Timing". Replace "No new code is needed for the lump." with "FIX-QUEUE P2 is needed first, and 0.2 does not charge this time to the budget."
3. `research.md`, option C verdict. Replace with "Not until P2 is fixed and the parents accept that this play is outside the budget".
4. `leftajar/INSTALL.md`, paragraph "**Android apps are off for a managed account**". Replace "time in one shows as "Outside Chrome", with no picture" with "time in one is not pictured and not limited, and may be shown as the web page behind it". Remove the last clause once P2 is fixed. Keep the research's added line about lost saves.
5. `docs/swarm/FIX-QUEUE.md`, P2: add "Must be done before Android is turned on for any child."
