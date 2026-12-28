# Plan: Googlebook OS, the Android-based system replacing ChromeOS

## Verdict: WAIT

Stay on Chromebooks. Build no port, buy no Googlebook for a child, and refuse any offer to move a child's laptop across. One look at any child's laptop is worth doing this week, because an older Chromebook could lose any Android games on it. That is nearer than anything to do with Googlebooks.

Written 22 December 2026. Nothing here has been run on a Googlebook. Pages without a date were read that day.
**PROVEN** = read in our frozen code or seen running. **DOCUMENTED** = a vendor page or Chromium source says so. **GUESS** = reasoning or press only.

## What you need to know first

- Leftajar is a home-built replacement for Google Family Link: a Chrome extension put on Chromebooks by policy, a server at home and a parent web page. It takes one picture a minute. The laptops are not enrolled, so a managed Google account carries the policy.
- "Aluminium" was a codename. It became **Googlebook OS**, on sale in the UK from £999. DOCUMENTED ([Google UK](https://googlebook.google/intl/en_uk/), undated).
- Google promises ChromeOS updates to mid-2034. **That is a ceiling. Each laptop stops at its own date**, and many models end in June 2027. DOCUMENTED ([notice, 23 September 2026](https://support.google.com/chrome/a/answer/16634428?hl=en); [model table](https://support.google.com/chrome/a/answer/6220366?hl=en), undated).
- Many newer *commercial* Chromebooks will be able to move. No model list, date or method is published, nor whether it wipes the laptop. Google writes of customers who "choose" to move. DOCUMENTED (same notice).
- A Googlebook cannot be enrolled. Management starts in the second half of 2027, in stages, with a new licence. No price yet. DOCUMENTED (same notice).

**Why not port now**

1. **Control is probably weaker than on a Chromebook set up this way.** Policy applies only after a separate sign-in to Chrome. DOCUMENTED ([policy steps](https://support.google.com/chrome/a/answer/18359708?hl=en), undated). Work accounts can be removed in Settings. DOCUMENTED ([removal](https://support.google.com/googlebook/answer/18178630?hl=en), undated). Whether a child can do this is untested. If they can, everything stops.
2. **"Is anybody there?" is answered differently.** With the screen lit, Chrome reports `active` however long nobody touches it. Screen off reads as `locked`. DOCUMENTED ([idle.cc](https://chromium.googlesource.com/chromium/src/+/main/ui/base/idle/idle.cc), [IdleDetector, 159](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/ui/android/java/src/org/chromium/ui/base/IdleDetector.java), read 22 December 2026). So 0.2 would probably count free time while the child is away from a lit screen. GUESS.
3. It would be a second system to test, for a laptop a family may never have.

## Smallest useful version: a parent looks, no code

About five minutes a laptop. A parent does it.

**Look only. The choice of longer updates sits in About ChromeOS too, and taking it cannot be undone.** DOCUMENTED ([extended updates](https://support.google.com/chromebook/answer/14514725?hl=en), undated).

Do the look in the account the child signs in with. A managed trial account may have Android switched off, so a missing Play Store there proves nothing.

1. Settings, About ChromeOS, Additional details. Note the model, last update date, version and channel.
2. Find the model in Google's [table](https://support.google.com/chrome/a/answer/6220366?hl=en). **Is there a star (\*)?**
3. Is a message about extended updates showing? Do not press it.
4. Is the Play Store there, and do the games open?
5. If starred: list the games that matter, and whether each saves progress to an account.

Write the answers down, by a letter for each laptop, with the date. No child's name, serial number or account. If there is no record, this step has not been done: ask for it before anything else here.

**What the star means.** Longer updates erase Android apps and the Play Store for good. Saying no means updates stop at the date. DOCUMENTED (extended updates page above). Press also reports older laptops losing the Play Store without the owner agreeing. GUESS ([July 2025](https://techissuestoday.com/google-acknowledges-play-store-chromeos-glitch/), [July 2026, Japanese](https://helentech.jp/issue-chromeos-150-play-store-missing-89287/)). No confirmed fix was found for 2026. If the Play Store vanishes, do **not** wipe the laptop to get it back. Note the version and tell the parents. For the games themselves see `../android-apps-on-chromeos/PLAN.md`.

## What must be proven before any port

Only if a parent proposes a Googlebook, or a home already has one. Use a borrowed or parent's laptop and a pretend child made by a parent (`leftajar/INSTALL.md`, steps 1 to 4). Never use a real child's account. Only a parent makes the account, borrows, buys or signs in.

Set up first: a parent is the laptop's administrator, and the pretend child is an ordinary user. Sign in to Chrome once and check at `chrome://policy` that `ExtensionSettings` says OK, and that Leftajar arrives by itself from our own address. If not, **stop**: Google's page for Googlebooks names only the older `ExtensionInstallForcelist`. DOCUMENTED ([forced install](https://support.google.com/chrome/a/answer/6306504?hl=en), undated).

| # | Do | Pass |
|---|---|---|
| 1 | Fresh user. Open Chrome **without** signing in to it | Leftajar is there, or Chrome will not browse. Otherwise **STOP** |
| 2 | As the pretend child, sign out of Chrome. Join again, then try to remove the account in Settings | Both refused, or the parent page soon shows "No word" and goes on showing it. Otherwise **STOP** |
| 3 | Close every Chrome window for 10 minutes and use an Android app | Minutes arrive, or the gap is honest. Never a false "Not in use" |
| 4 | Screen set to stay on for 10 minutes. Touch nothing, no sound. Log `chrome.idle.queryState(120)` every 30 s, from a throwaway extension under a separate, unmanaged user. Let the screen go off, then wake it with no screen lock set | Expect `active`, then `locked`, then `active`. Record how many minutes were wrong. If it stays `locked` after waking, pictures would stop: **STOP** |

"No word" in test 2 is only an honest alarm. It does not stop the child. The parents must say whether that is enough.

If all four pass, go on to test pictures, an Android app in front, sleep, memory and ways round, then write a **new** plan. Among the ways round, include the Linux Terminal. It can run programs with windows and open links in a Linux browser. DOCUMENTED ([Terminal](https://support.google.com/googlebook/answer/18119222?hl=en), undated). Our policy probably does not reach that browser. GUESS.

**Without a laptop:** Google offers a desktop emulator in the Android Studio preview. DOCUMENTED ([Google](https://developer.android.com/googlebook), undated). Whether it has Chrome with extensions or takes a managed account is unknown. A pass there would not prove tests 1 and 2 on a real laptop. It is a program download, so ask first.

## Steps, in order

1. **Parent:** the look above.
2. **Parent, optional:** block Googlebook sign-in for the child's organisational unit. Google Admin: Devices, Mobile & endpoints, Settings, Universal, Data access, Googlebook sign-in, off. On by default in ordinary editions; the free one is not named. DOCUMENTED ([Google](https://support.google.com/chrome/a/answer/18359124?hl=en), undated). If it is not shown, skip it and pay for nothing. The catch: after a move the child could not sign in with that account at all.
3. **Builder, when these files are next open:** correct one line and keep one warning.
   - `leftajar/INSTALL.md`: "Android apps are off for a managed account **on ChromeOS** unless you turn them on". On a Googlebook the Play Store is on by default for work accounts. DOCUMENTED (same page as step 2).
   - On enrolment: do not assume that the set-up with no enrolment works on a Googlebook. It may, if the child stays signed in to Chrome. The free edition, a self-hosted file and Leftajar are untested there.
4. **Builder, only together with the planned `chrome` field** (a separate change): send the kind of system. Same release, same migration. **Never a job of its own.** If that change has already shipped, wait for the next heartbeat change.

### Step 4 in detail

The code was being merged when this was written. Find the places first, in the folder that is live by then:
`grep -rnE "Heartbeat = |heardFrom|getPlatformInfo|laptopLine|function notice|const notice" leftajar --include='*.ts' --exclude-dir=node_modules`

| File | Change |
|---|---|
| `contract/src/laptop.ts`, `Heartbeat` | `os: z.string().max(20).optional().catch(undefined),` so a bad value can never refuse a heartbeat |
| `extension/src/send.ts`, `heartbeat()` | Before the call: `const os = (await within(chrome.runtime.getPlatformInfo(), 1000).catch(() => null))?.os;` and send `os`. Import `within` from `small.ts`. The heartbeat is how updates are announced, so this must never stop it |
| `server/src/db.ts` | In the same **new** step as `chrome`: `ALTER TABLE laptops ADD COLUMN os TEXT;` Never edit an old step |
| `server/src/laptops.ts` | `heardFrom` writes `beat.os ?? null` every time, so an old value is never shown as fresh. `LaptopRow` and `laptopViews` pass it on |
| `contract/src/views.ts`, `LaptopView` | `os: z.string().nullable(),` |
| `parent/src/parent-page.ts`, `laptopLine` | If `os === 'android'`: "This laptop has changed system. Pictures and time may be wrong." Not "anything but `cros`", or every practice run on a desktop computer would show it |
| The child's pictures page in `parent/src`, not `notice`, which is full (project ruling, 22 December 2026) | Add "what kind of system the laptop has" |
| `contract/test/wire/` | A new file for the new version, with `os` in its heartbeat. Never edit a released one |

A Googlebook answers `android` here, while its browser name string is the same as a Chromebook's. DOCUMENTED ([Google, 5 October 2026](https://developer.chrome.com/docs/extensions/how-to/googlebook)). So never judge by the name string.

**This is a label, not an alarm.** If a move wipes the laptop or loses the Chrome sign-in we get silence. The real alarm is "No word" and "Last heard from".

## Tests that would fail today

From reading the frozen code, not from running it. They belong to step 4. Run `npm run check` afterwards.

- `contract/test/wire.test.ts`: the new sample keeps its `os`. Today the field is dropped.
- `server/test/access.test.ts`: after a heartbeat with `os: 'android'` the overview says `android`. After one without it, `null`.
- `extension/test/worker.test.ts`: the heartbeat carries `cros` from the fake Chrome. Then make `getPlatformInfo` fail, and then never answer: the heartbeat still goes, without `os`.
- `parent/test/pages.test.ts`: `android` shows the sentence. `cros`, `mac` and `null` do not. It uses none of that file's banned words.
- **Guards, which must pass before and after:** the 0.1.0 heartbeat sample is accepted, and `os: 7` never refuses a heartbeat.

No port tests are written here. Until tests 1 to 4 have been run on a real Googlebook, they would only prove our guesses.

## Parent decisions

1. If a laptop is starred: updates, or the Android games? Decide before the date does. A laptop without updates should not stay in use for long.
2. Should a move to Googlebook OS on a child's laptop be refused?
3. Block Googlebook sign-in for the child's organisational unit (step 2)?
4. When a laptop dies or nears its date, the advice is another Chromebook with a late update date. Agreed? Prices were not researched.

## Cost, privacy and undoing it

- **Money:** £0. **Running cost:** one short word in each heartbeat, too small to matter. **Time:** a parent's few minutes now, and one look in July 2027.
- **Privacy:** step 4 sends one more fact home, the kind of system. The child is told. It goes to nobody else. Trials use made-up pages only.
- **Undo step 4:** send out the older extension with `npm run undo` in `release/`. Leave the database column: an older server refuses a newer database (PROVEN, `openDatabase`), so hide the line in a new server version.
- **Undo step 2:** turn the setting back on. **Undo a trial:** remove the pretend child from that laptop, then a parent suspends the account.
- **Cannot be undone:** extended updates. For a move to Googlebook OS Google has not said, so assume it cannot.

## When to look again, and when to stop

**Look again if** Google publishes the list of models that can move; management opens for Googlebooks; a laptop is offered a move or has under 12 months of updates left; or a laptop dies. **Otherwise once, in July 2027:** read the 23 September notice again and compare.

**Stop if**
- test 1 or 2 fails. Do not look for clever ways round it. Buy a Chromebook, or wait for real management;
- a port needs a separate Android program to see the screen. That is a new project, and its own decision;
- somebody wants a "works on any system" layer to prepare. There is nothing to prepare for yet;
- step 4 grows beyond the table above. Leave it out. Silence already covers the worst case.
