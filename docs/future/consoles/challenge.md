# Challenge: consoles and one shared time budget

Checked on 22 December 2026 against `research.md` in this folder. I opened all its links except P1 (not tried) and X4 (refused me). Desk work only: no console or account was touched.

**PROVEN** = read in our frozen code. **DOCUMENTED** = a page or source file says so, including a user's report, which is named as such. **GUESS** = my reasoning, or seen only in search results.

## Verdict

**The main answer stands: build nothing until there is a console, then use the maker's app with a fixed split.** I tried to find a public way in, a per-child limit on the Switch, or a steady unofficial route. I found none.

Four things need changing:

1. **"Swap before play" (way B) is weaker than it says, above all on a Switch.** It leans on Nintendo's extra time, which the report itself calls unreliable.
2. **It missed a way that needs no new code.** Hold some minutes back, and hand them out with the give button we already have. Try that before building B.
3. **Nintendo's terms can be read**, and they give a firmer reason to stay away from the unofficial route.
4. **It is too long for its answer.** Until there is a console, sections 1 and 9 are enough.

## Wrong, or too strong

### 1. Way B on a Switch

The report says extra time is "unreliable **from outside**", then builds B on extra time given in Nintendo's own app. Its source N9 says the official app uses the same server and shows the same results. DOCUMENTED, one developer's account.

- **Yesterday's extra time can come back.** N9 gives an example: 40 minutes on Monday, then 5 on Tuesday, gives 45. A second person reported the same in September: 30 and then 30 gave 60 [1]. DOCUMENTED, two users' reports.
- **Both of those consoles had a daily limit of zero.** The report's rule 8 says the base "can be zero". That is the one set-up where the fault has been seen twice. Do not use zero.
- **A second extension in one day may do nothing.** One report, through a home automation system [N10]. Whether Nintendo's own app does this too is unknown.

So a child could lose 15 minutes on the laptop and gain 45 on the Switch. GUESS that it happens from Nintendo's app. The test is below.

### 2. "It can work both ways"

B only moves minutes **from the laptop to the console**. Going back means lowering today's console limit.

- **Switch:** one developer found that a single day can only be made more generous, apart from taking back extra time already given. To be stricter you change that weekday's setting, then change it back [2]. DOCUMENTED, one account.
- **PlayStation and Xbox:** Sony describes changing today's time to give *more* [P2]. Xbox can be paused [X1]. I found no maker's page about lowering just today.

### 3. "Failure is harmless: the parent presses undo"

Not always. If the extra time did arrive and the parent undoes only our half, the child has both. Undo must say: "First take it back in the Nintendo app. Did it go?"

**B also needs a rule for a child who is playing now.** Our own correction code takes minutes from tomorrow "so no game stops in the middle" (`rules/src/correct.ts`, PROVEN). B takes them today. Swap only when nothing is being played, or leave at least 10 minutes.

### 4. Rule B.3 rests on the wrong fault

Report N8 is about a **daily limit** of 35 minutes set through a home automation system. It says nothing about extra time. Nintendo's own extra time includes 5 minutes [N3]. The good reason to use 15, 30 or 60 is different: those match on our side too. Our give sheet offers 5, 10, 15, 30, 45 and 60 (PROVEN), and Nintendo has no 10 or 45.

### 5. "The library was fixed the same day"

True of the library. Not true for a household that uses a home automation system, if it has one:

| Nintendo's change | Library fixed | In a home automation release |
|---|---|---|
| 26 November | 26 November | 2 December [3] |
| 14 December | 14 December | 19 December, in a release which still fails to start [N7] |

The last crash is partly the home automation system's own. The same error was reported on **4 December**, before the address change [4]. A repair is already in the development version [N7]. So it may recover soon. That does not change the advice: about 14 of the last 27 days were broken.

### 6. The Xbox row

- **"Extra time: by answering a request" is too narrow.** A guide shows an "Add Time Now" button that needs no request: 15 or 30 minutes, 1 or 2 hours, or the rest of the day [5]. DOCUMENTED by a third party, date not checked. Without that button B would not work well on Xbox, so it matters.
- **The "two places disagree" finding is thinner than it looks.** It rests on two people working on the same add-on. "Set it in the Xbox app and check at the console" is still right.

### 7. Ofcom

The page does not "cover the controls consoles already have". It names the PS3, PS4, PSP, Wii U, Xbox 360, Xbox One and the first Switch. It does not mention the PS5, Xbox Series X or Switch 2, despite its August 2026 date [U1]. Do not send a parent there.

## What it missed

### A way that needs no new code: hold some back

GUESS as a design. The parts exist.

- Set low fixed limits: say 20 minutes on the laptop and 20 on the console.
- Keep 20 back. The child says where they want it. A parent gives it there: **"More fun" in Leftajar**, or extra time in the maker's app.
- PROVEN: Leftajar's give adds minutes for one child for today, and can be taken back (`parent/src/sheets/give.ts`, `control/src/orders.ts`).

| | B, swap | Hold some back |
|---|---|---|
| New code | A new kind of order, and care for laptops on an old version | **None** |
| Takes minutes from a child | Yes | **Never** |
| If a press is missed | The child may get both | The child gets less until a parent answers |
| Works towards either screen | Laptop to console only | **Yes** |
| Parent presses | Only on days they swap | **Most days.** This is its real cost |

On a Switch it uses the same extra time as B, so the carry-over fault applies here too. There, keep the Switch's daily limit fixed and give the spare minutes on the laptop only.

**So:** fixed split first. If that annoys people, hold some back. Build B only if both fail on paper, and I doubt it will come to that.

### Nintendo's terms, which the report could not read

The UK agreement is in the page's source. Version 12.2026 [6]. DOCUMENTED:

- Section 6 forbids unauthorised software designed to modify the service, and intercepting, emulating or reverse engineering any part of it.
- Section 13 lets Nintendo end the agreement without notice for a breach, but promises a warning first for minor ones.
- Section 2 makes parents responsible for using Nintendo's own controls.

I did not see the Parental Controls app or home projects named. That the unofficial library breaks section 6 is a GUESS, but a fair one: it acts as the phone app. A parent's Nintendo account, if there is one, is what is at stake. The report says it can make no claim here. It now can.

### The PIN is the whole lock on a Switch

- Entering it **pauses the timer and lifts every restriction** until the console sleeps [7] [8]. DOCUMENTED. So a child who learns it has no limit, and a parent who enters it and walks away has done the same.
- When a parent plays without entering it, their play uses up the children's minutes [8]. DOCUMENTED. The report does not say so.
- **Turn on the "PIN Entry" notice.** Since app version 2.4.0, March 2026, the app can tell the parent whenever the PIN is used [N2]. DOCUMENTED. This is the best small tip, and it is missing.
- Changing the date and time needs the PIN [8], so the simple clock trick is shut. DOCUMENTED.

### Stopping a game can lose progress

Listed as unknown. Nintendo says "suspend" can close some games without saving, and to tell the child first [7]. DOCUMENTED. (Nintendo's UK page says players can *usually* resume from the same place [N1].) Tell the child before switching it on.

### A child under 7 on PlayStation

The report stops at "cannot have their own limit". The next step matters: the console also offers a **local, offline profile** with no account [9]. DOCUMENTED. Sony's page says each child needs a child account before playtime can be set [P2], so a local profile would have no limit. GUESS. If a child is under 7, treat a PlayStation as a house-rule screen.

### It may be asking about the wrong screen

Two other gaps may be more likely than a console:

- **A streamed game on a television or phone.** By our own research it is not counted at all. The report rightly puts a streamed game in a laptop tab in the laptop's budget, but does not mention it anywhere else.
- **Xbox games with no Xbox.** They run in a browser on a Chromebook, and Microsoft says its time limits do not work on websites [10]. The Xbox app would not help. Our own list would.

**Ask instead: "What else in the house do they play games on, televisions and phones included?"** One question covers every topic.

### It never says what happens to the roadmap's step 3

The roadmap's step 3 is "Count by hand": a parent adds time *after* console play. The report's B is *before* play. It never compares the two or says which wins. My view: keep neither as planned work. Mark step 3 "only if holding minutes back fails", and step 4 (automatic Switch) "not planned".

## Held up

| Claim | Result |
|---|---|
| Switch limit belongs to the console, not the child | Confirmed on Nintendo's UK page. DOCUMENTED [N1] |
| Two parents can share control since 14 September | Confirmed [N2] |
| No official way in for a home project | I found none either. GUESS, as absence always is |
| The home automation release still fails | Confirmed. Open this afternoon, 22 December [N7] |
| Xbox limits for single games from 7 July; age rating rises yearly, on by default for new accounts | Confirmed [X6] |
| Sony accounts only from age 7 | Confirmed, section 4.1 [P6] |
| psnfamily is alpha, newest release 26 June | Confirmed. All nine releases came within three days [11] |
| A console did not fetch extra time on 14 November | Confirmed, but it is in that project's code (`nintendo.py`), not the page linked |
| OneLimit: one rating, one star, US $2.99 or $24.99 | Confirmed [O1] |
| PlayStation Family is free (was "search only") | Now DOCUMENTED on Sony's UK page [12] |
| No button in leftajar-next takes minutes today; `correct` lands tomorrow and is capped at half a day | PROVEN |

## Order I would do it in

1. Ask the one question above. If there is no other gaming screen, **close this topic**.
2. If there is a console: maker's app, "suspend" or "log out", a PIN nobody else knows, PIN notice on, fixed split. One evening, no code.
3. After two weeks, only if people keep asking to move minutes: hold some back, with the buttons we have.
4. Stop there.

## Tests to add to the report's section 7 (only if there is a Switch)

1. **Carry-over.** In Nintendo's own app, with a daily limit of 15 minutes: add 30 on day one and play it all. On day two add 15 and play until it stops. Expected: 30 minutes of play. If it is about 60, never use extra time without cancelling first. Repeat once with a limit of zero.
2. **Second extension.** On one day add 15, use it up, add 15 again. Does it play?
3. **PIN.** Enter it, play 5 minutes, let the console sleep, wake it. Is the limit back? Did the phone get the notice?

## Suggested wording (not changed by me)

- `research.md`, answer 3: replace "or swap minutes before play starts" with "or hold some minutes back and give them where they are wanted".
- `research.md`, rule 8: "Never set the console's base limit to zero."
- `research.md`, section 10, first line: "Nintendo's UK agreement forbids intercepting or reverse engineering its service (section 6). See challenge.md."
- `topics/roadmap.md`, section 3, step 3: "Only if holding minutes back has been tried and is too much bother." Step 4: "Not planned."

## Could not settle

- Whether an offline Switch, Xbox or PlayStation keeps counting. Guides disagree and no maker's page I opened says.
- Whether carry-over happens from Nintendo's own app. Only the test will tell.
- UK age checks. Press reports say adult Sony and Xbox accounts must prove their age for chat, not for play. Xbox says child accounts do not need it [13]. Sony's help page was not found. It should not affect time limits. GUESS
- What steps Sony's app offers for extra time today.
- Xbox's support site still opens empty.

## Links

Read 22 December 2026. Labels such as [N1] and [X6] are the report's own links.

1. Extra time stacking, a user's report of 27 September 2026, not linked.
2. "Limitations" in the same developer's README as N9, not linked.
3. Library 2.7.1 merged into a home automation release, and the release dates, not linked.
4. Same crash, a user's report of 4 December 2026, not linked.
5. Windows Central guide: https://www.windowscentral.com/how-set-time-limits-your-child-xbox-family-settings
6. Nintendo Account Agreement, UK, version 12.2026: https://accounts.nintendo.com/term/eula/GB?lang=en-GB (looks empty in a simple reader; the text is in the page source)
7. Nintendo Singapore, time limits: https://www.nintendo.com/sg/parents/switch/time/settings.html
8. Nintendo Malaysia, the app: https://www.nintendo.com/my/support/switch/parentalcontrols/app/index.html
9. ESRB on PS5: https://www.esrb.org/tools-for-parents/parental-controls/playstation-5/
10. Microsoft, "Website limits": https://support.microsoft.com/en-GB/family-safety/set-app-and-game-limits
11. https://pypi.org/project/psnfamily/#history
12. https://www.playstation.com/en-gb/ps-family-app/
13. Xbox, 28 July 2025: https://news.xbox.com/en-us/2025/07/28/xbox-age-verification-uk/
