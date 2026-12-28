# Challenge: televisions and streaming sticks

22 December 2026. Challenges [research.md](research.md). Desk work only: no TV, stick, account or home system was touched.

**Marks.** PROVEN: seen by me in our own code. **No TV behaviour is proven.** DOCUMENTED: I opened the page. *Search only*: seen in a search summary, page not opened, treat as GUESS. GUESS: my inference. My reader returns extracts, not whole pages, so "the page does not say" is slightly weaker than it sounds.

## 1. Verdict

**The main answer stands: build no TV controller and no automatic shared budget.** I found nothing that recognises which child is watching.

**The advice for the one evening of setting up does not stand as written.** It names YouTube as the gap that matters, then relies on makers' limits that may not count YouTube, and misses the free lock that YouTube provides.

Change these five things:

1. **Add YouTube's own "parent code" on every TV.** Missed completely. It is the best answer to the report's own biggest gap (section 2).
2. **Do not trust Google TV's or Fire TV's daily limit until tested,** with YouTube playing on Google TV. Parents report both failing (section 3).
3. **Do not remove or block the main YouTube app if YouTube Kids is wanted.** On TVs, YouTube Kids now lives inside it. The roadmap says to remove or lock it after May (section 2).
4. **Rewrite the design for step 4.** As described, it could charge a child for doing homework with the TV on, and avoid two safeguards parents already have (section 4).
5. **Start the paper tally before YouTube closes on the laptop,** not two weeks after the laptops settle. Otherwise the "most useful number" may never be measured (section 5).

## 2. The biggest miss: YouTube on the TV

**The parent code.** A four-digit code set in the TV's own YouTube app: Settings, then Parent code. It is then needed to:

- watch signed out;
- open an older household member's account;
- remove an account from the TV.

DOCUMENTED [1]. YouTube's page for parents says the same [2]. It limits **who gets in, not how long**. It covers one TV at a time, so repeat it on every TV, stick and console. Not every set may have it yet (*search only*). It is free and needs nothing from our server.

**YouTube Kids is no longer a separate TV app.** Google announced that it would close in July 2024 on Google TV, Fire TV, Samsung, LG and Apple TV. Children now reach it through a profile inside the main YouTube app. DOCUMENTED, trade press [3]. This means:

- The roadmap's advice for after May, "remove or lock the main YouTube app", would remove YouTube Kids from that TV as well. **Use the parent code first.** Hide or lock the whole app only if no YouTube is wanted.
- The report's line that the YouTube Kids timer "is said to be missing on TV" is probably right, but for a bigger reason: the app itself has gone. Google's timer page does not mention TVs [4].
- A September 2025 report describes sign-in loops when switching to a child's profile on some sets (*search only*). Try it before promising it to a child.

**After the ban begins in May 2027.** In Australia every under-16 is signed out, supervised children included. DOCUMENTED [5]. If the UK copies that, a child's supervised profile on the TV disappears and signed-out viewing is what remains. The parent code blocks exactly that. So it matters more after May, not less. GUESS for the UK. Google's Australian page says nothing about TVs.

**What the 33 minutes means.** I checked Ofcom: 61 minutes a day, 54% on a TV set, in 2025 [6]. The numbers and the sum are right. But they are an average over ages 4 to 15. They do not describe a primary-school child, let alone any particular one. Use them to choose what to ask, not to guess an answer.

## 3. Claims about the makers, checked

| Report says | Finding | Result |
|---|---|---|
| Google TV has a real daily limit per child | The setting exists: 15-minute steps, up to 8 hours [7]. But several parents said **YouTube did not count towards it**, mostly from 2022 to 2024. *Search only*: the threads now redirect to a general page. I found no fix announced. A guide updated on 21 December 2026 repeats the reports and cannot say if it is fixed. Its publisher sells a rival app [8] | **Weakened, on the very app that matters** |
| Google TV: one leak reported, 1 h 38 against 1 h | There are several threads, and an earlier fault where no app counted at all, said to be fixed (*search only*) | **Understated** |
| Fire TV has a real daily limit per child [A1, A2] | **Neither cited page says so.** A1 says limits cover all "Amazon Kids devices" and does not name Fire TV. A2 is about Fire TV and does not mention time limits. The claim is right on paper: Amazon's own article names Fire TV [9] | **Right, wrong source** |
| Whether Fire TV and tablet minutes add up is untested | An Amazon forum thread says a Fire TV carried on past one hour while the tablet stopped. Staff suggested switching the limit off and on. *Search only*, the page would not load. I found no confirmed fix | **Do not rely on it until tested** |
| New Fire sticks are a poor buy | Fair for a home automation system. The source covers **sticks only**: new Fire TV sets still run the older system [10]. Vega's developer page also describes a PIN on every app launch [11]. I could not confirm that child profiles work on Vega sticks | **Stands, for sticks only** |
| LG 2022: bedtime "not covered" | LG's US page for the same system describes "Set Usage Time", with start and end times [12] | **Wrong, small** |
| Newer LG: search only, text did not load | Another LG page loads. The September 2026 update moved these settings into webOS Kids. "Time Allowance" is **when** it may be used. No daily total is listed [13] | **Clearer now: a timetable, not a budget** |
| Change LG's 0000 password | Do, but LG publishes a remote-control sequence that puts it back to the factory number [13]. Any child who searches can find it | **Missed. An LG password is a speed bump** |
| Virgin box: search only | Virgin confirms the PIN starts as 1234 and can lock channels and apps. No TV time limit is listed. 30 July 2026 [14] | **Now DOCUMENTED** |
| Sky lists "bedtime viewing limits" | Yes, but Sky's own page of steps for Glass and Stream does not include them [15] | **Do not plan on it** |
| Samsung and Apple TV list no time limit | Same result. Some guides claim a Samsung daily limit, but they are weak and disagree with Samsung's page (*search only*) | **Stands** |

**The question that decides which rows matter comes last.** The report leaves "which TVs?" to section 11. It belongs first. Where a TV is fed by an HDMI switch or a cable box:

- the report's trap, "the TV reports only the input", is the normal case, not a side case;
- a Google TV child limit covers only what Google TV plays, not the cable box or a console on another input;
- the rows to finish first are whatever feeds the switch.

Ask the parent. Do not assume.

## 4. The build design has four faults

I read the frozen 0.2 code, including the server's sum, which the report said it had not. PROVEN by reading, not by running it.

The report says to treat the TV as "one more source of play minutes in that same sum" and says "Homework is untouched".

1. **Homework is not untouched.** `addUp` in `trial/server/src/control/used.ts` skips a laptop's 'school' minute, then charges any 'fun' minute at the same moment. A child doing homework with the lounge TV on, once a parent taps their name, would lose play time for those minutes. That breaks "homework never uses up free time". **Fix:** a TV minute costs nothing if that child's laptop shows 'school' in the same minute.
2. **It goes round two safeguards.** A correction that takes minutes is refused if the parents chose never to (`mayTakeMinutes`), and is capped at half of a day's play (`whatIsWrongWithCorrection` in `trial/contract/src/claims.ts`). TV minutes added as ordinary use meet neither check. **Fix:** apply the same two rules.
3. **"By the next morning" is too late to change play time.** Each day has its own total. An answer after the day ends changes history only. **Fix:** say "tonight only, after that it is just a note", and stop asking at the end of the play day.
4. **It could end play without warning.** Entering 42 minutes at 19:00 can take what is left to zero at once. The report itself cites work on endings that upset children. **Fix:** show the parent "this leaves 6 minutes" before the tap, and always leave a short finish-up time. I did not check whether 0.2 already adds one.

There is also a disagreement the report does not mention. It says software never makes an entry. Roadmap section 5 says an automatic feed may add entries. **The report's version is the right one.** Change the roadmap line to: "a feed may ask; only a parent's tap adds minutes".

**My advice: these faults are a reason not to build step 4, not a list to work through.** Step 3, a parent entering the time by hand, avoids a home automation system but still needs fixes 1 to 4 if it takes minutes. If step 3 is ever built, start with a **note that moves no minutes**: "TV, about 40 minutes". That gives the whole picture without any of these faults.

## 5. The order of work defeats its own best test

The report calls "does YouTube move to the TV?" its most useful number. It needs a week **before** YouTube closes on the laptop. But section 7 says to start only after the laptops have run for two school weeks. By then YouTube may already be closed.

**Fix:** setting up the TVs and the paper tally need no code and do not depend on Leftajar. Do both in January, before 0.2. Keep the two-week gate only for anything built.

One week before and one after is also weak evidence. Half-term, weather or a new series could swing it. Use two ordinary school weeks each side, and treat a change of less than about a third as "cannot tell". GUESS.

**A free count the report undersells.** If a child is signed in on Google TV, Family Link shows their app activity [16]. That is a figure for that child's profile with nothing built, though it counts the profile, not who is on the sofa. Compare it with the paper tally before considering a home automation system.

## 6. The case for no pictures: right answer, one weak reason

"Most pictures would show nothing" rests on Netflix and Disney+ being black. The report's main worry is YouTube, and it offers no evidence that ordinary YouTube comes out black. So that reason may fail where it matters most. GUESS, untested.

The other reasons are enough: a browser on the TV could show a help site, and it needs developer access left open. It would also picture what parents and guests watch. **Keep "no". Drop the blackness as the lead reason,** or someone will reopen it when a YouTube picture works.

Gentler ways to see what was watched: sit with them, or open the child's YouTube history. Google's steps for a supervised child say to do that on the child's device [17]. Guides disagree on whether a parent's phone can show it (*search only*).

## 7. The studies, checked

| Claim | Result |
|---|---|
| "Across 12 studies" watching together helps and background TV hurts | **Misleading.** Twelve is the count for watching together only. Background TV rests on **5** studies. The children averaged about 3 to 4 years old [18]. Weak support for primary-school children |
| Box with codes cut use by 17.5 hours a week | Correct, against 5.2 in the comparison group [19]. But there **screens would not turn on without a code**, and children were paid for staying under. Our "whose was it?" afterwards has neither, so this trial does not support step 4 |
| The opposite trial found nothing | Correct: 33 minutes a day less, not a clear difference, and 46% never used the box [20] |
| Two-minute warnings make endings worse | Correct, but only 28 families in the diary part, with children of 1 to 5 [21]. The report gives the ages, not the small number. Do not remove Leftajar's warnings because of it |

## 8. Dates to correct

- **Government screen advice.** No longer "autumn 2026, not found". A trade report of a 17 December press release says it is now due "in the New Year" and covers ages 5 to 18. DOCUMENTED second-hand [22]. I did not reach the government page.
- **YouTube Kids after May 2027.** The report says only that child profiles are "not known". Press reports suggest YouTube Kids is probably outside the ban but may need changes (*search only*). Recheck when Ofcom's list appears, due by 7 May [23].

## 9. Replacement for "do first" (one evening, no code)

1. List every TV, stick, box and console, and what feeds what.
2. On each one with YouTube, turn on the **parent code**. Then try to watch signed out and to open a parent's account. Both must ask for the code.
3. Set the child's profile and put a PIN on the adult ones.
4. Change factory PINs, but do not count on an LG one.
5. Turn off "viewing information".
6. Set the maker's limit to 15 minutes and run test A below **before telling the child there is a limit**.
7. Start the paper tally.

## 10. What to measure later, and exactly how

Times by phone stopwatch.

- **A. Does YouTube count?** Child's profile, 15-minute limit, three days. Day 1: YouTube only. Day 2: Netflix or iPlayer only. Day 3: 10 minutes of YouTube, then the other. Pass: stopped between 15 and 17 minutes every time. If day 1 fails, hide YouTube from that profile or accept that it has no limit.
- **B. Does the parent code hold?** Try signed out, the parent's account, removing an account, unplugging for a minute, and reinstalling the app. Then cast from a phone. Pass: no way in without the code. Note each way that works.
- **C. Fire devices.** 30-minute limit, 15 on the tablet, then the TV. Pass: the TV stops after 15 to 17 minutes. Repeat the next day with the TV alone: it should stop at 30 to 32.
- **D. Only if the parents want TV minutes to count.** A server test: one minute with laptop 'school' and TV 'fun' for the same child must cost 0 seconds. By my reading, today's sum would charge 60.

## 11. What I could not check

- The Google and Amazon forum threads. They redirect or do not load. The two failure reports rest on search summaries.
- The legal text on YouTube Kids, and the 17 December government page.
- Child profiles on Vega sticks.
- I did not recheck the report's home automation code rows, except the picture feature, which is as described. The TV makers' own screen sampling study holds on its main finding [24].

## 12. Sources

Opened 22 December 2026. "Undated" means no date was shown.

1. YouTube Help, YouTube app on your TV, undated: https://support.google.com/youtube/answer/7583931?hl=en-GB
2. YouTube Kids Help, parental controls, undated: https://support.google.com/youtubekids/answer/6172308?hl=en-GB&co=GENIE.Platform%3DAndroid
3. 9to5Google, 26 February 2024: https://9to5google.com/2024/02/26/youtube-kids-tv-app/
4. YouTube Kids Help, timer, undated: https://support.google.com/youtubekids/answer/6130561?hl=en-GB
5. YouTube Help, under-16s in Australia, in force 10 December 2025: https://support.google.com/youtube/answer/16758081?hl=en-GB
6. Ofcom, Media Nations 2026, YouTube section, around figures 38 and 39: https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/multi-sector/media-nations/2026/media-nations-2026-uk-report.pdf
7. Google TV Help, undated: https://support.google.com/googletv/answer/10070481?hl=en-GB
8. TameTV, 21 December 2026 (sells a rival app): https://tametv.com/guides/google-tv-kids-profile-not-available
9. Amazon UK, updated 9 September 2025: https://www.aboutamazon.co.uk/news/devices/set-parental-controls-using-amazon-parent-dashboard
10. AFTVnews, April 2026: https://www.aftvnews.com/amazon-confirms-all-future-fire-tv-sticks-will-run-vega-os-no-more-android-or-sideloading-on-new-models/
11. Amazon, Vega run-apps page, 13 October 2026: https://developer.amazon.com/docs/vega/0.24/run-apps
12. LG US, webOS 22 Family Care, shown as 11/04/2025: https://www.lg.com/us/support/help-library/lg-tv-settings-i-want-to-know-more-about-the-family-care-function-webos22--20154858340932
13. LG Saudi Arabia (English), lock features and webOS Kids, shown as 09/12/2026: https://www.lg.com/sa_en/support/product-support/troubleshoot/help-library/cs-CT52000036-20155625458370/
14. Virgin Media, 30 July 2026: https://www.virginmedia.com/the-edit/online-safety/parental-controls-for-tv-and-broadband
15. Sky, undated: https://www.sky.com/hello-sky/tv/how-to-use-parental-controls
16. Google For Families Help, undated: https://support.google.com/families/answer/10491112?hl=en
17. YouTube Help, supervised accounts, undated: https://support.google.com/youtube/answer/13877231?hl=en-GB&co=GENIE.Platform%3DDesktop
18. Madigan and others, 2020: https://pmc.ncbi.nlm.nih.gov/articles/PMC7091394
19. Epstein and others, 2008: https://pmc.ncbi.nlm.nih.gov/articles/PMC2291289
20. Maddison and others, 2014: https://pmc.ncbi.nlm.nih.gov/articles/PMC4174282
21. University of Washington, 5 May 2016: https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/
22. PPC Land, 19 December 2026: https://ppc.land/83-of-11-year-olds-own-a-smartphone-britain-wants-primary-pupils-to-wait/
23. Lewis Silkin, 9 December 2026: https://www.lewissilkin.com/insights/2026/12/09/landmark-social-media-ban-for-under-16s-will-be-biggest-test-for-highly-effective-102oe9f
24. "Watching TV with the Second-Party", September 2024: https://arxiv.org/html/2409.06203v1
