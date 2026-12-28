# One picture a minute: doing it reliably, and what it misses

Leftajar. 22 December 2026. Method, measurements and a simulation. **Nothing here ran on a Chromebook.** The browser tests used Chromium 151 on a fast desktop computer, with no window on show.

Labels: **[read]** I opened the page or source file. **[code]** read in our prototype. **[ran]** measured today. **[calc]** arithmetic. **[choice]** my judgement. **[guess]** an invented input. **[test]** needs a real laptop.

## 1. The answer

1. **A plain one-minute timer works.** Chrome put our code to sleep between pictures and woke it eight times out of eight, with 60.0 seconds between each. [ran]
2. **The prototype does not do this yet.** Its rule gives one picture every **90 seconds**, and none while a child watches a video without touching the laptop. Section 3 has the fixes.
3. **What it catches.** Something on screen for a minute is almost certain to be pictured. 20 seconds: one chance in three. 5 seconds: one in twelve. Anything that keeps happening gets caught.
4. **Keep every picture.** The usual "near-duplicate" test called a page *with a new unkind comment* the same as the page without it. [ran] Never use it to throw pictures away.
5. **Full width, JPEG quality 60.** About 70 KB on a small screen, 100 KB on a larger one. An evening is roughly 5 to 15 MB per child.
6. **The one thing to add later: a picture when a comment or chat message opens or arrives on a page.** About 12 extra pictures an evening on my guesses, aimed at unkind messages in both directions, sent and received. Prove it on a real shared Google Doc first.

## 2. What one a minute catches

Chance of at least one picture while the thing is showing in the front page. [calc, and the simulator agrees within half a point]

| On screen for | Once | Happens 3 times | Happens 10 times |
|---|---|---|---|
| 5 seconds | 8% | 23% | 58% |
| 20 seconds | 33% | 70% | 98% |
| 60 seconds | about 100% | about 100% | about 100% |

The repeat columns assume the times are unrelated to each other.

So a pattern of nasty comments will show up. One quick message, deleted at once, probably will not.

**How long do people stay on one thing?** A study of 30 student laptops put the middle value at 20 seconds. [read, S1] Those were students, not young children, but expect many short visits to be missed.

**Never caught, at any speed:**

| Missed | Why |
|---|---|
| A tab behind the front one | Chrome only pictures the active tab of a window [read, S2] |
| The other half of a split view | The call asks the window for its one active tab [read, S3]. Which half that is needs a [test] |
| A popped-out video | The page's picture shows a black box saying "Playing in picture-in-picture" [ran] |
| Chrome's own pages, such as settings | Refused [ran] |
| Android apps, the Files app, the desktop | Outside Chrome's pages |
| Text below the fold, or a comment panel left shut | Not on screen |
| Copy-protected films | May come out black [test] |

For the first three, the list of open tabs can say what else was open or making a sound. It cannot show it.

## 3. Faults to fix in the prototype

I changed nothing in that code. It may have moved on since, so check each one is still true.

| # | Now [code] | Effect | Fix |
|---|---|---|---|
| 1 | A 30 second alarm skips unless 60 seconds have passed since the last picture, and that time is stamped *after* the picture (`worker.ts`, `regularPicture`) | When the 60 second alarm comes, slightly less than 60 has passed, so it waits for the next. I copied the rule and got gaps of exactly 90.0 seconds, seven in a row [ran] | A separate one-minute alarm just for pictures |
| 2 | Needs a touch or key in the last two minutes | A film watched hands-off is charged as play but never pictured | The "in use" rule in section 4 |
| 3 | Holds 20 unsent pictures, then drops the oldest (`pictures.ts`) | 20 minutes offline | Section 7 |
| 4 | All waiting pictures sit in one storage entry, and every save turns every entry into text to compare it (`store.ts`) | Harmless with 20. With 600 it would process up to 80 MB each time, several times a minute [calc] | One database record per picture |
| 5 | No time limit of our own on taking a picture. Chrome sets none on this call either [read, S4] | One stuck picture could hold up everything queued behind it, time limits included | Give up after 5 seconds |
| 6 | No check for a password box; only addresses are checked | A sign-in page on an unlisted site would be pictured | Check for one before and after. If unsure, no picture |
| 7 | A notification for each picture | 60 an hour | Drop it. See screens-child.md |

**One to watch.** screens-docs-abuse.md found a hidden `accounts.google.com` frame inside Google Docs. The prototype refuses a page if *any* frame is on the never-picture list. If sign-in pages go on that list, **Docs would never be pictured at all**. Refuse for a hidden frame only when it is a help site.

## 4. The timer, exactly

**In use** means the laptop is unlocked **and** any one of these is true:
- there was a touch, key or mouse move in the last 2 minutes;
- any tab is making sound, muted or not;
- a page says a video is playing, even a silent or popped-out one.

Chrome's own idle signal goes by input alone [read, S5, S6], so a child watching a film looks idle. That is why the other two are needed. The third needs a small page script that the design already plans for time limits. **Use one shared "in use" answer for both the clock and the pictures**, so a charged minute never lacks a picture just because the two rules differ. [choice]

Two side effects. Music left on in an empty room keeps the pictures coming until the lid shuts. That is harmless, and matches the clock. A long page read without touching pauses pictures after 2 minutes. Whether a game controller counts as input is not known. [test]

**Each minute:**
1. The alarm fires. If not in use, stop.
2. Find the front window and its active tab.
3. Check the address, every frame, and password boxes. Not allowed? Stop, saying nothing about why.
4. Page still loading? Wait 3 seconds and start again at step 2, once only.
5. Take the picture. Give up after 5 seconds.
6. Repeat the checks. If the tab, address or window changed, throw it away.
7. Save it with the real time, then send it.

Keep the timer regular. A random moment in each minute sounds cleverer, but gaps could then reach two minutes and a 60 second event would drop from near certain to 83%. [calc]

| When | What happens |
|---|---|
| Lid shut or asleep | No pictures. An alarm does not wake the laptop [read, S7] |
| Wakes up | A missed repeating alarm fires once, not once per missed minute, then a fresh minute starts [read, S7]. If the lock screen is up, no picture |
| Lock screen | Never pictured. Chrome reports "locked" [read, S5] |
| Just unlocked | The next picture is up to a minute away. Accept it |
| Screen dimmed, nobody there | Not in use after 2 minutes, unless something is playing |
| Chrome restarts or our code updates | Check the alarm exists each time our code starts, as Google advises [read, S7] |

Make the laptop lock when the lid shuts. There is a policy for it, though it does not apply when docked to a monitor. [read, S8] **Leave the "disable screenshots" policy off**: it blocks ours too. [read, S9]

### Gaps
Gaps should be shown honestly. But a gap that says "private page" would give away a visit to Childline. So every minute without a picture looks the same, to parents and child: **"No picture this minute"**. Lid shut, bank, password, new tab, help site or fault: same words, no reason. The laptop does not send the reason either. The page never says "in use, but no picture".

The cost is that a gap cannot tell you something is broken. Use a separate "pictures are not working" sign, set only after a real fault, such as Chrome failing on ordinary allowed pages for 10 minutes. Gaps must never set it off.

## 5. More than one window

- Chrome allows **two pictures a second for the whole extension**, not per window. Three at once over two windows gave two pictures and one refusal. [ran] One a minute is nowhere near that.
- A window that was not in front, and one that was minimised, both still gave a picture. [ran] My test had no real screen, so whether a *covered* window gives a fresh picture, an old one or none is unproven on ChromeOS. [test]
- That cuts both ways: we could picture a window the child cannot see. Never picture a minimised one.

**If pictures of the whole Chrome desktop are wanted,** note that screens-desktop-source.md found the direct route blocked by a list Google controls. One fallback fits this timer: each minute, picture every window on show, front one first, at least 600 milliseconds apart, each with its own checks. Two windows means twice the pictures and megabytes below. Sections 4, 6 and 7 stay the same.

## 6. Size, and near-identical pictures

**Size** [ran]. Five invented pages, plus Wikipedia's volcano article and a BBC Bitesize page.

| Saved as | 1366 x 650, average (largest) | 1920 x 960, average (largest) |
|---|---|---|
| **JPEG, quality 60** | **70 KB (108)** | **103 KB (190)** |
| JPEG, quality 40 | 54 KB (86) | 78 KB (152) |
| WebP, quality 60 | 54 KB (133) | 82 KB (253) |
| WebP, 1024 wide, quality 50 | 26 KB (46) | 19 KB (44) |

Real games and films may be bigger than my drawn scenes. I could read 14 pixel comments by eye in full width, 1024 and 800 wide copies of the small screen, but screens-docs-abuse.md ran text recognition and found words garbled at 800 wide. **Keep full width.** Shrinking saves space nobody is short of, and costs the words you want to read. WebP saves about a fifth but needs an extra step on the laptop. Not worth it yet.

**Near-duplicates** [ran]. The usual method shrinks a picture to a 64 point fingerprint and counts the points that differ. Any useful cut-off has to forgive a few points.

| Two pictures, one minute apart | Fingerprint difference (of 64) | Small squares changed |
|---|---|---|
| Nothing changed | 0 | 0 |
| Only the text cursor blinked | 0 | 0 |
| One word typed | 0 | 1 |
| **Unkind comment added** | **1** | **15** |
| One-word comment added | **0** | 5 |
| Kind comment swapped for an unkind one | **0** | 10 |
| New chat message | 3 | 5 |
| Page scrolled six lines | 11 | 322 |
| Video, one minute later | 39 | 577 |

The fingerprint would delete exactly what you are looking for. A finer, 256 point version gave the unkind comment 6 and the swap 2, no safer.

**So:** keep every picture, each with its own time. Deleting one would also leave a false gap. To save *reading*, let the parent page fold a run of pictures of one page into a strip. Decide that by small squares (32 pixels wide, counted when over 20 pixels clearly change). That told every real change from a blinking cursor in this small test. Show the last picture, the count, and a mark where something changed. The rest are one tap away.

## 7. Sending and storing

| | Per child |
|---|---|
| Two hours in use | 120 pictures, 8 to 12 MB, or 11 to 17 MB as sent in today's format [calc] |
| **Four hours of use a day in all** | **240 pictures and 17 to 25 MB a day; about 120 to 175 MB for a week. Double both with two windows on show** [calc] |
| Average upload | about 12 to 18 kilobits a second [calc]. Any home or phone link copes |
| Sent over a phone hotspot | up to 17 MB for that evening. Offer "send only at home" if data is tight |
| 10 hours offline | 600 pictures, 42 to 62 MB |
| Catching up after that | 7 to 11 minutes at 1 megabit a second; about a minute at 10 [calc] |

**Queue:** one record per picture in the browser's database (IndexedDB), oldest sent first, one at a time, removed only when the server says it has it. Hold up to **3,000 pictures or 300 MB**, whichever comes first, and nothing older than 7 days. [choice] At two hours a day that is over three weeks, so age ends it first. If full, drop the oldest and show a gap. The extension already asks for "unlimitedStorage", which Google says lifts the normal limit and protects against clearing. [read, S10] Send the time limits' data first; pictures must never delay a rule change.

The server accepts 1,500 pictures per child in 24 hours. That is ample for one window. With several windows and a holiday backlog it would delay some, not lose them. [code]

**Battery and processor.** On the test computer, taking and packing one picture took 6 to 23 milliseconds, after a slower first one. [ran] That says nothing useful about a cheap Chromebook, so I give no figure. Settle it with the test in section 9. The timer itself does not need our code to stay awake: Chrome stops idle code after 30 seconds [read, S11] and the alarm wakes it. In practice the time limits and the link to the server will keep it awake much of the time anyway.

## 8. The simulated evenings, and what to add later

I ran evenings A, B and C from homework-model.md (130, 90 and 75 minutes in use), 500 times each per row, and hid one short event in each. **How often a child scrolls, types or switches is my [guess],** so trust the pattern, not the decimals. Expect about 3 points of noise.

**Chance of catching it, in per cent: 5 seconds / 20 seconds.** Every rule except the prototype's caught 60 second events.

| Rule | Quick switch to another page | Opens a comment in a Doc | Message lands on an open page | Chat drawn inside a game | Pictures, evening A / B / C | MB, A / B / C |
|---|---|---|---|---|---|---|
| **One a minute** | 7 / 32 | 9 / 34 | 8 / 35 | 7 / 33 | 130 / 90 / 75 | 9.7 / 6.6 / 5.3 |
| Prototype today | 6 / 22 | 6 / 24 | 6 / 24 | 6 / 24 | 75 / 56 / 41 | 5.9 / 4.2 / 3.1 |
| Every 30 seconds | 16 / 66 | 19 / 69 | 17 / 64 | 15 / 65 | 260 / 180 / 150 | 19 / 13 / 11 |
| Every 20 seconds | 25 / 100 | 23 / 100 | 23 / 100 | 25 / 100 | 390 / 270 / 225 | 29 / 20 / 16 |
| Minute + **comment or chat opens or arrives** | 8 / 35 | 100 / 100 | 100 / 100 | 7 / 33 | 144 / 106 / 81 | 11 / 7.7 / 5.7 |
| Minute + comment panel opens, only | 8 / 33 | 100 / 100 | 9 / 36 | 7 / 33 | 136 / 96 / 77 | 10 / 7.0 / 5.5 |
| Minute + page or tab change | 99 / 100 | 11 / 42 | 12 / 46 | 9 / 37 | 213 / 117 / 145 | 17 / 8.5 / 11 |
| Minute + scrolling settles | 16 / 54 | 15 / 54 | 19 / 62 | 7 / 33 | 323 / 158 / 230 | 26 / 11 / 18 |
| Minute + typing pauses | 14 / 49 | 30 / 75 | 23 / 67 | 7 / 33 | 273 / 253 / 99 | 20 / 18 / 6.8 |
| Minute + any change on the page | 87 / 100 | 100 / 100 | 100 / 100 | 69 / 99 | 949 / 781 / 393 | 71 / 58 / 29 |
| Minute + media starts | 8 / 33 | 9 / 34 | 8 / 35 | 7 / 33 | 135 / 92 / 79 | 9.9 / 6.7 / 5.5 |
| Minute + notification | 8 / 33 | 9 / 35 | 9 / 35 | 8 / 34 | 134 / 93 / 77 | 10 / 6.8 / 5.5 |
| Minute + all of these | 83 / 100 | 100 / 100 | 100 / 100 | 70 / 99 | 1159 / 868 / 571 | 88 / 64 / 42 |

The prototype caught 65% to 69% of 60 second events. Extra pictures wait for the page to settle and are at least 5 seconds apart. **The 100s are built in, not discovered:** they assume our code always notices the signal, which real pages will not honour. What the table really compares is which moments a trigger can cover at all, and what it costs. Sizes are for the small screen; add about half for the larger one.

**What it shows**
- **Comment or chat, opening or arriving** costs about 12 pictures an evening and covers both directions in a shared Doc: what a child sends and what is sent to them. Watching only for the panel to open costs about 5, but misses a message landing on a page already open.
- **Page or tab change** costs about 60. It is the simplest to build, needs nothing from inside pages, and shows nearly every page visited. That helps with homework or personal interest. It does little for comments.
- **Any change on the page** catches nearly everything and takes 7 times the pictures. In my model most come from a Doc or game updating itself.
- **Media and notifications** add almost nothing.
- **Every 30 seconds** doubles the chances for double the pictures. It is the easy fallback.
- **Chat drawn inside a game** gives no signal a page script could use, so only a faster timer reliably helps. "Any change" scores well there only because my model has games altering their page constantly.

With every habit three times as frequent, the order was the same: about 37 extra pictures for comments and chat against about 165 for page changes.

**Recommendation: comments and chat first, but only once it works in a real shared Doc.** screens-docs-abuse.md found that Docs builds comments from named page parts, so it looks possible. It also suggests copying the comment text each minute; the same small script could do both. If Google changes those parts, the extra pictures stop and the minute timer carries on. If the Docs test fails, add page or tab change instead. **Add neither until two weeks of the plain timer show that something was missed.**

## 9. Tests on a real laptop

| Test | Pass |
|---|---|
| One hour of ordinary use, then compare times | 60 pictures, give or take 1, none more than 65 seconds apart |
| 20 minutes of video, no touching; then again muted, and popped out | 20 pictures each |
| Shut the lid 10 minutes, open, wait at the lock screen, unlock | None while shut or locked, no burst after, first within a minute |
| Shared Doc between two test accounts, ordinary comment size | Pictured, and every word readable |
| Page with a password box; a listed help site; the same in a frame | No picture, and all three gaps look alike |
| Split view, two windows side by side, one covering another | Write down which part each picture shows |
| Wi-Fi off for a day | All arrive later with true times |
| Kill our code between pictures, and restart Chrome | Next picture within a minute |
| Same film for two hours from full charge, pictures on, then off, twice each | Battery difference under 3 points [choice] |
| Compare the laptop's system log with the server | ChromeOS writes "Screenshot taken" for every picture [read, S4], so counts should match, less any thrown away |

## 10. What this does not settle

- Everything marked [test], and how real children behave.
- Pictures will include other children's names and words. They could, rarely, include something illegal to hold. screens-others.md and screens-custody.md cover both.
- A comment caught in one picture is still only a moment. Its meaning comes from talking to the child.
- Google changing how Docs or Chrome works.

**To repeat it:** `prototypes/screens/capture/` holds the probe, `timing.mjs`, `measure.mjs` and `simulate.mjs`. They use only the browser already installed; `measure.mjs` also opens the two public pages named above, and tries a NASA page that did not answer. All names and messages in them are invented.

## Sources
All opened 22 December 2026. Chromium files are the main branch, which a given laptop may not match.

- S1. Reeves and others, Screenomics: https://jenpan.com/jen_pan/screenomics.pdf
- S2. Chrome tabs, captureVisibleTab and its limit: https://developer.chrome.com/docs/extensions/reference/api/tabs
- S3. TabsCaptureVisibleTabFunction: https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/api/tabs/tabs_api.cc and GetActiveTab: https://raw.githubusercontent.com/chromium/chromium/main/chrome/browser/extensions/browser_extension_window_controller.cc
- S4. CaptureAsync: https://raw.githubusercontent.com/chromium/chromium/main/extensions/browser/api/web_contents_capture_client.cc
- S5. Chrome idle: https://developer.chrome.com/docs/extensions/reference/api/idle
- S6. Idle time on ChromeOS: https://raw.githubusercontent.com/chromium/chromium/main/ui/base/idle/idle_chromeos.cc and https://raw.githubusercontent.com/chromium/chromium/main/ui/base/user_activity/user_activity_detector.cc
- S7. Chrome alarms: https://developer.chrome.com/docs/extensions/reference/api/alarms
- S8. ChromeOsLockOnIdleSuspend: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ChromeOsLockOnIdleSuspend.yaml
- S9. DisableScreenshots: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/DisableScreenshots.yaml
- S10. Extension storage: https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies
- S11. Worker lifecycle: https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
