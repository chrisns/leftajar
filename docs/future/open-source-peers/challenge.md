# Challenge to "Similar tools"

22 December 2026. Challenges `research.md` in this folder. Reading only. No tool was installed, no test of ours was run, and no patch here was tried.

**PROVEN** = read by me today in source code, a fault list or our own files. It is not a test. **DOCUMENTED** = the maker or a news page says so. **GUESS** = mine. Numbers in [ ] are links at the end.

## 1. Verdict

**The main answer stands.** Nothing found replaces Leftajar. Copy no code. Build nothing new because of it. I searched again and could not break it.

**The headline is the weak part.** The worry is fair, but the advice under it needs four corrections:

1. **It names the wrong patch.** Take Change A in `tune/3.md`, not `tune/3b.md`.
2. **It says our notes hold no such test. They do.**
3. **Its test cannot tell the two causes apart,** so a failure could send somebody to mend the wrong thing.
4. **It asks for a six-hour gate.** Under two hours answers the question, and only one part needs a real Chromebook.

Until then, read "ActivityWatch lost long videos, so we might" as a reason for a short test, not as a known fault of ours.

## 2. What is wrong

### A. The patch it recommends was already replaced

- `tune/3.md` judged 3a and 3b and joined them. It found faults in 3b's version: a hung picture job would block its restart, and its wait for the server's time has no limit. PROVEN.
- `TUNE-QUEUE.md` (T3.1, and the first row of its list of clashes) says: one cure only, and use `3.md`'s. It must be **fitted by hand**, because the code has moved. PROVEN.
- Both keep the worker awake while the laptop is in use, so the research's reasoning carries over. Only the name changes.

**Why it helps with a film.** If minutes stop while the worker is awake, `3.md` restarts the extension after about 200 seconds. The restart also clears what the laptop remembers, so the lost minutes read "No word", not "Not in use". PROVEN by reading, not run.

**So the research's fallback edit is probably not needed.** It deletes the "Not in use" line for sleep. That would make every shut lid read "No word", every night, to cover a fault we have not seen. Keep it as the last resort.

*If a fallback is ever needed, there is a gentler one.* Chrome hands our code the time each alarm was **meant** to ring, and moves it on after every ring, heard or not [1]. PROVEN in Chrome's source. After sleep, that time is old. If Chrome had been ringing and we did not hear, it is recent, and the honest label is "Did not work". That keeps "Not in use" for shut lids. It does not help if Chrome's own timer stopped. GUESS until tried.

### B. The test was already in our notes

The research says it "needs a test I did not find in our notes". These exist. PROVEN:

| Where | What it says |
|---|---|
| `topics/screens-capture.md` section 9 | "20 minutes of video, no touching; then again muted, and popped out": 20 pictures each |
| The same table | One hour of ordinary use: 60 pictures, give or take 1 |
| `TUNE-QUEUE.md` M6.6 | The same film for four hours with pictures, on a real laptop, for the battery |
| `TEST-PLAN.md`, before the tests | No developer tools attached: they keep our worker awake and hide faults |

**The fair point that remains:** the 20-minute row never reached `TEST-PLAN.md`, which is the list people will work from. Its nearest row, V18, is five minutes of a film outside Chrome. So the job is to **carry one row across**, not to invent a test.

### C. "Not in use" has two causes, and the test treats them as one

| Cause | What happens | Is it known? |
|---|---|---|
| Chrome does not call our worker | No picture **and no heartbeat** | The ActivityWatch worry. Never seen here |
| We were called, and judged that nobody was watching | No picture, **but a heartbeat every minute** | Yes. Accepted gap G9, silent films |

Heartbeats are sent after every minute, in use or not (`everyMinute` in `worker.ts`). PROVEN. **So the server can tell the two apart,** and the research does not use it.

Its muted run has a trap too. Our code ignores a video that is both muted and set to loop, on purpose, as decoration (`page.ts`). PROVEN. A looping silent clip would "fail" with nothing wrong.

Better still, the fault can be looked for **without a film**: a joined laptop left alone on a plain page should still send a heartbeat each minute.

### D. The evidence is wider, older and weaker than it says

- **It began earlier.** The research says "from September 2025". A maintainer reported the worker stopping during "a video without any input" on **12 March 2025** [2]. A fix that day pinged every four minutes [3]. Chrome stops an idle worker after 30 seconds [4], so I doubt it could ever have worked. GUESS.
- **It missed the best second report.** In January 2026 a Vivaldi user saw tracking run for a minute or two, stop for a few minutes, then repeat, and work properly with developer tools open [5]. That is the pattern to look for, and it shows within minutes, not after an hour.
- **"YouTube was the usual case" is too strong.** In that thread one person says YouTube, and another mentions it while describing a workaround [6].
- **Every report there names a desktop system.** The ActivityWatch extension reports to a program on the same computer, which few Chromebooks have. So "no report from ChromeOS" tells us nothing either way.
- **Our lab points the other way.** With one 60 second alarm and no developer tools, ChromeOS started a new worker for each alarm (`vm-platform-tests.md` section 5). PROVEN there. The length of that run is not recorded, so it does not settle an hour.
- **The cause is still unknown.** Chrome's alarm code sets the next ring whether or not the worker answers [1]. I found nothing in it that would stop an ordinary repeating alarm. The research was right to label its own cause a guess.
- **The cure has a fair sign of working.** I read the titles of their later faults and saw no return of this one since it shipped on 8 September 2026. That is an absence of reports, not proof.

### E. The code it read has moved

The research was told to read the frozen copy, so this is not its mistake. In the newer 0.1 code, line 110 is gone. `gaps.ts` now calls lost time "Did not work" if anything else woke us, and "Not in use" only if nothing did. PROVEN.

**An untouched film is exactly the case where nothing else wakes us,** so the false label is still possible until `3.md` Change A is in. But the research's edit no longer fits any line.

### F. Smaller corrections

| The research says | What I found |
|---|---|
| "Of 23 family projects over a year old, 18 had not been touched", and 75, 50, 32 and 63, all PROVEN | No list and no search words are given, so nobody can repeat it. **Call it GUESS.** The lesson, plan to keep this alive yourselves, does not need the number |
| Several ScreenGuard parents would rather the child came and asked | **Two** replies of that kind, one jokingly. A third supports the request, and it is now on the maker's plan [7, 8]. The advice to keep our button small is still sensible, but it rests on our own judgement |
| kidCTL "cannot exempt a browser" | Not stated in those words on the page it cites. That page says browsers are handled differently from other apps, and that an exempt app's contents are not checked [9]. **GUESS.** That it keeps no list of allowed sites visited is right |
| ScreenGuard counted after the lock | True, and its first fix did not satisfy the reporter. Closed on 11 December 2026 with "might be fixed" [10]. Not a proven cure to learn from |
| LeechBlock counted sleep as use, "reported by 2020" | The 2020 reporter withdrew it [11]. The January 2024 report is the real one [12] |
| Kids360: "one family number as the only key" | It was the **parent's own long random number**, handed out to anyone who joined. An 8-digit room number was also needed for location. The researchers said it was still open to attack on 16 June 2026 [13]. The lesson holds: never give one member another member's key |
| Changing a GPL program at home brings no duty to publish: GUESS | **DOCUMENTED.** The GNU questions page says private changes need not be released [14] |
| Nine faults "handled" | Most of those rows are 0.2 code, copied part way through a merge. Read them as "handled on paper". Its tests 3, 4 and 5 are the real check and should stay |

## 3. What it missed

**Three more tools. None changes the answer.**

| Tool | Why it matters | Why not |
|---|---|---|
| **Screenshot Accountability** [15], MIT, 2022 | The nearest thing to 0.1 I found: a small Chrome extension that pictures the page in front and sends it to **your own server**, and says if its partner extension is removed | One tab only, no server, no child's view, no help-site rule. Untouched since March 2022 |
| **OpenClassroom Monitor** [16], MIT, March 2025 | Says it shows Chromebook screens to a teacher | Reads like an unfinished sketch: a fixed home address in the code, and it asks to share the screen every five seconds |
| **Guardian** [17], Apache-2.0, since 2 December 2026, very active | Self-hosted, extension and server, parents' phone page. Its AI can decide to block | Macs with Chrome only. No match for our rule that software may only suggest |

So "none I found covers a Chromebook with pictures" should read **"none that is finished and kept up"**. Add Apache-2.0 to the licence table: legal to copy with its notices. Our rule still says no.

**Truple is live evidence for our reserve plan.** The project keeps screen sharing in reserve. Truple uses it on Chromebooks, and its guide says permission must be given again after each power-off, one screen only, and the child can turn it off [18]. DOCUMENTED. If we ever fall back to sharing, expect the same, and expect to explain it to a child every morning.

**The reading list leaves out its own best source.** The "once a term" list is SCOUT, ScreenGuard and kidCTL. The one finding that mattered came from ActivityWatch's Chrome extension. **Replace kidCTL with it.** kidCTL has no Chromebook version, so its faults are the least like ours.

**SCOUT.** I checked its history: only automatic updates since 28 November. The research is right.

## 4. Measure later, exactly how

Replaces test 1 in the research. Cost: £0.

**Part 1. Does Chrome stop calling us? VM, about 80 minutes, nobody needed.**

1. Use the newer 0.1 build **without** `3.md` Change A, or we learn nothing about Chrome. Join it, restart the browser, and never open developer tools.
2. Every 20 seconds, on the test server, write down the laptop's `last_heard_at`.
3. Four runs of 20 minutes, touching nothing: (a) a plain page, (b) an ordinary video, (c) the same full screen, (d) muted, **not** looping.
4. If the VM sleeps or locks by itself, turn that off first and write down that you did.

| Result | Meaning | Do |
|---|---|---|
| Heartbeats every minute, 19 or more of 20 pictures in b, c and d | No fault | Take `3.md` Change A anyway, for the clock. Go to part 2 |
| Heartbeats stop for over 2 minutes | The ActivityWatch fault is real here | Fit Change A and repeat. If it still stops, use a hidden page |
| Heartbeats go on, but "Not in use" | We misjudged the video | The timer is healthy. Look at `page.ts` |

Run (a) should send heartbeats and **no** pictures after two minutes. That is correct.

**Part 2. A real Chromebook, no extra time.** M6.6 already plays a film for four hours with pictures and Change A in. Count the minutes on the server too. **Pass:** 236 or more of 240, and no "Not in use". If M6.6 is not going to happen before a child uses 0.1, do one hour on battery: 58 of 60.

**The research's hidden page stays in reserve.** It has one real advantage: it can wake a worker that has already stopped, which a timer inside that worker cannot. But Chrome's list of allowed reasons for a hidden page has none for "keep awake" [19]. ActivityWatch declares "BLOBS", which its own reviewer flagged as untrue [20].

**Tests to keep as written:** 3, 4, 5, 6 and 7. Test 2 is covered by part 1 and by the one-hour row in `screens-capture.md`.

## 5. Tried to break, and could not

I opened these and the research has them right: ScreenGuard's failure with no server (465 seconds on a 300 second limit), its 16 minute blind spot, its double counting and its stuck figure; the readable token; Kintrinsic's two open faults; TimeLimit's floating video; kidCTL's ten warnings and the worst of them; pcTattletale's 300 million pictures; WorkComposer's 21 million; the 27 phone-spying companies; the Family Link calling fault; ESET's dates; Covenant Eyes's dates; Recall; Truple's price, 15 days and lost-key rule; Screenpipe's change of licence; section 50BA.

**Not opened by me:** FamilyEye's, Vantyr's, BrainRotGuard's and FocusGuard's own pages beyond their GitHub summary, Ever Accountable, Timekpr, TimeLimit's server licence, the Malwarebytes page on pcTattletale. I vouch for none of those. ActivityWatch's store page led to a consent page, so I do not know which version users have today.

## 6. What to change in the plan

1. In `TUNE-QUEUE.md`, beside T3.1: "also covers an untouched film".
2. In `TEST-PLAN.md`: one new 0.1 row, part 1 above. In M6.6: count minutes as well as battery.
3. Nothing else. No new feature, no new label, no code from anybody.

## 7. Links

All read 22 December 2026. Dates are the page's own, where it has one.

1. Chrome's alarm code, current main branch (`OnAlarm`, `PollAlarms`): https://github.com/chromium/chromium/blob/main/extensions/browser/api/alarms/alarm_manager.cc
2. ActivityWatch 173, 12 March 2025: https://github.com/ActivityWatch/aw-watcher-web/issues/173
3. ActivityWatch 175, 12 March 2025: https://github.com/ActivityWatch/aw-watcher-web/pull/175
4. Chrome, worker life, no date shown: https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
5. ActivityWatch 211, 17 January 2026, closed 13 October 2026: https://github.com/ActivityWatch/aw-watcher-web/issues/211
6. ActivityWatch 199, 30 September 2025: https://github.com/ActivityWatch/aw-watcher-web/issues/199
7. ScreenGuard 23, 16 October 2026: https://github.com/adambie/screenguard/issues/23
8. ScreenGuard 62, 22 December 2026: https://github.com/adambie/screenguard/issues/62
9. kidCTL limits, undated: https://kidctl.de/docs/limitations/
10. ScreenGuard 30, 2 November 2026: https://github.com/adambie/screenguard/issues/30
11. LeechBlock 19, September 2020: https://github.com/proginosko/LeechBlockNG-chrome/issues/19
12. LeechBlock 66, 20 January 2024: https://github.com/proginosko/LeechBlockNG-chrome/issues/66
13. SRLabs, Kids360, 17 June 2026 by the research, no date seen by me: https://srlabs.de/blog/kids360
14. GNU, questions on the GPL, undated: https://www.gnu.org/licenses/gpl-faq.en.html#GPLRequireSourcePostedPublic
15. Screenshot Accountability, February to March 2022: https://github.com/joshm21/chrome-extension-screenshot-accountability
16. OpenClassroom Monitor, 21 March 2025: https://github.com/ajmalrasouli/openclassroom-monitor
17. Guardian, last change 21 December 2026: https://github.com/tubededentifrice/parental-control
18. Truple, Chromebook guide, 17 November 2026 by the research: https://support.truple.io/articles/chromeos/setup-chromebook
19. Chrome, hidden pages, no date shown: https://developer.chrome.com/docs/extensions/reference/api/offscreen
20. ActivityWatch 209, merged 10 April 2026: https://github.com/ActivityWatch/aw-watcher-web/pull/209
