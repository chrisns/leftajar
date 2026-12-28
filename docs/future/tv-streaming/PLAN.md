# Plan: televisions and streaming sticks

Written 22 December 2026.

**PROVEN** = seen in our own code by reading it, not by running it. **DOCUMENTED** = the maker's page or the named source says so. **GUESS** = not confirmed, including anything seen only in a search summary. No TV was touched, so nothing about a TV is PROVEN. Links were opened on 22 December 2026 during the research. For this plan only the YouTube parent code and Google TV pages were opened again. A page with no date of its own is marked "undated".

## Verdict: try first, with no code
Spend one evening setting up the TVs, then keep a paper tally. If YouTube is to be closed on a child's laptop, do it **before** that. Leftajar gets no TV feature.

**Never:**
- **A TV controller, or TV time taken from the laptop automatically.** A TV knows it is on. It does not know who is watching. We found nothing that does.
- **"Whose was it?" fed by a home automation system,** if a household has one (an idea once considered). It has the faults listed under "If someone asks for the button".
- **Pictures of the TV.** A browser on the TV could show a help site, it would picture parents and guests, and it needs developer access left open on a shared TV. Those reasons hold even if a test picture of YouTube comes out clear.
- **Cutting the power with a plug, blocking at the router, suspending apps over ADB (Android's developer link), or guessing the viewer from a face, voice or phone.**

## Background
- Leftajar is a Chrome extension, a home server and a parent page. It pictures a child's Chromebook once a minute. Version 0.2 adds limits on play time. It cannot see a TV.
- The gap that matters is **YouTube on the TV**. UK children aged 4 to 15 averaged 61 minutes of YouTube a day at home in 2025, 54% of it on a TV set. DOCUMENTED ([Ofcom, 29 July 2026][1]). That is an average over a wide age range, not any particular child. Shutting YouTube on the laptop may just move it to the TV. GUESS.
- **YouTube has a free "parent code" on TVs.** Four digits, needed to watch signed out, to open the account of someone over 13, or to remove an account. DOCUMENTED ([YouTube, undated][2]). It controls who gets in, **not how long**. The page says "smart TV": sticks, boxes and consoles are GUESS. It does not say that a child's own profile needs the code.
- **YouTube Kids is no longer a separate TV app.** It sits inside the main YouTube app. DOCUMENTED ([9to5Google, 26 February 2024][3]). So removing the main app removes Kids too.
- **Google TV has a daily limit for each child's profile,** in 15 minute steps. DOCUMENTED ([Google, undated][4]). Parents have said YouTube did not count towards it, mostly in 2022 to 2024. GUESS: the threads would not open and no fix was found.
- **Fire TV has one too.** DOCUMENTED ([Amazon, 9 September 2025][5]). One thread reports a Fire TV running past it. GUESS.
- **LG, Samsung, Apple TV, Sky, Virgin:** no daily limit for each child was found.

## Ask the parent first
1. **What TVs, sticks, boxes and consoles are there, and what plugs into what?** A Google TV limit cannot cover a cable box or console on another input. GUESS, but likely. If there is no TV the child uses, stop and file this.
2. **Is YouTube on any TV, and is it signed in as a parent?** If there is no YouTube, skip steps 2 and 3, and test B.
3. **Does the child watch YouTube on the laptop at all?** If not, skip the before and after comparison.
4. **Does the child play games on the TV, streamed ones included?** Leftajar does not count that. Add it to the tally.
5. **Should a film watched together ever cost a child anything?** If not, nothing is ever built.

## Smallest useful version
Steps 1 to 6 take one evening. A parent does them. Write one short note: each TV by room, make, software version, what feeds it, settings, test results, date. **No codes, account names or names of children.**

1. **List** every screen and what feeds it, from question 1.
2. **Turn on the YouTube parent code** on each one: YouTube, Settings, Parent code. Use a number the child does not know. If a device has no such setting, write that down and use the TV maker's app lock.
3. **Choose the child's way in.** The YouTube Kids profile inside the YouTube app is the first choice. Try switching to it before promising it: one 2025 report describes sign-in loops. GUESS. Never delete a child's existing account.
4. **Make a child profile and lock the adult ones,** where the TV has them. Set a bedtime. Do not make a paid account.
5. **Change factory PINs** (0000 and 1234 are common). On LG this is only a speed bump: LG publishes the remote-control sequence that resets it. DOCUMENTED ([LG, page dated 09/12/2026, day and month order unclear][6]).
6. **Turn off "viewing information"** or similar. Samsung and LG sets sampled the screen, HDMI included, in a UK test. DOCUMENTED ([study, September 2024][7]).
7. **Run tests A to C** before telling the child there is a limit. Do not promise a limit that failed. Then say what is set and why.
8. **Keep a paper tally** for two ordinary school weeks. For each child: minutes, which app, alone or together. Tell the child it is being kept. It is not a secret.
9. **If YouTube is closed on the laptop,** keep the same tally for two more ordinary weeks and do the sum in test D.
10. **Decide.** Did the tally change anything you would do? If not, bin it and close this topic. **This is the likely end, and a good one.**

**If TV should make the laptop's time shorter,** agree a lower daily laptop figure and set it in 0.2's Limits sheet (`parent/src/sheets/limits.ts` in the 0.2 trial copy, "fun for"). It exists already, needs no new code, leaves homework alone and is known before the day starts, so nothing is taken away part way through. **This replaces the "time elsewhere" button.**

## What must be proven first
By hand, with a phone stopwatch, and a parent present. "Today" means before step 2. Try each once then, or a pass proves little.

| # | Test | Pass | Today |
|---|---|---|---|
| A | **Does YouTube count?** Google TV or Fire TV, child's profile, limit 15 minutes. Day 1: YouTube only. Day 2: iPlayer or Netflix only. Day 3: 10 minutes of YouTube, then the other. Then try another HDMI input, and off and on again | Stopped between 15 and 17 minutes each day. Every way round is written down | Fail: no limit is set |
| B1 | **Does the parent code hold?** Watch signed out. Open a parent's account. Remove an account. Unplug for a minute. Reinstall the app. Cast from a phone | The code is asked for each time | Expect fail: it is opt-in |
| B2 | **Can the code be reset without knowing it?** Google's page puts "set up or reset" behind the same tab and does not say what happens to a forgotten code | The old code, or a parent's sign-in, is needed | Unknown. If it fails, the code is only a speed bump |
| C | **Fire devices only: is it one shared limit?** Limit 30 minutes, 15 on the tablet, then the TV. Next day, the TV alone | TV stops 15 to 17 minutes later. Next day, at 30 to 32 | Unknown |
| D | **Did YouTube move to the TV?** Average minutes a day, two weeks before against two weeks after. Leave out half-term and illness | A change of over a third means "probably moved". Less means "cannot tell" | No baseline exists |

If A fails on day 1, hide YouTube from that profile or accept that it has no limit. If D shows a move, talk about the TV. Do not take it out on the laptop.

## Casting
Keep casting from the laptop off (`EnableMediaRouter` false). Otherwise a laptop video can carry on, unpictured, on the TV.

## If someone asks for the button
Say no until all three are true: the parents asked for it, the paper tally was filled in on 7 of 10 days, and a lower laptop figure was tried for two weeks and failed. Then start with a **note that moves no minutes** ("TV, about 40 minutes"), which the child can see and dispute.

If minutes must move, write these tests first. All fail today, as nothing in 0.2 knows about a TV:

1. **Homework stays free.** TV minute plus that child's laptop on school in the same minute costs 0 seconds. Putting TV in as ordinary 'fun' costs 60. PROVEN: `server/test/control/minutes.test.ts` in the 0.2 trial copy, line 30 expects 60 for fun on one laptop and school on another. That is right for two laptops, so **do not change it**. TV needs a source of its own.
2. **The parents' own limits hold.** Refused when `mayTakeMinutes` is false, and never over half a day's play in total with other corrections. See `whatIsWrongWithCorrection` in `contract/src/claims.ts` in the 0.2 trial copy. Do not reuse `CorrectionInput`: it needs an earlier answer about one laptop's time.
3. **One real minute costs once.** Laptop play and TV in the same minute cost 60 seconds, not 120. So store start and end times, not only a total.
4. **No sudden end.** The parent sees "this leaves 6 minutes" before tapping, and the child always gets time to finish. An entry after 04:00, when the day of play turns, is history only.

`addUp` exists twice in the 0.2 trial copy: `server/src/control/used.ts` and `rules/src/minutes.ts`. Change both or neither. These files were part way through a merge, so search for the name.

## Running cost
£0. The parent code, profiles and bedtimes are free. Amazon's controls are said not to need the paid plan. GUESS. No server work, storage or AI. A parent's time: one evening, a minute a day during the tally, and a check in May. Do not buy a stick for this until test A has passed on one.

## Privacy effect
- Leftajar learns nothing new. Nothing about the TV reaches the server.
- The TV sends less to its maker once step 6 is done.
- The tally is on paper, the child knows about it, and it is binned after test D.
- Family Link may show TV app activity if a child is signed in there. DOCUMENTED ([Google, undated][8]). Look only if the child has been told. It shows the profile, not who was on the sofa.
- Parents' and guests' viewing is never recorded.

## Undo
Turn the parent code off in the same menu, using the code. Delete the child's TV **profile**, never any Google or Amazon account. Restore the old laptop figure in Limits. Delete the note. No product code changed, so there is nothing to roll back.

## Dates and when to stop
- **By 7 May 2027:** Ofcom's list of services closed to under-16s is due. The ban starts on 26 or 27 May: sources differ. DOCUMENTED ([Lewis Silkin, 9 December 2026][9]). In Australia, supervised children were signed out as well. DOCUMENTED ([YouTube, in force 10 December 2025][10]). If the UK does the same, signed-out viewing is what is left, and the parent code is what shuts it. GUESS. Whether YouTube Kids survives is unsettled.
- **That week:** repeat test B1 and check that the Kids profile still opens. Then stop until a TV is replaced.
- **Stop at once** if there is no TV the child uses, if films watched together should never count, or if the tally lapses in its first week.
- **Stop and come back to the parent** if this starts to need a developer mode, a new server route or a home automation system that a household may choose to have. It has become the TV controller we said no to.

[1]: https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/multi-sector/media-nations/2026/media-nations-2026-uk-report.pdf
[2]: https://support.google.com/youtube/answer/7583931?hl=en-GB
[3]: https://9to5google.com/2024/02/26/youtube-kids-tv-app/
[4]: https://support.google.com/googletv/answer/10070481?hl=en-GB
[5]: https://www.aboutamazon.co.uk/news/devices/set-parental-controls-using-amazon-parent-dashboard
[6]: https://www.lg.com/sa_en/support/product-support/troubleshoot/help-library/cs-CT52000036-20155625458370/
[7]: https://arxiv.org/html/2409.06203v1
[8]: https://support.google.com/families/answer/10491112?hl=en
[9]: https://www.lewissilkin.com/insights/2026/12/09/landmark-social-media-ban-for-under-16s-will-be-biggest-test-for-highly-effective-102oe9f
[10]: https://support.google.com/youtube/answer/16758081?hl=en-GB
