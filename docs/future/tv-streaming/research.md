# Televisions and streaming sticks: seeing use, limiting it, one shared time budget

22 December 2026. Desk research only. No TV, stick, account or home system was touched. Skip the makers that do not apply.

**Marks.** PROVEN: tested by us (**nothing here is**). DOCUMENTED: I opened the maker's page, the source code or the paper. GUESS: my inference. *Search only*: seen in a search summary, page not opened; treat as GUESS. "User report" means a forum post I opened, not the maker's word.

This adds to [roadmap.md](../../topics/roadmap.md), sections 3 to 5, and corrects it in section 2.

## 1. Short answer

1. **Do not build a TV controller, and do not feed TV time into the laptop's budget automatically.** The TV knows that it is on. It does not know which child is watching, or whether a parent is on the sofa too.
2. **Use the TV maker's own child profile, a bedtime and a PIN.** That costs nothing and needs no code. Google TV and Fire TV have a real daily limit per child. LG has a limit for the whole set. I found none on Samsung, Apple TV or Roku.
3. **If you want TV to count, let a person say so.** Every working home-made system I found gets round "which child?" by having someone declare it: a code, a tag, a Play button. The most Leftajar should do is ask a parent, "Lounge TV, 42 minutes. Whose?" Nothing counts until a parent taps a name.
4. **No pictures of the TV.** On some sticks it is technically possible, but protected video comes out black, and nothing would keep help sites out of the picture.
5. **The gap that matters is YouTube on the TV.** UK children aged 4 to 15 averaged 61 minutes of YouTube a day at home in 2025, and 54% of it was on a TV set. DOCUMENTED [O1]. That is about 33 minutes a day (my sum). Closing YouTube on the laptop may simply move it to the lounge. GUESS.

**Do first, no code:** one evening setting up each TV (section 7, step 1).

## 2. Corrections to the roadmap

| Roadmap says | What I found | Mark |
|---|---|---|
| For Android TV, a home automation system cannot tell whether it is playing | True of the "Android TV Remote" link. The separate "Android Debug Bridge" (ADB) link does report playing or paused, though no standard method works for every app. LG's link also reports playing | DOCUMENTED |
| Seeing a TV's screen from our server is a dead end | Not technically: an ADB link in a home automation system can already fetch a screen picture every few minutes. Still not worth doing, see section 5 | DOCUMENTED |
| Google TV limits: search only | Confirmed. Daily limit in 15-minute steps up to 8 hours, bedtime in 30-minute steps, set on the TV | DOCUMENTED [G1] |
| Google TV is not in Family Link | Limits are not. App activity is, if the child is signed in on the TV, and apps can be blocked from there | DOCUMENTED [G2] |
| Fire TV: time limits | Amazon says a child's limit applies across **all** their Amazon Kids devices. That is a ready-made shared budget, but only among Amazon devices. Whether Fire TV minutes and tablet minutes truly add together is untested | DOCUMENTED [A1]; the last part GUESS |
| Samsung and Apple TV not settled | Neither maker's parental control page lists a time limit. Both have locks and a passcode | DOCUMENTED [S1, P1] |

## 3. What each maker gives today

| TV or box | Limit for each child? | Bedtime? | Can a parent see use? | Watch out for |
|---|---|---|---|---|
| **Google TV** | Yes, kids profile | Yes | In Family Link, if signed in | Lock the profile. More time needs the parent's Google PIN or password. Not on every device [G1, G2] |
| **Fire TV** | Yes, Amazon Kids profile | Schedule, same page | Parent Dashboard | Not on the Cube or some built-in Fire TVs. HDMI switching is blocked inside the child's profile, which closes one easy way out [A1, A2] |
| **LG, 2022 (webOS 22)** | No, whole set | Not covered | On-screen report by app, daily and weekly | Default password is 0000, so change it. With no password for 2 minutes the TV turns off [L1] |
| **LG, newer** | Unclear | "Time Allowance" sets when webOS Kids is active | Unclear | A September 2026 update is said to fold these controls into "webOS Kids". *Search only* [L2] |
| **Samsung** | No | No | No | App lock with PIN, 2017 to 2026 models [S1] |
| **Apple TV** | No | No | No | Passcode and age ratings. Apple's child safety page names iPhone, iPad and Mac for the new controls, not Apple TV [P1, P2] |
| **Sky Glass, Sky Stream** | No | Sky lists "bedtime viewing limits"; how, and whether it covers apps, is not explained | No | PIN [K1] |
| **Virgin box** | Not found | Not found | Not found | App and channel locks. Default PIN is said to be 1234. *Search only* |
| **Roku** | Not found | Sleep timer only | Not found | *Search only* |

All rows without "search only" are DOCUMENTED, read 22 December 2026. "No" means the maker's page does not list it, which is not proof that it is impossible.

**The apps are not the answer either.** Netflix's parental controls page lists no time limit [N1]. For Disney+, reviewers say there is none (*search only*). YouTube Kids has a timer in its phone app, but it is said to be missing on TV (*search only*).

**Google TV limits may leak.** One user reported 1 hour 38 minutes against a 1-hour limit. *Search only*, and the thread has since moved. Hence test 1 below.

## 4. Seeing TV use from our side

A home automation system, if a household has one, is the sensible route. Many have free, maintained links to most TVs, so Leftajar need not speak to any TV itself.

| Route | On or off | Which app | Playing? | Trouble |
|---|---|---|---|---|
| Android TV Remote | Yes | Yes | No | Not for Fire TV |
| ADB (Google TV, older Fire TV) | Yes | Yes | Usually | Needs developer options on. Playing is worked out app by app. A September 2026 user report has a Fire TV showing "idle, no app" during Netflix |
| LG webOS | Yes | Yes | Yes | |
| Apple TV | Yes | Yes | Yes | |
| Google Cast | Partly | Yes | For cast video | The code of one system marks Netflix's details as unreliable |
| Samsung | Yes | **Do not rely on it** | No | A user reports that the running app stopped being reported around August 2026 on a 2023 set [H1] |
| Smart plug with a power meter | Yes | No | No | Works on any TV. Read it only, never cut the power with it |

The rows about code are DOCUMENTED, from the source of one such system. Real behaviour on your sets is GUESS until tested.

**Three traps:**

- If the TV is fed by a cable box, console or HDMI switch, the TV reports only the input, not the programme. GUESS, but likely.
- "Unavailable" must be shown as "not known", never as zero.
- The log also covers the parents and guests. Keep only on, off and app name, only during a child's hours, for 7 days. No programme titles. Tell the child.

**New Fire TV Sticks are a poor buy for this.** Amazon's developer page says that, starting with the Stick 4K Select, all future sticks run its own Vega system, not Android. DOCUMENTED second-hand [F1]. Vega's developer mode needs an Amazon developer account and uses Amazon's own tool, and its page does not mention ADB [F2]. So assume a home automation system's ADB link will not work there. GUESS.

**Watching history by hand:**

- **Netflix** shows history for each profile and lets you download it [N2]. The fuller data request adds start time, length and device [N3]. Good for an occasional look if each child has a profile. There is nothing for our server to connect to, so do not automate it.
- **YouTube**: Google now has an official way to export "Watched" history, and the UK is on its list [D1, D2]. It excludes under-18 accounts, and may exclude managed ones [D1, D3]. A dead end for a child's own account. Look at the history on the TV instead.

## 5. Pictures of the TV: no

- Protected video is black. Users report this for Netflix and Disney+. Android has a "secure" mark for exactly this purpose [H2]. So most pictures would show nothing.
- We would know the app but not the web page. If the TV has a browser, a help site could be pictured. That breaks a hard rule.
- It needs developer access left on for good on a shared TV. That is a weakness we would be adding.
- A camera facing the TV would film the family. An HDMI capture box should be stopped by copy protection. GUESS. Neither is worth testing.

**The TV may already be taking its own.** A 2024 study found that Samsung and LG sets sampled the screen for advertising, HDMI inputs included, in the UK. Turning the settings off stopped the traffic. DOCUMENTED [V1]. Turn off "viewing information" on each set. If a laptop is ever plugged into the TV, this matters for homework too. The UK regulator said in June 2026 that it is looking at connected TVs next [V2].

## 6. One shared budget: the case against, and for

**Against**

- **A shared TV is not one child's screen.** Charging every child for one film, or one child for another's, will feel unfair and will be argued over. GUESS.
- **Watching together is different.** Across 12 studies, watching with an adult went with slightly better language (r = 0.16), while a TV on in the background went with worse (r = -0.19). These are links, not proof of cause. DOCUMENTED [E1]. A single total treats them the same.
- **The children's doctors' college** told the government in June 2026 to move beyond looking only at the amount of time [E2].
- **It would only work one way.** The laptop can lose minutes because of the TV. The TV will not know what the laptop used.
- **A budget ends mid-episode.** In a 2016 study of children aged 1 to 5, a two-minute warning made endings worse, and natural stopping points or the machine "being to blame" made them easier [E3]. For TV, "two episodes" is a better limit than "40 minutes". GUESS for older children.

**For**

- In a trial of 70 children aged 4 to 7, a box on every screen with a personal code for each family member cut TV and computer time by 17.5 hours a week, and it lasted two years. The comparison group fell by about 5 hours. DOCUMENTED [E4]. But all were in the heavier quarter for their age, with coaching-style goals and rewards. Do not expect that here.
- The opposite result: 251 overweight children aged 9 to 12 got token boxes for their TVs. There was no clear effect on screen time after 24 weeks, and 46% never used the box. DOCUMENTED [E5].

**What the two trials teach:** a limit works if the family keeps using it. So the test is not "can we build it?" but "do you still tap the button in week two?"

**How others solved "which child?"**

| Project | How it knows |
|---|---|
| The 2008 trial box | A 4-digit code each [E4] |
| A family set-up in a home automation system, 2022 onwards | Each child taps a tag to start and stop. For a film, everyone's timer runs |
| A German add-on for a home automation system, July 2026, MIT licence | A Play button for each child, one at a time |
| A TV app for a paid home hub, November 2026, LG only | A "child mode". The page does not explain how it tells children apart. It says it is "not a true lock" |
| Family Rules, one parent's Windows, Mac and Sony TV system | Not stated. Its author says it "has still many bugs" [X1] |

None recognises the viewer by itself. All are free code or ideas, but young and small. I would not install any of them for this.

## 7. What is possible here, in order

Start only after the laptops have run for two school weeks without rescue. That is the roadmap's own gate.

| Step | What | Work | Go on only if |
|---|---|---|---|
| **1. Set up the TVs** | For each one: child profiles, bedtime, new PIN (not 0000 or 1234), lock adult profiles, decide on YouTube, turn off viewing information | One evening, no code | A child cannot reach an adult profile in five minutes of trying, with you watching |
| **2. Paper tally** | For ten days, note TV minutes for each child | None | You would really have changed something because of it. **Most likely end point** |
| **3. "Time elsewhere" button** | The roadmap's by-hand entry, with "TV" as a choice | Small | Used on 7 of 10 days |
| **4. "Whose was it?"** | A home automation system sends on and off times. The parent page asks. Off by default | Small | It agrees with the paper tally, test 2 |
| **5. Turn the TV off for us** | Not planned | - | - |

### If step 3 or 4 is built

- **A parent's tap makes the entry. Software never does.** This matches the 0.2 contract, whose `claims.ts` says that only a parent's correction moves minutes.
- The choices are one child, several, or "family, don't count". No answer by the next morning means "don't count".
- **Store start and end times, not only a number of minutes.** The comment on `Used` in `pot.ts` says that one real minute costs at most 60 seconds, however many laptops. A child with a laptop on the sofa must not be charged twice, and a bare "minus 40" cannot prevent that.
- So treat a TV as one more source of play minutes in that same sum. Do not reuse `CorrectionInput`: it needs an earlier answer about a stretch of one laptop's time. I read the contract, not the server's sum, so check that first.
- The child sees the line at once ("Lounge TV, 17:05 to 17:47, added by a parent") and can say it is wrong. A parent can undo it.
- Homework is untouched. A missing feed adds nothing and locks nothing.
- Leftajar should only *receive* times from a home automation system, using a key that can do nothing else. It should hold no TV passwords.

### Casting from the laptop

bypass.md (not published) already covers this: turn casting off by policy unless TV time is handled elsewhere. Keep it off. That also stops a laptop video carrying on, unpictured, on the TV.

## 8. What to measure, and how

1. **Does the maker's limit hold?** Set 15 minutes on the child's profile. Time it with a phone. Then try: switching profile, another HDMI input, casting from a phone, and turning the TV off and on. Do it three times on different days. Pass: stopped within 2 minutes each time. Write down every way round.
2. **Is the on and off record right?** Let a home automation system record one TV for ten days beside the paper tally, with its daily total of time in each state. Pass: within 5 minutes on 9 of 10 days, and every gap shown as "not known".
3. **Does YouTube move to the TV?** Compare one week before and one week after YouTube closes on the laptop, using the same tally. This needs no new code and is the most useful number here.
4. **Fire devices only:** set 30 minutes, use 15 on the tablet, then see whether the TV allows 15 or 30.

## 9. Costs and dates

| Item | Cost |
|---|---|
| Child profiles, PINs, bedtimes | Free. Amazon says its controls do not need the paid Kids+ plan (*search only*) |
| Home automation links | Free, if a household has such a system |
| Google TV Streamer, if a dumb or Samsung TV ever needs real per-child limits | About £99 (*search only*, September 2026). It limits only itself, not the TV's other inputs |
| A paid hub for the ready-made app | £399 or more (*search only*). Not worth it |

- **By 7 May 2027:** Ofcom's list of services closed to under-16s is due. **26 or 27 May 2027:** the ban starts. YouTube is expected to be on the list [R1]. What happens to child profiles inside a parent's YouTube account on a TV is not known. See the YouTube report beside this one, and recheck in May.
- **Autumn 2026:** government screen advice for ages 5 to 16 was promised [R2]. I did not find it published by today.
- **September each year:** new sticks and TV software. Recheck this table then, not before.

## 10. Dead ends

- Knowing automatically which child is watching.
- Face, voice or phone-nearby guessing to decide who pays. It is wrong too often to be fair, and creepy. GUESS.
- Blocking by router. TVs often use their own fixed address books: a 2020 study is said to have found 68% of smart TVs contacting Google's directly (*search only*) [Q1]. It also cannot stop broadcast TV or tell a child from a parent.
- Cutting the power with a plug. It can interrupt updates and annoys everyone.
- Suspending apps on the TV over ADB. Android's code has the command, and gives the debugging user permission to use it [Q2, Q3]. Untested on any TV, and a fault could leave a family's TV without Netflix. The maker's profile does the job.
- Our own TV app. Vega sticks do not run Android apps, and each other brand needs its own.
- Automatic Netflix or YouTube history for a child.

## 11. Questions for the parent

1. Which TVs, sticks and boxes are there, and do they share an HDMI switch or cable box?
2. Is YouTube on any TV signed in as a parent? (The roadmap asks this too. It is still the most important one.)
3. Should family film night ever cost a child anything? If the answer is no, stop at step 2.

## 12. Not confirmed

- Some UCL and BBC help pages refused my reader. Nothing above rests on them.
- Whether a Google TV child limit follows the child to a second TV. Google's page does not say.
- Newer LG controls: two LG pages opened without their main text.
- Virgin, Roku and Disney+ are from search summaries only.

## 13. Sources

All opened 22 December 2026. "Undated" means that the page shows no date.

- O1 Ofcom, Media Nations 2026, 29 July 2026, YouTube section (Barb figures, 2025): https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/multi-sector/media-nations/2026/media-nations-2026-uk-report.pdf
- G1 Google TV Help, undated: https://support.google.com/googletv/answer/10070481?hl=en-GB
- G2 Google For Families Help, undated: https://support.google.com/families/answer/10491112?hl=en
- A1 Amazon help, time limits, undated: https://digprjsurvey.amazon.co.uk/csad/help/node/T68VFqFJIs6UdJJhzE
- A2 Amazon help, Kids on Fire TV, undated: https://digprjsurvey.amazon.co.uk/csad/help/node/G8KY8PM4DD58HKDP
- F1 AFTVnews, 17 April 2026: https://www.aftvnews.com/amazon-confirms-all-future-fire-tv-sticks-will-run-vega-os-no-more-android-or-sideloading-on-new-models/
- F2 Amazon, Vega developer mode, 13 October 2026: https://developer.amazon.com/docs/vega/0.24/developer-mode
- L1 LG UK, 5 November 2025: https://www.lg.com/uk/support/product-support/troubleshoot/help-library/cs-CT00008386-20154860110772/
- L2 LG Philippines (text did not load for me): https://www.lg.com/ph/support/product-support/troubleshoot/help-library/cs-CT52008007-20155584725136/
- S1 Samsung Australia, undated: https://www.samsung.com/au/support/tv-audio-video/using-parental-controls-on-your-samsung-tv
- P1 Apple TV guide, tvOS 27: https://support.apple.com/guide/tv/set-up-parental-controls-atvbbaf126df/tvos
- P2 Apple child safety guide, 2026: https://support.apple.com/en-gb/guide/child-safety/k6zl0kw9zbgr/web
- K1 Sky, undated: https://www.sky.com/hello-sky/tvandbroadband/family-online-safety-system
- N1 https://help.netflix.com/en/node/264 (undated)
- N2 https://help.netflix.com/en/node/101917 (undated)
- N3 Dataquest, 6 February 2026: https://www.dataquest.io/blog/python-tutorial-analyze-personal-netflix-data/
- D1 Google Account Help, undated: https://support.google.com/accounts/answer/14452558
- D2 Google, My Activity fields, undated: https://developers.google.com/data-portability/schema-reference/my_activity
- D3 Google, Data Portability overview, undated: https://developers.google.com/data-portability/user-guide/overview
- H1 User report, 23 September 2026: https://community.smartthings.com/t/title-samsung-tv-tvchannelname-stopped-reporting-the-currently-running-app/311123
- H2 Android source, main branch: https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/android/view/SurfaceView.java
- V1 "Watching TV with the Second-Party", 10 September 2024: https://arxiv.org/html/2409.06203v1
- V2 ICO, 11 June 2026: https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2026/06/setting-out-our-expectations-for-the-smart-device-industry/
- E1 Madigan and others, JAMA Pediatrics, 23 March 2020: https://pmc.ncbi.nlm.nih.gov/articles/PMC7091394
- E2 RCPCH, June 2026: https://www.rcpch.ac.uk/resources/screen-use-children-aged-5-16-consultation-response
- E3 University of Washington, 5 May 2016: https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/
- E4 Epstein and others, March 2008: https://pmc.ncbi.nlm.nih.gov/articles/PMC2291289
- E5 Maddison and others, 10 September 2014: https://pmc.ncbi.nlm.nih.gov/articles/PMC4174282
- X1 https://rzarajczyk.github.io/projects-family-rules (copyright 2020 to 2024)
- R1 Lewis Silkin, 9 December 2026: https://www.lewissilkin.com/insights/2026/12/09/landmark-social-media-ban-for-under-16s-will-be-biggest-test-for-highly-effective-102oe9f (says 27 May; the roadmap's government source says 26 May)
- R2 DfE, 8 June 2026 (*search only*): https://www.gov.uk/government/news/newguidance-on-screen-use-for-children-aged-5-16
- Q1 IoT traffic study, January 2020 (*search only*): https://arxiv.org/pdf/2001.08288
- Q2 Android source, main branch: https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/services/core/java/com/android/server/pm/PackageManagerShellCommand.java
- Q3 Android source, main branch: https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/packages/Shell/AndroidManifest.xml
