# Screenshots: how other products do it, and what Leftajar should borrow

Date: 22 December 2026. Research only: I read documentation, reviews and code. I did not install or run any of these products.

Labels: **[maker]** the company's own page. **[second-hand]** somebody else describing it. **[press]** a news report. **[code]** read in source. **[calc]** my arithmetic. **[choice]** my judgement. Codes such as G1 are listed at the end.

## 1. The answer

1. **One picture a minute is a normal rate for a family product.** The closest match, Truple (sold to parents as ScreenKin), averages one every 30 seconds to 5 minutes [T1, maker]. School live walls refresh every 3 to 10 seconds, but that is for a teacher watching a room now, not a parent looking back tonight.
2. **Pictures help with unkind messages in Google Docs, with one real weakness.** They show what was on the glass. They miss a comment that was opened and cleared between two pictures, or that sat outside the visible part of the page. The school tools built to catch abuse in Docs read the document's text through Google.
3. **I found no product that reliably tells homework from interest.** GoGuardian's off-task feature says it can be wrong, and only highlights a tile [G5, maker]. Leftajar should show pictures in order, with what came before and after, and let a parent decide.
4. **Copy:** a timeline of pictures, before and after context, honest reasons for gaps, a warning when pictures stop, short storage, and pictures the child can see too.
5. **Avoid:** keyword alarms, AI scores, blurring, pictures by email or open link, hidden capture, and keeping pictures for ever.
6. **Fix these in the prototype before relying on it** (section 8). It holds only 20 unsent pictures, which is 20 minutes away from home at the new rate. Skipped pictures need to appear as gaps. The timer may really give one every 90 seconds. Password boxes and banks are not yet excluded.

## 2. How often, and what sets it off

| Product | Pictures | Set off by | Kept |
|---|---|---|---|
| **Truple / ScreenKin** (families) | Average 30 seconds to 5 minutes, at random [T1, maker]. Its app loads about 1,200 in 24 hours [T3] | Timer, plus at once on a "bad" site [T2] | 15 days, then deleted [T1] |
| **Covenant Eyes** (adults, families) | Said to be at least one a minute, at random [C2, second-hand]. One user found gaps, and says support told them it was simply random [C3] | Timer | 14 days in the feed, deleted after 30 [C2, second-hand] |
| **Hubstaff** (workplaces) | 1 to 3 every 10 minutes, at random; more as an add-on [H1, maker] | Timer while the clock runs | Not checked |
| **open-screen-monitor** (schools) | Every 9 seconds by default, watched or not, idle or not [O1, code] | Timer. A page-text match emails up to three: before, just after, and 15 seconds later | Expired pictures are not deleted [O1] |
| **GoGuardian Teacher** | Live view about every 3 seconds [G1, maker] | The class session. A saved picture needs a teacher's click [G2] | Saved pictures indefinitely [G4] |
| **GoGuardian Beacon** | Pictures from 15 minutes before to 15 minutes after an alert [G6, maker] | Text judged worrying | Not found |
| **Securly Classroom** | Live view about every 10 seconds [S1, undated guide] | The class session. Saving is a teacher's click | Not found |
| **Lightspeed Classroom** | One every 10 seconds, in 10 minute recordings [L1, second-hand, 2021] | A teacher presses record | Not found |
| **Smoothwall, Senso, NetSupport DNA** (UK schools) | A picture when something is detected [K1, K3, K4, maker] | Mainly words typed or shown | Not checked |
| **Gaggle** | A picture for each flagged item [A1, press] | AI reading of what pupils write and search | Not found |
| **Bark, Qustodio** | I found no screen pictures in their feature lists [B1, B2, Q1, maker] | Text, titles, searches, sites | Does not apply |
| **Accountable2You** | None. Text reports only [Y1, maker] | Does not apply | Does not apply |

Three different things are easily mixed up here: a **live view** (refreshed while an adult watches), a **saved picture**, and **pictures round an alert**. EFF says GoGuardian Teacher collects minute by minute records of the screen and tabs [E2]. GoGuardian's own page describes that timeline as tabs, not stored pictures [G3].

### What a one-minute timer catches [calc]

This assumes the laptop is in use, the page may be pictured, and the item is visible on screen.

| On screen for | Chance of being in a picture |
|---|---|
| 5 seconds | 8% |
| 10 seconds | 17% |
| 20 seconds | 33% |
| 30 seconds | 50% |
| A minute or more | Certain, if that picture succeeds |

An unpleasant comment that is read, thought about and answered will usually show. A quick look will usually not. Repeated behaviour is far more likely to appear than a single instance.

**The rate stays at one a minute, as decided.** Things that could be added later, not now: a random moment inside each minute, so a child cannot learn the beat; and one extra picture when a page changes.

## 3. The closest match: Truple on a Chromebook

It does nearly the same job, for parents, at nearly the same rate.

| Question | Truple / ScreenKin on a Chromebook [T4, maker] | Leftajar prototype |
|---|---|---|
| How it takes the picture | Whole screen, through screen sharing | The visible browser tab |
| Permission | Asked again every time the laptop is turned off and on; the guide says to hide the sharing notice | None asked: worked with no prompt on our test image (docs/vm-live-results.md) |
| Apps outside Chrome | Should show, as it takes the whole screen (my reading) | Not seen |
| Removal | The maker says it cannot prevent it being disabled; turning it back on sends an alert | Force-installed on a managed account; could not be turned off on our test image |
| Banking pages | Cannot be skipped on a Chromebook without opening loopholes, so they are not | Skipped only if a parent lists them; no bank list is built in |
| Second monitor | Not pictured; emails a warning | Not tested |
| Guest mode, other accounts | Not covered; a parent must own the laptop and shut them off [T7] | Same weakness, same fix |
| Privacy options | Blur, blacked-out text, encryption only the family can open [T1] | Pictures stay on the home server |

**The banking row deserves attention.** The maker has a point: every "never picture this" rule is also a place to hide. We should keep the rule, because it protects the child. But keep the list short, let only parents change it, and show skipped minutes. **Do not quiz a child about a gap.** It could be a bank page or a fault, and it could be Childline. If gaps are long and frequent, first check for a fault and look over the list of excluded sites. There is a real tension here: with a short list, a gap can itself hint at a help site. A parent should settle how much detail a gap shows.

ScreenKin says anyone monitored must be told, and that knowing is part of why it works [T5]. Truple also says nothing on the device shows when a picture is taken [T1]. Our permanent sign is better.

## 4. Google Docs: how others handle unkind messages

**The problem is real and well reported.** Pupils type to each other in a shared document, or in its comments, using fonts or colours to show who is speaking [D1, D2]. To a passing adult it looks like homework [D1]. In one US school district, where every child from first grade had a Chromebook, officials reported bullying on these laptops, with threats and sexual messages in Docs. Bark claimed about 60,000 US cases of children ganging up on others in Docs [A4]. That count is the seller's own.

**Others read text, not pixels.**

| Product | Method |
|---|---|
| Bark for Schools | Document title, text, comments and replies, on any device the account is used on [B1, maker]. Its Chrome extension alone sees page titles and searches [B2] |
| GoGuardian Beacon | Google's Drive connection, read-only, set up by a Workspace administrator. Looks again every 10 seconds while the pupil is in the file [G8]. These alerts carry no picture [G9] |
| Securly Aware | Lists Docs, Sheets, Slides and Drive among what it reads [S2] |
| Gaggle | Reads whatever is connected to the school's Google accounts [A3] |

GoGuardian warns staff not to judge from the pictures alone, because the worrying words may be outside the visible part of the page [G6, G7]. That is the most useful warning I found for this project: **a clean picture does not prove a clean document.**

**What this means for us** [choice]

- **Pictures must be readable.** Comment text is small. Blurring and text blackout, which these products sell as privacy features, would defeat the purpose. Check a real picture of a comment thread before choosing size and quality.
- **When a picture worries you, open the document together.** One vendor guide says a resolved comment stays in the comment history, while a deleted one is gone [D3]. Two older articles say Resolve clears the whole thread [D1, D2]. I could not open Google's own page, so **try it once with a test document.**
- **Reading comments through Google is a possible later step, not version one.** It needs the child on a Workspace account and an administrator granting access.
- **The child may be the target, not the author.** Never label a picture "abusive". Show it, and ask.

## 5. Homework, or a personal interest?

A parent may want to tell school research from curiosity. Others have tried by machine:

- **GoGuardian Off-Task Alerts** compares the page with the lesson subject (four subjects only), waits 15, 30 or 60 seconds, then puts a yellow edge round the tile. It says it may flag pupils who are on task, and a teacher can turn it off [G5, maker]. A teacher knows the lesson. Our software does not know what was set.
- **Lightspeed's human reviewers** have a category for alerts that turn out to be homework or research, and send nothing for those [L2, maker].
- **Gaggle in one US school district:** almost two thirds of 1,200 alerts were judged non-issues, over 200 of them from homework [A2, press].

Even a person may not know from one picture of a page about volcanoes. The clues are around it:

1. **What came before and after.** Classroom, then volcanoes, then the child's own document reads like homework. Volcanoes, then an hour of eruption videos, may not.
2. **What else was open.** Tab names cost little and help a lot.
3. **What the child says.** Bring back "this is for homework", with a few optional words ("volcano project"), and put it beside the pictures.

**Suggested screen** [choice]

~~~
16:10 to 16:42   Volcanoes, 3 sites            31 pictures, 1 gap
Before: Google Classroom    After: Docs, "Volcano poster"
Child says: homework, "volcano project"
[picture] [picture] [picture] [picture]  all 31 >

        [ School ]   [ Own interest ]   [ Not sure, ask ]
~~~

- The answer is a parent's note. **It must not move time by itself.** If time should change, that is a second, visible step.
- "Own interest" is not a black mark. Curiosity is good news, so word it kindly.
- "Not sure" should be a normal answer.
- Software may group, and may suggest from plain facts ("opened from Classroom"). It must not score.

## 6. Review screens

| Seen elsewhere | Verdict for Leftajar [choice] |
|---|---|
| GoGuardian timeline: a coloured bar of sites through the session; click to see tabs open then [G3] | **Copy the idea.** Hang our pictures on it |
| Beacon: scroll through pictures either side of the key one [G6] | **Copy.** Never show one picture without its neighbours |
| OSM: before, just after, a little later [O1] | **Copy the idea, not the email** |
| Truple: every picture stays viewable; flagged ones have a red border [T1] | Keep "see all". No red border, as nothing is flagged |
| Covenant Eyes: most worrying first, plus a random sample for context [C1] | A sample helps on a busy day. "Most worrying first" needs a judge we do not have |
| Senso: hide a graphic picture, mark a capture true or false, add a note, keep a history [K2] | **Copy** the cover, the note, and a history of who looked |
| GoGuardian: says why there is no picture, such as no browser window or an app outside the browser [G11] | **Copy.** Plain reasons for gaps |
| Hubstaff: workers can see their own pictures and delete mistakes [H1] | The child sees their own and can ask "please remove this one". A parent removes it, and a gap remains |
| Recall: an icon that changes when saving, paused or filtering [R1] | **Copy.** The toolbar sign should say "not pictured here" |
| Live wall of screens | Avoid. A home does not need one |

**The load is manageable, with grouping.** Four hours of use a day in all make 240 pictures [calc], well below the 1,200 a device Truple plans for. But nobody will study 240. Grouping by site and stretch of time might turn them into 10 to 20 rows (my guess, to be tried). Stacking near-identical pictures helps too, but keep the count, and never hide one that changed: a new comment is a small change. A customer quoted on Truple's site says a check takes 30 seconds [T1]. Treat that as advertising.

## 7. Flagging and false alarms

| Evidence | Figure |
|---|---|
| Gaggle, one US school district | Almost two thirds of 1,200 alerts in 10 months were non-issues [A2]. The district has since stopped using it [A3] |
| Gaggle, the same district | Photography pupils were called in over supposed nudity. The pictures had been deleted from their Drives; their own copies showed a false alarm [A2] |
| Gaggle, another US school district | About 1 in 10 pupils in the district was the subject of an alert in a year. Many were serious, many false, including a short story [A1] |
| GoGuardian flagged terms | Fires on hidden page code as well as visible words [G10, maker]. EFF found pages on punctuation, and on Columbus, caught by the word "colon" [E1] |
| A third US school district | 15 to 17 alerts a day, many false [A4] |
| Reviews of content-scanning apps | 48% positive, against 74% to 78% for time limits and location. Parents' main complaint: unreliable, missing real trouble and alarming over nothing [M1] |
| One father, several apps | Called nearly all alerts rubbish. "Annoying" was flagged as bullying, a headache as a medical concern [M1] |
| Covenant Eyes | A reviewer reports users saying wrong flags caused family rows, and found blurred pictures hard to check [C4, sells a rival] |

**The fair other side.** The same reports say these tools have led adults to children in real danger [A1, A2, M1]. A school cannot look at thousands of pupils. **Here parents have only their own children to look at**, which is why flagging buys us little. Truple, which does flag, tells customers to expect mistakes both ways [T1].

So version one: no keywords, no AI, no urgent alerts from pictures. The only automatic message is "pictures have stopped".

**Wrong accusation is a real harm.** An 11-year-old lost a friend after software misread a caring exchange [M1]. The page should help a parent ask a question, not deliver a verdict.

## 8. How children get round it

| What they do | Evidence | What helps |
|---|---|---|
| Clear or delete before anyone looks | [D1, D2, A4] | A picture survives deletion, if one was taken in time. Say what the timer misses |
| Make chat look like schoolwork | [D1] | Readable pictures of Docs, homework included |
| Put the real activity in another window | OSM tiles up to four windows for this reason [O1, code] | Name every visible window beside the picture. See the choice below |
| Use an app outside the browser | GoGuardian cannot see some of these [G11] | Block what we cannot see; otherwise show "outside Chrome" |
| Guest mode or another account | Truple does not run there [T7] | A parent owns the laptop; both shut off |
| Private browsing, second monitor | Truple guards against both [T4] | Private browsing off by policy; test a second monitor |
| Turn it off | Truple alerts, and if nothing is captured it says so after 24 hours [T1] | Force-install, and tell parents much sooner than 24 hours |
| Use a different device | One pupil told Education Week that those with their own computers can step outside monitoring [M2] | Cannot be solved here. Say so |
| Change what they write | A school counsellor said pupils find a workaround once they know they are flagged [A1] | Less reason to hide if a picture starts a chat, not a punishment |
| Sit on a page that is never pictured | Truple's reason for refusing exclusions [T4] | Short list, parents only, gaps shown |

About 7% of children's reviews of monitoring apps describe a concrete workaround [M1]. I skimmed one "how to beat it" page and left it out as poor and unproven.

**Second window: a small choice for the parent.** Either picture only the front window and list the others by name, or picture each visible window at the same tick. OSM does the second. Chrome allows two pictures a second [P1], so it is possible. I suggest front window plus names first, and the rest later. Chrome also has a side-by-side view of tabs [P1]. Whether one picture shows both halves is **not known and must be tested**.

### What this means for the existing prototype

Read today in `prototypes/extension/src/pictures.ts` and `worker.ts`, and `prototypes/server/src/screenshots.ts` and `purge.ts`. I ran nothing and changed nothing.

1. **It holds at most 20 unsent pictures, then drops the oldest.** At one a minute, that is 20 minutes offline. Smoothwall, Senso and Linewize keep captures on the laptop and send them later [K1, K3, K5]. We need room for a day out, perhaps 120 to 300 pictures [calc: two to five hours], and lost ones must show as a gap.
2. **A page still loading gives no picture.** That is sensible, but a page that never quite finishes would never be pictured. Count it as a gap and look for repeats.
3. **One private frame hides the whole page.** This is the safe choice for help sites. It is also a hiding place, so gap minutes must be visible.
4. **It gives the same words for every refused page.** Keep that. A gap must not reveal that a child visited Childline. Show "not pictured", never which kind.
5. **"Every minute" may come out as every 90 seconds.** The timer ticks every 30 seconds, and skips if less than a full minute has passed since the last picture *finished*. A picture finishes just after its tick, so the tick a minute later looks slightly too early, and the next one is 30 seconds on. This is my reading of the code, so test it: count pictures over ten minutes.
6. **It tells the child about every picture.** At one a minute that is a notice a minute. A steady sign in the toolbar would be kinder.
7. **I found no check for password boxes, and no built-in list of banks.** The design says neither is ever pictured, so both need building.
8. **The server side is in good shape.** It deletes the file as well as the record once its days are up, logs each time a picture is opened, and accepts up to 1,500 pictures a child in 24 hours, plenty for one a minute. The example setting keeps them 7 days.

## 9. Keeping the pictures safe

- **Gaggle's pictures sat behind links that needed no password.** Reporters were accidentally given access to almost 3,500 unredacted pupil documents. Gaggle now requires a login, but only after 72 hours [A1].
- **Family Orbit**, sold to parents, left about 281 GB of data, including pictures of monitored children, within reach of anyone who found its key [M3].
- **OSM emails pictures to staff** [O1]. Copies then live in a mailbox, outside any deletion rule.

For us [choice]: view only after a parent signs in; no share links; no email; no picture on a phone's lock screen; real deletion on a fixed day. Truple's 15 days is a fair reference point. I suggest **14 days**, with a parent able to keep a single picture longer for a stated reason, such as showing a school. Backups must follow the same rule.

Do not copy typed keys. Smoothwall records words even if they are deleted and never sent [K1]. NetSupport can also take a webcam picture [K4]. Neither belongs in a family home.

## 10. Copy, avoid, later

**Copy as ideas (write our own code):** timeline with pictures; neighbours always shown; child's note beside the pictures; plain gap reasons; covered picture and viewing history; "pictures have stopped" message; store and send later; fixed deletion; child sees the same pictures.

**Avoid:** keyword and AI alarms; danger scores; blur; email and open links; hidden capture; typed keys, webcam and sound; live wall; endless storage; treating a quiet day as proof that all is well.

**Later, only if the plain timer proves too thin:** a random moment within the minute; an extra picture on page change; every visible window; reading Docs comments through Google.

**First tests on a real laptop**
1. Can a parent read a comment thread in a stored picture, at the chosen size?
2. Two invented people swap mild unkind comments in a test document for five minutes. How many appear? Repeat with each comment resolved after 10 seconds.
3. Side-by-side tabs, a second window, a full-screen game and a second monitor: what does the picture show?
4. A day offline, then home: do all pictures arrive in order, with none lost?
5. Can a parent sort one real week into school, own interest and not sure, in under five minutes a day?

## 11. Not established

- **Covenant Eyes' help site refused my requests**, so its rate and storage are second-hand. One customer disputes the rate.
- **Lightspeed's current rate.** The 10 seconds is from a 2021 training deck. A web article claiming a faster rate would not load, so I have not used it.
- **Securly's current rate.** The guide I read has no date, and its help site refused my requests.
- **What Google does with resolved and deleted comments.** Its help page would not load.
- **Whether Bark's family app reads Google Docs comments today.** The page saying so is from 2023 [B3]. The 2026 page covers schools only [B1]. Bark's Chromebook help describes sites, searches and saved pictures [B4].
- **Qustodio on a Chromebook:** taken from its feature list only.
- **Accuracy on young children.** I found no independent test. Most of the evidence is from US schools, much of it about teenagers, and some sources sell a rival.
- **Whether pictures make children safer.** I found no study showing it. MIT Technology Review found no controlled trial for any commercial monitoring app [M1].

## Sources

All opened 22 December 2026.

- **O1.** open-screen-monitor clone at commit 7024b28: php/ExtensionSource/background.js, php/Route/Extension/Screenscrape.php, README.md (GPL-3, read for ideas only); earlier notes in findings/osm.md
- **G1.** GoGuardian Teacher FAQs: https://support.goguardian.com/s/article/FAQs-for-GoGuardian-Teacher-1629773192013
- **G2.** GoGuardian, Active Screens View: https://docs.goguardian.com/products/teacher/active-screens-view
- **G3.** GoGuardian, Timelines View: https://docs.goguardian.com/products/teacher/timelines-view
- **G4.** GoGuardian, Access Data from Past Sessions: https://docs.goguardian.com/products/teacher/access-past-session-data
- **G5.** GoGuardian, Off-Task Alerts: https://docs.goguardian.com/products/teacher/off-task-alerts
- **G6.** GoGuardian, Investigate a Beacon Alert: https://docs.goguardian.com/products/beacon/investigate-an-alert
- **G7.** GoGuardian, Understand Alert Generation: https://docs.goguardian.com/products/beacon/understand-alert-generation.md
- **G8.** GoGuardian, Domain Wide Delegation: https://docs.goguardian.com/products/beacon/domain-wide-delegation-beacon-admin
- **G9.** GoGuardian, Enable Google Docs Coverage: https://docs.goguardian.com/products/beacon/enable-google-docs-coverage.md
- **G10.** GoGuardian, Manage Flagged Activity: https://docs.goguardian.com/products/admin/manage-flagged-activity
- **G11.** GoGuardian, Student Screen Shows No Active Tab: https://docs.goguardian.com/products/teacher/no-active-tab.md
- **E1.** EFF, Red Flag Machine research report: https://redflagmachine.com/research/
- **E2.** EFF, How GoGuardian Invades Student Privacy, 2023: https://www.eff.org/deeplinks/2023/10/how-goguardian-invades-student-privacy
- **S1.** Securly Classroom teacher guide, undated copy on a third-party file host: https://core-docs.s3.us-east-1.amazonaws.com/documents/asset/uploaded_file/4663/jcs/3983747/Securly_Classroom_Teacher_Guide.pdf
- **S2.** Securly Aware product brief: https://www.securly.com/site/assets/product-briefs/aware.pdf
- **L1.** Lightspeed Classroom 2021, third-party training deck: https://view.genially.com/60f5c5b35921010d3c76e27c
- **L2.** Lightspeed, False Positives and the Student Safety Monitoring Gap, 2026: https://www.lightspeedsystems.com/blog/false-positives-and-the-student-safety-monitoring-gap-why-most-tools-miss-the-mark-and-what-lightspeed-does-instead/
- **B1.** Bark for Schools, Monitoring and Filtering, 2026: https://support.bark.us/en/articles/13461523-bark-for-schools-monitoring-filtering
- **B2.** Bark, Chrome Monitoring on Google Workspace, 2026: https://support.bark.us/en/articles/13461541-chrome-monitoring-on-google-workspace
- **B3.** Bark, Google Drive Overview, 2023: https://www.bark.us/app-overview/google-drive/
- **B4.** Bark, Troubleshooting Edge, Chrome and Chromebook Monitoring: https://support.bark.us/en/articles/13461514-troubleshooting-edge-chrome-chromebook-monitoring
- **Q1.** Qustodio, Features by platform: https://www.qustodio.com/en/features/
- **Y1.** Accountable2You support, Does Accountable2You Provide Screenshots?, 2026: https://support.accountable2you.com/article/806-will-accountable2you-provide-screenshot-accountability
- **A1.** Seattle Times and AP, in Fortune, 12 March 2025: https://www.fortune.com/2025/03/12/ai-surveillance-schools-investigation-gaggle-safety-management-software
- **A2.** AP on false alarms and arrests, August 2025 (Spectrum News copy): https://baynews9.com/fl/tampa/ap-top-news/2025/08/07/schools-are-using-ai-surveillance-to-protect-students-it-also-leads-to-false-alarms--and-arrests
- **A3.** A US local newspaper, a school district stops using Gaggle, October 2025 (link not given)
- **A4.** A US local newspaper, bullying in Google Docs, 2020 (link not given)
- **C1.** The Nathan Project, reposting Covenant Eyes' own explanation of its screenshots: https://nathanproject.net/how-does-covenant-eyes-protect-my-privacy/
- **C2.** Obex, Covenant Eyes review, 2026 (says openly that it competes): https://www.obex.so/blog/covenant-eyes-review
- **C3.** App Store listing and reviews, Victory by Covenant Eyes: https://apps.apple.com/us/app/victory-by-covenant-eyes/id1593067468
- **C4.** AirDroid, Covenant Eyes review, 2026 (sells a rival product): https://www.airdroid.com/parental-insights/covenant-eyes-review/
- **T1.** Truple home page and FAQ: https://truple.io/
- **T2.** Truple, Chrome Web Store listing: https://chromewebstore.google.com/detail/truple-screenshot-account/hmhmicibkhgloidggepahhpkmjojcnmi
- **T3.** Truple support, Excessive screenshots: https://support.truple.io/articles/misc/excessive-screenshots
- **T4.** ScreenKin support, Chromebook Setup Guide, 2026: https://support.screenkin.com/articles/chromeos/setup-chromebook
- **T5.** ScreenKin home page: https://screenkin.com/
- **T7.** Truple support, Lockdown guest mode: https://support.truple.io/articles/chromeos/lockdown-chromebook-disable-guest-mode
- **K1.** Smoothwall Monitor questions and answers for safeguarding leads: https://resources.smoothwall.com/hubfs/Digital-Monitoring-Q&A-for-DSLs.pdf
- **K2.** Senso support, Viewing and Managing a log or capture: https://support.senso.cloud/support/solutions/articles/79000149836-2-0-safeguarding-viewing-and-managing-a-log-capture
- **K3.** Senso, Appropriate Monitoring for Schools, 2023: https://d1xsi6mgo67kia.cloudfront.net/uploads/2018/10/Senso-Appropriate-Monitoring.pdf
- **K4.** NetSupport DNA, How safeguarding events are captured, 2018: https://www.netsupportsoftware.com/20181218how-does-netsupport-dna-capture-safeguarding-events/
- **K5.** Linewize Monitor data sheet: https://www.linewize.com/hubfs/Linewize%20Monitor%20Data%20Sheet.pdf
- **H1.** Hubstaff, Privacy-First Monitoring: https://hubstaff.com/productivity-monitoring/privacy-first-employee-monitoring
- **R1.** Microsoft, Privacy and control over your Recall experience: https://support.microsoft.com/en-us/windows/privacy/privacy-and-control-over-your-recall-experience
- **D1.** Linewize, Digital note-passing alert, 2019: https://www.linewize.io/blog/digital-note-passing-on-google-docs
- **D2.** The Next Web, Google Docs as a messaging app, 2019: https://thenextweb.com/news/teens-are-using-google-docs-as-a-sneaky-messaging-app-right-under-their-parents-and-teachers-noses
- **D3.** Merge Docs Pro, How to See Resolved Comments (a vendor guide): https://www.mergedocs.pro/see-resolved-comments-google-docs
- **M1.** MIT Technology Review, Child-monitoring apps might need a reboot, 19 August 2026: https://www.technologyreview.com/2026/08/19/1141623/child-monitoring-apps-need-reboot/
- **M2.** Education Week, Teachers Are Watching Students' Screens, 2021: https://www.edweek.org/technology/are-remote-classroom-management-tools-that-let-teachers-see-students-computer-screens-intrusive/2021/04
- **M3.** Security Affairs, Family Orbit breach, 2018: https://securityaffairs.com/75888/data-breach/family-orbit-hacked.html
- **P1.** Chrome, tabs API: https://developer.chrome.com/docs/extensions/reference/api/tabs
