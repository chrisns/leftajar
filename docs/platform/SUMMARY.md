# What Google, Chrome and the server really do: 36 claims judged

22 December 2026. Each number links to the page with its sources and dates. Everything came from reading: nothing new was run.

**DOCUMENTED** = a vendor page or source code says so. **GUESS** = reasoning. **PROVEN** = we saw it work.

## The short answer

- **No claim is wholly false.** 26 are partly true and 10 are true.
- **None is PROVEN on a real Chromebook.** 34 are DOCUMENTED and 2 are GUESS. Some parts are proven in our test machine, on Chrome 160.
- **The plan stands:** a free account, no enrolment, no wipe.
- **One try could sink it:** will Google's sign-in page let our free account onto a Family Link child's laptop? It takes about 13 minutes and none of our software. Do it first: [FIRST-CHROMEBOOK.md](../FIRST-CHROMEBOOK.md), part A.
- **What enrolment would cost:** Google's paid enrolment is £40 a year for each laptop. It is enrolment that needs the wipe. We use neither, so it is **£0** ([26](26.md)).

## What must change, in order

INSTALL means both `leftajar/INSTALL.md` and the 0.2 trial copy's `INSTALL.md`. None of this had been applied to INSTALL when this page was written.

**Before the first Chromebook**
1. INSTALL section 5: the parent **code**, not a password, in the right order (1). First look for the owner and any school account (30, 3).
2. INSTALL sections 3 and 4: the menu labels, above all the new user's unit (28). Replace a pretend child who ever had a paid licence (23).
3. INSTALL: `leftajar.example.com` stands for the one address. Use it in place of `FAMILY_HOST`, and check it on home Wi-Fi (33).
4. INSTALL "Backing out": sign out first, then **Block, uninstall from Chrome** (28, 29).

**Before a real child is pictured**
1. Code: the nine missing help addresses (34).
2. Code: leave out video calls (35).
3. Code: patch one-S5, and a disk sync when the server image is loaded (32).
4. Settings: lock on lid close (15), developer tools (12), second accounts (13), other extensions and Isolated Web Apps (11), birthday, Gemini and extra services (22), search and YouTube (27).
5. Words: "Pictures do not show everything" (16).

**Before a real child moves across**
1. 0.2 proven, with `mustJoin` (8, 26).
2. The Doc test passed on days 0, 7 and 15 (21), then the sharing test (23).
3. The old documents copied and checked, and only then sharing tightened (25, 23).

**With a date**
- By 1 January: photograph every policy row on Chrome 158, and try 160 in the VM (19, 20).
- Before an update to the server's software: read 31 (not published).
- Before ChromeOS 162, about February: the words about floating video (19).

## Questions only the parents can answer

| Question | Suggested | From |
|---|---|---|
| Which PIN setting, if a laptop has Google's security chip? | The older one, **Quick unlock**. It reverses an earlier project ruling | [9](9.md) |
| Does a child need a school Google account at home? | If not, block second accounts | [13](13.md) |
| Turn Google Chat off, and tell the child first? | Yes. Leave comments on | [24](24.md) |
| Outside sharing, once the documents are copied? | Off. A friend or relative could then share only through a parent's document | [23](23.md) |
| Must AI answers go from Google Search? | Not at first. Shutting them out also breaks searches from Google's front page | [27](27.md) |
| Do you accept that Google might close a child's account over age? | Decide before a real child moves | [22](22.md) |
| Who tells friends' parents, and who asks the school? | A parent, before or soon after the first real picture | [35](35.md) |
| Does a paused floating video use fun time? | No | 16 (not published) |

## Every claim, doubtful first

### 1. Guesses

| | Claim | Answer | Sure | False or doubtful | What must change |
|---|---|---|---|---|---|
| [35](35.md) | A parent may lawfully picture other children and school material | partly | GUESS | Own child, told openly: probably fine. Friends' words: unsettled, and friends would need telling. **Video calls are not left out today,** by reading our code | Put in the call-site change before a real child's first call. Tell friends' parents. Ask the school. INSTALL needs that text |
| [36](36.md) | One picture a minute costs little battery | partly | GUESS | Nobody has measured a Chromebook. One window: 1 to 3% more. Four windows: 3 to 6%, and 11% at worst | No code. Run the 90-minute test before a child's laptop switches. Replace M6.6 |

### 2. If these fail, the plan fails or homework does

Some of these are "true" on paper. They sit here because each has one unseen link that everything rests on.

| | Claim | Answer | Sure | False or doubtful | What must change |
|---|---|---|---|---|---|
| [1](1.md) | A managed account can be added on a Family Link child's laptop | true | DOCUMENTED | Google's own sign-in page taking our **free** account is a GUESS. Its FAQ says only school accounts can be added, probably meaning inside the child's session | Do this try before any more set-up work. INSTALL section 5: the parent **code** comes first, and a password will not fit |
| [4](4.md) | Our own extension can be forced on with a free account and no enrolment | true | DOCUMENTED | The laptop half is PROVEN in our VM. Google sending it to a free, unenrolled account is unseen. A 2024 fault, mostly on Macs, turned such extensions off on every other start | INSTALL: check the domain is verified, and say what to do if Leftajar is missing or off. Look after two restarts |
| [21](21.md) | Docs, Drive and Classroom work on the free account | partly | DOCUMENTED | **False:** that the account has storage of its own. **Doubtful:** whether it borrows from a paid plan on another account. Three testers say yes and Google's pages conflict. School Classroom: plan for no | No real child's documents move until a new Doc keeps its words on days 0, 7 and 15. Mend M6.3 in the patch queue |
| [26](26.md) | The Family Link account can stay beside the managed one | true | DOCUMENTED | It depends on claim 1. It gives the child a second allowance | No real child on it before 0.2 is proven. INSTALL: sign in to the old account on Wi-Fi first |

### 3. Partly true

The first two need code before a real child is pictured.

| | Claim | Answer | Sure | False or doubtful | What must change |
|---|---|---|---|---|---|
| [34](34.md) | Our UK help services and numbers are current | partly | DOCUMENTED | Childline is right. Nine addresses are missing from our list, so by our code they would be pictured | **Code:** the one patch in 34.md, both copies, before a real child. It is untested |
| 32 (not published) | A power cut loses nothing we accepted | partly | DOCUMENTED | A picture's file name is not yet promised safe, nor is a server image just loaded. The server's disk is untested | **Code:** patch one-S5 and a disk sync, before a real child. One real power cut. INSTALL: say it is untested |
| [5](5.md) | Update address, minimum version and pinned sign behave as INSTALL says | partly | DOCUMENTED | **False:** that INSTALL covers minimum version. The sign is absent in web app windows and can drop out of narrow ones. One "proof" was from an older test extension | Leave minimum version unset: it can crash some Chromes before 158.0.8127.100. Correct the proof line. Never tell a child the sign is always there |
| [7](7.md) | Every site and tab capture, with no prompt | partly | DOCUMENTED | **False** for `tabCapture` and `desktopCapture`. True for the stills we take. Open lead: a school firm says turning extension sync off breaks theirs | No code. INSTALL: add what to do when pictures fail. Test with extension sync off |
| [9](9.md) | PIN sign-in, forcing the password, offline limits | partly | DOCUMENTED | **False** that the password can always be forced at the lock screen: only if it is a key on that laptop. PINs on an unenrolled laptop are unseen | A parents' decision (below) reverses an earlier project ruling. Correct one-RT9 and the undo steps in the shared devices plan |
| [10](10.md) | Guest, adding people and sign-in limits without enrolment | partly | DOCUMENTED | It depends on the owner. The limit list fills itself, and crossing a name off deletes that person's local files. Guest-off can fail open | one-RT3 and one-RT2: add that warning. Widen gap G29. A guest button on a child-owned laptop means stop |
| [11](11.md) | User policy blocks other extensions, apps and Android | partly | DOCUMENTED | **False** for web apps, which need their own setting and may have one way past it. A `"*"` entry that allows all, or is broken, cancels the extension block | INSTALL: block Isolated Web Apps, and warn that turning Android off deletes its data. Leave ordinary web apps allowed |
| [14](14.md) | A child account can change the clock and zone | partly | DOCUMENTED | Zone: any time, no code. Clock: only without Google's time, after an offline restart or about 4 hours asleep offline | INSTALL: one paragraph saying so. Carry 0.1's saved time zone into 0.2. Fix six lines in other files |
| [15](15.md) | Timers over sleep, lid, lock and wake | partly | DOCUMENTED | **False:** that waking starts a fresh minute. The old beat goes on, so the next picture can take 90 seconds. No real lid tried | Lock on lid close (one-RT4). Correct our pretend Chrome and add its test. Use one-M1, not the older cure |
| 16 (not published) | Pictures of split view, floating windows, web apps and two screens | partly | DOCUMENTED | **False** for floating video, missed with no note, and for the unused half of split view. A window hanging over two screens can hide another | Run V1, then patch A2. Ship the one-RT23 words before a real child. Promise nothing about two screens |
| [17](17.md) | Pictures of Docs, Classroom, Meet and protected video | partly | DOCUMENTED | Hardware-protected films are black. Real signed-in pages are unseen | No code. Make a real Doc the first page tested. INSTALL: add it to section 8. Do not test Classroom or Meet with a free account |
| 18 (not published) | A streamed game: browser, keyboard lock, full screen and capture | partly | DOCUMENTED | A real picture of it on a real Chromebook is still a GUESS | No code. Say "should be pictured". Rewrite test RB6. Tell the child to hold Escape for two seconds |
| [20](20.md) | When each policy we use will change or go | partly | DOCUMENTED | None has an end date, but that covers us only to about 2 February 2027. A dead setting should vanish, not say Unknown | INSTALL: after each Chrome update compare rows, looking for a missing one. Photograph them before 1 January |
| [22](22.md) | A UK child may use a free managed account, with age settings | partly | DOCUMENTED | **False** that we get age settings: schools only. No ban found, and no permission either. A true birthday can lose the account | INSTALL: close the birthday box, Gemini and extra services, using change A in 22.md. Parents accept the age risk first |
| [23](23.md) | Sharing with the family, ordinary accounts and a school | partly | DOCUMENTED | Family: yes. Ordinary accounts: a GUESS. School: plan for no | INSTALL section 3: replace an account that once had a paid licence, or sharing tests may fail falsely. Mend M6.3 |
| [24](24.md) | Chat can be turned off, and comments stay | partly | DOCUMENTED | Google says Chat off also ends chat in documents. A refused Chat website does not prove that it has | INSTALL: turn Chat off before a first sign-in, if the parents agree. Move T11.1 forward from 0.3 |
| [25](25.md) | Homework documents move without loss | partly | DOCUMENTED | **False** for the copy: it loses history and links. The original keeps them. It needs claim 21 first | Migration notes: share as Editor, tick both comment boxes, count the comments, keep the old account. Copy first, limit sharing after |
| [27](27.md) | YouTube, Search and AI for an under-18 | partly | DOCUMENTED | Google sets nothing for us. Chrome can lock SafeSearch and YouTube. AI answers may still show in Search | INSTALL's last SafeSearch sentence is wrong. Keep the YouTube service off. Start YouTube at Strict (2) |
| [28](28.md) | Menu names and places in INSTALL are right | partly | DOCUMENTED | Places right, some labels wrong. Easiest to miss: the new user's unit. The real console is unseen | INSTALL: apply the one patch in 28.md |
| [29](29.md) | How fast policy arrives, and forcing it | partly | DOCUMENTED | Minutes, or up to 24 hours. Reload works only once Google is ready. Push to a free account is unseen | INSTALL section 6: the reload text in 29.md. Set policy the evening before. Never use policy for "stop now" |
| [30](30.md) | Leftajar beside a school or other organisation's account | partly | DOCUMENTED | Beside the account: yes. **False** for a laptop the school has enrolled. `chrome://management` can mislead | INSTALL section 5: the look at the sign-in screen in 30.md, first of all |
| 31 (not published) | The server's proxy, certificates and container software do what we rely on | partly | DOCUMENTED | The everyday path holds. Network rules can lag at start, or vanish after an update | No code. After an update to that software, run the rule check |
| 33 (not published) | A Cloudflare tunnel on a one-level name | partly | DOCUMENTED | Good for signed updates. **Not private:** Cloudflare can read everything | Build none now. INSTALL: check the address on home Wi-Fi, not mobile data |

### 4. True, as far as reading can show

| | Claim | Answer | Sure | False or doubtful | What must change |
|---|---|---|---|---|---|
| [2](2.md) | No enrolment and no wipe needed | true | DOCUMENTED | Only if somebody is already on the laptop and no organisation owns it | The test strategy wrongly asks for a wipe. INSTALL: never choose Enrol, and set the two enrolment rows |
| [3](3.md) | What the owner controls, and moving ownership | true | DOCUMENTED | Ownership cannot move without a wipe. Greyed switches do **not** show who the owner is | Use the "(owner)" label everywhere, RA1 included. Never wipe to change a supervised child owner |
| [6](6.md) | Managed settings reach an extension outside the store | true | DOCUMENTED | The console may hide the settings box. After a bad paste Chrome quietly keeps the old values | INSTALL: check the value, not only OK. Keep the typed address as a fallback. Never put a secret there |
| [8](8.md) | A child can remove the account, and what brings it back | true | DOCUMENTED | Two presses, no password. The sign-in limit does not stop them coming back | A parent keeps the Google password. Build `mustJoin` before limits. INSTALL: what to do if the account disappears |
| [12](12.md) | Developer tools, task manager and extension pages by policy | true | DOCUMENTED | The task manager and extensions page still open, harmlessly. **Inspect** stays in the menu but is refused | INSTALL: add the developer tools row in one-RT6. Leave "Block sensitive internal Chrome URLs" off |
| [13](13.md) | Incognito and second accounts can be turned off | true | DOCUMENTED | It takes three settings and INSTALL sets two | INSTALL: block second Google accounts by default. A blank sign-in box means sign out and in |
| [19](19.md) | Chrome 158 to 162 touches what we use | true | DOCUMENTED | Nothing found breaks 0.1. Our proof is on 160, and Chromebooks run 158 | Test 160 in the VM by 1 January. Never use Beta. Ship the floating video words before 162 |

## Where several pages rewrite the same line

Whoever mends INSTALL should use these and leave out the rest.

| Place in INSTALL | Use | Leave out |
|---|---|---|
| Section 3, the unit | 28 | |
| Section 3, a paid licence found | 28's words for turning it off, then 23's: suspend that account and make another | |
| Section 4, the extension's row | 28, then the additions in 4, 5 and 6 | - |
| Section 4, the settings table | 28's names, with rows from one-RT4, one-RT6, 11, 12, 13 and 2. Merge by hand, once | Second copies of the same row in one-RT2 and one-RT3 |
| Section 5, start | 30's look at the sign-in screen, then 3's advice for each owner | The last sentence of 2's patch C. Keep its "do not choose Powerwash, Reset **or Enrol**" |
| Section 5, Downloads | 21 | |
| Section 5, before "Sign out" | 26's five minutes on Wi-Fi | - |
| Section 5, adding the person | 1 | 2's patch A and 8's item A |
| Section 6, reloading | 29 | - |
| "Backing out", step 1 | 28, with "wait five minutes" from 29. By the source, plain **Block** or **Remove** should also work | 29's "may only turn it off", and "remove the row" in 4, 5, 6 and 7 |
| Before a real child | 22 change A, 27, 24, 23, 8 and 35 | - |

**If the shared settings change is taken,** the settings table goes on `Leftajar`, not `Trial`. The extension's row stays on `Trial`.

**Two settings with like names.** "Account recovery" on the laptop goes **on** before a PIN is used (9). Letting users recover their own Google password stays **off** (8).

## Not worth doing

- Paying to enrol, or wiping a laptop to change its owner.
- Any code for a streamed game, black films, Chat, or stopping somebody removing the account.
- A Web Store copy, unless the first test fails on self-hosting alone.
- A Cloudflare tunnel now.
- More reading. **The next useful fact is on a real laptop.**
