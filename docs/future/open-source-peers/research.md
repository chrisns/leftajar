# Similar tools: ideas worth taking, licences, and failures to learn from

Researched 22 December 2026. Reading only. None of these tools was installed or run, and none of our tests was run.

- **PROVEN**: read today in the project's own code, licence, history or fault list, or in our frozen code. It is not a test by us.
- **DOCUMENTED**: the maker, a researcher or a news report says so. Web pages were mostly read through a tool that summarises.
- **GUESS**: my reasoning, or something seen only in search results.

Numbers in [ ] are links at the end. GitHub figures came from its API on 22 December.

**Read first, not repeated here:** `topics/buy-vs-build.md` (products against the brief, SCOUT, LeechBlock), `topics/screens-others.md` (picture rates, Truple on a Chromebook, school tools), `research/osm.md` (open-screen-monitor). This file adds newer tools, their fault lists, and a check of our code against those faults.

## 1. The answer

1. **Nothing I found replaces Leftajar.** Good self-hosted family tools have appeared since May 2026, but none I found covers a Chromebook with pictures. SCOUT is still the nearest on Chromebooks, has no pictures, and has had only dependency updates since 28 November. PROVEN as far as the search goes [1][2][3][4]
2. **Copy no code. Read their fault lists.** I took twelve faults that others hit and read our code against them. Nine look handled, one is a gap we already knew, one needs a look by eye, and one needs a test I did not find in our notes. Section 3.
3. **That test: an hour of video, untouched, with developer tools shut.** ActivityWatch, with 20,000 stars, uses a one-minute Chrome alarm as we do. On Chrome it lost the middle of long videos. If that happened to us, the parent would read **"Not in use"** over an hour of watching. Section 2.
4. **The worst danger in a picture tool is its own store of pictures.** Two companies exposed over 300 million and over 21 million. Keeping few, at home, for a few days is our best protection. Section 5.
5. **"Works offline" is a claim to prove, not to state.** ScreenGuard promised it and LittleBrother needed it. Both let a child play on without the server.
6. **Most small tools like this fade.** Of 23 family projects over a year old in my search, 18 had not been touched for a year. Plan to keep this alive yourself. PROVEN as a count, rough as a sample.

**Build nothing new because of this file.** Run the tests in section 7. Look again once a school term.

## 2. The timer that stops during a film

ActivityWatch's Chrome extension notes the page in use once a minute with `chrome.alarms`.

| What happened | When | Label |
|---|---|---|
| It said it was connected when nothing had been sent for four days | October 2022 | PROVEN [5] |
| On Chrome, a long stay on one tab recorded only its first and last minute. YouTube was the usual case | From September 2025 | PROVEN [6] |
| Users saw it **go away when developer tools were open** on the worker | Same report | PROVEN [6] |
| A maintainer said they had tried to fix it about six times, and found each time that it was not fixed | October 2025 | PROVEN [7] |
| The cure chosen: a hidden page that messages the worker every 20 seconds | Merged 10 April 2026, released 8 September | PROVEN [8][9] |

**What is not known.** Nobody there proved the cause. An alarm is meant to wake a stopped worker [10]. Their old code also made the alarm again at each start, and Chrome replaces an alarm of the same name [11], so part of it may be their own fault. GUESS. I saw no report from ChromeOS.

**Why it matters here.** PROVEN by reading `leftajar/extension/src/worker.ts`:

- 0.1 does nothing to stay awake between minutes. Its one keep-awake runs only while sending.
- If alarms stall while Chrome stays open, the next minute files the whole stretch as `not-in-use` (line 110). The comment there says time with no alarm "was sleep". That is a guess written down as a fact.

`redteam/19.md` (clock moved) and `redteam/20.md` (full disk) found two other ways to the same false line. This is a third, seen in real use elsewhere. `tune/3b.md` already has a patch, for the clock fault, that keeps the worker awake while the laptop is in use. **This is a separate reason to take it.**

**A trap.** `vm-platform-tests.md` section 11 found that making the alarm again at every start cures the clock fault. Done plainly, with only a one-minute period, each wake-up would push the next picture a minute away. Our `keepTime` avoids that: it leaves a healthy alarm alone, and otherwise works out the time from the last picture. Keep that part whatever else changes. PROVEN by reading, plus [11].

**If test 1 in section 7 still fails with 3b's patch,** delete this line from `oneMinute()`:

```diff
-    if (alive && !lost && last !== null && at - last > 1.5 * minuteMs) await addGap(worker, joined.deviceId, last + minuteMs, at, 'not-in-use');
```

The server then shows "No word" for that time. Its long wording ("off, away from the internet, or not running Leftajar") would also need "or asleep, or its timer stopped". The cost: a shut lid also reads "No word". `redteam/19.md` and `redteam/20.md` touch the same line, so make one change that serves all three.

## 3. Faults others hit, checked against our code

"Handled" means by reading only. `FIX-QUEUE.md` lists other faults in some of the same places.

| Fault elsewhere | Ours |
|---|---|
| **Server unreachable at start, so no limit.** ScreenGuard: 465 seconds used on a 300 second limit in the maker's re-test. Fixed 22 December 2026 [12]. LittleBrother lost its rules the same way in 2023 [13] | **Handled.** Rules, time used and orders are saved on the laptop, and each look works from them |
| **Wi-Fi off, not noticed for about 16 minutes,** and limits not kept [14] | **Handled.** Judging does not wait for home, and every call has a time limit |
| **The day's total added again at each reconnect** [15] | **Handled.** One row per laptop, minute and kind, keeping the larger figure (`control/src/counted.ts`) |
| **Only the first disconnection of a day was sent later,** so the parent's figure stuck [16] | **Handled.** Minutes stay in the unsent list until the server confirms them |
| **Time kept counting after the lock** [17] | **Handled.** A shut page is not counted |
| **Sleep counted as use.** LeechBlock: reported by 2020, an option to ignore jumps came in 2024 [18] | **Handled.** One gap costs at most a minute (`rules/src/minutes.ts`) |
| **A floating video escaped the limit.** TimeLimit, open [19] | **Partly.** Limits look for one. The picture misses it, a known gap |
| **Extra time could not be taken back.** Kintrinsic, open [20] | **Handled.** `takeBack` in `control/src/orders.ts` |
| **"No" was clear, "yes" was almost silent,** and an old notice stayed up. Kintrinsic, open [21] | **Look by eye.** Ask, say yes, and see whether a child would notice |
| **The log said old entries were deleted. They were not.** LittleBrother [22] | **Handled.** `clean-up.ts` removes the file, then the row, then empties the log. Test 6 checks the real folder |
| **The login token was in a file the child could read.** ScreenGuard, fixed December 2026 [23] | **Handled on the server** by private file permissions. The laptop depends on blocking developer tools: `topics/bypass.md` |
| **Long videos not recorded.** ActivityWatch | **Not known. Test 1** |

**One about trust.** A ScreenGuard user objected that the server could make each laptop run an update as the all-powerful user. The maker kept that, and added a checksum and a log line [24]. A checksum from the same server as the file proves little. Our signed package is stronger, but we made a similar trade: see `future/supply-chain/research.md`.

## 4. The tools

| Tool | What it is | Licence | State |
|---|---|---|---|
| **ScreenGuard** [2] | Linux. Time and site limits, server, Android app | AGPL-3.0 | Since May 2026. 32 stars. Very active |
| **kidCTL** [3] | Windows, Linux. The fullest feature list | AGPL-3.0 | Since 14 October 2026. One author, 437 commits, v0.53.1 |
| **Kintrinsic** [4] | Android, Linux. Parent and child see the same picture | MIT | Since August 2026. 1 star. No outside audit. ChromeOS not planned |
| **FamilyEye** [25] | Windows, Android. Includes screen pictures | GPL-3.0 | Quiet since 4 February 2026. 2 stars |
| **Vantyr** (Sentinel) [26] | Windows, Linux. Live screen, searchable screen history, key logging | MIT | 1 star. Its author says not for production |
| **BrainRotGuard** [27] | A page of YouTube videos a parent has approved | MIT | Since February 2026. 410 stars |
| **FocusGuard** [28] | Chrome. An AI judges each page and shuts what is not homework | None stated | Quiet since 3 October 2026 |
| **Pactum** [29] | Built by a teenager: they write the rules, parents verify | None stated | One family. Quiet since 27 October 2026 |

### Ideas worth taking (ideas only)

| Idea | From | Verdict for us |
|---|---|---|
| **Say what the tool could not see, in the same calm tone as everything else.** Why is a conversation, not a guess | Pactum | **Take now, as a rule for gap labels:** never claim more than we know. Section 2 breaks it |
| **Show the last success, not "connected"** | ActivityWatch learned this [30] | **Ours already says "Last heard from".** Add "last picture" beside it if they can differ |
| **A page of what the tool cannot do** | kidCTL, Kintrinsic | **Take.** One plain page, linked from the parent page. An hour's work |
| **Phone notices hold only the kind of event and a link, no names** | kidCTL | **Take** when phone notices arrive |
| **Trust mode.** Time up brings reminders and a note to the parent, but no lock | kidCTL. Planned in ScreenGuard [31] | **Later.** A good first step of `future/growing-up`, not now |
| **Tightening is instant, loosening waits four days,** unless both agree | Pactum | **Teenage years.** Too much for primary age |
| **Separate daily limits for learning and fun videos, by channel** | BrainRotGuard | **Only if YouTube becomes the main quarrel.** YouTube itself must still be shut on the laptop, and its search uses an unofficial route that may break |
| **Take a picture on change, with a slow timer behind** | Screenpipe [32] | **Not yet.** One a minute is easy to explain to a child |

Two that test our choices. kidCTL lets learning apps go uncounted but **cannot exempt a browser**, which is exactly our case: homework in a browser. And kidCTL **keeps no list of allowed sites visited**. We decided we need one. Ask again when pictures end.

### Ideas to refuse

- **Hiding.** FocusGuard has no icon, and its guide suggests a dull bookmark name so the child will not be curious. The opposite of our promise.
- **An AI that closes the page.** It gives five seconds. Ours may only suggest.
- **Key logging, remote control, live view.** Nothing the project set out to answer needs them.
- **An "ask for more time" conversation in software.** In ScreenGuard's request for one, several parents said they would rather the child came and asked [33]. Keep our ask button small, and let talking be the normal way.

## 5. Failures of whole products

| What happened | Lesson here |
|---|---|
| **pcTattletale, May 2024.** Over 300 million screen pictures exposed, company closed. DOCUMENTED [34]. Earlier, one address gave out the latest picture from any device. DOCUMENTED [35]. The founder later pleaded guilty over helping people spy on adults without consent [36] | Delete on time. Check who is asking for every picture. Ours gives one answer for "not yours" and "does not exist" (`handlers.ts` 54). PROVEN by reading |
| **WorkComposer, April 2025.** Over 21 million work pictures in open cloud storage. DOCUMENTED [37] | One setting is enough. Do test 7 before any tunnel opens |
| **Kids360, June 2026.** Over 10 million parent downloads. A 6-digit joining code with a weak guess limit, then one family number as the only key, which still worked after leaving. DOCUMENTED [38] | Our code has 8 characters, lasts 10 minutes, works once and has a guess limit. Removing a laptop wipes its token. PROVEN by reading |
| **At least 27 phone-spying companies** hacked or leaking since 2017. DOCUMENTED [39] | No place to send a child's screen |
| **Truple's strongest privacy.** Lose every way to unlock, and a reset deletes every picture. DOCUMENTED [40] | Supports `end-to-end-pictures/research.md`: do not build it |
| **ESET's Android parental control.** Sales ended 30 June 2025, switched off 30 June 2026. DOCUMENTED [41] | A bought tool can end with a year's notice |
| **Covenant Eyes** was out of Google's shop from 21 September 2022 to 1 March 2023. DOCUMENTED, by the company [42] | Serving our own file avoids this on the laptop. An Android app might not |
| **Family Link, May 2026.** A fault blocked outgoing calls on some supervised phones. One parent reported emergency calls failing. DOCUMENTED [43] | Test the way to help first, at every release |
| **Windows Recall's filter, August 2025.** It skipped typed passwords but saved bank balances and a file of passwords. DOCUMENTED [44] | Leave a page out **before** the picture. Never rely on a filter afterwards |

**A warning about scope.** Within ten weeks kidCTL had billing, a newsletter and white-label options [3]. It is good work, and it is how a family tool becomes a product. The earlier project died of too many stories.

## 6. Evidence against this answer

- **"Someone will build this for Chromebooks soon, so wait."** Possible. Of 75 family projects my search turned up, 50 began in 2026 and 32 since August. But 63 have under five stars. PROVEN counts, with some false hits in the sample.
- **"Pay for Truple."** The nearest thing sold: whole screen on a Chromebook, a picture every 30 seconds to 5 minutes on average, kept 15 days, 160 US dollars a year. DOCUMENTED [45]. It probably sees Android apps, which we do not. GUESS. Against it: sharing must be allowed again after every power-off, the child can turn it off, one monitor only [46], and the pictures leave the house. **A fair fallback for pictures alone if Chrome ever closes our route.**
- **"Join SCOUT."** Its licence allows it. But it lacks our main feature, and no outside person is active there. GUESS that joining would be no quicker.
- **"Open source is safer."** Only if somebody looks. kidCTL published ten warnings about itself in two days. In the worst, a child could stop all enforcement [47]. Credit to its author. It also hints at what may be left in ours.
- **I may be too kind to our code.** ScreenGuard's maker also believed offline worked.

## 7. What to measure, and how

All cost £0.

| # | Test | How | Pass |
|---|---|---|---|
| **1** | **The long film. Before a child uses 0.1** | Test machine first, then a real Chromebook on battery. Join, restart, and **never open developer tools, which may hide the fault.** Play one 60 minute video and touch nothing. Do it three times: ordinary, full screen, muted. Then list the minutes on the server | 58 or more of 60 pictured each time. No "Not in use" in the hour |
| **2** | A still page | An hour on one long page, scrolling every 90 seconds, same tab | The same |
| **3** | Home missing from the start. Before 0.2 | 5 fun minutes left. Shut down, stop the test server, start the laptop, open a game | Fun stops within 5 minutes 30 seconds of play. Homework opens |
| **4** | Wi-Fi off part way. Before 0.2 | 3 minutes left. Turn Wi-Fi off and play on | Stops on time. Once back, the server's total is right to a minute |
| **5** | Ten reconnects. Before 0.2 | Wi-Fi off and on ten times in an hour, nobody playing | The total does not move |
| **6** | Deleted means deleted | The day after the promised days, list the picture folder by date | Nothing older |
| **7** | From outside, before any tunnel | A phone on mobile data, signed out. Try the parent page, a real picture address and the update file | No picture, no name. Only what is meant to be public answers |

If 1 fails without 3b's patch and passes with it, take the patch. If it fails both ways, make section 2's change so the record is honest, then try a hidden page in our own code. That needs the `offscreen` permission, and Chrome advises against keeping workers awake for ever, so it is the reserve.

**Once a term, 15 minutes:** read the closed faults in SCOUT, ScreenGuard and kidCTL since last time. Ask of each, could that be us? Stop if two terms give nothing.

## 8. Licences

| Licence | Tools | Run at home | Copy into Leftajar |
|---|---|---|---|
| **MIT** | SCOUT, Kintrinsic, BrainRotGuard, Vantyr | Yes | Legally yes, with the notice. Our rule says no |
| **MPL-2.0** | LeechBlock, ActivityWatch | Yes | Copied files keep that licence. Our rule says no |
| **GPL** | open-screen-monitor, LittleBrother, FamilyEye, TimeLimit's app, Veyon | Yes | **No** |
| **AGPL-3.0** | ScreenGuard, kidCTL, OpenRecall, TimeLimit's **server** [48] | Yes | **No.** Its duties also reach people using it over a network |
| **Looks open, is not** | Screenpipe (was MIT until 10 June 2026 [49]), StudyOnTV, KidGuard (one of several of that name), Kids-ctrl | Read the terms first | **No** |
| **None stated** | FocusGuard, Pactum, SafeBuddy | Ask first | **No.** No licence means no permission |

- Changing a GPL program for use at home brings no duty to publish. GUESS until read: the GNU page refused my reader, so this is from a search summary. Copying nothing avoids the question.
- UK law lets a lawful user study a program to learn the ideas behind it, whatever the contract says. DOCUMENTED [50]. Not legal advice.
- **A licence can change under you,** as Screenpipe's did. If we ever run somebody's tool, keep the version we tested.

## 9. Costs and dates

| Item | Figure |
|---|---|
| Everything recommended here | £0 |
| Truple | 160 US dollars a year or 16 a month, up to 15 devices [45] |
| Ever Accountable (weekly report, lists ChromeOS) | 129 US dollars a year [51]. No reason to prefer it |
| Qustodio | Prices in `buy-vs-build.md`. Aura finished buying its owner on 17 July 2026 [52]. I found no UK price change |

## 10. Dead ends

- **OpenRecall.** Desktop screen history. No commits since September 2025, though the maker said in February that it was alive [53]. One user ran it for hours and got no pictures, with no warning.
- **LittleBrother, Timekpr-nExT, Veyon.** Not for Chromebooks. Timekpr's maker no longer uses it [54].
- **SafeBuddy.** A picture every 30 to 60 seconds for parents: our idea, in 2020. It stopped after six months [55].
- **mqttNanny, Family Rules, Genkan, Allow2.** Old, or no help with a Chromebook.

## 11. Not verified

1. Whether section 2's fault happens on ChromeOS at all.
2. Truple in use. Its shop page led to a consent page, and I did not go round it.
3. The Register, Wired, The Verge and GNU pages refused my reader. I used other sources or marked the claim.
4. TimeLimit's server guide. Codeberg gave my reader nonsense, so I used none of it.
5. Tools not in English are thinly covered. Stars count clicks, not users.

## 12. Links

All read 22 December 2026. Dates are the page's own, where it has one.

1. SCOUT: https://github.com/DigiRelevance/Chromebook-parental-control
2. ScreenGuard, v0.10.32, 22 December 2026: https://github.com/adambie/screenguard
3. kidCTL, v0.53.1, 15 December 2026: https://github.com/AdrianNoss/kidCTL . Its limits, undated: https://kidctl.de/docs/limitations/
4. Kintrinsic, v0.85.0, 17 December 2026: https://github.com/forgesworn/kintrinsic
5. ActivityWatch extension 93, October 2022: https://github.com/ActivityWatch/aw-watcher-web/issues/93
6. 199, 30 September 2025, closed 10 April 2026: https://github.com/ActivityWatch/aw-watcher-web/issues/199
7. 202, October 2025: https://github.com/ActivityWatch/aw-watcher-web/issues/202
8. The cure, 10 April 2026: https://github.com/ActivityWatch/aw-watcher-web/pull/209
9. Releases (0.6.0, 8 September 2026): https://github.com/ActivityWatch/aw-watcher-web/releases
10. Chrome, worker life, no date shown: https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
11. Chrome, alarms, no date shown: https://developer.chrome.com/docs/extensions/reference/api/alarms
12. ScreenGuard 57, 21 December 2026: https://github.com/adambie/screenguard/issues/57
13. LittleBrother 190, 10 December 2023: https://github.com/marcus67/little_brother/issues/190
14. ScreenGuard 53, 19 December 2026: https://github.com/adambie/screenguard/issues/53
15. ScreenGuard 13, 13 September 2026: https://github.com/adambie/screenguard/issues/13
16. ScreenGuard 17, September 2026: https://github.com/adambie/screenguard/issues/17
17. ScreenGuard 30, November 2026: https://github.com/adambie/screenguard/issues/30
18. LeechBlock 19 and 66: https://github.com/proginosko/LeechBlockNG-chrome/issues/19 , https://github.com/proginosko/LeechBlockNG-chrome/issues/66
19. TimeLimit 86, 25 November 2026: https://codeberg.org/timelimit/timelimit-android/issues/86
20. Kintrinsic 33, 5 November 2026: https://github.com/forgesworn/kintrinsic/issues/33
21. Kintrinsic 34, 5 November 2026: https://github.com/forgesworn/kintrinsic/issues/34
22. LittleBrother 203, August to December 2024: https://github.com/marcus67/little_brother/issues/203
23. ScreenGuard 44, 3 December 2026: https://github.com/adambie/screenguard/issues/44
24. ScreenGuard 4, 6 August 2026: https://github.com/adambie/screenguard/issues/4
25. FamilyEye: https://github.com/SkriptyRobert/FamilyEye
26. Vantyr, v0.2.2, 22 December 2026: https://github.com/gladsonsam/Sentinel
27. BrainRotGuard, v1.33.0, 29 September 2026: https://github.com/GHJJ123/brainrotguard
28. FocusGuard: https://github.com/ike1112/focusguard
29. Pactum: https://github.com/postagaspa-star/pactum
30. ActivityWatch 294, 10 December 2026: https://github.com/ActivityWatch/aw-watcher-web/pull/294
31. ScreenGuard's plan: https://github.com/adambie/screenguard/issues/62
32. Screenpipe: https://github.com/screenpipe/screenpipe
33. ScreenGuard 23, 16 October 2026: https://github.com/adambie/screenguard/issues/23
34. TechCrunch, 28 May 2024: https://techcrunch.com/2024/05/28/pctattletale-spyware-shutters-data-breach
35. Malwarebytes, January 2026: https://www.malwarebytes.com/blog/news/2026/01/pctattletale-founder-pleads-guilty-as-us-cracks-down-on-stalkerware
36. TechCrunch, 6 April 2026: https://techcrunch.com/2026/04/06/convicted-spyware-maker-bryan-fleming-avoids-jail-at-sentencing/
37. Malwarebytes, 28 April 2025: https://www.malwarebytes.com/blog/news/2025/04/employee-monitoring-app-exposes-users-leaks-21-million-screenshots
38. SRLabs, 17 June 2026: https://srlabs.de/blog/kids360
39. TechCrunch, updated 9 February 2026: https://techcrunch.com/2025/07/02/hacked-leaked-exposed-why-you-should-stop-using-stalkerware-apps/
40. Truple, 17 November 2026: https://support.truple.io/articles/account/reset-passkey-encryption
41. ESET, updated 26 June 2026: https://support-eol.eset.com/en/epca_discontinuation.html
42. Covenant Eyes, updated 13 May 2026: https://www.covenanteyes.com/blog/hey-google-its-time-to-reinstate-covenant-eyes-in-the-play-store/
43. Android Authority, May 2026: https://www.androidauthority.com/google-family-link-bug-3663231/
44. PCWorld, 6 August 2025: https://www.pcworld.com/article/2870013/windows-recall-still-screens-sensitive-data-at-times-test-shows.html
45. Truple, undated: https://truple.io
46. Truple, Chromebook guide, 17 November 2026: https://support.truple.io/articles/chromeos/setup-chromebook
47. kidCTL warnings, 21 and 22 November 2026: https://github.com/AdrianNoss/kidCTL/security/advisories . The worst: https://github.com/AdrianNoss/kidCTL/security/advisories/GHSA-8rhw-3w88-c4q5
48. TimeLimit server licence: https://codeberg.org/timelimit/timelimit-server/src/branch/master/LICENSE
49. Screenpipe licence history: https://github.com/screenpipe/screenpipe/commits/main/LICENSE.md
50. Copyright, Designs and Patents Act 1988, section 50BA: https://www.legislation.gov.uk/ukpga/1988/48/section/50BA
51. Ever Accountable, undated: https://everaccountable.com
52. Aura, 17 July 2026: https://www.aura.com/press/release/aura-completes-qoria-acquisition
53. OpenRecall 121: https://github.com/openrecall/openrecall/issues/121 . No pictures, 3 July 2025: https://github.com/openrecall/openrecall/issues/107
54. Timekpr-nExT, undated: https://mjasnik.gitlab.io/timekpr-next/
55. SafeBuddy, 2020: https://github.com/jdobner/safebuddy
