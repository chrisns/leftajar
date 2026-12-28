# Consoles: Nintendo, Xbox and PlayStation, and one shared time budget

22 December 2026. Desk research only. No console or account was touched, and nothing was measured.

**Marks.** PROVEN: read by me in our own code. DOCUMENTED: a page or source file says so, including a user's report, which is named as such. GUESS: my judgement. **No claim here about a console is PROVEN.** Pages with no date of their own were read on 22 December 2026. "Search only" means I saw it in search results but did not open the page.

This corrects and extends the console parts of docs/topics/roadmap.md. It does not repeat the rest.

## 1. Answer

1. **Build nothing unless a household has a console.** A streamed game in a Chrome tab is on the laptop, so it belongs to the laptop's own budget.
2. **If there is one, use the maker's own app for the limit.** All three makers have one. I found no public way in for a home project.
3. **A shared budget does not need a way in.** Split the time beforehand, or swap minutes before play starts (section 4). That works with all three makers, survives any change they make, and does not have to guess which child played.
4. **Do not write limits to consoles from our server.** It is now technically possible on all three, by unofficial routes. It is not worth doing.
5. **Do not start the automatic Switch feed now.** The roadmap calls the Switch the best candidate. It still is, but the route broke twice in the last month and was still broken in a home automation system's latest release.

## 2. What changes in roadmap.md

| Roadmap says | What I found | Mark |
|---|---|---|
| Switch: "best candidate for automatic" | True, but fragile. See section 3 | DOCUMENTED |
| Xbox: use Microsoft Family Safety | Use the **Xbox Family Settings** app for the console. One user's limits, written the Family Safety way, were accepted and then ignored by the console | DOCUMENTED, users' reports. Microsoft's own help page still shows an Xbox tab in Family Safety |
| PlayStation: no play-time control listed for home automation | Still true of the built-in integration. But an unofficial library, psnfamily, can read and change a child's limit | DOCUMENTED |
| The balance works one way only | It can work both ways if minutes are swapped **before** play | GUESS, needs the trial in section 7 |
| "The child's laptop play time drops by that amount" | leftajar-next has no button that does this today. See section 5 | PROVEN |

## 3. What is true today

### Side by side

| | Switch and Switch 2 | Xbox | PlayStation |
|---|---|---|---|
| App | Nintendo Switch Parental Controls, free [N1] | Xbox Family Settings, no charge seen [X1] | PlayStation Family, free (search only) [P1] |
| Limit belongs to | **The console.** Everyone shares it [N1] | The child's account [X1] | The child's account, across PS4 and PS5 [P2] |
| Different limits by day | Yes [N4] | Yes [X1] | Yes [P2] |
| When time is up | Notice only, or suspend the game. **Choose suspend** [N1, N3] | Exact behaviour not confirmed. Search results say the child is signed out | Notify only, or log out. **Choose log out** [P2] |
| Child can ask for more | None described by Nintendo [N1] | Yes [X1] | Yes, from a PS5 or PS Portal [P2, P3] |
| Extra time today | 5, 15, 30 or 60 minutes, or off for the day [N3] | Yes, by answering a request [X1] | Yes [P2] |
| See time per child | Yes, for games that ask who is playing [N1] | Yes [X1] | Yes, updated when the app is opened or refreshed [P4] |
| Against a determined child (GUESS) | Not tested | Not tested | Not tested |
| Public interface for us (GUESS) | None found | None found | None found |

The other rows are DOCUMENTED, except where the cell says otherwise.

### Nintendo

- **One pot for everybody.** Nintendo says the limit is set for the console and restricts all users equally [N1, N3]. The app has moved on this year: two parents can share control since version 2.6.0 on 14 September 2026 [N2]. Per-child limits are not in its release notes. DOCUMENTED.
- **The unofficial route.** One home automation system has a built-in integration, if a household has one. It asks Nintendo every 60 seconds for minutes used and time left. It can add time, change limits and report by player [N4]. It rests on a community library that acts as the phone app [N5]. DOCUMENTED.
- **It broke twice in a month.** DOCUMENTED.
  - 26 November: Nintendo refused the old app version. The library was fixed the same day [N5].
  - 14 December: Nintendo moved to new addresses. The library was fixed the same day, in 2.7.2 [N6].
  - The home automation release of 19 December includes 2.7.2 but **still fails to start**, because Nintendo no longer sends the firmware version. On 22 December the issue was open, with only unofficial patched copies as a way round [N7].
- **Finer limits can break the parent's own app.** One user set 35 minutes from a home automation system. The restrictions tab in Nintendo's app then failed until the limit was a multiple of 15 [N8]. DOCUMENTED, one report, 22 December.
- **Extra time is unreliable from outside.** Reports include yesterday's extra time being added again, a success reply when nothing changed, and an extension after bedtime that leaves the console locked [N9, N10]. Another home project gave up on extra time after a console did not fetch it on 14 November [N11]. DOCUMENTED, users' reports.
- **Minutes arrive late.** One developer saw steps of about 10 minutes while playing, with the last part missing for over 20 minutes after play stopped [N9]. DOCUMENTED, one account.
- **Offline is unknown.** Nintendo says new restrictions start once the console goes online [N3]. The pages I read do not say whether an offline console keeps counting. Test it.

### Xbox

- **Two places, and they may not agree.** In November 2026 one user locked the console and set a 15-minute cap the Family Safety way. Every change was accepted and none took effect on the console [X2]. A second user found that limits set through the service behind the Xbox Family Settings app were obeyed [X3]. A June report says Xbox controls were removed from the Family Safety app (search only [X4]). Microsoft's help page still lists an Xbox tab [X5]. **So set it in the Xbox app and check at the console.** DOCUMENTED, with a conflict.
- **One shared budget exists, but only for Xbox plus Windows.** Xbox's page describes a "Use one schedule for all devices" switch [X1]. My reading of Microsoft's help page did not find it there [X5]. It does not cover a Chromebook, so it does not help us. DOCUMENTED.
- **Signed in counts as playing.** Time runs while the child is signed in, even if idle [X5]. DOCUMENTED.
- **New in 2026.** Limits and blocks for single games came on 7 July. A yearly automatic rise in the child's age rating came with the 17 December version. It is on by default for **new** child accounts, so check it [X6]. DOCUMENTED.
- **The unofficial route is healthier than the roadmap says, and still not for us.** The community add-on moved to the Xbox app's own service on 11 November [X3]. Dropping the separate web sign-in for a linked Xbox was still in a test release on 19 December [X7]. It holds a parent's Microsoft sign-in. DOCUMENTED.

### PlayStation

- **Best official fit for more than one child.** Each child has their own limit and hours, and can ask for more [P2]. DOCUMENTED for the features. "Best" is my view.
- **An account needs a child aged 7 or over.** Sony's terms (version 12, April 2026) say so and list no exception [P6]. DOCUMENTED. **So a child under 7 cannot have their own limit.** GUESS, but it follows.
- **Close the side doors.** Change the console restriction passcode from its default of 0000. Turn off new users and guest login. Put a login passcode on each parent's account [P5]. DOCUMENTED.
- **The unofficial route exists.** psnfamily reads minutes used and changes limits, in steps of 15 minutes [P7]. One home project says it is in daily use and drives a PS4 this way [N11]. Against it:
  - it calls itself alpha, and its newest release is from 26 June 2026 [P7];
  - it needs a sign-in token from the **family manager**, the parent account whose wallet pays for purchases [P4, P7];
  - it ships Sony's own app credentials, which Sony can cancel [P7];
  - its author warns that heavy use may put the account at risk [P7];
  - play on an offline or local profile is out of reach [N11].

  DOCUMENTED.
- Sony's terms forbid unauthorised software with its online services, and forbid reverse engineering [P6]. DOCUMENTED. Whether that covers a parent reading their own child's minutes, I cannot say. It is close enough to the line to stay away. GUESS.

## 4. One shared budget: four ways

All of this section is GUESS, except where a source is given.

| Way | How it works | Code | Verdict |
|---|---|---|---|
| **A. Fixed split** | Say 60 minutes a day: 30 on the laptop, 30 on the console. Each side enforces its own half | None | **Start here** |
| **B. Swap before play** | The child asks for 30 minutes on the console. A parent takes 30 from the laptop, then adds 30 in the maker's app | Small | **Build only if A annoys people weekly** |
| **C. Read minutes afterwards** | A feed tells our server what was played | Medium, breaks often | Not now. Switch only, if ever |
| **D. Control everything from our server** | We read and write limits on every console | Large, for ever | **Not worth doing** |

### Why B beats C

- **No race.** With C, a child could use the last 30 minutes on both screens at once, because the console reports late. With B, the minutes leave one pot before they enter the other.
- **It copes with the shared Switch.** Each swap has one child's name on it. The console's total is the sum of what each child put in. It cannot stop another child using those minutes. A house rule has to.
- **No guessing whose minutes they were.** Games that do not ask who is playing give only a combined figure [N1], so C could charge the wrong child. That would also break our rule that software never takes time away by itself. In B, a parent presses the button.
- **Failure is harmless.** If a maker's service is down, the parent presses undo.

The cost: B needs a parent for every swap. If that is too much, stay with A.

### Rules for B

1. A parent presses it. The child sees it at once, with the reason.
2. It can take only minutes still left today, never below zero.
3. Use 15, 30 or 60 minutes. Nintendo offers those steps, and multiples of 15 avoid the fault in [N8]. Check the steps offered in the other two apps.
4. Unused minutes come back only when a parent presses undo.
5. Homework is never touched.
6. The page says: "Now add 30 minutes in the Nintendo app." It must not claim to have done it.
7. On a Switch, swap before the console's bedtime. Extra time after bedtime may not unlock it [N9].
8. The base limit on the console is the fixed part from A. It can be zero, but then every session needs a parent.

## 5. Where B would fit in leftajar-next

Read in the frozen copy, which was taken part way through a merge. Check again before building.

- PROVEN: parents can press give, stop, later closing and open a site. None of these takes minutes from today.
- PROVEN: the existing "take" correction is the wrong tool. It lands **tomorrow**, needs a setting that starts as off, and is limited to half of that day's play. Those limits are right for a dispute about homework. Do not loosen them.
- PROVEN: the sum of the day's budget adds the minutes of every "give" and "correct" order for that day.
- GUESS: the smallest change is one new kind of parent order, "moved to another screen", holding the day, the minutes and the screen's name. The sum in contract/src/pot.ts would subtract it. The server would refuse more than is left.
- **Trap:** by the comments in contract/src/orders.ts, a laptop on an older version answers "cannot" to an order it does not know. The parent must see "this laptop has not taken the minutes off", and should not add console time until it has.
- **Do not** feed console minutes through addUp() in rules/src/minutes.ts. PROVEN: it counts one real minute on several devices as at most 60 seconds. That is right for two laptops, but it would hide console play that overlaps.

## 6. Costs and dates

| Item | Cost |
|---|---|
| Nintendo's app | Free [N1] |
| PlayStation Family | Free (search only) [P1] |
| Xbox Family Settings | No charge seen |
| Ways A and B | No money. B is one small piece of work after 0.2 |
| Way C | No money, but it needs mending. The last month needed two repairs, and a third is outstanding |
| OneLimit, the only shared-budget app I found covering all three | US $2.99 a month or $24.99 a year [O1]. UK price not seen |

Dates to watch:

- **The next home automation release, due January 2027:** a contributor expects the full Nintendo fix there if it is not added sooner [N7]. DOCUMENTED, not a promise.
- **Late 2027:** Microsoft plans to remove the Family Safety app **from Windows**. The service itself stays [X8]. DOCUMENTED.

## 7. What to test later, and how

Do none of this until 0.2 has run for two full school weeks. Skip any console a household does not own.

1. **Way A, two weeks.** Set limits in the maker's app. Count how often anyone asks to move minutes. **Fewer than two a week: stop, build nothing.**
2. **Does it really stop?** Set 15 minutes, with suspend or log out chosen. Start a game and a stopwatch. Write down when the warning shows, when play stops, and whether unsaved progress is lost. Do it three times.
3. **Offline.** Set 15 minutes while online, then turn off the console's Wi-Fi and play. Does it still stop? Reconnect and time how long the minutes take to appear in the app.
4. **How fast does extra time arrive?** At zero, add 15 minutes in the maker's app and time how long until play works. Do it five times, plus once after the console's bedtime.
5. **Side doors.** Try a guest, a new user, a parent's profile and signing out. Each should be blocked or already known.
6. **Xbox only.** Set different limits in the two Microsoft places and see which one the console obeys.
7. **Way B on paper first.** Keep a note on the fridge for one week. Build the button only if it was used on most days.
8. **Way C, only if B is liked but tiring, and only on a Switch.** If a household has a home automation system, wait for an official release of it that starts cleanly and stays up for 60 days. Then compare its minutes with Nintendo's app each evening for 14 days. Go on only if every day is within 5 minutes by bedtime. Even then, show a suggestion for the parent to accept. Never deduct automatically.

## 8. Dead ends

- **A public interface from any of the three makers.** None found.
- **OneLimit.** It claims one budget across iPhone, PlayStation, Switch, Xbox and Windows [O2]. I saw no Chromebook support. It starts on an iPhone and keeps console sign-in tokens on its own servers [O3]. The US store page showed a single rating, one star [O1]. It suggests the idea can be done. It also had to repair Switch linking after a Nintendo change [O1].
- **Changing the console's own software** to control a Switch offline. It needs a modified console and risks a ban. No. GUESS.
- **Cutting the internet at the router.** The PS4 project above deliberately leaves the console online, because it must be online to receive the block [N11].
- **Switching off a PS5 from a home automation system when time is up.** It turns off the console for everybody and may lose progress. The maker's own log out is better. GUESS.
- **Microsoft's one schedule.** Xbox and Windows only.
- **Pictures from a console.** Our extension runs in Chrome, so no. Do not promise it.
- **UK rules forcing a way in.** I found none. Ofcom's page for parents covers the controls consoles already have [U1].

## 9. Questions for a parent

1. Is there a console in the house? Which one, and is one expected soon?
2. Who uses it, and is any child under 7?
3. Would a fixed split be good enough?

If the answer to the first is no, close this topic.

## 10. What I could not check

- Nintendo's user agreement and Xbox's support site opened with no text. I make no claim about what Nintendo's terms say on unofficial tools.
- What happens to unsaved progress on any console.
- Whether Nintendo has ever acted against an account for using the unofficial route. A search found no case, which shows little.

## Links

Read 22 December 2026 unless a date is given.

**Nintendo**
- N1 Overview and questions, UK: https://www.nintendo.com/en-gb/Support/Parental-Controls/Parental-Controls-for-Nintendo-Switch-2-and-Nintendo-Switch-Overview-FAQ-1494768.html
- N2 App version history, to 2.7.0 on 18 November 2026: https://en-americas-support.nintendo.com/app/answers/detail/a_id/22385/
- N3 Scope: https://en-americas-support.nintendo.com/app/answers/detail/a_id/22508/ and set-up: https://en-americas-support.nintendo.com/app/answers/detail/a_id/22447/
- N4 The home automation integration's documentation page, not linked.
- N5 Library releases (2.7.1 on 26 November, 2.7.2 on 14 December 2026), not linked.
- N6 The 14 December fix, not linked.
- N7 Still failing, a report opened 14 December 2026, not linked.
- N8 Multiples of 15, a user's report of 22 December 2026, not linked.
- N9 Observed service behaviour, November 2026, not linked.
- N10 Second extension ignored, 12 August 2026, not linked.
- N11 A home project driving a Switch and a PS4, last changed 6 December 2026 (no licence seen, so ideas only), not linked.

**Xbox**
- X1 Xbox Family Settings: https://www.xbox.com/en-GB/apps/family-settings-app
- X2 Limits accepted but ignored, 9 November 2026, not linked.
- X3 The route the console obeys, merged 11 November 2026, not linked.
- X4 Search only, June 2026: https://www.trueachievements.com/news/xbox-family-settings-2026
- X5 Microsoft help: https://support.microsoft.com/en-us/family-safety/set-screen-time-limits-across-devices
- X6 App Store history, to version 2026.12.17: https://apps.apple.com/us/app/xbox-family-settings/id1507406707
- X7 Add-on releases, to 19 December 2026, not linked.
- X8 Windows app removal, November 2026: https://support.microsoft.com/en-us/servicing/os/windows/docs/2026/11/microsoft-family-safety-app-for-windows-deprecation

**PlayStation**
- P1 Sony on the free app (search only): https://sonyinteractive.com/en/news/blog/playstation-family-app-holiday-video/ and the launch, 10 September 2025: https://blog.playstation.com/2025/09/10/announcing-playstation-family-app-for-parental-controls-and-family-management/
- P2 Play time: https://www.playstation.com/en-gb/support/account/play-time-controls-playstation/
- P3 PS Portal, 7 December 2026: https://blog.playstation.com/2026/12/07/playstation-portal-update-brings-cloud-streaming-for-child-accounts-redesigned-quick-menu-more/
- P4 Family app help: https://www.playstation.com/en-gb/support/account/ps-family-app/
- P5 Closing the side doors: https://www.playstation.com/en-gb/support/account/prevent-parental-control-change/
- P6 Terms, version 12, April 2026, sections 4.1, 24.6 and 24.8: https://www.playstation.com/en-gb/legal/psn-terms-of-service/
- P7 psnfamily 0.6.0, 26 June 2026: https://pypi.org/project/psnfamily/ and https://github.com/parkee/psnfamily

**Other**
- O1 OneLimit in the US App Store: https://apps.apple.com/us/app/onelimit-parental-controls/id6761677637
- O2 OneLimit: https://www.onelimit.app/en
- O3 OneLimit privacy: https://www.onelimit.app/en/privacy
- U1 Ofcom, updated 27 August 2026: https://www.ofcom.org.uk/online-safety/protecting-children/parental-controls-for-games-consoles
