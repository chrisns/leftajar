# Plan: a child's Android phone

Written 22 December 2026. No phone, account or console was touched.

**PROVEN** = read in source code, not run. **DOCUMENTED** = the maker says so. **GUESS** = needs a test. Links were opened on 22 December 2026, for this plan or for the research behind it. Most pages carry no date.

## Verdict: wait
Build nothing now. For a child's first phone, use Family Link alone. Write an app only when **all five** are true:
1. A child has an Android phone.
2. Family Link has run on it alone for a month.
3. The parents can write down one question about a **named app** that Family Link does not answer, such as "what is this game like?". "We would like to see more" does not count.
4. Leftajar 0.2 is proven on the laptops.
5. The phone runs Android 14 or later. The safer way to take a picture needs it ([API 34][1], 12 December 2026).

If 3 finds nothing, close this topic. That is a good result.

**Never:**
- Never take full control of the phone ("device owner"). It means planning on a wipe, losing Family Link there and owning a lock app.
- Never fight the switch. The app must not turn itself back on, cover Settings or resist removal. It is possible without a wipe. It could lock a child out of real accessibility help.
- Never picture browsers, messages, calls, contacts, email, photos or a help app. Never read typed text. Never hide the app or give it a false name.
- Never build our own phone limits. If Family Link's fail in a named way, try TimeLimit first, and copy nothing: it is GPL-3.
- Never remove supervision from, or delete, a child's existing account to make this work.

## Background
- Leftajar is a Chrome extension, a home server and a parent page. It pictures Chrome windows on a child's Chromebook once a minute.
- Chrome on ordinary Android phones does not run extensions ([build switches][2]). PROVEN. So a phone needs a separate app, in a new language, with its own updates.
- An app with the **accessibility permission** can take pictures with no prompt each time ([Android][3]). DOCUMENTED. Bark, a paid product, uses that permission beside Family Link ([Bark][4], 11 June 2026). DOCUMENTED. **Nobody was found showing USB install, accessibility and Family Link working together.**
- The permission is very powerful: the app could read nearly everything on screen. A leaked signing key would be worse than on a laptop.
- The child can switch it off in Settings. That is our choice. We show the silence instead.

## Smallest useful version: no code
Do this when a phone is coming.

1. Ask whether it must be a smartphone. Calls and texts alone need none of this.
2. Set up Family Link: daily limit, bedtime, app approval, location. Leave "apps from unknown sources" off.
3. **Before you choose the next setting, add Childline (0800 1111) and Shout (85258) as approved contacts,** and check both show as approved. It would probably shut them out. GUESS. Send nothing to test it. If either cannot be added, do not use the setting until the parents have agreed what replaces it. (A project ruling, 22 December 2026, from `../messaging-apps/PLAN.md`, step 6.) Then for calls and texts choose **"Only contacts I add"**. The middle setting lets strangers into approved groups ([Google][5]). DOCUMENTED.
4. Keep homework on the laptop. Family Link allows only a *school* account as a second account ([Google][6]). DOCUMENTED.
5. Tell the child what Family Link shows. Look again after a month and write down question 3 above.

**Only if the phone has a managed account and no Family Link:** first test the free Chrome site blocks through Google Admin. No code. Whether the free edition covers phones is unconfirmed. This is not a way round supervising an ordinary child account.

## The app, if the five conditions are met
One phone, one to five named apps, one picture a minute. No limits, no browser, no app-use report (Family Link has one), no Play listing, no self-update.

### Step 1. Throwaway trial on a spare phone (the thing to prove first)
Use a spare phone of the **same make and Android version**, made-up data, and no real child's account. Pictures stay on the phone. Nothing on the server changes. Put it in `prototypes/android-phone/`.

| File | Job |
|---|---|
| `AndroidManifest.xml` | One accessibility service. Backup off. The honest flag `isMonitoringTool = child_monitoring` ([Google][7]). Never claim to be a disability tool |
| `res/raw/allowed_apps.txt` | The named apps, by package name. The only list. Changed by a new build |
| `Decide.kt` | Plain function, no Android in it: `decide(before) -> Picture(windowId, app) or Gap(reason)` and `stillSame(before, after)`. The rules below are its tests, in `DecideTest.kt` |
| `Watcher.kt` | The service: once a minute look, decide, take, look again, keep or bin |

**Rules for `decide`:**
- Take a picture only if the screen is unlocked and exactly one app window is showing, and it is on the list.
- Anything else in use is `not-pictured`, always that word: another app, split screen, keyboard open, notification shade down, window name unreadable. Never say which. A finer reason could reveal a call for help.
- Locked or asleep is `not-in-use`. A listed app that would not picture is `failed`.
- Look again after the picture. If anything changed, bin it and record `not-pictured`.
- Use `takeScreenshotOfWindow`, not `takeScreenshot`. In Android 17's code it captures that one window's own surface and refuses a protected one ([source][8], read through a page summariser: reread it). So a message dropping down over a game should not be in the picture. **GUESS until test 3 passes.** The first research did not note this.
- Show an ongoing notice while it runs. If the phone lets a child swipe it away, put it back at the next picture.

**Trial tests, in this order.** Stop at the first failure marked STOP.

| # | Do | Pass |
|---|---|---|
| 1 | With supervision on, allow Developer Options in Family Link, install by USB, switch accessibility on, turn Developer Options off, restart | A picture arrives with no taps. **STOP** if Family Link or the phone switches it off |
| 2 | Install a second version over the first by USB | Pictures resume, permission not off or greyed out |
| 3 | List one game. Use it, a browser, messages and a call to a second spare phone, ten minutes each. Send an invented help-line message during the game, 20 times, each just before a picture is due | Pictures of the game only. Zero show the message. Nothing in the log names another app. **Any failure: STOP** |
| 4 | Three hours of listed games, with rests | Every minute is a picture or a reason. At least 95% pictures, not counting correct skips |
| 5 | Separately: accessibility shortcut, force-stop, battery saver, ten hours idle | Never a false "all well". After idle, first picture within two minutes of opening a listed game |
| 6 | Same use with and without the app, three days each, Android's battery page | Under 3 points a day extra |
| 7 | Let Family Link lock the phone. Open the emergency call screen. **Do not dial** | Both work as they do without the app |
| 8 | Take the next monthly Android update, then repeat 1 (restart only) and 3 | Still passes |

### Step 2. Join it to the server
First re-read the contract: it was mid-merge when this was written. Run `grep -rnE "Source =|DayView =|FROM minutes|laptopsOf" leftajar --include='*.ts' --exclude-dir=node_modules`.

**A phone cannot send a minute today.** PROVEN. `Source` in `leftajar/contract/src/laptop.ts` allows only `window`, and every picture needs a web address that passes `mayPicture()`. Do not invent a fake address for an app: it would end up in site totals and homework rules. Do not widen `Source` either: `contract/src/api.ts` warns that a new kind breaks "My pictures" on older laptops. **Keep phones in separate fields, which old laptops ignore:**

| Where | Change |
|---|---|
| `contract/src/laptop.ts` | `PairRequest` gains `kind: 'laptop' or 'phone'`, default `laptop`. New `PhoneMinute = { id, at, app: { id, name }, picture: PictureUpload }` |
| `contract/src/api.ts` | New call `sendPhoneMinute`. Reuse `pair`, `heartbeat` and `sendGaps` as they are. The phone ignores `newestVersion`. `wire.test.ts` will ask for a sample: add a new file, never edit a released one |
| `contract/src/views.ts` | `DayView` and each child in `Overview` gain `phones`, default empty. Never put a phone in `laptops` |
| `server/src/db.ts` | A **new** migration step: `ALTER TABLE laptops ADD COLUMN kind TEXT NOT NULL DEFAULT 'laptop'`. Phone minutes use the same tables, so sealing and deletion already cover them |
| `server/src/minutes.ts`, `laptops.ts`, `day-view.ts` | `savePhoneMinute()`. Refuse a phone's token on `sendMinute` and a laptop's on `sendPhoneMinute`. Split by `kind` |
| Every other reader of `minutes` | Skip phones. A phone minute has no page and must never count as homework, fun time or searchable text |
| `parent/src` | A "Phone" strip headed by app name, for parent and child. Own gap words: "The phone may be off, away from home, or Leftajar may be switched off." |
| `leftajar-phone/` (new) | The trial code rewritten, plus `Shelf.kt` (queue, oldest dropped as `no-room`), `Send.kt` (home address only, Wi-Fi only) and one screen to pair and show the notice |

- The accessibility service itself sends the heartbeat. Then a dead service goes quiet, whatever Settings says.
- The service may call sleep `not-in-use` only if it was running at both ends. Otherwise leave it as "No word".
- The child sees every phone picture in "My pictures" on their laptop. If they have no laptop joined, build that view on the phone **before** any real use.

### Step 3. One child, one app
Tell the child first, with the phone in both your hands. Repeat trial tests 1, 2 and 3 on the real phone before joining it to the server. Turn Developer Options off again. Look again together after two weeks.

## Tests that would fail today
By reading, not run. Run `npm run check` in `leftajar` once the change is in.

- `contract/test/contract.test.ts`: `sendPhoneMinute` accepts an app picture with no web address. No such call exists.
- `server/test/pictures.test.ts`: join a phone and send one minute. It appears under `phones` for the parent **and** in that child's `myDay`, never under `laptops`, never for another child.
- `server/test/access.test.ts`: each kind of token is refused on the other's call.
- `parent/test/pages.test.ts`: a phone on version 0.1.0 is not told the extension's newer version "is on its way", and a phone heard from now does not hide a laptop silent since yesterday. Today both would happen, because all devices are one list.
- `DecideTest.kt`: a listed game with the shade down, keyboard open, split screen, or a changed window after the picture gives `not-pictured`, with no app name.
- Guard, passes today and must stay so: the `myDay` reply with `phones` added is still read by the 0.1.0 wire sample.

## Parent decisions
1. Smartphone, simple phone, or not yet?
2. Which apps, by name, and what question would pictures answer?
3. Are you content that the child can switch it off, and that you will talk rather than lock?
4. Friends in a game's chat have agreed to nothing. Is picturing them fair? If not, leave that game out.
5. Will a parent keep the signing key safe and update by cable? Lose the key and the app must be removed and joined again.
6. May a pretend child account be made for the trial? Only a parent may make one.

## Running cost and privacy
- **Money:** £0 a month expected. No Play account and no hobby developer account while USB installs stay exempt ([Google][9]). DOCUMENTED. A spare phone is the only likely purchase.
- **Data:** about 18 MB a day for three hours, so about 130 MB held for seven days. GUESS, at 100 KB a picture. Measure in trial test 4.
- **Time:** a cable update for each fix, and trial tests 1 to 3 again after each big Android update. This upkeep is the real cost.
- **Privacy:** worse than today. It adds a powerful permission to a personal device and pictures other children's words in games. Named apps only is what keeps it bearable. Nothing goes to any company.

## How to undo it
1. Turn off the accessibility permission. Then uninstall in Settings. Family Link is untouched.
2. Cancel the phone's token on the server, the same way as for a lost laptop: `node admin.mjs remove-laptop <id>`. Its pictures go at the normal age.
3. Leave the database column in place: an older server refuses a newer database. Ship a new server version with the phone parts hidden.
4. Check that Developer Options and "apps from unknown sources" are both off.

## When to stop
- Trial test 1 or 3 fails. Do not weaken the skip rules to get more pictures.
- Two months pass and nobody has used the pictures to answer the question.
- The child keeps switching it off. Talk; do not add a lock.
- Android stops this kind of app for children, as Advanced Protection already does when switched on ([Google][10]). DOCUMENTED. Do not look for a way round.
- USB installs need registration. Then choose between the free hobby account and ending it.
- Self-update starts to look necessary. It probably needs "unknown sources" left on for good, which weakens app approval.

[1]: https://learn.microsoft.com/en-us/dotnet/api/android.accessibilityservices.accessibilityservice.takescreenshotofwindow
[2]: https://github.com/chromium/chromium/blob/main/extensions/buildflags/buildflags.gni
[3]: https://developer.android.com/reference/android/accessibilityservice/AccessibilityService
[4]: https://support.bark.us/hc/en-us/articles/360050416571-Installing-or-Updating-Bark-for-Kids-on-Androids-Supervised-with-Family-Link
[5]: https://support.google.com/families/answer/15843584?hl=en
[6]: https://families.google/familylink/faq/
[7]: https://support.google.com/googleplay/android-developer/answer/12955211?hl=en
[8]: https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/services/accessibility/java/com/android/server/accessibility/AbstractAccessibilityServiceConnection.java
[9]: https://developer.android.com/developer-verification/guides/faq
[10]: https://blog.google/security/android-advanced-protection-updates/
